const { razorpayClient, handleRefundEvent } = require('../../Services/payments');
const mongoose = require('mongoose');
const orderModel = require('../../Models/orderModel');
const { requestError } = require('../../Services/inventory');
const { prepareCheckout, quote, createOrder, confirmPayment, reservationExpired } = require('../../Services/checkout');
const userModel = require('../../Models/userModel');
const { transporter } = require('../../config/helper');

const { createHmac, timingSafeEqual } = require("node:crypto");

let sendOrderConfirmationEmail = async (orderData, userId) => {
    try {
        let user = await userModel.findById(userId);
        let customerEmail = orderData?.shippingAddress?.email || user?.email;
        let customerName = orderData?.shippingAddress?.name || orderData?.shippingAddress?.fullName || user?.name || "Customer";

        if (!customerEmail) {
            console.log("No recipient email found for order confirmation notification");
            return;
        }

        let orderIdStr = orderData?._id?.toString() || orderData?.insertedId?.toString() || "N/A";
        let amount = orderData?.totalAmount || 0;
        let paymentMethodStr = (orderData?.paymentMethod || "COD").toUpperCase();

        let itemsHtml = "";
        if (Array.isArray(orderData?.items) && orderData.items.length > 0) {
            itemsHtml = `
                <table width="100%" cellpadding="8" cellspacing="0" style="margin: 16px 0; border-collapse: collapse; font-size: 14px;">
                    <thead>
                        <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0; text-align: left;">
                            <th style="padding: 10px;">Item</th>
                            <th style="padding: 10px; text-align: center;">Qty</th>
                            <th style="padding: 10px; text-align: right;">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orderData.items.map(item => `
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td style="padding: 10px; color: #1e293b;">${item.name || item.title || 'Product'}</td>
                                <td style="padding: 10px; text-align: center; color: #64748b;">${item.quantity || item.qty || 1}</td>
                                <td style="padding: 10px; text-align: right; font-weight: bold; color: #0f172a;">₹${item.price || 0}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }

        await transporter.sendMail({
            to: customerEmail,
            subject: "Thank you for shopping with us! - Order Confirmed",
            text: `Dear ${customerName},\n\nThank you for shopping with us! Your order #${orderIdStr} has been successfully placed.\n\nTotal Amount: ₹${amount}\nPayment Method: ${paymentMethodStr}\n\nWe will notify you once your order is shipped.\n\nThanks & Regards,\nPriya Fashion`,
            html: `<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Thank You for Shopping</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f4f7; font-family:Arial, Helvetica, sans-serif;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7; padding:24px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px; max-width:600px; background-color:#ffffff; border-radius:10px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.06); border:1px solid #e2e8f0;">
                        <tr>
                            <td style="background-color:#0f3a69; padding:28px 32px; text-align:center;">
                                <h1 style="margin:0; color:#ffffff; font-size:24px; font-weight:bold; letter-spacing:0.5px;">Priya Fashion</h1>
                                <p style="margin:6px 0 0; color:#93c5fd; font-size:14px;">Order Confirmation</p>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:32px; color:#333333;">
                                <div style="text-align: center; margin-bottom: 24px;">
                                    <div style="display:inline-block; width:56px; height:56px; line-height:56px; background-color:#ecfdf5; border-radius:50%; color:#059669; font-size:28px; font-weight:bold;">✓</div>
                                    <h2 style="margin:16px 0 6px; color:#1e293b; font-size:22px; font-weight:bold;">Thank You For Shopping!</h2>
                                    <p style="margin:0; color:#64748b; font-size:15px;">Your order has been placed successfully.</p>
                                </div>

                                <p style="margin:0 0 16px; color:#334155; font-size:15px; line-height:1.6;">
                                    Dear <strong>${customerName}</strong>,<br/>
                                    We have received your order and are getting it ready for you. Below are your order details:
                                </p>

                                <div style="background-color:#f8fafc; border-radius:8px; border:1px solid #e2e8f0; padding:16px 20px; margin:20px 0;">
                                    <table width="100%" cellpadding="4" cellspacing="0" style="font-size:14px;">
                                        <tr>
                                            <td style="color:#64748b; padding:4px 0;">Order ID:</td>
                                            <td style="color:#0f172a; font-weight:bold; text-align:right; padding:4px 0;">#${orderIdStr}</td>
                                        </tr>
                                        <tr>
                                            <td style="color:#64748b; padding:4px 0;">Payment Method:</td>
                                            <td style="color:#0f172a; font-weight:bold; text-align:right; padding:4px 0;">${paymentMethodStr}</td>
                                        </tr>
                                        <tr>
                                            <td style="color:#64748b; padding:4px 0;">Total Amount:</td>
                                            <td style="color:#059669; font-size:16px; font-weight:bold; text-align:right; padding:4px 0;">₹${amount}</td>
                                        </tr>
                                    </table>
                                </div>

                                ${itemsHtml}

                                <p style="margin:20px 0 0; color:#64748b; font-size:14px; line-height:1.6;">
                                    You will receive another update when your order is dispatched. If you have any questions, feel free to reply to this email.
                                </p>
                            </td>
                        </tr>
                        <tr>
                            <td style="background-color:#f8fafc; padding:20px 32px; text-align:center; border-top:1px solid #e2e8f0;">
                                <p style="margin:0; color:#0f3a69; font-size:14px; font-weight:bold;">Thank you for choosing Priya Fashion!</p>
                                <p style="margin:4px 0 0; color:#94a3b8; font-size:12px;">© ${new Date().getFullYear()} Priya Fashion. All Rights Reserved.</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
</html>`
        });
        console.log("Order confirmation email sent to:", customerEmail);
    } catch (err) {
        console.error("Order confirmation email error:", err.message);
    }
};

