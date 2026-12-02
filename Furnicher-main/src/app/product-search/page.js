import Link from "next/link";
import SareeCard from "../Components/Product-Components/SareeCard";
import { collections, collectionUrl, getSareeCatalog, productTerms } from "../lib/sareeCatalog";

export const metadata = { title: "Shop Sarees | Priya Fashion", description: "Browse the Priya Fashion saree collection." };

export default async function ProductSearchPage({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.search === "string" ? params.search.trim().slice(0, 150) : "";
  const collection = collections.find((item) => item.image === params.collection);
  const sale = params.offer === "sale";
  const { products, unavailable } = await getSareeCatalog();
  const results = products.filter((product) => {
    const terms = productTerms(product);
    return (!collection || collection.match.test(terms))
      && (!sale || Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price))
      && query.toLowerCase().split(/\s+/).every((word) => terms.toLowerCase().includes(word));
  });

  return (
    <main className="saree-home">
      <section className="saree-shell saree-section">
        <div className="saree-section-heading"><h1>{collection?.name || (sale ? "Special Offers" : "Shop Sarees")}</h1></div>
        <form action="/product-search" className="saree-catalog-search">
          {collection && <input type="hidden" name="collection" value={collection.image} />}
          {sale && <input type="hidden" name="offer" value="sale" />}
          <input type="search" name="search" defaultValue={query} aria-label="Search the catalogue" placeholder="Search sarees, weaves or occasions" />
          <button className="saree-button">Search</button>
        </form>
        <nav className="saree-catalog-filters" aria-label="Browse collections">
          <Link href="/product-search" aria-current={!collection && !sale ? "page" : undefined}>All Sarees</Link>
          {collections.map((item) => <Link key={item.image} href={collectionUrl(item.image)} aria-current={item === collection ? "page" : undefined}>{item.name}</Link>)}
        </nav>
        {results.length ? (
          <>
            <p className="saree-result-count">{results.length} {results.length === 1 ? "saree" : "sarees"}{query && ` matching “${query}”`}</p>
            <div className="saree-products">{results.map((product) => <SareeCard key={product._id} product={product} />)}</div>
          </>
        ) : <p className="saree-empty">{unavailable ? "The catalogue is temporarily unavailable. Please try again shortly." : query ? `No sarees match “${query}”.` : "There are no sarees in this edit yet."}</p>}
      </section>
    </main>
  );
}
