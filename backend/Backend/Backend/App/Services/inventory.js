const mongoose = require("mongoose");
const Inventory = require("../Models/inventoryModel");
const Movement = require("../Models/inventoryMovementModel");

function requestError(status, message) {
    return Object.assign(new Error(message), { status });
}

async function transact(callback) {
    const session = await mongoose.startSession();
    try {
        return await session.withTransaction(() => callback(session));
    } catch (error) {
        if (error.code === 20) throw requestError(503, "Stock operations require a MongoDB replica set");
        throw error;
    } finally {
        await session.endSession();
    }
}

async function findSku(productId, sku, session) {
    if (sku != null && (typeof sku !== "string" || !sku.trim())) throw requestError(400, "Invalid SKU");
    const filter = { productId, active: { $ne: false } };
    if (sku) filter.sku = sku.trim().toUpperCase();
    const matches = await Inventory.find(filter).limit(2).session(session || null);
    if (matches.length > 1) throw requestError(400, "Select a SKU for this product");
    if (!matches.length) throw requestError(409, "This SKU is unavailable");
    return matches[0];
}

async function moveStock({ sku, productId, orderId, adminId, type, reason, onHandChange, reservedChange }, session) {
    const nextOnHand = { $add: ["$onHand", onHandChange] };
    const nextReserved = { $add: ["$reserved", reservedChange] };
    const stock = await Inventory.findOneAndUpdate({
        sku,
        productId,
        ...(["reservation", "sale"].includes(type) && reservedChange >= 0 ? { active: { $ne: false } } : {}),
        $expr: { $and: [{ $gte: [nextReserved, 0] }, { $gte: [nextOnHand, nextReserved] }] },
    }, { $inc: { onHand: onHandChange, reserved: reservedChange } }, { session, returnDocument: "after" });
    if (!stock) throw requestError(409, "Insufficient available stock for " + sku);

    await new Movement({
        sku, productId, orderId, adminId, type, reason, onHandChange, reservedChange,
        onHand: stock.onHand, reserved: stock.reserved,
    }).save({ session });
    return stock;
}

module.exports = { requestError, transact, findSku, moveStock };
