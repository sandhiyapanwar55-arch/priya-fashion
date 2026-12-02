const categoryModel = require("../Models/categoryModel");
const subcategoryModel = require("../Models/subcategoryModel");
const subSubcategoryModel = require("../Models/subSubcategoryModel");

function groupByParent(items, parentField) {
  const groups = new Map();
  for (const item of items) {
    const parentId = String(item[parentField]);
    if (!groups.has(parentId)) groups.set(parentId, []);
    groups.get(parentId).push(item);
  }
  return groups;
}

async function getCategoryTree() {
  const active = (model, fields) => model.find({ status: true })
    .select(fields).sort({ order: 1, _id: 1 }).lean();
  const [parents, children, leaves] = await Promise.all([
    active(categoryModel, "name slug image order videoUrl"),
    active(subcategoryModel, "name slug image order parentCategory"),
    active(subSubcategoryModel, "name slug image order parentCategory subcategory"),
  ]);

  const childrenByParent = groupByParent(children, "parentCategory");
  const leavesByChild = groupByParent(leaves, "subcategory");
  return parents.map((parent) => ({
    ...parent,
    subcategories: (childrenByParent.get(String(parent._id)) || []).map(({ parentCategory, ...child }) => ({
      ...child,
      subSubcategories: (leavesByChild.get(String(child._id)) || [])
        .filter((leaf) => !leaf.parentCategory || String(leaf.parentCategory) === String(parentCategory))
        .map(({ parentCategory: leafParent, subcategory, ...leaf }) => leaf),
    })),
  }));
}

module.exports = { getCategoryTree };
