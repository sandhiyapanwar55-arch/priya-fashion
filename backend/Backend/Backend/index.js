const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const uploadPath = require("./App/config/uploadPath");
let express = require("express")
const adminRoutesroutes = require("./App/Routes/adminRoutes")
const dbconnection = require("./App/config/DBconnection")
let cors=require("cors")
const webRoutes = require("./App/Routes/webRoutes")
const initializeAdmin = require("./App/config/initializeAdmin")
let App = express()
App.use(cors())

App.post("/web/order/razorpay-webhook", express.raw({ type: "application/json" }),
    require("./App/Controllers/website/orderContrller").paymentWebhook)
App.use(express.json())

App.use("/uploads/category",express.static(uploadPath("category")))
App.use("/uploads/subcategory",express.static(uploadPath("subcategory")))
App.use("/uploads/subsubcategory",express.static(uploadPath("subsubcategory")))
App.use("/uploads/product",express.static(uploadPath("product")))
App.use("/uploads/slider",express.static(uploadPath("slider")))
App.use("/uploads/whychooseus",express.static(uploadPath("whychooseus")))
App.use("/uploads/user",express.static(uploadPath("user")))
App.use("/uploads/admin", express.static(uploadPath("admin")))


App.get("/sitemap.xml", require("./App/Services/seo").sitemap)
function noIndex(req, res, next) {
    res.set("X-Robots-Tag", "noindex")
    next()
}
App.use("/admin", noIndex, adminRoutesroutes)
App.use("/web", noIndex, webRoutes)
App.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const invalid = ["ValidationError", "CastError", "MulterError"].includes(error.name);
    const status = error.code === 11000 ? 409 : invalid ? 400 : error.status || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ status: 0, message: status >= 500 ? "Internal server error" : error.message });
})
const startServer = async () => {
    await dbconnection();
    await initializeAdmin();
    const server = App.listen(process.env.PORT || 8000, () => {
        console.log(`Server is running on port ${process.env.PORT || 8000}`);
    });
    require("./App/Services/orderMaintenance").startOrderMaintenance(server);
    return server;
};

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    });
}

module.exports = { App, startServer };



// mongoose.connect(process.env.DBNAME)
//     .then((res) => {
//         console.log(res);
        


//     })
