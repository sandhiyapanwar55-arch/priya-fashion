const { createHash } = require("node:crypto");
const mongoose = require("mongoose");
const { calculateTotals, normalizeCoupon, setting } = require("./pricing");
const { refundRequest } = require("./payments");
const Product = require("../Models/productModel");
const Cart = require("../Models/cartModel");
const Order = require("../Models/orderModel");
const { requestError, transact, findSku, moveStock } = require("./inventory");

async function prepareCheckout(userId, body) {
    const cart = await Cart.find({ userId }).lean();
    const requested = Array.isArray(body.items) && body.items.length ? body.items : cart;
    if (!requested.length || requested.length > 100) throw requestError(400, "Checkout requires 1 to 100 items");
    const grouped = new Map();
    for (const item of requested) {
        const productId = item?.productId?._id || item?.productId || item?.product?._id || item?._id;
        const qty = Number(item?.qty ?? item?.quantity);
        if (!mongoose.isObjectIdOrHexString(productId) || !Number.isSafeInteger(qty) || qty < 1 || qty > 1000) {
            throw requestError(400, "Each checkout item needs a product and a valid quantity");
        }
        const stock = await findSku(productId, item.sku);
        const count = (grouped.get(stock.sku)?.qty || 0) + qty;
        if (count > 1000) throw requestError(400, "Maximum quantity per SKU is 1,000");
        grouped.set(stock.sku, { productId: String(productId), sku: stock.sku, qty: count });
    }
    const lines = [...grouped.values()].sort((first, second) => first.sku.localeCompare(second.sku));
    const couponCode = normalizeCoupon(body.couponCode);
    const fingerprint = createHash("sha256").update(JSON.stringify([
        body.paymentMethod, body.shippingAddress || {}, lines, couponCode,
    ])).digest("hex");
    const cartIds = cart.filter((item) => lines.some((line) =>
        line.productId === item.productId && (!item.sku || line.sku === item.sku))).map((item) => item._id);
    return { lines, fingerprint, cartIds, couponCode };
}

async function quote(lines, session, couponCode) {
    const items = [];
    let totalPaise = 0;
    for (const line of lines) {
        const product = await Product.findOne({ _id: line.productId, status: true }).session(session || null);
        if (!product) throw requestError(409, "A product in this order is no longer available");
        const stock = await findSku(product._id, line.sku, session);
        if (stock.onHand - stock.reserved < line.qty) throw requestError(409, "Insufficient available stock for " + line.sku);
        const pricePaise = Math.round((product.salePrice > 0 ? product.salePrice : product.price) * 100);
        if (!Number.isSafeInteger(pricePaise) || pricePaise < 0) throw requestError(409, "Invalid catalog price");
        totalPaise += pricePaise * line.qty;
        items.push({ ...line, name: product.name, image: product.image, label: stock.label, price: pricePaise / 100, pricePaise });
    }
    if (!Number.isSafeInteger(totalPaise)) throw requestError(400, "Order total is too large");
    return { items, ...await calculateTotals(totalPaise, couponCode, session) };
}

async function moveOrderStock(order, type, session, adminId, reason) {
    const changes = {
        reservation: [0, 1],
        commit: [-1, -1],
        sale: [-1, 0],
        restock: [1, 0],
        release: [0, -1],
    };
    const [onHand, reserved] = changes[type];
    for (const item of order.items) {
        await moveStock({
            sku: item.sku, productId: item.productId, orderId: order._id, adminId, reason,
            type: type === "commit" ? "sale" : type,
            onHandChange: onHand * item.qty, reservedChange: reserved * item.qty,
        }, session);
    }
}

function reservationDuration() {
    return Math.max(1, setting("RESERVATION_MINUTES", 30, 1440)) * 60000;
}

function reservationExpired(order, now = new Date()) {
    return (order.reservationExpiresAt ?? new Date(+order.createdAt + reservationDuration())) <= now;
}

async function createOrder({ id, userId, body, checkout, checkoutKey, providerOrder }) {
    return transact(async (session) => {
        const { items, totalPaise, ...pricing } = await quote(checkout.lines, session, checkout.couponCode);
        if (providerOrder && totalPaise !== providerOrder.amount) throw requestError(409, "Price changed. Start checkout again.");
        const status = providerOrder ? "pending" : "processing";
        const order = new Order({
            _id: id, userId, shippingAddress: body.shippingAddress, paymentMethod: body.paymentMethod,
            items, pricing, totalPaise, totalAmount: totalPaise / 100, status, PaymentStatus: "pending",
            inventoryState: providerOrder ? "reserved" : "committed", razorpayOrderId: providerOrder?.id,
            reservationExpiresAt: providerOrder
                ? new Date(Date.now() + reservationDuration())
                : undefined,
            checkoutKey, checkoutFingerprint: checkout.fingerprint, cartIds: checkout.cartIds,
            statusHistory: [{ to: status, reason: "Checkout" }],
        });
        await order.save({ session });
        await moveOrderStock(order, providerOrder ? "reservation" : "sale", session);
        if (!providerOrder) await clearPurchasedCart(order, session);
        return order;
    });
}

function clearPurchasedCart(order, session) {
    return Cart.deleteMany({ userId: order.userId, _id: { $in: order.cartIds || [] } }).session(session);
}

async function confirmPayment(razorpayOrderId, payment) {
    return transact(async (session) => {
        const order = await Order.findOne({ razorpayOrderId }).session(session);
        if (!order) throw requestError(404, "Order not found");
        if (payment.order_id !== razorpayOrderId || payment.currency !== "INR" ||
            payment.amount !== (order.totalPaise ?? Math.round(order.totalAmount * 100)) ||
            payment.status !== "captured") throw requestError(409, "Payment has not been captured for the expected amount");
        if (order.razorpayPaymentId === payment.id && ["success", "refunded"].includes(order.PaymentStatus)) {
            return { order, changed: false };
        }
        if (order.paymentMethod !== "online") throw requestError(409, "Order cannot accept a payment");
        const expired = order.status === "pending" && reservationExpired(order);
        if (order.status === "cancelled" || expired) {
            if (order.razorpayPaymentId) throw requestError(409, "A different payment is already recorded");
            if (order.inventoryState === "reserved") {
                await moveOrderStock(order, "release", session, undefined, "Payment arrived after reservation expiry");
                order.inventoryState = "released";
            }
            if (order.status !== "cancelled") {
                order.statusHistory.push({ from: order.status, to: "cancelled", reason: "Payment reservation expired" });
            }
            order.status = "cancelled";
            order.PaymentStatus = "success";
            order.razorpayPaymentId = payment.id;
            order.refund = refundRequest(order, "Payment received after order cancellation or expiry");
            await order.save({ session });
            return { order, changed: false };
        }
        if (order.status !== "pending" || order.PaymentStatus !== "pending") {
            throw requestError(409, "Order cannot accept a payment");
        }
        if (order.inventoryState === "reserved") {
            await moveOrderStock(order, "commit", session);
            order.inventoryState = "committed";
        } else {
            throw requestError(409, "Order has no stock reservation");
        }
        order.statusHistory.push({ from: "pending", to: "processing", reason: "Razorpay payment captured" });
        order.status = "processing";
        order.PaymentStatus = "success";
        order.razorpayPaymentId = payment.id;
        await order.save({ session });
        await clearPurchasedCart(order, session);
        return { order, changed: true };
    });
}

module.exports = { reservationDuration, reservationExpired, prepareCheckout, quote, createOrder, confirmPayment, moveOrderStock };
