const imageUpload = require("../../config/imageUpload");
const { requireCartUser } = require("../../Controllers/website/cartController");
let express = require("express");
const { register, login, changePassword, updateProfile, getProfile, forgotPassword, resetPassword } = require("../../Controllers/website/authController");
let authRoutes = express.Router();
const upload = imageUpload("user");

authRoutes.post("/register",register);
authRoutes.post("/login",login);
authRoutes.post("/change-password",requireCartUser,changePassword);
authRoutes.post("/update-profile",requireCartUser,upload.single("image"), updateProfile);
authRoutes.get("/get-profile", requireCartUser, getProfile);
authRoutes.post("/forgot-password", forgotPassword);
authRoutes.post("/reset-password/:id", resetPassword);

module.exports = authRoutes;
