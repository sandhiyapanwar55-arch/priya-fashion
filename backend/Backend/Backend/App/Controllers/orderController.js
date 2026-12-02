const Order = require("../Models/orderModel");
const { refundRequest, submitRefund, refreshRefund } = require("../Services/payments");
const Movement = require("../Models/inventoryMovementModel");
const { requestError, transact } = require("../Services/inventory");
const { moveOrderStock } = require("../Services/checkout");

const transitions = {
    pending: ["cancelled"],
    processing: ["placed", "shipped", "cancelled"],
    placed: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
};

function nextStatuses(order) {
    return (transitions[order.status] || []).filter((status) =>
        status !== "cancelled" || order.paymentMethod === "cod" ||
        (order.paymentMethod === "online" && (order.PaymentStatus !== "success" || order.razorpayPaymentId)));
}

function canRefund(order) {
    return order.paymentMethod === "online" && order.PaymentStatus === "success" && order.razorpayPaymentId &&
        !order.refund?.status && ["shipped", "delivered"].includes(order.status);
}

async function viewOrders(req, res) {
    const data = await Order.find().sort({ createdAt: -1 });
    res.json({ message: "order View", status: 1, data });
}

async function getOrder(req, res) {
    const order = await Order.findById(req.params.id);
    if (!order) throw requestError(404, "Order not found");
    const movements = await Movement.find({ orderId: order._id }).sort({ createdAt: 1, _id: 1 });
    res.json({ status: 1, data: { ...order.toObject(), movements, nextStatuses: nextStatuses(order), canRefund: Boolean(canRefund(order)) } });
}

async function updateStatus(req, res) {
    const { status, reason } = req.body || {};
    if (typeof status !== "string" || (reason != null && (typeof reason !== "string" || reason.length > 250))) {
        throw requestError(400, "Invalid order status or reason");
    }
    const data = await transact(async (session) => {
        const order = await Order.findById(req.params.id).session(session);
        if (!order) throw requestError(404, "Order not found");
        if (order.status === status) return order;
        if (!nextStatuses(order).includes(status)) throw requestError(409, "Order status transition is unavailable");
        if (status === "cancelled") {
            if (!reason?.trim()) throw requestError(400, "Enter a cancellation reason");
            if (order.inventoryState === "committed") await moveOrderStock(order, "restock", session, req.adminId, reason.trim());
            if (order.inventoryState === "reserved") await moveOrderStock(order, "release", session, req.adminId, reason.trim());
            order.inventoryState = "released";
            if (order.paymentMethod === "online" && order.PaymentStatus === "success") {
                order.refund = refundRequest(order, reason.trim(), req.adminId);
            } else {
                order.PaymentStatus = "cancelled";
            }
        }
        if (status === "delivered" && order.paymentMethod === "cod") order.PaymentStatus = "success";
        order.statusHistory.push({ from: order.status, to: status, adminId: req.adminId, reason: reason?.trim() });
        order.status = status;
        return order.save({ session });
    });
    res.json({ status: 1, data });
}

async function manageRefund(req, res) {
    const { reason } = req.body || {};
    const order = await transact(async (session) => {
        const current = await Order.findById(req.params.id).session(session);
        if (!current) throw requestError(404, "Order not found");
        if (current.refund?.status) return current;
        if (!canRefund(current)) throw requestError(409, "This order is not eligible for a Razorpay refund");
        if (typeof reason !== "string" || !reason.trim() || reason.length > 250) throw requestError(400, "Enter a refund reason");
        current.refund = refundRequest(current, reason.trim(), req.adminId);
        return current.save({ session });
    });
    const data = order.refund.status === "requested" ? await submitRefund(order) : await refreshRefund(order);
    res.json({ status: 1, data });
}

module.exports = { viewOrders, getOrder, updateStatus, manageRefund };
