const fs = require("node:fs");
const path = require("node:path");

module.exports = function uploadPath(folder) {
    const root = process.env.UPLOAD_ROOT || path.resolve(__dirname, "../../Uploads");
    const name = folder === "whychooseus" ? "whyChooseUs" : folder;
    const directory = path.join(root, name);
    fs.mkdirSync(directory, { recursive: true });
    return directory;
};
