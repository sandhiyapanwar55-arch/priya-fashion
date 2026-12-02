const Coupon = require("../Models/couponModel");
const { requestError } = require("./inventory");

function setting(name, fallback = 0, maximum = Number.MAX_SAFE_INTEGER) {
    const value = process.env[name] == null ? fallback : Number(process.env[name]);
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum) throw new Error("Invalid setting: " + name);
    return value;
}

function percentage(amount, basisPoints) {
    return Number((BigInt(amount) * BigInt(basisPoints) + 5000n) / 10000n);
}

async function calculateTotals(subtotalPaise, couponCode, session) {
    let discountPaise = 0;
    if (couponCode) {
        const coupon = await Coupon.findOne({ code: couponCode, active: true,
            $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
        }).session(session || null);
        if (!coupon || subtotalPaise < coupon.minimumPaise) throw requestError(400, "Coupon is unavailable for this order");
        discountPaise = Math.min(subtotalPaise, coupon.type === "fixed"
            ? coupon.value : percentage(subtotalPaise, coupon.value * 100));
    }
    const freeAt = setting("FREE_SHIPPING_THRESHOLD_PAISE");
    const net = subtotalPaise - discountPaise;
    const shippingPaise = freeAt && net >= freeAt ? 0 : setting("SHIPPING_FLAT_PAISE");
    const taxable = net + shippingPaise;
    if (!Number.isSafeInteger(taxable)) throw requestError(400, "Order total is too large");
    const taxPaise = percentage(taxable, setting("CHECKOUT_TAX_BPS", 0, 10000));
    const totalPaise = taxable + taxPaise;
    if (!Number.isSafeInteger(totalPaise)) throw requestError(400, "Order total is too large");
    return { subtotalPaise, discountPaise, shippingPaise, taxPaise, totalPaise, couponCode };
}

function normalizeCoupon(value) {
    if (value == null || value === "") return undefined;
    if (typeof value !== "string" || !/^[A-Z0-9_-]{2,32}$/i.test(value.trim())) throw requestError(400, "Invalid coupon code");
    return value.trim().toUpperCase();
}

module.exports = { calculateTotals, normalizeCoupon, setting };
