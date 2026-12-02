const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter, once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createRequire } = require("node:module");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

process.env.ADMINEMAIL = "takkgourav@gmail.com";
process.env.ADMINPASSWORD = "23456";
process.env.SMTP_USER = process.env.ADMINEMAIL;
process.env.TOKENKEY = "admin-access-test-key";

const adminModel = require("../App/Models/adminModel");
const initializeAdmin = require("../App/config/initializeAdmin");
const { transporter } = require("../App/config/helper");
const { App } = require("../index");

function mockAdminStore(t, values) {
    let admin;
    const makeAdmin = (data) => {
        const document = new adminModel(data);
        document.save = async () => document;
        return document;
    };
    if (values) admin = makeAdmin(values);
    t.mock.method(adminModel, "create", async (data) => (admin = makeAdmin(data)));
    t.mock.method(adminModel, "findOne", (filter = {}) => {
        const result = admin && Object.entries(filter).every(([key, value]) => String(admin[key]) === String(value))
            ? admin : null;
        return {
            then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
            select() {
                const data = result?.toObject() || null;
                if (data) delete data.password;
                return Promise.resolve(data);
            },
        };
    });
    t.mock.method(transporter, "sendMail", async () => ({ messageId: "test-only" }));
    return () => admin;
}

function loadWithMocks(relativeFile, mocks) {
    const filename = path.resolve(__dirname, "..", relativeFile);
    const nativeRequire = createRequire(filename);
    const module = { exports: {} };
    const require = (name) => Object.hasOwn(mocks, name) ? mocks[name] : nativeRequire(name);
    vm.runInNewContext(fs.readFileSync(filename, "utf8"), {
        require, module, exports: module.exports, process, console, __dirname: path.dirname(filename),
    }, { filename });
    return module.exports;
}

test("startup creates or migrates the admin with the requested hashed password", async (t) => {
    for (const values of [undefined, { name: "Previous Admin", email: "previous@example.com", password: "old-hash" },
        { name: "Previous Admin", email: process.env.ADMINEMAIL, password: "old-hash" }]) {
        await t.test(values ? `existing account ${values.email}` : "new database", async (t) => {
            const storedAdmin = mockAdminStore(t, values);
            const previousId = storedAdmin()?._id.toString();
            await initializeAdmin();
            const admin = storedAdmin();
            assert.equal(admin.email, "takkgourav@gmail.com");
            assert.equal(admin.name, "priyafashion");
            assert.notEqual(admin.password, "23456");
            assert.equal(await bcrypt.compare("23456", admin.password), true);
            assert.equal(await bcrypt.compare("incorrect-password", admin.password), false);
            if (previousId) assert.equal(admin._id.toString(), previousId);
        });
    }
});

test("admin HTTP login accepts the new credentials and rejects invalid access", async (t) => {
    const storedAdmin = mockAdminStore(t, { name: "Previous Admin", email: "previous@example.com", password: "old-hash" });
    await initializeAdmin();
    const server = App.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}/admin/adminauth`;
    const login = async (body) => {
        const response = await fetch(`${base}/login`, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
        });
        return { code: response.status, data: await response.json() };
    };
    const success = await login({ email: " TAKKGOURAV@GMAIL.COM ", password: "23456" });
    assert.equal(success.data.status, 1);
    assert.equal(success.data.data.name, "priyafashion");
    assert.equal(success.data.data.password, undefined);
    assert.equal(jwt.verify(success.data.token, process.env.TOKENKEY).email, process.env.ADMINEMAIL);

    for (const body of [
        { email: process.env.ADMINEMAIL, password: "wrong-password" },
        { email: "previous@example.com", password: "23456" },
        {}, { email: { $ne: null }, password: "23456" },
    ]) {
        const result = await login(body);
        assert.equal(result.data.status, 0);
        assert.equal(result.data.token, undefined);
    }

    for (const [token, expectedStatus] of [
        [success.data.token, 1],
        [jwt.sign({ id: storedAdmin()._id }, process.env.TOKENKEY), 0],
        ["invalid-token", 0], ["", 0],
    ]) {
        const response = await fetch(`${base}/get-profile`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const profile = await response.json();
        assert.equal(profile.status, expectedStatus);
        if (expectedStatus) assert.equal(profile.data.password, undefined);
    }
    assert.equal(transporter.sendMail.mock.calls.length, 1);
});

test("server waits for account migration and stays closed when migration fails", async (t) => {
    const calls = [];
    const server = loadWithMocks("index.js", {
        "./App/config/DBconnection": async () => { calls.push("database"); },
        "./App/config/initializeAdmin": async () => { calls.push("admin"); },
    });
    const listener = new EventEmitter();
    t.after(() => listener.emit("close"));
    t.mock.method(server.App, "listen", () => { calls.push("listen"); return listener; });
    await server.startServer();
    assert.deepEqual(calls, ["database", "admin", "listen"]);

    const failed = loadWithMocks("index.js", {
        "./App/config/DBconnection": async () => {},
        "./App/config/initializeAdmin": async () => { throw new Error("account sync failed"); },
    });
    t.mock.method(failed.App, "listen", () => assert.fail("server must not open before credentials are synced"));
    await assert.rejects(failed.startServer(), /account sync failed/);
});

test("existing footer contact email migrates to the requested email", async () => {
    let saved = false;
    const footer = { email: "previous@example.com", copyrightText: "All Rights Reserved By JGB Powder", save: async () => { saved = true; } };
    const query = {
        populate() { return this; }, sort() { return this; }, limit: async () => [],
    };
    const { getFooterData } = loadWithMocks("App/Controllers/website/footerController.js", {
        "../../Models/footerModel": { findOne: async () => footer },
        "../../Models/productModel": { find: () => query },
    });
    let result;
    const response = { status() { return this; }, json(data) { result = data; } };
    await getFooterData({}, response);
    assert.equal(result.success, true);
    assert.equal(result.footer.email, "takkgourav@gmail.com");
    assert.equal(saved, true);
});
