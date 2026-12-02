const test = require("node:test");
const assert = require("node:assert/strict");
const { createHmac, randomUUID } = require("node:crypto");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

test("catalog, media, admin authorization, cart, COD and dashboard over HTTP", {
    skip: process.env.TEST_LOCAL_MONGO !== "1",
}, async (t) => {
    const database = "saree_test_" + randomUUID().replaceAll("-", "");
    const uploads = await fs.mkdtemp(path.join(os.tmpdir(), "saree-test-"));
    process.env.UPLOAD_ROOT = uploads;
    process.env.STOREFRONT_ORIGIN = "https://store.example.test";
    process.env.STOREFRONT_PRODUCT_PATH = "/sarees/:slug";
    process.env.STOREFRONT_CATEGORY_PATH = "/collections/:slug";
    process.env.PRODUCTIMAGEPATH = "https://media.example.test/uploads/product/";
    process.env.TOKENKEY = randomUUID();
    process.env.ADMINEMAIL = "admin@example.test";
    process.env.ADMINPASSWORD = randomUUID();
    process.env.RAZORPAY_KEY_SECRET = randomUUID();
    process.env.RAZORPAY_WEBHOOK_SECRET = randomUUID();
    await mongoose.connect(process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27187/?replicaSet=sareeTest", { dbName: database, serverSelectionTimeoutMS: 5000 });
    t.after(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
        await fs.rm(uploads, { recursive: true, force: true });
    });

    const { App } = require("../index");
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
    await require("../App/config/initializeAdmin")();
    const { transporter } = require("../App/config/helper");
    t.mock.method(transporter, "sendMail", async () => ({}));
    const server = App.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => server.once("listening", resolve).once("error", reject));
    t.after(() => server.close());
    const base = "http://127.0.0.1:" + server.address().port;

    async function request(url, method = "GET", body, token, extraHeaders = {}) {
        const headers = { ...extraHeaders, ...(token ? { Authorization: "Bearer " + token } : {}) };
        if (body && !(body instanceof FormData)) {
            headers["Content-Type"] = "application/json";
            body = JSON.stringify(body);
        }
        const response = await fetch(base + url, { method, headers, body });
        return { code: response.status, body: await response.json() };
    }

    const login = await request("/admin/adminauth/login", "POST", {
        email: process.env.ADMINEMAIL, password: process.env.ADMINPASSWORD,
    });
    const admin = login.body.token;
    assert.ok(admin);
    for (const path of ["color/view", "material/view", "faq/view", "country/view", "enquiry/view",
        "slider/view", "whychooseus/view", "product/parent", "product/colors", "product/materials"]) {
        const route = await request("/admin/" + path, "GET", null, admin);
        assert.equal(route.code, 200, path);
        assert.ok(route.body.status === 1 || route.body.status === true, path);
    }
    assert.equal((await request("/admin/order/view")).code, 401);
    const Customer = require("../App/Models/userModel");
    const registration = await request("/web/auth/register", "POST", {
        name: "New Customer", email: "new@example.test", password: "integration-password",
    });
    assert.equal(registration.body.status, 1);
    assert.equal(registration.body.insertRes.password, undefined);
    assert.ok((await request("/web/auth/login", "POST", {
        email: "new@example.test", password: "integration-password",
    })).body.token);
    assert.ok(await Customer.exists({ email: "new@example.test" }));

    const enquiry = await request("/web/contact/enquiry-save", "POST", {
        name: "New Customer", email: "new@example.test", phone: "1234567890", message: "Delivery question",
    });
    assert.equal(enquiry.body.status, true);
    assert.ok(await require("../App/Models/contactEnquiryModel").exists({ _id: enquiry.body.contectRes._id }));

    const newsletters = require("../App/Models/newsletterSubscriptionModel");
    assert.equal((await request("/web/home/subscribe", "POST", { email: "invalid" })).code, 400);
    const subscriptions = await Promise.all(["News@example.test", " news@example.test "].map(email =>
        request("/web/home/subscribe", "POST", { email })
    ));
    assert.ok(subscriptions.every(result => result.code === 200 && result.body.status));
    assert.equal(await newsletters.countDocuments({ email: "news@example.test" }), 1);

    const password = await require("bcrypt").hash(randomUUID(), 10);
    const buyer = await Customer.create({ name: "Integration Buyer", email: "buyer@example.test", password });
    const secondBuyer = await Customer.create({ name: "Second Buyer", email: "second@example.test", password });
    const customerId = buyer._id;
    const customer = jwt.sign({ id: customerId }, process.env.TOKENKEY);
    const anotherCustomer = jwt.sign({ id: secondBuyer._id }, process.env.TOKENKEY);
    assert.equal((await request("/admin/customers", "GET", null, customer)).code, 401);
    const customers = (await request("/admin/customers?search=integration", "GET", null, admin)).body;
    assert.equal(customers.total, 1);
    assert.equal(customers.data[0].password, undefined);
    assert.equal((await request("/admin/customers/" + customerId + "/status", "PATCH", { suspended: true }, admin)).code, 200);
    assert.equal((await request("/web/cart/view-cart", "GET", null, customer)).code, 403);
    assert.equal((await request("/admin/customers/" + customerId + "/status", "PATCH", { suspended: false }, admin)).code, 200);
    assert.equal((await request("/web/auth/reset-password/" + customerId, "POST",
        { newPassword: "new-secret", confirmPassword: "new-secret" })).code, 401);
    const terms = (await request("/admin/terms", "POST", { title: "Store terms", description: "Test policy" }, admin)).body.data;
    assert.ok(terms._id);
    assert.equal((await request("/admin/terms", "GET", null, admin)).body.data.length, 1);
    assert.equal((await request("/admin/terms/" + terms._id, "PUT", { title: "Updated terms", description: "Test policy" }, admin)).body.data.title, "Updated terms");
    assert.equal((await request("/admin/terms/" + terms._id, "DELETE", null, admin)).code, 200);
    assert.equal((await request("/admin/product/view", "GET", null, customer)).code, 401);
    assert.equal((await request("/admin/adminauth/resetpassword/" + login.body.data._id, "POST",
        { newPassword: "example-password", confirmPassword: "example-password" })).code, 401);

    const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4tcAAAAASUVORK5CYII=", "base64");
    function multipart(fields, withImage = true) {
        const form = new FormData();
        for (const [key, value] of Object.entries(fields)) form.set(key, value);
        if (withImage) form.set("image", new Blob([image], { type: "image/png" }), "saree.png");
        return form;
    }

    const videoUrl = "https://media.example.test/silk.mp4";
    const category = (await request("/admin/category/create", "POST", multipart({ name: "Silk Sarees", order: "1", videoUrl }), admin)).body.categoryRes;
    assert.ok(category?._id);
    assert.equal(category.videoUrl, videoUrl);
    assert.equal((await request("/admin/category/update/" + category._id, "PUT",
        multipart({ name: "Silk Sarees", order: "2" }), admin)).body.status, 1);
    const updatedCategory = (await request("/admin/category/get-detail/" + category._id, "PUT", null, admin)).body.data;
    assert.equal(updatedCategory.order, 2);
    assert.equal(updatedCategory.videoUrl, videoUrl);
    assert.notEqual(updatedCategory.image, category.image);
    assert.equal((await request("/admin/category/view", "GET", null, admin)).body.data.length, 1);
    const upload = multipart({
        name: "Banarasi Silk Saree", seoTitle: "Banarasi Silk Saree Online", seoDescription: "Handloom Banarasi silk saree.", parentCategory: category._id, price: "1500", salePrice: "1200", readyToShip: "true",
    });
    upload.append("gallery", new Blob([image], { type: "image/png" }), "pallu.png");
    const sub = (await request("/admin/subcategory/create", "POST", multipart({
        name: "Handloom", parentCategory: category._id, slug: "handloom", order: "1",
    }), admin)).body.subcategoryRes;
    assert.ok(sub?._id);
    assert.equal((await request("/admin/subcategory/update/" + sub._id, "PUT", multipart({
        name: "Handloom silk", parentCategory: category._id, slug: "handloom", order: "2",
    }), admin)).body.status, 1);
    assert.equal((await request("/admin/subcategory/view", "GET", null, admin)).body.data.length, 1);
    const leaf = (await request("/admin/subsubcategory/create", "POST", multipart({
        name: "Banarasi", parentCategory: category._id, subCategory: sub._id, slug: "banarasi", order: "1",
    }), admin)).body.subsubcategoryRes;
    assert.ok(leaf?._id);
    assert.equal((await request("/admin/subsubcategory/update/" + leaf._id, "PUT", multipart({
        name: "Banarasi silk", parentCategory: category._id, subCategory: sub._id, slug: "banarasi", order: "2",
    }), admin)).body.status, 1);
    assert.equal((await request("/admin/subsubcategory/view", "GET", null, admin)).body.data.length, 1);
    const menu = (await request("/web/mega-menu")).body.data[0];
    assert.equal(menu.image, updatedCategory.image);
    assert.equal(menu.videoUrl, videoUrl);
    const menuChild = menu.subcategories[0];
    const menuLeaf = menuChild.subSubcategories[0];
    assert.equal(menuChild.name, "Handloom silk");
    assert.equal(menuLeaf.name, "Banarasi silk");
    assert.equal((await request("/admin/subcategory/get-detail/" + sub._id, "PUT", null, admin)).body.data.image, menuChild.image);
    assert.equal((await request("/admin/subsubcategory/get-detail/" + leaf._id, "PUT", null, admin)).body.data.image, menuLeaf.image);
    for (const [folder, filename] of [["category", menu.image], ["subcategory", menuChild.image], ["subsubcategory", menuLeaf.image]]) {
        const photo = await fetch(`${base}/uploads/${folder}/${encodeURIComponent(filename)}`);
        assert.equal(photo.status, 200);
        assert.deepEqual(Buffer.from(await photo.arrayBuffer()), image);
    }
    const leafUrl = `/web/category-products/${menuLeaf.slug}?level=subsubcategory&id=${leaf._id}`;
    const leafPage = (await request(leafUrl)).body;
    assert.deepEqual(leafPage.ancestors.map((entry) => entry._id), [category._id, sub._id]);
    assert.equal(leafPage.category.image, menuLeaf.image);
    const parentUrl = `/web/category-products/${category.slug}?level=parentCategory&id=${category._id}`;
    const parentPage = (await request(parentUrl)).body;
    assert.equal(parentPage.children[0]._id, sub._id);
    assert.equal(parentPage.category.videoUrl, videoUrl);
    assert.equal((await request("/admin/category/update/" + category._id, "PUT",
        multipart({ name: "Silk Sarees", order: "2", videoUrl: "http://media.example.test/silk.mp4" }, false), admin)).code, 400);
    assert.equal((await request("/admin/category/update/" + category._id, "PUT",
        multipart({ name: "Silk Sarees", order: "2", videoUrl: "" }, false), admin)).body.status, 1);
    assert.equal((await request(parentUrl)).body.category.videoUrl, "");
    assert.equal((await request("/admin/category/changestatus", "POST", { ids: [category._id] }, admin)).body.status, 1);
    assert.deepEqual((await request("/web/mega-menu")).body.data, []);
    assert.equal((await request(leafUrl)).code, 404);
    assert.equal((await request("/admin/category/changestatus", "POST", { ids: [category._id] }, admin)).body.status, 1);
    assert.equal((await request("/admin/category/delete/" + category._id, "DELETE", null, admin)).code, 409);
    assert.equal((await request("/admin/subsubcategory/delete/" + leaf._id, "DELETE", null, admin)).body.delRes.deletedCount, 1);
    assert.equal((await request("/admin/subcategory/delete/" + sub._id, "DELETE", null, admin)).body.delRes.deletedCount, 1);
    const product = (await request("/admin/product/create", "POST", upload, admin)).body.productRes;
    assert.equal(product.gallery.length, 1);
    const invalidUpload = multipart({ name: "Invalid file" }, false);
    invalidUpload.set("image", new Blob(["invalid"], { type: "text/html" }), "bad.html");
    assert.equal((await request("/admin/product/create", "POST", invalidUpload, admin)).code, 400);
    assert.equal(product.salePrice, 1200);
    const media = await fetch(base + "/uploads/product/" + product.image);
    assert.equal(media.status, 200);
    assert.deepEqual(Buffer.from(await media.arrayBuffer()), image);
    const route = "/admin/product/update/" + product._id;
    assert.equal((await request(route, "PUT", { name: product.name, price: -1 }, admin)).code, 400);
    assert.equal((await request(route, "PUT", { name: product.name, price: 1600 }, admin)).body.status, 1);
    const detail = (await request("/admin/product/details/" + product._id, "GET", null, admin)).body.data;
    assert.equal(detail.image, product.image);
    assert.equal(detail.price, 1600);
    assert.equal((await request("/admin/product/view", "GET", null, admin)).body.data.length, 1);
    for (const url of ["/web/ready-to-ship", "/web/products/ready-to-ship", "/web/products/search?search=Banarasi",
        "/web/category-products/" + category.slug]) {
        assert.equal((await request(url)).body.products[0]._id, product._id, url);
    }
    const productPath = "/web/products/" + product.slug;
    const publicDetail = (await request(productPath)).body.product;
    assert.equal(publicDetail._id, product._id);
    assert.equal(publicDetail.seo.title, "Banarasi Silk Saree Online");
    assert.equal(publicDetail.seo.canonicalUrl, "https://store.example.test/sarees/" + product.slug);
    assert.equal(publicDetail.seo.structuredData.offers.price, 1200);
    assert.equal(publicDetail.seo.structuredData.offers.availability, "https://schema.org/OutOfStock");
    assert.equal((await fetch(base + productPath)).headers.get("X-Robots-Tag"), "noindex");
    assert.equal((await request("/web/products/search?search=%5B")).body.count, 0);
    assert.equal((await request("/admin/product/view?name=%5B", "GET", null, admin)).body.data.length, 0);
    const sitemapResponse = await fetch(base + "/sitemap.xml");
    assert.equal(sitemapResponse.status, 200);
    assert.match(sitemapResponse.headers.get("Content-Type"), /application\/xml/);
    const sitemap = await sitemapResponse.text();
    assert.ok(sitemap.includes("<loc>https://store.example.test/sarees/" + product.slug + "</loc>"));
    assert.ok(sitemap.includes("<loc>https://store.example.test/collections/" + category.slug + "</loc>"));
    assert.equal((await request("/web/category-products/" + category.slug)).body.seo.title, category.name);
    assert.equal((await request(route, "PUT", { name: "Banarasi Silk Saree - updated" }, admin)).body.status, 1);
    assert.equal((await request(productPath)).body.product.slug, product.slug);
    assert.equal((await request("/web/mega-menu")).code, 200);

    assert.equal((await request("/admin/inventory")).code, 401);
    assert.equal((await request("/web/cart/add-to-cart", "POST",
        { productId: product._id, qty: 1 }, customer)).code, 409);
    const sku = "BANARASI-RED";
    const inventory = (await request("/admin/inventory", "POST", { productId: product._id, sku, label: "Red" }, admin)).body.data;
    assert.equal(inventory.onHand, 0);
    assert.equal((await request("/admin/inventory", "POST", { productId: product._id, sku }, admin)).code, 409);
    const adjust = (quantity) => request("/admin/inventory/" + sku + "/adjust", "POST", { quantity, reason: "Stock count" }, admin);
    assert.equal((await adjust(2)).body.data.onHand, 2);
    const inStock = (await request(productPath)).body.product;
    assert.equal(inStock.variants[0].sku, sku);
    assert.equal(inStock.seo.structuredData.offers.availability, "https://schema.org/InStock");
    assert.equal((await adjust(-3)).code, 409);
    const coupon = (await request("/admin/coupons", "POST",
        { code: "SAREE10", type: "percentage", value: 10 }, admin)).body.data;
    assert.ok(coupon._id);
    assert.equal((await request("/admin/coupons", "GET", null, admin)).body.data.length, 1);
    process.env.SHIPPING_FLAT_PAISE = "1000";
    process.env.CHECKOUT_TAX_BPS = "500";
    const quoted = (await request("/web/order/quote", "POST",
        { items: [{ productId: product._id, qty: 1 }], couponCode: "saree10", totalAmount: 1 }, customer)).body.data;
    assert.deepEqual([quoted.subtotalPaise, quoted.discountPaise, quoted.shippingPaise, quoted.taxPaise, quoted.totalPaise],
        [120000, 12000, 1000, 5450, 114450]);
    delete process.env.SHIPPING_FLAT_PAISE;
    delete process.env.CHECKOUT_TAX_BPS;
    assert.equal((await request("/admin/coupons/" + coupon._id, "PUT",
        { code: coupon.code, type: coupon.type, value: coupon.value, active: false }, admin)).body.data.active, false);
    assert.equal((await request("/web/order/quote", "POST",
        { items: [{ productId: product._id, qty: 1 }], couponCode: coupon.code }, customer)).code, 400);
    const cart = (await request("/web/cart/add-to-cart", "POST",
        { name: product.name, productId: product._id, price: 1200, qty: 1 }, customer)).body.data;
    assert.equal((await request("/web/cart/change-qty/" + cart._id, "PUT", { qty: 2 }, anotherCustomer)).code, 404);
    assert.equal((await request("/web/cart/change-qty/" + cart._id, "PUT", { qty: 2 }, customer)).body.status, 1);
    assert.equal((await request("/web/order/verify-order", "POST", {}, customer)).code, 400);
    const checkout = { paymentMethod: "cod", items: [{ ...cart, qty: 2, price: 1 }], totalAmount: 1 };
    const checkoutHeaders = { "Idempotency-Key": randomUUID() };
    const placed = await request("/web/order/save-order", "POST", checkout, customer, checkoutHeaders);
    assert.equal(placed.code, 200, JSON.stringify(placed.body));
    const order = placed.body.orderData;
    assert.equal(order.totalAmount, 2400);
    assert.equal(order.items[0].sku, sku);
    const retry = await request("/web/order/save-order", "POST", checkout, customer, checkoutHeaders);
    assert.equal(retry.body.orderData._id, order._id);
    assert.equal((await request("/web/order/save-order", "POST", checkout, anotherCustomer)).code, 409);
    assert.equal((await request("/admin/inventory", "GET", null, admin)).body.data[0].onHand, 0);
    assert.equal(order.status, "processing");
    assert.equal((await request("/web/order/get-orders", "GET", null, customer)).body.status, 1);
    assert.equal((await request("/admin/order/view", "GET", null, admin)).body.data[0]._id, order._id);
    const dashboard = (await request("/admin/dashboard", "GET", null, admin)).body.data;
    assert.deepEqual([dashboard.products, dashboard.categories, dashboard.orders, dashboard.customers,
        dashboard.lowStock, dashboard.pendingFulfillment], [1, 1, 1, 3, 1, 1]);
    assert.equal((await request("/admin/customers/" + customerId, "GET", null, admin)).body.data.orders.length, 1);
    assert.equal((await request("/admin/order/" + order._id + "/status", "PATCH", { status: "delivered" }, admin)).code, 409);
    const cancelled = await request("/admin/order/" + order._id + "/status", "PATCH",
        { status: "cancelled", reason: "Customer requested cancellation" }, admin);
    assert.equal(cancelled.body.data.status, "cancelled");
    const detailOrder = (await request("/admin/order/" + order._id, "GET", null, admin)).body.data;
    assert.equal(detailOrder.statusHistory.length, 2);
    assert.deepEqual(detailOrder.movements.map((movement) => movement.type), ["sale", "restock"]);
    assert.equal((await request("/admin/inventory", "GET", null, admin)).body.data[0].onHand, 2);
    const competing = await Promise.all([customer, anotherCustomer].map((token) =>
        request("/web/order/save-order", "POST", checkout, token)));
    assert.deepEqual(competing.map(({ code }) => code).sort(), [200, 409]);

    assert.equal((await adjust(1)).body.data.onHand, 1);
    const { prepareCheckout, createOrder } = require("../App/Services/checkout");
    const online = { paymentMethod: "online", items: [{ productId: product._id, sku, qty: 1 }] };
    const gatewayOrderId = "order_" + randomUUID();
    const reservedOrder = await createOrder({
        id: new mongoose.Types.ObjectId(), userId: customerId, body: online,
        checkout: await prepareCheckout(customerId, online), providerOrder: { id: gatewayOrderId, amount: 120000 },
    });
    const beforeCapture = (await request("/admin/inventory", "GET", null, admin)).body.data[0];
    assert.deepEqual([beforeCapture.onHand, beforeCapture.reserved], [1, 1]);
    assert.equal((await request("/web/order/save-order", "POST", { ...checkout, items: online.items }, anotherCustomer)).code, 409);

    const payload = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: {
        id: "pay_" + randomUUID(), order_id: gatewayOrderId, status: "captured", currency: "INR", amount: 120000,
    } } } });
    const signature = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(payload).digest("hex");
    const webhook = (signed) => fetch(base + "/web/order/razorpay-webhook", {
        method: "POST", body: payload, headers: { "Content-Type": "application/json", "X-Razorpay-Signature": signed },
    });
    assert.equal((await webhook("0".repeat(64))).status, 400);
    assert.equal((await webhook(signature)).status, 200);
    assert.equal((await webhook(signature)).status, 200);
    const captured = (await request("/admin/order/" + reservedOrder._id, "GET", null, admin)).body.data;
    assert.equal(captured.PaymentStatus, "success");
    assert.deepEqual(captured.movements.map(({ type }) => type), ["reservation", "sale"]);
    const afterCapture = (await request("/admin/inventory", "GET", null, admin)).body.data[0];
    assert.deepEqual([afterCapture.onHand, afterCapture.reserved], [0, 0]);

    assert.equal((await adjust(1)).body.data.onHand, 1);
    const expiringId = new mongoose.Types.ObjectId();
    const lateProviderId = "order_" + randomUUID();
    await createOrder({ id: expiringId, userId: customerId, body: online,
        checkout: await prepareCheckout(customerId, online), providerOrder: { id: lateProviderId, amount: 120000 } });
    const Order = require("../App/Models/orderModel");
    await Order.updateOne({ _id: expiringId }, { $set: { reservationExpiresAt: new Date(Date.now() - 1000) } });
    const { expireReservations } = require("../App/Services/orderMaintenance");
    await expireReservations();
    await expireReservations();
    assert.equal((await Order.findById(expiringId)).inventoryState, "released");
    const latePayment = "pay_" + randomUUID();
    async function sendEvent(event) {
        const content = JSON.stringify(event);
        const signed = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(content).digest("hex");
        return fetch(base + "/web/order/razorpay-webhook", { method: "POST", body: content,
            headers: { "Content-Type": "application/json", "X-Razorpay-Signature": signed } });
    }
    const lateEvent = { event: "payment.captured", payload: { payment: { entity: {
        id: latePayment, order_id: lateProviderId, status: "captured", currency: "INR", amount: 120000,
    } } } };
    assert.equal((await sendEvent(lateEvent)).status, 200);
    assert.equal((await sendEvent(lateEvent)).status, 200);
    assert.equal((await Order.findById(expiringId)).refund.status, "requested");
    const refundEvent = { event: "refund.processed", payload: { refund: { entity: {
        id: "rfnd_" + randomUUID(), receipt: String(expiringId), payment_id: latePayment, amount: 120000, status: "processed",
    } } } };
    assert.equal((await sendEvent(refundEvent)).status, 200);
    assert.equal((await sendEvent(refundEvent)).status, 200);
    assert.equal((await Order.findById(expiringId)).PaymentStatus, "refunded");
    const expiredDetails = (await request("/admin/order/" + expiringId, "GET", null, admin)).body.data;
    assert.deepEqual(expiredDetails.movements.map((movement) => movement.type), ["reservation", "release"]);
    assert.equal((await request("/admin/inventory/" + sku, "PATCH", { label: "Red", active: false }, admin)).code, 200);
    assert.equal((await request("/web/order/quote", "POST", online, customer)).code, 409);
    assert.equal((await request("/admin/inventory/" + sku, "PATCH", { label: "Red", active: true }, admin)).code, 200);

    assert.equal((await request("/admin/product/delete/" + product._id, "DELETE", null, admin)).code, 409);
    const draft = (await request("/admin/product/create", "POST", multipart({ name: "Cotton Saree", price: "1000" }), admin)).body.productRes;
    assert.equal((await request("/admin/product/delete/" + draft._id, "DELETE", null, admin)).body.delRes.deletedCount, 1);
    assert.equal((await request("/admin/category/delete/" + category._id, "DELETE", null, admin)).code, 409);
    const unused = (await request("/admin/category/create", "POST", multipart({ name: "Cotton", order: "2" }), admin)).body.categoryRes;
    assert.equal((await request("/admin/category/delete/" + unused._id, "DELETE", null, admin)).body.delRes.deletedCount, 1);
});
