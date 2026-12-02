const Razorpay = require("razorpay");
const Order = require("../Models/orderModel");
const { requestError } = require("./inventory");

function credentials() {
    const { RAZORPAY_KEY_ID: key_id, RAZORPAY_KEY_SECRET: key_secret } = process.env;
    if (!key_id || !key_secret) throw requestError(503, "Razorpay is unavailable");
    return { key_id, key_secret };
}

function razorpayClient() {
    return new Razorpay(credentials());
}

function refundRequest(order, reason, adminId) {
    return {
        status: "requested", reason, adminId,
        amountPaise: order.totalPaise ?? Math.round(order.totalAmount * 100),
        requestedAt: new Date(), updatedAt: new Date(),
    };
}

async function applyRefund(order, refund) {
    if (refund.payment_id !== order.razorpayPaymentId || refund.amount !== order.refund?.amountPaise ||
        refund.receipt !== String(order._id) || typeof refund.id !== "string" ||
        !["pending", "processed", "failed"].includes(refund.status)) {
        throw requestError(409, "Refund does not match the recorded request");
    }
    await Order.updateOne({
        _id: order._id,
        "refund.status": { $in: refund.status === "processed" ? ["requested", "pending", "failed"] : ["requested", "pending"] },
        $or: [{ "refund.providerId": { $exists: false } }, { "refund.providerId": refund.id }],
    }, { $set: {
        "refund.providerId": refund.id, "refund.status": refund.status, "refund.updatedAt": new Date(),
        ...(refund.status === "processed" ? { PaymentStatus: "refunded" } : {}),
    } });
    return Order.findById(order._id);
}

async function submitRefund(order) {
    if (order.refund?.status !== "requested") return order;
    const { key_id, key_secret } = credentials();
    const response = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(order.razorpayPaymentId) + "/refund", {
        method: "POST",
        headers: {
            Authorization: "Basic " + Buffer.from(key_id + ":" + key_secret).toString("base64"),
            "Content-Type": "application/json",
            "X-Refund-Idempotency": String(order._id),
        },
        body: JSON.stringify({ amount: order.refund.amountPaise, receipt: String(order._id), speed: "normal" }),
        signal: AbortSignal.timeout(10000),
    }).catch(() => { throw requestError(503, "Razorpay is temporarily unavailable. The refund request is saved."); });
    if (!response.ok) throw requestError(502, "Razorpay has not confirmed the refund. The refund request is saved.");
    return applyRefund(order, await response.json());
}

async function handleRefundEvent(refund) {
    if (!refund || typeof refund.payment_id !== "string" || typeof refund.receipt !== "string" ||
        !/^[a-f0-9]{24}$/i.test(refund.receipt)) return;
    const order = await Order.findOne({ _id: refund.receipt, razorpayPaymentId: refund.payment_id, "refund.status": { $exists: true } });
    if (order) await applyRefund(order, refund);
}

async function refreshRefund(order) {
    if (!order.refund?.providerId || !["pending", "failed"].includes(order.refund.status)) return order;
    return applyRefund(order, await razorpayClient().refunds.fetch(order.refund.providerId));
}

module.exports = { refreshRefund, razorpayClient, refundRequest, submitRefund, handleRefundEvent };
