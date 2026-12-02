const { Schema, model } = require("mongoose");

module.exports = model("coupon", new Schema({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, match: /^[A-Z0-9_-]{2,32}$/ },
    type: { type: String, enum: ["fixed", "percentage"], required: true },
    value: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
    minimumPaise: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
    active: { type: Boolean, default: true },
    expiresAt: Date,
}, { timestamps: true }));
