const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Customer = require("../../Models/userModel");
const Product = require("../../Models/productModel");
const { findSku, requestError } = require("../../Services/inventory");
const cartModel = require("../../Models/cartModel");

async function requireCartUser(req, res, next) {
    try {
        const authorization = req.get("authorization") || "";
        const token = /^Bearer (\S+)$/i.exec(authorization)?.[1] || authorization;
        const claims = jwt.verify(token, process.env.TOKENKEY);
        if (claims.purpose || !mongoose.isObjectIdOrHexString(claims.id)) throw new Error("Invalid token");
        req.cartUserId = claims.id;
    } catch {
        return res.status(401).json({ status: 0, message: "Please log in again" });
    }
    if (!await Customer.exists({ _id: req.cartUserId, suspended: { $ne: true } })) {
        return res.status(403).json({ status: 0, message: "Customer account is unavailable" });
    }
    next();
}

async function addTocart(req, res) {
    const { productId, qty, sku } = req.body || {};
    const quantity = Number(qty);
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
        return res.status(400).json({ status: 0, message: "Quantity must be a positive integer" });
    }
    if (!mongoose.isObjectIdOrHexString(productId)) throw requestError(400, "Invalid product");
    const product = await Product.findOne({ _id: productId, status: true });
    if (!product) throw requestError(404, "Product not found");
    const stock = await findSku(productId, sku);
    if (quantity > stock.onHand - stock.reserved) throw requestError(409, "Insufficient available stock");
    const data = await cartModel.insertOne({
        userId: req.cartUserId, name: product.name, price: product.salePrice > 0 ? product.salePrice : product.price,
        productId, qty: quantity, image: product.image, sku: stock.sku,
    });
    res.json({ status: 1, message: "Product added to cart successfully", data });
}

async function viewCart(req, res) {
    const data = await cartModel.find({ userId: req.cartUserId });
    res.json({ status: 1, message: "Cart items retrieved successfully", data });
}

async function deleteCart(req, res) {
    const data = await cartModel.deleteOne({ _id: req.params.id, userId: req.cartUserId });
    if (!data.deletedCount) return res.status(404).json({ status: 0, message: "Cart item not found" });
    res.json({ status: 1, message: "Cart item removed successfully", data });
}

async function changeQty(req, res) {
    const qty = Number(req.body?.qty);
    if (!Number.isSafeInteger(qty) || qty < 1) {
        return res.status(400).json({ status: 0, message: "Quantity must be a positive integer" });
    }
    const item = await cartModel.findOne({ _id: req.params.id, userId: req.cartUserId });
    if (!item) return res.status(404).json({ status: 0, message: "Cart item not found" });
    const stock = await findSku(item.productId, item.sku);
    if (qty > stock.onHand - stock.reserved) throw requestError(409, "Insufficient available stock");
    const data = await cartModel.updateOne({ _id: item._id, userId: req.cartUserId }, { $set: { qty, sku: stock.sku } });
    if (!data.matchedCount) return res.status(404).json({ status: 0, message: "Cart item not found" });
    res.json({ status: 1, message: "Cart item quantity updated successfully", data });
}

module.exports = { requireCartUser, addTocart, viewCart, deleteCart, changeQty };
