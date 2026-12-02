import { products as fallbackProducts } from "../data/products";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/web/";

function getBackendApiUrl(path) {
  return `${apiBaseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

function toArray(value) {
  if (!value) return [];

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getRelationName(value) {
  if (!value) return "";
  if (Array.isArray(value)) return value.map(getRelationName).join(" ");
  if (typeof value === "string") return value;
  return value.name || value.title || value.slug || "";
}

function getOptionId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || value.id || value.slug || value.name || "");
}

function getOptionName(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.name || value.title || value.slug || String(value._id || "");
}

function uniqueOptions(values) {
  const map = new Map();

  values
    .map((value) => ({
      _id: getOptionId(value),
      name: getOptionName(value),
    }))
    .filter((item) => item._id && item.name)
    .forEach((item) => {
      map.set(item._id, item);
    });

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function getProductPrice(product) {
  const value =
    product?.price ??
    product?.salePrice ??
    product?.discountedPrice ??
    product?.mrp ??
    product?.oldPrice ??
    0;
  const match = String(value).match(/\d[\d,]*(?:\.\d+)?/);
  const numeric = Number(match ? match[0].replace(/,/g, "") : value);

  return Number.isFinite(numeric) ? numeric : 0;
}

function buildSlug(product) {
  if (product.slug) return product.slug;

  return String(product.name || product.title || product._id || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function inferColor(product) {
  const text = `${product.name || product.title || ""} ${product.image || ""}`;
  const colors = ["Brown", "Black", "White", "Beige", "Grey", "Blue", "Green"];

  return (
    colors.find((color) => text.toLowerCase().includes(color.toLowerCase())) ||
    ""
  );
}

function inferMaterial(product) {
  const text = `${product.name || product.title || ""} ${product.category || ""}`;

  if (/metal/i.test(text)) return "Metal";
  if (/fabric|sofa/i.test(text)) return "Fabric";
  if (/rattan|cane/i.test(text)) return "Rattan";
  if (/wood|table|bed|cabinet|rack|drawer|jhula|mirror/i.test(text)) {
    return "Solid Wood";
  }

  return "";
}

function normalizeProduct(product, index, imageBase = "") {
  const category =
    getRelationName(product.parentCategory) ||
    getRelationName(product.category) ||
    getRelationName(product.subcategory) ||
    "Furniture";
  const price = getProductPrice(product);
  const oldPrice = getProductPrice({
    price: product.oldPrice || product.mrp || product.originalPrice || price,
  });

  return {
    ...JSON.parse(JSON.stringify(product)),
    _id: String(product._id || product.id || product.slug || `product-${index}`),
    name: product.name || product.title || "Product",
    slug: buildSlug(product),
    price,
    oldPrice,
    category,
    parentCategory: product.parentCategory || {
      _id: product.categorySlug || category,
      name: category,
      slug: product.categorySlug || "",
    },
    color: product.color || product.colors || inferColor(product),
    material: product.material || product.materials || inferMaterial(product),
    size: product.size || product.sizes || "",
    inStock:
      product.inStock ??
      (product.stockStatus ? product.stockStatus === "in-stock" : undefined) ??
      Number(product.stock || product.quantity || 1) > 0,
    imageBase,
    base_url: imageBase,
  };
}

function getProductsFromResponse(data) {
  const products =
    data?.products ||
    data?.data?.products ||
    data?.data ||
    data?.productData ||
    [];

  return Array.isArray(products) ? products : [];
}

async function fetchBackendProducts() {
  const endpoints = ["ready-to-ship", "home/product-tabs"];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(getBackendApiUrl(endpoint), {
        cache: "no-store",
      });

      if (!response.ok) continue;

      const data = await response.json();
      const products = getProductsFromResponse(data);

      if (products.length) {
        return {
          products,
          imageBase: data.staticPath || data.base_url || "",
          source: `backend:${endpoint}`,
        };
      }
    } catch (error) {
      console.error(`Ready To Ship backend ${endpoint} error:`, error);
    }
  }

  return {
    products: [],
    imageBase: "",
    source: "backend-empty",
  };
}

function getSearchText(product, fields) {
  return fields
    .flatMap((field) => {
      const value = product[field];
      return Array.isArray(value) ? value.map(getRelationName) : getRelationName(value);
    })
    .join(" ")
    .toLowerCase();
}

function matchesAny(text, values) {
  return values.some((value) =>
    new RegExp(`(^|\\s|-)${escapeRegex(value.toLowerCase())}($|\\s|-)`, "i").test(
      text
    )
  );
}

function filterProducts(products, params) {
  const colors = toArray(params.color);
  const materials = toArray(params.material);
  const categories = toArray(params.parentCategory || params.category);
  const sizes = toArray(params.size);
  const availability = String(params.availability || "");
  const minPrice = Number(params.minPrice);
  const maxPrice = Number(params.maxPrice);

  return products.filter((product) => {
    if (
      colors.length &&
      !matchesAny(getSearchText(product, ["color", "colors", "colorName"]), colors)
    ) {
      return false;
    }

    if (
      materials.length &&
      !matchesAny(
        getSearchText(product, ["material", "materials", "materialName"]),
        materials
      )
    ) {
      return false;
    }

    if (
      categories.length &&
      !matchesAny(
        getSearchText(product, ["parentCategory", "category", "subcategory"]),
        categories
      )
    ) {
      return false;
    }

    if (sizes.length && !matchesAny(getSearchText(product, ["size", "sizes"]), sizes)) {
      return false;
    }

    if (availability === "in-stock" && !product.inStock) return false;
    if (availability === "out-of-stock" && product.inStock) return false;
    if (Number.isFinite(minPrice) && product.price < minPrice) return false;
    if (Number.isFinite(maxPrice) && product.price > maxPrice) return false;

    return true;
  });
}

function sortProducts(products, sort) {
  const sortedProducts = [...products];

  sortedProducts.sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "name-az") return a.name.localeCompare(b.name);
    if (sort === "name-za") return b.name.localeCompare(a.name);
    if (sort === "newest") {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }

    return (b.rating || b.sold || 0) - (a.rating || a.sold || 0);
  });

  return sortedProducts;
}

function getPagination(params, totalItems) {
  const requestedLimit = Number(params.limit);
  const limit =
    Number.isFinite(requestedLimit) && requestedLimit > 0
      ? Math.min(Math.floor(requestedLimit), 48)
      : 9;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const requestedPage = Number(params.page);
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0
      ? Math.min(Math.floor(requestedPage), totalPages)
      : 1;

  return {
    page,
    limit,
    totalPages,
    totalItems,
    start: (page - 1) * limit,
  };
}

function getOptions(products, fields) {
  return uniqueOptions(
    products.flatMap((product) =>
      fields.flatMap((field) => {
        const value = product[field];
        return Array.isArray(value) ? value : [value];
      })
    )
  );
}

function getPriceRange(products) {
  const prices = products.map((product) => product.price).filter(Number.isFinite);

  return {
    min: prices.length ? Math.min(...prices) : 0,
    max: prices.length ? Math.max(...prices) : 0,
  };
}

export async function getReadyToShipProductsData(params = {}) {
  const backendData = await fetchBackendProducts();
  const rawProducts = backendData.products.length
    ? backendData.products
    : fallbackProducts;
  const allProducts = rawProducts.map((product, index) =>
    normalizeProduct(product, index, backendData.imageBase)
  );
  const filteredProducts = sortProducts(
    filterProducts(allProducts, params),
    params.sort
  );
  const pagination = getPagination(params, filteredProducts.length);
  const products = filteredProducts.slice(
    pagination.start,
    pagination.start + pagination.limit
  );

  return {
    success: true,
    source: backendData.products.length ? backendData.source : "fallback",
    products,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.totalItems,
      totalPages: pagination.totalPages,
    },
    filters: {
      categories: getOptions(allProducts, [
        "parentCategory",
        "category",
        "subcategory",
      ]),
      colors: getOptions(allProducts, ["color", "colors"]),
      materials: getOptions(allProducts, ["material", "materials"]),
      sizes: getOptions(allProducts, ["size", "sizes"]),
      price: getPriceRange(allProducts),
    },
  };
}
