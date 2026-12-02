const { Schema, model } = require("mongoose");

const schema = new Schema({
    sku: { type: String, required: true, index: true },
    productId: { type: Schema.Types.ObjectId, required: true },
    orderId: { type: Schema.Types.ObjectId, index: true },
    adminId: Schema.Types.ObjectId,
    type: { type: String, required: true, enum: ["adjustment", "reservation", "release", "sale", "restock"] },
    reason: String,
    onHandChange: { type: Number, required: true },
    reservedChange: { type: Number, required: true },
    onHand: { type: Number, required: true },
    reserved: { type: Number, required: true },
}, { timestamps: true });

module.exports = model("inventoryMovement", schema);
