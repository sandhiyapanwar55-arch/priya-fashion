const express = require("express");
const mongoose = require("mongoose");
const Inventory = require("../../Models/inventoryModel");
const Product = require("../../Models/productModel");
const Movement = require("../../Models/inventoryMovementModel");
const { requestError, transact, moveStock } = require("../../Services/inventory");

const router = express.Router();

router.get("/", async (req, res) => {
    const data = await Inventory.find().populate("productId", "name slug status").sort({ sku: 1 });
    res.json({ status: 1, data });
});

router.post("/", async (req, res) => {
    const { productId, sku, label } = req.body || {};
    if (!mongoose.isObjectIdOrHexString(productId) || typeof sku !== "string" || !/^[A-Z0-9][A-Z0-9_-]{0,63}$/i.test(sku.trim())) {
        throw requestError(400, "A valid product and SKU are required");
    }
    if (!await Product.exists({ _id: productId })) throw requestError(404, "Product not found");
    const data = await Inventory.create({ productId, sku: sku.trim().toUpperCase(), label });
    res.status(201).json({ status: 1, data });
});

router.patch("/:sku", async (req, res) => {
    const { label, active } = req.body || {};
    if (typeof label !== "string" || label.length > 100 || typeof active !== "boolean") {
        throw requestError(400, "A label and active state are required");
    }
    const data = await Inventory.findOneAndUpdate({ sku: req.params.sku.toUpperCase() }, { label, active }, {
        runValidators: true, returnDocument: "after",
    });
    if (!data) throw requestError(404, "SKU not found");
    res.json({ status: 1, data });
});

router.get("/:sku/movements", async (req, res) => {
    const data = await Movement.find({ sku: req.params.sku.toUpperCase() }).sort({ createdAt: -1, _id: -1 }).limit(100);
    res.json({ status: 1, data });
});

router.post("/:sku/adjust", async (req, res) => {
    const { quantity, reason } = req.body || {};
    if (!Number.isSafeInteger(quantity) || quantity === 0 || Math.abs(quantity) > 1000000 ||
        typeof reason !== "string" || !reason.trim() || reason.length > 250) {
        throw requestError(400, "Enter a nonzero whole-unit adjustment and a reason");
    }
    const sku = req.params.sku.toUpperCase();
    const data = await transact(async (session) => {
        const existing = await Inventory.findOne({ sku }).session(session);
        if (!existing) throw requestError(404, "SKU not found");
        return moveStock({ sku, productId: existing.productId, adminId: req.adminId, reason: reason.trim(),
            type: "adjustment", onHandChange: quantity, reservedChange: 0 }, session);
    });
    res.json({ status: 1, data });
});

module.exports = router;
