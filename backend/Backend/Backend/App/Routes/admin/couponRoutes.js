const express = require("express");
const Coupon = require("../../Models/couponModel");
const { requestError } = require("../../Services/inventory");
const { normalizeCoupon } = require("../../Services/pricing");

const router = express.Router();

function fields(body) {
    const code = normalizeCoupon(body?.code);
    const { type, value, minimumPaise = 0, active = true, expiresAt } = body || {};
    if (!code || !["fixed", "percentage"].includes(type) || !Number.isSafeInteger(value) || value < 1 ||
        (type === "percentage" && value > 100) || !Number.isSafeInteger(minimumPaise) || minimumPaise < 0 ||
        typeof active !== "boolean" || (expiresAt && (typeof expiresAt !== "string" || !Number.isFinite(Date.parse(expiresAt))))) {
        throw requestError(400, "Enter a valid coupon, amount, and expiry");
    }
    return { code, type, value, minimumPaise, active, expiresAt: expiresAt || null };
}

router.get("/", async (req, res) => res.json({ status: 1, data: await Coupon.find().sort({ code: 1 }) }));
router.post("/", async (req, res) => res.status(201).json({ status: 1, data: await Coupon.create(fields(req.body)) }));
router.put("/:id", async (req, res) => {
    const data = await Coupon.findByIdAndUpdate(req.params.id, fields(req.body), { runValidators: true, returnDocument: "after" });
    if (!data) throw requestError(404, "Coupon not found");
    res.json({ status: 1, data });
});

module.exports = router;
