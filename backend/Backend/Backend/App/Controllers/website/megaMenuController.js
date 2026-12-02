const { getCategoryTree } = require("../../Services/categoryTree");

async function getMegaMenu(req, res) {
  const data = await getCategoryTree();
  res.set("Cache-Control", "no-store").json({ status: true, message: "Mega menu fetched successfully", data });
}

module.exports = { getMegaMenu };
