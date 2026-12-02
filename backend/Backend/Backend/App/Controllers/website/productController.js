const { productSeo } = require("../../Services/seo");
const Inventory = require("../../Models/inventoryModel");
const productModel = require("../../Models/productModel");

const searchProducts = async (req, res) => {
  try {
    const { search } = req.query;

    const query = {
      status: true
    };

    if (typeof search === "string" && search.trim() !== "") {
      query.name = {
        $regex: RegExp.escape(search.trim().slice(0, 150)),
        $options: "i"
      };
    }

    const products = await productModel.find(query);

    res.status(200).json({
      success: true,
      count: products.length,
      products: products
    });

  } catch (error) {
    console.log("Search Error:", error);

    res.status(500).json({
      success: false,
      message: "Search failed",
      error: error.message
    });
  }
};

const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const product = await productModel
      .findOne({
        slug: slug,
        status: true,
      })
      .populate("parentCategory")
      .populate("subcategory")
      .populate("subsubcategory")
      .populate("color")
      .populate("material");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const stock = await Inventory.find({ productId: product._id, active: { $ne: false } }).sort({ sku: 1 }).lean();
    const variants = stock.map(({ sku, label, onHand, reserved }) => ({ sku, label, available: onHand - reserved }));
    res.status(200).json({
      success: true,
      product: { ...product.toObject(), variants, seo: productSeo(product, variants) },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get product",
      error: error.message,
    });
  }
};

const getReadyToShipProducts = async (req, res) => {
  try {
    const {
      category,
      color,
      material,
      sort,
    } = req.query;

    // MAIN QUERY
    const query = {
      status: true,
      readyToShip: true,
    };

    // CATEGORY FILTER
    if (
      category &&
      category !== "all" &&
      category !== "undefined" &&
      category !== "null" &&
      category.toString().trim() !== ""
    ) {
      query.parentCategory = category;
    }

    // COLOR FILTER
    if (
      color &&
      color !== "all" &&
      color !== "undefined" &&
      color !== "null" &&
      color.toString().trim() !== ""
    ) {
      query.color = color;
    }

    // MATERIAL FILTER
    if (
      material &&
      material !== "all" &&
      material !== "undefined" &&
      material !== "null" &&
      material.toString().trim() !== ""
    ) {
      query.material = material;
    }

    let productsQuery = productModel
      .find(query)
      .populate("parentCategory")
      .populate("subcategory")
      .populate("subsubcategory")
      .populate("color")
      .populate("material");

    // SORTING
    if (sort === "price-low-high") {
      productsQuery = productsQuery.sort({ price: 1 });
    } 
    else if (sort === "price-high-low") {
      productsQuery = productsQuery.sort({ price: -1 });
    } 
    else if (sort === "newest") {
      productsQuery = productsQuery.sort({ date: -1 });
    } 
    else {
      productsQuery = productsQuery.sort({
        order: 1,
        date: -1,
      });
    }

    const products = await productsQuery;
    let staticPath = process.env.PRODUCTIMAGEPATH || "";

    return res.status(200).json({
      success: true,
      status: 1,
      message: "Ready to ship products fetched successfully",
      staticPath,
      base_url: staticPath,
      count: products.length,
      total: products.length,
      data: products,
      products,
    });

  } catch (error) {
    console.log("Ready To Ship Error:", error);

    return res.status(500).json({
      success: false,
      status: 0,
      message: "Failed to get Ready To Ship products",
      error: error.message,
    });
  }
};
module.exports = {
  searchProducts,getProductBySlug,getReadyToShipProducts
};