import { Truck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductActions from "../../Components/Product-Components/ProductActions";
import { buildProductImageUrl } from "../../utils/imageUrl";
import { getReadyToShipProductsData } from "../../lib/readyToShip";
const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

function buildSlug(product) {
  if (product?.slug) return product.slug;

  return String(product?.name || product?.title || product?._id || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function getReadyProduct(slug) {
  const data = await getReadyToShipProductsData();
  const products = data?.products || [];

  return (
    products.find(
      (product) =>
        buildSlug(product) === slug ||
        String(product._id) === slug
    ) || null
  );
}

async function getProduct(slug) {
  try {
    const response = await fetch(
      `${apiBaseUrl}products/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return await getReadyProduct(slug);
    }

    const data = await response.json();

    if (!data.success) {
      return await getReadyProduct(slug);
    }

    return data.product || data.data || null;
  } catch (error) {
    console.error("Product Details Error:", error);

    try {
      return await getReadyProduct(slug);
    } catch (fallbackError) {
      console.error("Product Details Fallback Error:", fallbackError);
      return null;
    }
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: `${product.name || product.title} | Priya Fashion`,
    description:
      product.sortDescription ||
      product.longDescription ||
      product.name || product.title,
  };
}

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;

  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const productImage = buildProductImageUrl(
    product.image,
    product.base_url || product.imageBase
  );
  const productForActions = {
    ...product,
    image: productImage,
    slug: product.slug || buildSlug(product),
  };

  return (
    <main className="overflow-hidden bg-white">

      {/* Breadcrumb */}
      <section className="border-b border-[#ededed] bg-[#f8f5f2] py-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">

          <p className="text-sm text-[#686868]">

            <Link
              href="/"
              className="transition hover:text-[#c09578]"
            >
              Home
            </Link>

            <span className="mx-2">/</span>

            <span className="text-[#242424]">
              {product.name || product.title}
            </span>

          </p>

        </div>
      </section>

      {/* Product Details */}
      <section className="py-12 md:py-16">

        <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[1.05fr_0.95fr] lg:px-6">

          {/* Product Image */}
          <div className="rounded-[8px] border border-[#eadfd4] bg-[#fffaf4] p-4 shadow-[0_12px_34px_rgba(73,44,24,0.08)]">

            <div className="relative aspect-[1.2/1] overflow-hidden bg-white">

              <img
                src={productImage}
                alt={product.name || product.title}
                className="absolute inset-0 h-full w-full object-cover"
              />

            </div>

          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b572f]">
              {product.category || product.parentCategory?.name || "Sarees"}
            </p>

            <h1 className="mt-4 text-4xl font-bold leading-tight text-[#221915] md:text-5xl">
              {product.name || product.title}
            </h1>

            {/* Short Description */}
            {product.sortDescription && (
              <p className="mt-5 max-w-2xl text-[16px] leading-7 text-[#666]">
                {product.sortDescription}
              </p>
            )}

            {/* Price */}
            <div className="mt-7 border-y border-[#ededed] py-6">

              <p className="text-3xl font-bold text-[#8b572f]">
                ₹{Number(Number(product.salePrice) > 0 ? product.salePrice : product.price || 0).toLocaleString("en-IN")}
              </p>

              <p className="mt-2 text-sm text-[#6d6d6d]">
                See delivery options at checkout.
              </p>

            </div>

            {/* Product Actions */}
            <ProductActions product={productForActions} />

            {(product.weave || product.occasion || product.careInstructions || product.lengthMeters || typeof product.blousePiece === "boolean") && (
              <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                {product.weave && <div><dt className="font-semibold">Weave</dt><dd>{product.weave}</dd></div>}
                {product.occasion && <div><dt className="font-semibold">Occasion</dt><dd>{product.occasion}</dd></div>}
                {product.lengthMeters && <div><dt className="font-semibold">Length</dt><dd>{product.lengthMeters} m</dd></div>}
                {typeof product.blousePiece === "boolean" && <div><dt className="font-semibold">Blouse piece</dt><dd>{product.blousePiece ? "Included" : "Not included"}</dd></div>}
                {product.careInstructions && <div><dt className="font-semibold">Care</dt><dd>{product.careInstructions}</dd></div>}
              </dl>
            )}

            {/* Features */}
            <div className="mt-8 grid gap-3 text-sm text-[#5f5f5f] sm:grid-cols-3">

              <div className="border border-[#ededed] p-4">

                <Truck className="mb-3 h-6 w-6 text-[#8b572f]" />

                Fast Delivery

              </div>

              <div className="border border-[#ededed] p-4">
                Premium Quality
              </div>

              <div className="border border-[#ededed] p-4">
                Easy Returns
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Long Description */}
      <section className="bg-[#fafafa] py-12 md:py-16">

        <div className="mx-auto max-w-7xl px-4 lg:px-6">

          <h2 className="text-3xl font-semibold text-[#242424]">
            Product Description
          </h2>

          <p className="mt-5 max-w-4xl text-[16px] leading-8 text-[#666]">
            {product.longDescription ||
              product.sortDescription ||
              "Product description is not available."}
          </p>

        </div>

      </section>

    </main>
  );
}


