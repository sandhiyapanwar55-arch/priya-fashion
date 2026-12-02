/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import CategoryTiles from "../../Components/Common/CategoryTiles";
import ProductGrid from "../../Components/Product-Components/ProductGrid";
import { categoryHref, categoryImage, fetchCategoryData } from "../../lib/categoryCatalog";
import { buildProductImageUrl } from "../../utils/imageUrl";

const getCategory = cache(async (slug, level, id) => {
  const query = new URLSearchParams();
  if (level) query.set("level", level);
  if (id) query.set("id", id);
  try {
    const response = await fetchCategoryData(`category-products/${encodeURIComponent(slug)}?${query}`);
    if (response.status === 404) return { missing: true };
    if (!response.ok) throw new Error("Category request failed");

    const data = await response.json();
    return {
      ...data,
      products: data.products.map((product) => ({
        ...product,
        image: buildProductImageUrl(product.image, data.base_url),
      })),
    };
  } catch {
    return { unavailable: true };
  }
});

async function readCategory(params, searchParams) {
  const { slug } = await params;
  const { level, id } = await searchParams;
  return getCategory(slug, typeof level === "string" ? level : "", typeof id === "string" ? id : "");
}

export async function generateMetadata({ params, searchParams }) {
  const { category } = await readCategory(params, searchParams);
  return {
    title: category ? `${category.name} | Priya Fashion` : "Collections | Priya Fashion",
    description: category ? `Explore the ${category.name} collection at Priya Fashion.` : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const data = await readCategory(params, searchParams);
  if (data.missing) notFound();
  if (data.unavailable) {
    return <main className="saree-section saree-shell"><h1>Collection temporarily unavailable</h1><p>Please try again shortly.</p></main>;
  }

  const { category, level, children, ancestors, products } = data;
  return (
    <main className="saree-shell">
      <section className="saree-section saree-category-intro">
        {category.image && <img src={categoryImage(category, level)} alt="" />}
        <div>
          <nav aria-label="Breadcrumb" className="saree-category-trail">
            <Link href="/#collections">Collections</Link>
            {ancestors.map((ancestor) => (
              <Link key={ancestor._id} href={categoryHref(ancestor, ancestor.level)}>{ancestor.name}</Link>
            ))}
          </nav>
          <header className="saree-section-heading"><h1>{category.name}</h1></header>
          {category.videoUrl && <a className="saree-gallery-link" href="#collection-video">Watch collection video</a>}
        </div>
      </section>
      {children.length > 0 && (
        <section className="saree-section">
          <header className="saree-section-heading"><h2>Explore {category.name}</h2></header>
          <CategoryTiles categories={children} level={level === "parentCategory" ? "subcategory" : "subsubcategory"} />
        </section>
      )}
      {category.videoUrl && (
        <section id="collection-video" className="saree-section">
          <header className="saree-section-heading"><h2>{category.name} in motion</h2></header>
          <video className="saree-category-video" controls playsInline preload="none" poster={category.image ? categoryImage(category, level) : undefined} src={category.videoUrl} aria-label={`${category.name} collection video`}>
            <a href={category.videoUrl}>Open collection video</a>
          </video>
        </section>
      )}
      <section className="saree-section">
        <header className="saree-section-heading"><h2>Shop {category.name}</h2></header>
        <ProductGrid products={products} emptyTitle={`No products in ${category.name}`} />
      </section>
    </main>
  );
}
