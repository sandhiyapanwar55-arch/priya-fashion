const getAdminAccount = () => ({
    name: "priyafashion",
    email: (process.env.ADMINEMAIL || "takkgourav@gmail.com").trim().toLowerCase(),
    password: process.env.ADMINPASSWORD,
});

module.exports = getAdminAccount;
