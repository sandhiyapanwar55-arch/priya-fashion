const Product = require("../Models/productModel");
const Category = require("../Models/categoryModel");
const Order = require("../Models/orderModel");
const Customer = require("../Models/userModel");
const Inventory = require("../Models/inventoryModel");
const { setting } = require("../Services/pricing");

module.exports = async function dashboard(req, res) {
    const threshold = setting("LOW_STOCK_THRESHOLD", 5);
    const available = { $subtract: ["$onHand", "$reserved"] };
    const [products, categories, orders, customers, lowStock, orderStats] = await Promise.all([
        Product.countDocuments(), Category.countDocuments(), Order.countDocuments(), Customer.countDocuments(),
        Inventory.countDocuments({ active: { $ne: false }, $expr: { $lte: [available, threshold] } }),
        Order.aggregate([{ $group: {
            _id: null,
            pendingFulfillment: { $sum: { $cond: [{ $in: ["$status", ["processing", "placed", "shipped"]] }, 1, 0] } },
            refundQueue: { $sum: { $cond: [{ $in: [{ $ifNull: ["$refund.status", ""] }, ["requested", "pending", "failed"]] }, 1, 0] } },
            collectedPaise: { $sum: { $cond: [
                { $eq: ["$PaymentStatus", "success"] }, { $ifNull: ["$totalPaise", { $round: [{ $multiply: ["$totalAmount", 100] }, 0] }] }, 0,
            ] } },
        } }]),
    ]);
    const { pendingFulfillment = 0, refundQueue = 0, collectedPaise = 0 } = orderStats[0] || {};
    res.json({ status: 1, data: { products, categories, orders, customers, lowStock, pendingFulfillment, refundQueue, collectedPaise } });
};
