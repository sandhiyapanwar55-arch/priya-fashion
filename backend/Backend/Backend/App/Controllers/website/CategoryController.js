const { catalogSeo } = require("../../Services/seo");
const { getCategoryTree } = require("../../Services/categoryTree");
const productModel = require("../../Models/productModel");

async function getCategoryProducts(req, res) {
  const { slug } = req.params;
  const { level, id } = req.query;
  const tree = await getCategoryTree();
  const levels = {
    subsubcategory: [],
    subcategory: [],
    parentCategory: [],
  };
  const labels = { subsubcategory: "Sub-subcategory", subcategory: "Subcategory", parentCategory: "Category" };

  for (const parent of tree) {
    const { subcategories, ...category } = parent;
    levels.parentCategory.push({ category, children: subcategories, ancestors: [] });
    for (const child of subcategories) {
      const { subSubcategories, ...subcategory } = child;
      levels.subcategory.push({
        category: subcategory,
        children: subSubcategories,
        ancestors: [{ ...category, level: "parentCategory" }],
      });
      for (const leaf of subSubcategories) {
        levels.subsubcategory.push({
          category: leaf,
          children: [],
          ancestors: [{ ...category, level: "parentCategory" }, { ...subcategory, level: "subcategory" }],
        });
      }
    }
  }

  for (const [field, entries] of Object.entries(levels)) {
    if (level && field !== level) continue;
    const entry = entries.find(({ category }) =>
      (!id || String(category._id) === id) && (category.slug || String(category._id)) === slug
    );
    if (!entry) continue;
    const { category, children, ancestors } = entry;
    const products = await productModel.find({ [field]: category._id, status: true })
      .sort({ order: 1, _id: -1 });
    return res.set("Cache-Control", "no-store").json({
      status: true,
      message: labels[field] + " products fetched successfully",
      category,
      level: field,
      children,
      ancestors,
      seo: catalogSeo(category, "category"),
      base_url: process.env.PRODUCTIMAGEPATH,
      total: products.length,
      products,
    });
  }

  return res.status(404).json({ status: false, message: "Category not found", products: [] });
}

module.exports = { getCategoryProducts };
