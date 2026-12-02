const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const adminModel = require("../Models/adminModel");
const getAdminAccount = require("./adminAccount");

module.exports = async function requireAdmin(req, res, next) {
    let claims;
    try {
        const token = /^Bearer (\S+)$/i.exec(req.get("authorization") || "")?.[1];
        claims = jwt.verify(token, process.env.TOKENKEY);
    } catch {
        return res.status(401).json({ status: 0, message: "Please log in again" });
    }

    if (claims.purpose !== "admin" || claims.email !== getAdminAccount().email ||
        !mongoose.isObjectIdOrHexString(claims.id)) {
        return res.status(401).json({ status: 0, message: "Please log in again" });
    }

    const admin = await adminModel.findOne({ _id: claims.id, email: claims.email }).select("sessionVersion");
    if (!admin || (admin.sessionVersion || 0) !== (claims.version || 0)) {
        return res.status(401).json({ status: 0, message: "Please log in again" });
    }
    req.adminId = claims.id;
    next();
};
