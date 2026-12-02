const multer = require("multer");
const { randomUUID } = require("node:crypto");
const uploadPath = require("./uploadPath");

const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
};

module.exports = function imageUpload(folder) {
    return multer({
        storage: multer.diskStorage({
            destination: (req, file, callback) => callback(null, uploadPath(folder)),
            filename: (req, file, callback) => callback(null, randomUUID() + extensions[file.mimetype]),
        }),
        limits: { fileSize: 10 * 1024 * 1024 },
        fileFilter: (req, file, callback) => {
            if (!Object.hasOwn(extensions, file.mimetype)) {
                return callback(Object.assign(new Error("Upload a JPEG, PNG, WebP, GIF, or AVIF image"), { status: 400 }));
            }
            callback(null, true);
        },
    });
};
