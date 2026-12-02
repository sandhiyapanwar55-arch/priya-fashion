const { Schema, model } = require("mongoose");
module.exports = model("terms", new Schema({
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 20000 },
    active: { type: Boolean, default: true },
}, { timestamps: true }));
