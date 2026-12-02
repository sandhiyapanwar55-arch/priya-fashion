const imageUpload = require("../../config/imageUpload");
let express = require('express');
const { login, adforgotPassword, adresetPassword, adgetProfile, adupdateProfile } = require('../../Controllers/adminController');
let adminAuthRoutes = express.Router();

const upload = imageUpload("admin");
const rateLimit = require("../../config/rateLimitAdminAuth");



adminAuthRoutes.post("/login",rateLimit,login);
adminAuthRoutes.post("/forgotpassword", rateLimit, adforgotPassword);
adminAuthRoutes.post("/resetpassword/:id", rateLimit, adresetPassword);
adminAuthRoutes.use(require("../../config/requireAdmin"));
adminAuthRoutes.post("/update-profile",upload.single("image"), adupdateProfile);
adminAuthRoutes.get("/get-profile", adgetProfile);
module.exports = adminAuthRoutes;