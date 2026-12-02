const { transporter } = require("../../config/helper");
const userModel = require("../../Models/userModel");
const bcrypt = require('bcrypt');
const saltRounds = 10;
let jwt = require('jsonwebtoken');

let register = async (req, res) => {
    try {
        let { name, email, password, phone } = req.body;

        if (!email || !password) {
            return res.send({ message: "Email and password are required", status: 0 });
        }

        let normalizedEmail = email.toLowerCase().trim();
        let userName = (name && name.trim().length >= 2) ? name.trim() : (normalizedEmail.split('@')[0] || "User");
        if (userName.length < 2) userName = userName + "_user";

        let checkEmail = await userModel.findOne({ email: normalizedEmail });
        if (checkEmail) {
            return res.send({ message: "Email already exist", status: 0 });
        }

        let hashPassword = bcrypt.hashSync(password, saltRounds);

        let insertObj = {
            name: userName,
            email: normalizedEmail,
            password: hashPassword
        };
        if (phone) insertObj.phone = phone;

        let insertRes = await userModel.create(insertObj);
        let token = jwt.sign({ id: insertRes._id }, process.env.TOKENKEY);

        // Send welcome email asynchronously without blocking registration
        try {
            transporter.sendMail({
                to: normalizedEmail,
                subject: "Welcome to my website",
                text: `Welcome to my website, ${userName}! Thank you for registering with us.`,
                html: `<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Welcome to my website</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f4f7; font-family:Arial, Helvetica, sans-serif;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7; padding:24px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px; max-width:600px; background-color:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
                        <tr>
                            <td style="background-color:#0f3a69; padding:28px 32px; text-align:center;">
                                <h1 style="margin:0; color:#ffffff; font-size:22px; font-weight:bold; letter-spacing:0.3px;">Welcome to My Website</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:32px; color:#333333;">
                                <h2 style="margin:0 0 16px; color:#222222; font-size:24px; font-weight:bold;">Welcome to my website, ${userName}!</h2>
                                <p style="margin:0 0 16px; color:#555555; font-size:16px; line-height:1.6;">Thank you for registering with us. We are excited to have you on board.</p>
                                <p style="margin:0; color:#555555; font-size:16px; line-height:1.6;">You can now explore our products, services, and enjoy a smooth shopping experience.</p>
                            </td>
                        </tr>
                        <tr>
                            <td style="background-color:#fff7ed; padding:18px 32px; text-align:center;">
                                <p style="margin:0; color:#0f3a69; font-size:14px; line-height:1.5; font-weight:bold;">Thanks for joining! Welcome to my website.</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
</html>`
            }).catch(err => console.error("Welcome email error:", err.message));
        } catch (emailErr) {
            console.error("Transporter error:", emailErr.message);
        }

        res.send({
            message: "Welcome to my website",
            status: 1,
            insertRes: { ...insertRes.toObject(), password: undefined },
            token
        });

    } catch (err) {
        console.error("Registration error:", err);
        if (err.code === 11000) {
            return res.send({ message: "Email already exist", status: 0 });
        }
        res.send({ message: "Error occurred during registration", status: 0, error: err.message });
    }
};

let login = async (req, res) => {
    try {
        let { email, password } = req.body;
        if (!email || !password) {
            return res.send({ status: 0, message: "Email and password are required" });
        }
        let normalizedEmail = email.toLowerCase().trim();
        let checkEmail = await userModel.findOne({ email: normalizedEmail });
        if (!checkEmail) {
            checkEmail = await userModel.findOne({ email: new RegExp(`^${RegExp.escape(normalizedEmail)}$`, 'i') });
        }
        if (!checkEmail) {
            return res.send({ status: 0, message: "Email not found" });
        }

        if (checkEmail.suspended) return res.status(403).json({ status: 0, message: "Customer account is unavailable" });
        let dbPassword = checkEmail.password;
        let checkPassword = await bcrypt.compare(password, dbPassword);
        if (checkPassword) {
            let token = jwt.sign({ id: checkEmail._id }, process.env.TOKENKEY);

            // Send login notification email via SMTP
            try {
                transporter.sendMail({
                    to: checkEmail.email,
                    subject: "Login Successful - Priya Fashion",
                    text: `Dear ${checkEmail.name || 'User'},\n\nYou have successfully logged in to your account. Welcome to my website!\n\nThanks & Regards,\nPriya Fashion`,
                    html: `<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <title>Login Notification</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f4f7; font-family:Arial, Helvetica, sans-serif;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7; padding:24px 0;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px; max-width:600px; background-color:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
                        <tr>
                            <td style="background-color:#0f3a69; padding:24px 32px; text-align:center;">
                                <h1 style="margin:0; color:#ffffff; font-size:22px; font-weight:bold;">Priya Fashion</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:32px; color:#333333;">
                                <h2 style="margin:0 0 16px; color:#222222; font-size:20px; font-weight:bold;">Welcome, ${checkEmail.name || 'User'}!</h2>
                                <p style="margin:0 0 16px; color:#555555; font-size:15px; line-height:1.6;">You have successfully logged in to your account. Welcome to my website!</p>
                                <p style="margin:0; color:#888888; font-size:13px; line-height:1.5;">Date & Time: ${new Date().toLocaleString()}</p>
                            </td>
                        </tr>
                        <tr>
                            <td style="background-color:#f8f9fa; padding:16px 32px; text-align:center; border-top:1px solid #eeeeee;">
                                <p style="margin:0; color:#0f3a69; font-size:13px; font-weight:bold;">Thank you for visiting Priya Fashion.</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
</html>`
                }).catch(err => console.error("Login email error:", err.message));
            } catch (emailErr) {
                console.error("Transporter login error:", emailErr.message);
            }

            res.send({
                status: 1,
                message: "Welcome to my website! Login successfully",
                data: { ...checkEmail.toObject(), password: undefined },
                token
            });
        } else {
            res.send({ status: 0, message: "Password is incorrect" });
        }
    } catch (err) {
        res.send({ status: 0, message: "Login error", error: err.message });
    }
};

