const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const PRODUCT_IMAGE_PLACEHOLDER = "/images/product-placeholder.svg";

export function getBackendUrl() {
  if (!API_URL) return "";

  return API_URL.replace(/\/web\/?$/, "").replace(/\/$/, "");
}

export function isCompleteImageUrl(src) {
  return /^(https?:)?\/\//i.test(src) || /^(data|blob):/i.test(src);
}

export function buildProductImageUrl(image, baseUrl) {
  const imageName = String(image || "").trim();

  if (!imageName) {
    return PRODUCT_IMAGE_PLACEHOLDER;
  }

  if (isCompleteImageUrl(imageName) || imageName.startsWith("/")) {
    return imageName;
  }

  const imageBase =
    baseUrl || (getBackendUrl() ? `${getBackendUrl()}/uploads/product/` : "");

  if (!imageBase) {
    return imageName;
  }

  return `${imageBase.replace(/\/?$/, "/")}${imageName}`;
}
