const Order = require("../Models/orderModel");
const { transact } = require("./inventory");
const { moveOrderStock, reservationDuration } = require("./checkout");
const { submitRefund } = require("./payments");

async function expireReservations(now = new Date()) {
    const filter = {
        status: "pending", inventoryState: "reserved",
        $or: [
            { reservationExpiresAt: { $lte: now } },
            { reservationExpiresAt: null, createdAt: { $lte: new Date(+now - reservationDuration()) } },
        ],
    };
    const expired = await Order.find(filter).sort({ reservationExpiresAt: 1 }).limit(100).select("_id");
    for (const { _id } of expired) {
        await transact(async (session) => {
            const order = await Order.findOne({ _id, ...filter }).session(session);
            if (!order) return;
            await moveOrderStock(order, "release", session, undefined, "Payment reservation expired");
            order.inventoryState = "released";
            order.status = "cancelled";
            order.PaymentStatus = "cancelled";
            order.statusHistory.push({ from: "pending", to: "cancelled", reason: "Payment reservation expired" });
            await order.save({ session });
        });
    }
}

function startOrderMaintenance(server) {
    let running = false;
    async function maintain() {
        if (running) return;
        running = true;
        try {
            await expireReservations();
            if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return;
            const requests = await Order.find({ "refund.status": "requested" })
                .sort({ "refund.updatedAt": 1 }).limit(10);
            for (const order of requests) {
                try { await submitRefund(order); }
                catch {
                    await Order.updateOne({ _id: order._id, "refund.status": "requested" },
                        { $set: { "refund.updatedAt": new Date() } });
                }
            }
        } catch (error) {
            console.error("Order maintenance failed:", error.message);
        } finally {
            running = false;
        }
    }
    const timer = setInterval(maintain, 60000);
    timer.unref();
    server.once("close", () => clearInterval(timer));
}

module.exports = { expireReservations, startOrderMaintenance };
