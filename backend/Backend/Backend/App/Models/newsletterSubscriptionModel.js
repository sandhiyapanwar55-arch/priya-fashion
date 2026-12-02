const mongoose = require("mongoose");

const newsletterSubscriptionSchema = new mongoose.Schema({
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

module.exports = mongoose.model("NewsletterSubscription", newsletterSubscriptionSchema);
