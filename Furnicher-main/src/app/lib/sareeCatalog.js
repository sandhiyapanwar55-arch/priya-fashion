import { productTabs } from "../api-services/homeApi";

export const collections = [
  { name: "Banarasi Sarees", image: "banarasi", match: /banaras|varanasi|benares/i },
  { name: "Silk Sarees", image: "silk", match: /silk|kanji[vp]|kanchee|tussar|chanderi/i },
  { name: "Designer Sarees", image: "designer", match: /designer|organza|georgette/i },
  { name: "Wedding Sarees", image: "wedding", match: /wedding|bridal|bride/i },
  { name: "Party Wear Sarees", image: "party", match: /party|cocktail|sequins/i },
  { name: "Festive Sarees", image: "festive", match: /festiv|diwali|celebration/i },
];

export function productTerms(product) {
  return [product.name, product.weave, product.occasion, product.parentCategory?.name].filter(Boolean).join(" ");
}

export function collectionUrl(image) {
  return `/product-search?collection=${image}`;
}

export async function getSareeCatalog() {
  try {
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/web/";
    const [response, tabs] = await Promise.all([fetch(`${api.replace(/\/?$/, "/")}products/search`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    }), productTabs({ timeout: 4000 }).catch(() => null)]);
    if (!response.ok) throw new Error("Catalog request failed");
    const result = await response.json();
    if (!Array.isArray(result.products)) throw new Error("Catalog response is invalid");

    const categories = new Map(tabs?.data?.map((item) => [item._id, item.parentCategory]));
    const products = result.products
      .filter((product) => product.slug)
      .map((product) => ({
        ...product,
        parentCategory: categories.get(product._id) || product.parentCategory,
        imageBase: tabs?.staticPath,
      }))
      .filter((product) => product.weave || /saree|sari|banarasi|kanjivaram|kanchipuram|patola|paithani/i.test(productTerms(product)));

    return { products, unavailable: false };
  } catch {
    return { products: [], unavailable: true };
  }
}


