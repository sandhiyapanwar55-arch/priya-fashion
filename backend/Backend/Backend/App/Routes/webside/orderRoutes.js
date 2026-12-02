let express=require("express")
const { checkoutQuote, saveOrder, varifyPayment, viewOrders, getOrderDetails } = require("../../Controllers/website/orderContrller")
let orderRoutes=express.Router()
orderRoutes.use(require("../../Controllers/website/cartController").requireCartUser)
orderRoutes.post('/quote', checkoutQuote)
orderRoutes.post('/save-order',saveOrder)
orderRoutes.post('/verify-order', varifyPayment)
orderRoutes.get("/get-orders", viewOrders);
orderRoutes.get("/get-order/:orderId", getOrderDetails);
module.exports=orderRoutes