let changePassword = async (req, res) => {
    try {
        let { oldPassword, newPassword, confirmPassword } = req.body;
        let token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.send({ status: 0, message: "Authorization token required" });

        let decoded = jwt.verify(token, process.env.TOKENKEY);
        let { id } = decoded;
        let userData = await userModel.findOne({ _id: id });
        if (!userData) return res.send({ status: 0, message: "User not found" });

        let dbPassword = userData.password;
        let checkPassword = bcrypt.compareSync(oldPassword, dbPassword);
        if (checkPassword) {
            if (newPassword === confirmPassword) {
                let hashPassword = bcrypt.hashSync(newPassword, saltRounds);
                await userModel.updateOne(
                    { _id: id },
                    { $set: { password: hashPassword } }
                );
                res.send({ status: 1, message: "Password changed successfully" });
            } else {
                res.send({ status: 0, message: "New password and confirm Password do not match" });
            }
        } else {
            res.send({ status: 0, message: "Invalid old password" });
        }
    } catch (err) {
        res.send({ status: 0, message: "Error changing password", error: err.message });
    }
};

let updateProfile = async (req, res) => {
    try {
        let { address, phone, name } = req.body;
        let token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.send({ status: 0, message: "Authorization token required" });

        let decoded = jwt.verify(token, process.env.TOKENKEY);
        let { id } = decoded;
        let updateObj = { address, phone, name };
        if (req.file && req.file.filename) {
            updateObj['image'] = req.file.filename;
        }
        await userModel.updateOne({ _id: id }, { $set: updateObj });
        res.send({ status: 1, message: "Profile updated successfully" });
    } catch (err) {
        res.send({ status: 0, message: "Error updating profile", error: err.message });
    }
};

let getProfile = async (req, res) => {
    try {
        let token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.send({ status: 0, message: "Authorization token required" });

        let decoded = jwt.verify(token, process.env.TOKENKEY);
        let { id } = decoded;
        let userData = await userModel.findOne({ _id: id });
        if (!userData) {
            res.send({ status: 0, message: "User not found" });
        } else {
            res.send({
                status: 1,
                message: "Profile fetched successfully",
                data: { ...userData.toObject(), password: undefined },
                imagePath: process.env.USERIMAGEPATH || "http://localhost:8000/uploads/user/"
            });
        }
    } catch (error) {
        res.send({ status: 0, message: "Error fetching profile", error: error.message });
    }
};

let forgotPassword = async (req, res) => {
    try {
        let { email } = req.body;
        let emailCheck = await userModel.findOne({ email });
        if (emailCheck) {
            let resetToken = jwt.sign({ id: String(emailCheck._id), purpose: "customer-reset" }, process.env.TOKENKEY + emailCheck.password, { expiresIn: "30m" });
            await transporter.sendMail({
                to: emailCheck.email,
                subject: 'Priya Fashion | Password Reset Request',
                html: `
                    <p>Dear ${emailCheck.name},</p>
                    <p>You have requested to reset your password. Please click the link below to reset your password:</p>
                    <a href="${process.env.APPURL || 'http://localhost:3000'}/reset-password/${emailCheck._id}?token=${resetToken}">Reset Password</a>
                    <p>If you did not request a password reset, please ignore this email.</p>
                `
            });
            res.send({ message: "Password reset email sent", status: 1 });
        } else {
            res.send({ message: "Email Not Found", status: 0 });
        }
    } catch (err) {
        res.send({ message: "Error sending reset email", status: 0, error: err.message });
    }
};

let resetPassword = async (req, res) => {
    try {
        let { id } = req.params;
        let { newPassword, confirmPassword, token } = req.body || {};
        if (typeof newPassword === "string" && newPassword.length >= 8 && newPassword === confirmPassword) {
            const user = /^[a-f0-9]{24}$/i.test(id) && await userModel.findById(id);
            let claims;
            try { if (user) claims = jwt.verify(token || req.query.token, process.env.TOKENKEY + user.password); } catch { /* invalid link */ }
            if (claims?.id !== id || claims?.purpose !== "customer-reset") {
                return res.status(401).json({ status: 0, message: "Invalid or expired reset link" });
            }
            const result = await userModel.updateOne({ _id: id, password: user.password },
                { $set: { password: await bcrypt.hash(newPassword, saltRounds) } });
            if (!result.modifiedCount) return res.status(401).json({ status: 0, message: "Invalid or expired reset link" });
            res.send({ status: 1, message: "Password changed successfully" });
        } else {
            res.send({ status: 0, message: "New password and confirm Password do not match" });
        }
    } catch (err) {
        res.send({ status: 0, message: "Error resetting password", error: err.message });
    }
};

module.exports = { register, login, changePassword, updateProfile, getProfile, forgotPassword, resetPassword };
