import Link from "next/link";
import { Camera, Star } from "lucide-react";
import { review } from "./api-services/homeApi";
import { Reveal, SareeHero } from "./Components/Home-Components/SareeMotion";
import SareeCard from "./Components/Product-Components/SareeCard";
import { collectionUrl, getSareeCatalog } from "./lib/sareeCatalog";
import { getCategoryTree } from "./lib/categoryCatalog";
import CategoryTiles from "./Components/Common/CategoryTiles";

const photo = (name) => `/images/saree/${name}.jpg`;

function Heading({ title, kicker }) {
  return <header className="saree-section-heading"><p className="saree-kicker">{kicker}</p><h2>{title}</h2></header>;
}

function ProductEdit({ id, title, kicker, products, unavailable, empty }) {
  return (
    <section className="saree-section saree-shell" id={id}>
      <Reveal>
        <Heading kicker={kicker} title={title} />
        {products.length ? (
          <div className="saree-products">{products.map((product) => <SareeCard key={product._id} product={product} />)}</div>
        ) : (
          <p className="saree-empty">{unavailable ? "The catalogue is temporarily unavailable. Please try again shortly." : empty}</p>
        )}
        <div className="saree-center"><Link className="saree-button saree-outline" href="/product-search">Browse all sarees</Link></div>
      </Reveal>
    </section>
  );
}

export default async function Home() {
  const [{ products, unavailable }, reviews, categories] = await Promise.all([
    getSareeCatalog(),
    review({ timeout: 4000 }).catch(() => null),
    getCategoryTree().catch(() => null),
  ]);
  const gallery = categories?.flatMap((parent) => parent.subcategories.flatMap((child) => child.subSubcategories)) || [];
  const childPhotos = categories?.flatMap((parent) => parent.subcategories) || [];
  const best = products.filter((product) => product.productType === "Bestseller").slice(0, 4);
  const arrivals = products.filter((product) => !product.productType || product.productType === "New")
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 4);
  const testimonials = (Array.isArray(reviews?.data) ? reviews.data : []).filter(
    (item) => Number(item.rating) >= 1 && Number(item.rating) <= 5 && item.title && item.description &&
      !/furniture|sofa|calcium|powder|furnicher/i.test(`${item.title} ${item.description}`)
  ).slice(0, 3);

  return (
    <main className="saree-home">
      <SareeHero>
        <p className="saree-kicker">An Indian saree boutique</p>
        <h1 id="saree-hero-title">More Than a Saree</h1>
        <p className="saree-hero-subtitle">A Story You Wear</p>
        <div className="saree-hero-actions">
          <Link href="#collections" className="saree-button saree-gold">Shop Collection</Link>
          <Link href="#story" className="saree-button saree-light">Explore Our Story</Link>
        </div>
      </SareeHero>

      <section className="saree-section saree-shell" id="collections">
        <Reveal>
          <Heading kicker="The collection edit" title="Shop by Collection" />
          {categories?.length ? <CategoryTiles categories={categories} level="parentCategory" /> : (
            <p className="saree-empty">{categories ? "Collections will appear here when available." : "Collections are temporarily unavailable."}</p>
          )}
        </Reveal>
      </section>

      <ProductEdit id="best-sellers" kicker="Most loved" title="Best Sellers" products={best} unavailable={unavailable} empty="There are no sarees marked as best sellers yet." />

      <section id="story" className="saree-story">
        <div className="saree-shell">
          <Reveal className="saree-story-grid">
            <img src={photo("loom")} alt="Artisan weaving red silk by hand at a traditional loom" loading="lazy" />
            <div>
              <p className="saree-kicker">Our story</p>
              <h2>Every drape begins with a thread</h2>
              <p>A saree carries the character of its weave. The shimmer of zari, the rhythm of the border and the fall of the pallu give each drape its own story. Our edit celebrates the Indian traditions behind those details.</p>
              <Link className="saree-button saree-outline" href="/about-us">About the boutique</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <ProductEdit id="new-arrivals" kicker="The latest edit" title="New Arrivals" products={arrivals} unavailable={unavailable} empty="There are no new sarees in the catalogue yet." />

      <section className="saree-shell saree-promos" aria-label="Occasion collections">
        {[[ "wedding", "The Wedding Edit" ], [ "festive", "The Festive Edit" ]].map(([image, title]) => (
          <article key={image}>
            <img src={photo(image)} alt="" loading="lazy" />
            <div><h2>{title}</h2><Link className="saree-button saree-light" href={collectionUrl(image)}>Shop now</Link></div>
          </article>
        ))}
      </section>

      <section className="saree-section saree-shell">
        <Reveal>
          <Heading kicker="Customer testimonials" title="From Our Customers" />
          {testimonials.length ? (
            <div className="saree-reviews">
              {testimonials.map((item) => (
                <figure key={item._id}>
                  <div className="saree-stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: Math.round(item.rating) }, (_, index) => <Star key={index} size={15} fill="currentColor" aria-hidden="true" />)}</div>
                  <blockquote>{item.description}</blockquote><figcaption>{item.title}</figcaption>
                </figure>
              ))}
            </div>
          ) : <p className="saree-empty">Customer testimonials will appear here when available.</p>}
        </Reveal>
      </section>

      {(gallery.length > 0 || childPhotos.length > 0) && <section className="saree-section saree-social">
        <div className="saree-shell">
          <Reveal>
            <Heading kicker="Collection gallery" title="The Saree Journal" />
            {childPhotos.length > 0 && <CategoryTiles categories={childPhotos} level="subcategory" />}
            {gallery.length > 0 && <CategoryTiles categories={gallery} level="subsubcategory" />}
            <Link className="saree-gallery-link" href="#social-links"><Camera size={17} /> Social links</Link>
          </Reveal>
        </div>
      </section>}
    </main>
  );
}

