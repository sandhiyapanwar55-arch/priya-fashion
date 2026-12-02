const bcrypt = require('bcrypt');
let jwt = require("jsonwebtoken");
const { transporter } = require('../config/helper');
const adminModel = require('../Models/adminModel');
const getAdminAccount = require('../config/adminAccount');
const saltRounds = 10;


let login = async (req, res) => {
    try {
    let { email, password } = req.body || {}
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        return res.status(400).send({ status: 0, message: "Email and password are required" });
    }
    email = email.trim().toLowerCase();
    if (email !== getAdminAccount().email) {
        return res.send({ status: 0, message: "Email or password is incorrect" });
    }
    let checkEmailInDB = await adminModel.findOne({ email: email })
    if (checkEmailInDB) {
        let dbPassword = checkEmailInDB.password
        let checkPassword = await bcrypt.compare(password, dbPassword)
        if (checkPassword) {
            let token = jwt.sign({ id: checkEmailInDB._id, email: checkEmailInDB.email, purpose: "admin", version: checkEmailInDB.sessionVersion || 0 }, process.env.TOKENKEY, { expiresIn: "1d" });

            // Send admin login notification email
            try {
                transporter.sendMail({
                    to: checkEmailInDB.email,
                    subject: "Admin Login Notification - Priya Fashion",
                    text: `Hello ${checkEmailInDB.name || 'Admin'},\n\nYou have successfully logged in to the Admin Panel.\n\nDate & Time: ${new Date().toLocaleString()}\n\nThanks & Regards,\nPriya Fashion`,
                    html: `<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <title>Admin Login Notification</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f4f7; font-family:Arial, Helvetica, sans-serif;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7; padding:24px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px; max-width:600px; background-color:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
                        <tr>
                            <td style="background-color:#0f3a69; padding:24px 32px; text-align:center;">
                                <h1 style="margin:0; color:#ffffff; font-size:22px; font-weight:bold;">Priya Fashion Admin Panel</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:32px; color:#333333;">
                                <h2 style="margin:0 0 16px; color:#222222; font-size:20px; font-weight:bold;">Admin Login Successful</h2>
                                <p style="margin:0 0 16px; color:#555555; font-size:15px; line-height:1.6;">You have successfully logged in to the Admin Panel.</p>
                                <p style="margin:0; color:#888888; font-size:13px; line-height:1.5;">Date & Time: ${new Date().toLocaleString()}</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
</html>`
                }).catch(err => console.error("Admin login email error:", err.message));
            } catch (emailErr) {
                console.error("Transporter admin login error:", emailErr.message);
            }

            const adminData = checkEmailInDB.toObject();
            delete adminData.password;
            res.send({
                status: 1, message: "Login successfully",
                data: adminData, token
            })
        } else {
            res.send({ status: 0, message: "Password is incorrect" })
        }

    }
    else {
        res.send({ status: 0, message: "Email not found" })
    }
    } catch (error) {
        console.error("Admin login error:", error.message);
        res.status(500).send({ status: 0, message: "Unable to log in. Please try again." });
    }
}

let adforgotPassword=async(req,res)=>{
    let {email} =req.body
    let emailCheck=await adminModel.findOne({email})
    if(emailCheck){
        let resetToken = jwt.sign({ id: emailCheck._id.toString(), purpose: "admin-reset" }, process.env.TOKENKEY + emailCheck.password, { expiresIn: "30m" })
        let adminAppUrl = process.env.ADMINAPPURL || process.env.APPURL;
        await transporter.sendMail({
            to: emailCheck.email,
            subject: 'Priya Fashion | Password Reset Request',
            html: `
                <p>Dear ${emailCheck.name || 'Admin'},</p>
                <p>You have requested to reset your password. Please click the link below to reset your password:</p>
                <a href="${adminAppUrl}/reset-password/${emailCheck._id}?token=${resetToken}">Reset Password</a>
                <p>If you did not request a password reset, please ignore this email.</p>
            `
        })
        res.send({ message: "Password reset email sent", status: 1 })

    }
    else{
         res.send({ message: "Email Not Found", status: 0 })
        
    }
}

let adresetPassword = async (req, res) => {
    const { id } = req.params;
    const { newPassword, confirmPassword, token } = req.body || {};
    if (typeof newPassword !== "string" || newPassword.length < 8 || Buffer.byteLength(newPassword) > 72 || newPassword !== confirmPassword) {
        return res.status(400).json({ status: 0, message: "Enter matching passwords" });
    }
    const invalidLink = () => res.status(401).json({ status: 0, message: "Invalid or expired reset link" });
    if (!/^[a-f0-9]{24}$/i.test(id) || !token) return invalidLink();
    const admin = await adminModel.findOne({ _id: id, email: getAdminAccount().email });
    if (!admin) return invalidLink();

    let claims;
    try {
        claims = jwt.verify(token, process.env.TOKENKEY + admin.password);
    } catch {
        return invalidLink();
    }
    if (claims.purpose !== "admin-reset" || claims.id !== id) return invalidLink();

    const password = await bcrypt.hash(newPassword, saltRounds);
    const result = await adminModel.updateOne({ _id: id, password: admin.password }, { $set: { password }, $inc: { sessionVersion: 1 } });
    if (!result.modifiedCount) return invalidLink();
    res.json({ status: 1, message: "Password changed successfully" });
};

    let adupdateProfile = async (req, res) => {
        try {
        let { address, phone, name, email, mapUrl, facebook, instagram, youtube } = req.body
        let token = req.headers.authorization?.split(" ")[1]
        let decoded = jwt.verify(token, process.env.TOKENKEY);
        if (decoded.email !== getAdminAccount().email) {
            return res.status(401).send({ status: 0, message: "Please log in again" });
        }
        if (email !== undefined && (typeof email !== "string" || email.trim().toLowerCase() !== getAdminAccount().email)) {
            return res.status(400).send({ status: 0, message: "Use the configured admin email" });
        }
        let { id } = decoded
        let updateObj = {
            address,
            phone,
            name,
            email: getAdminAccount().email,
            mapUrl,
            facebook,
            instagram,
            youtube
        }
        if (req.file) {
            if (req.file.filename) {
                updateObj['image'] = req.file.filename
            }
        }
        await adminModel.updateOne(
            { _id: id, email: getAdminAccount().email },
            {
                $set: updateObj,
            }
        )
        res.send({ status: 1, message: "Profile updated successfully" })
        } catch (error) {
            res.status(error.name === "JsonWebTokenError" || error.name === "TokenExpiredError" ? 401 : 500)
                .send({ status: 0, message: "Unable to update profile" });
        }
    
    }
    let adgetProfile =async(req,res)=>{
        try {
        let token = req.headers.authorization?.split(" ")[1]
        let decoded = jwt.verify(token, process.env.TOKENKEY);
        if (decoded.email !== getAdminAccount().email) {
            return res.status(401).send({ status: 0, message: "Please log in again" });
        }
        let { id } = decoded
        let adminData = await adminModel.findOne({ _id: id, email: getAdminAccount().email }).select("-password")
        if (!adminData) {
            res.send({ status: 0, message: "User not found" })
        } else {
            res.send({ status: 1,
                 message: "Profile fetched successfully",
                  data: adminData,imagePath:process.env.ADMINIMAGEPATH || "http://localhost:8000/uploads/admin/" })
        }
    } catch (error) {
        res.send({ status: 0, message: "Error fetching profile", error: error.message })
    }
    }
module.exports = { login,adforgotPassword,adresetPassword,adgetProfile,adupdateProfile }


