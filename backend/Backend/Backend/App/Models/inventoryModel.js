const { Schema, model } = require("mongoose");

const schema = new Schema({
    productId: { type: Schema.Types.ObjectId, ref: "product", required: true, index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 64 },
    label: { type: String, trim: true, maxlength: 100 },
    onHand: { type: Number, required: true, min: 0, default: 0 },
    active: { type: Boolean, default: true },
    reserved: { type: Number, required: true, min: 0, default: 0 },
}, { timestamps: true });

module.exports = model("inventory", schema);
