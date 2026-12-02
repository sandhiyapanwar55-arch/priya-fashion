const bcrypt = require("bcrypt");
const adminModel = require("../Models/adminModel");
const getAdminAccount = require("./adminAccount");

const initializeAdmin = async () => {
    const account = getAdminAccount();
    const admin = await adminModel.findOne({ email: account.email })
        || await adminModel.findOne();
    if (admin && admin.email === account.email && /^[$]2[aby][$]\d{2}[$][./A-Za-z0-9]{53}$/.test(admin.password)) return;
    if (!account.password) throw new Error("ADMINPASSWORD is required to initialize the admin account");
    const password = await bcrypt.hash(account.password, 10);

    if (admin) {
        admin.name = account.name;
        admin.email = account.email;
        admin.password = password;
        await admin.save();
    } else {
        await adminModel.create({ ...account, password });
    }

    console.log("Admin account synced for email:", account.email);
};

module.exports = initializeAdmin;
