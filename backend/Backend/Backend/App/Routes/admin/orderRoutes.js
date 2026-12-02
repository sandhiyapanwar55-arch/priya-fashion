const express = require("express");
const { viewOrders, getOrder, updateStatus, manageRefund } = require("../../Controllers/orderController");

const orderRoutes = express.Router();
orderRoutes.get("/view", viewOrders);
orderRoutes.get("/:id", getOrder);
orderRoutes.patch("/:id/status", updateStatus);

orderRoutes.post("/:id/refund", manageRefund);

module.exports = orderRoutes;
