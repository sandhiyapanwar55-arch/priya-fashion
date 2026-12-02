const bins = new Map();
const windowMs = 15 * 60 * 1000;

module.exports = function rateLimitAdminAuth(req, res, next) {
    const now = Date.now();
    for (const [key, entry] of bins) {
        if (entry.until <= now) bins.delete(key);
    }
    const key = req.path.toLowerCase().startsWith("/resetpassword") ? req.ip + "/reset" : req.ip + req.path.toLowerCase();
    let entry = bins.get(key);
    if (!entry && bins.size < 10000) {
        entry = { count: 0, until: now + windowMs };
        bins.set(key, entry);
    }
    if (!entry || entry.count >= 20) {
        res.set("Retry-After", String(Math.ceil(((entry?.until || now + windowMs) - now) / 1000)));
        return res.status(429).json({ status: 0, message: "Too many attempts. Try again later." });
    }
    entry.count += 1;
    next();
};
