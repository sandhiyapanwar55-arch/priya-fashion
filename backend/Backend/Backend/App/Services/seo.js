const Product = require("../Models/productModel");
const Category = require("../Models/categoryModel");
const Subcategory = require("../Models/subcategoryModel");
const LeafCategory = require("../Models/subSubcategoryModel");
const { requestError } = require("./inventory");

function storefrontUrl(kind, slug) {
    const origin = process.env.STOREFRONT_ORIGIN;
    const pattern = kind === "product" ? process.env.STOREFRONT_PRODUCT_PATH : process.env.STOREFRONT_CATEGORY_PATH;
    if (!origin || !slug || !pattern?.startsWith("/") || pattern.startsWith("//") ||
        !pattern.includes(":slug") || /[?#\\]/.test(pattern)) return undefined;
    try {
        const base = new URL(origin);
        if (!["http:", "https:"].includes(base.protocol) || base.username || base.password ||
            base.pathname !== "/" || base.search || base.hash) return undefined;
        const url = new URL(pattern.replaceAll(":slug", encodeURIComponent(slug)), base);
        if (url.origin === base.origin) return url.href;
    } catch { return undefined; }
}

function plainText(value, limit) {
    return String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, limit);
}

function catalogSeo(record, kind) {
    const title = plainText(record.seoTitle, 70) || plainText(record.name, 70);
    const description = plainText(record.seoDescription, 160) || plainText(record.sortDescription, 160) ||
        plainText(record.longDescription, 160);
    return { title, description: description || undefined, canonicalUrl: storefrontUrl(kind, record.slug) };
}

function productSeo(product, variants) {
    const seo = catalogSeo(product, "product");
    const amount = product.salePrice > 0 ? product.salePrice : product.price;
    const imageBase = process.env.PRODUCTIMAGEPATH;
    const files = [product.image, ...(product.gallery || [])];
    let images = [];
    try {
        const base = new URL(imageBase);
        if (["https:", "http:"].includes(base.protocol)) {
            if (!base.pathname.endsWith("/")) base.pathname += "/";
            images = [...new Set(files.filter((file) => typeof file === "string" && file)
                .map((file) => new URL(encodeURIComponent(file), base).href))];
        }
    } catch { /* Absolute image URLs are optional. */ }
    if (seo.canonicalUrl && images.length && Number.isFinite(amount) && amount >= 0) {
        seo.structuredData = {
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            image: images,
            description: seo.description,
            ...(variants.length === 1 ? { sku: variants[0].sku } : {}),
            offers: {
                "@type": "Offer",
                url: seo.canonicalUrl,
                priceCurrency: "INR",
                price: amount,
                availability: variants.some((variant) => variant.available > 0)
                    ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            },
        };
    }
    return seo;
}

function xmlEscape(value) {
    return value.replace(/[<>&'"]/g, (character) => ({
        "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;",
    })[character]);
}

async function sitemap(req, res) {
    if (!storefrontUrl("product", "check") || !storefrontUrl("category", "check")) {
        throw requestError(503, "Storefront sitemap URLs are not configured");
    }
    const active = { status: true };
    const [products, parentIds, subIds, leafIds] = await Promise.all([
        Product.find({ ...active, slug: { $nin: ["search", "ready-to-ship", "", null] } }).select("slug").lean().limit(50001),
        Product.distinct("parentCategory", active), Product.distinct("subcategory", active),
        Product.distinct("subsubcategory", active),
    ]);
    const categories = await Promise.all([
        Category.find({ ...active, _id: { $in: parentIds } }).select("slug").lean(),
        Subcategory.find({ ...active, _id: { $in: subIds } }).select("slug").lean(),
        LeafCategory.find({ ...active, _id: { $in: leafIds } }).select("slug").lean(),
    ]);
    const urls = new Set([
        ...products.map(({ slug }) => storefrontUrl("product", slug)),
        ...categories.flat().map(({ slug }) => storefrontUrl("category", slug)),
    ]);
    urls.delete(undefined);
    if (products.length > 50000 || urls.size > 50000) throw requestError(503, "Catalog requires a sitemap index");
    const entries = [...urls].sort().map((url) => "<url><loc>" + xmlEscape(url) + "</loc></url>").join("\n");
    return res.type("application/xml").set("Cache-Control", "public, max-age=300").send(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + "\n</urlset>",
    );
}

module.exports = { catalogSeo, productSeo, sitemap };
