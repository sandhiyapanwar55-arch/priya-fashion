const express = require("express");
const Customer = require("../../Models/userModel");
const Order = require("../../Models/orderModel");
const { requestError } = require("../../Services/inventory");

const router = express.Router();
const publicFields = "name email phone address image suspended createdAt";

router.get("/", async (req, res) => {
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 120) : "";
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const regex = search ? new RegExp(RegExp.escape(search), "i") : null;
    const filter = regex ? { $or: [{ name: regex }, { email: regex }] } : {};
    const [data, total] = await Promise.all([
        Customer.find(filter).select(publicFields).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 25).limit(25),
        Customer.countDocuments(filter),
    ]);
    res.json({ status: 1, data, total, page });
});

router.get("/:id", async (req, res) => {
    const customer = await Customer.findById(req.params.id).select(publicFields).lean();
    if (!customer) throw requestError(404, "Customer not found");
    const orders = await Order.find({ userId: customer._id })
        .select("totalAmount createdAt status PaymentStatus paymentMethod").sort({ createdAt: -1 }).limit(25);
    res.json({ status: 1, data: { ...customer, orders } });
});

router.patch("/:id/status", async (req, res) => {
    if (typeof req.body?.suspended !== "boolean") throw requestError(400, "Suspended must be a boolean");
    const data = await Customer.findByIdAndUpdate(req.params.id, { suspended: req.body.suspended }, {
        returnDocument: "after",
    }).select(publicFields);
    if (!data) throw requestError(404, "Customer not found");
    res.json({ status: 1, data });
});

module.exports = router;