function validSignature(value, signature, secret) {
    if (!secret || typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) return false;
    const expected = createHmac("sha256", secret).update(value).digest();
    return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

async function sendCheckout(res, orderData, providerOrder) {
    if (orderData.paymentMethod === "online") {
        if (orderData.status === "cancelled" || (orderData.status === "pending" && reservationExpired(orderData))) {
            throw requestError(409, "Checkout has expired. Start a new checkout.");
        }
        const order = providerOrder || await razorpayClient().orders.fetch(orderData.razorpayOrderId);
        return res.json({ status: 1, order, orderId: orderData._id, keyId: process.env.RAZORPAY_KEY_ID });
    }
    return res.json({ status: 1, message: "Thank you for shopping! Order saved successfully", orderData });
}

async function saveOrder(req, res) {
    const userId = req.cartUserId;
    const body = { ...req.body, paymentMethod: req.body?.paymentMethod || "cod" };
    if (!["cod", "online"].includes(body.paymentMethod)) throw requestError(400, "Unsupported payment method");
    if (body.shippingAddress && (typeof body.shippingAddress !== "object" || Array.isArray(body.shippingAddress))) {
        throw requestError(400, "Invalid shipping address");
    }
    const checkoutKey = req.get("Idempotency-Key");
    if (checkoutKey && !/^[a-zA-Z0-9_-]{1,100}$/.test(checkoutKey)) throw requestError(400, "Invalid checkout key");
    const existing = checkoutKey && await orderModel.findOne({ userId, checkoutKey });
    if (existing && !body.items?.length) {
        if (existing.paymentMethod !== body.paymentMethod) throw requestError(409, "Checkout key has already been used");
        return sendCheckout(res, existing);
    }
    const checkout = await prepareCheckout(userId, body);
    if (existing) {
        if (existing.checkoutFingerprint !== checkout.fingerprint) throw requestError(409, "Checkout key has already been used");
        return sendCheckout(res, existing);
    }

    const id = new mongoose.Types.ObjectId();
    let providerOrder;
    if (body.paymentMethod === "online") {
        const { totalPaise } = await quote(checkout.lines, null, checkout.couponCode);
        if (!totalPaise) throw requestError(400, "Online payment requires a positive total");
        providerOrder = await razorpayClient().orders.create({ amount: totalPaise, currency: "INR", receipt: id.toString() });
    }
    let orderData;
    try {
        orderData = await createOrder({ id, userId, body, checkout, checkoutKey, providerOrder });
    } catch (error) {
        if (checkoutKey) {
            const saved = await orderModel.findOne({ userId, checkoutKey });
            if (saved?.checkoutFingerprint === checkout.fingerprint) return sendCheckout(res, saved);
        }
        throw error;
    }
    if (!providerOrder) void sendOrderConfirmationEmail(orderData, userId);
    return sendCheckout(res, orderData, providerOrder);
}

async function checkoutQuote(req, res) {
    const checkout = await prepareCheckout(req.cartUserId, req.body || {});
    const data = await quote(checkout.lines, null, checkout.couponCode);
    res.json({ status: 1, data });
}

async function varifyPayment(req, res) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (typeof razorpay_order_id !== "string" || typeof razorpay_payment_id !== "string" ||
        typeof razorpay_signature !== "string") throw requestError(400, "Payment signature is required");
    const order = await orderModel.findOne({ razorpayOrderId: razorpay_order_id, userId: req.cartUserId });
    if (!order) throw requestError(404, "Order not found");
    if (!validSignature(order.razorpayOrderId + "|" + razorpay_payment_id, razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) {
        throw requestError(400, "Invalid payment signature");
    }
    const payment = await razorpayClient().payments.fetch(razorpay_payment_id);
    const result = await confirmPayment(order.razorpayOrderId, payment);
    if (result.changed) void sendOrderConfirmationEmail(result.order, result.order.userId);
    if (result.order.status === "cancelled") {
        return res.status(409).json({ status: 0, message: "Order expired or was cancelled. A refund has been requested." });
    }
    res.json({ status: 1, message: "Thank you for shopping! Order placed successfully" });
}

async function paymentWebhook(req, res) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw requestError(503, "Razorpay webhooks are not configured");
    if (!Buffer.isBuffer(req.body) || !validSignature(req.body, req.get("X-Razorpay-Signature"), secret)) {
        throw requestError(400, "Invalid webhook signature");
    }
    let event;
    try { event = JSON.parse(req.body.toString("utf8")); }
    catch { throw requestError(400, "Invalid webhook payload"); }
    if (["refund.created", "refund.processed", "refund.failed"].includes(event.event)) {
        await handleRefundEvent(event.payload?.refund?.entity);
    }
    const payment = event.payload?.payment?.entity;
    if (event.event === "payment.captured" && payment?.order_id &&
        await orderModel.exists({ razorpayOrderId: payment.order_id })) {
        const result = await confirmPayment(payment.order_id, payment);
        if (result.changed) void sendOrderConfirmationEmail(result.order, result.order.userId);
    }
    res.json({ status: 1 });
}

async function viewOrders(req, res) {
    const data = await orderModel.find({ userId: req.cartUserId }).sort({ createdAt: -1 });
    res.json({ status: 1, message: "Orders fetched successfully", data });
}

async function getOrderDetails(req, res) {
    const data = await orderModel.findOne({ _id: req.params.orderId, userId: req.cartUserId });
    if (!data) return res.json({ status: 0, message: "Order not found" });
    res.json({ status: 1, message: "Order details fetched successfully", data });
}

module.exports = { checkoutQuote, saveOrder, varifyPayment, paymentWebhook, viewOrders, getOrderDetails };
