import { buildProductImageUrl, getBackendUrl } from "../utils/imageUrl";

const folders = {
  parentCategory: "category",
  subcategory: "subcategory",
  subsubcategory: "subsubcategory",
};

export function categoryHref(category, level) {
  const query = new URLSearchParams({ level, id: category._id });
  return `/categories/${encodeURIComponent(category.slug || category._id)}?${query}`;
}

export function categoryImage(category, level) {
  return buildProductImageUrl(category.image, `${getBackendUrl()}/uploads/${folders[level]}/`);
}

export async function fetchCategoryData(path, signal) {
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/web").replace(/\/$/, "");
  return fetch(`${api}/${path}`, { cache: "no-store", signal: signal || AbortSignal.timeout(5000) });
}

export async function getCategoryTree(signal) {
  const response = await fetchCategoryData("mega-menu", signal);
  if (!response.ok) throw new Error("Collections are unavailable");
  const result = await response.json();
  if (!result.status || !Array.isArray(result.data)) throw new Error("Invalid collections response");
  return result.data;
}
