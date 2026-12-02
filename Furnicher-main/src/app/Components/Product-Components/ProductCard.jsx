"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buildProductImageUrl } from "../../utils/imageUrl";
import { addToCart, toggleWishlist } from "../../utils/store";

export default function ProductCard({ product, compact = false }) {
  const [message, setMessage] = useState("");

  function showMessage(value) {
    setMessage(value);

    window.setTimeout(() => {
      setMessage("");
    }, 1400);
  }

  const productName = product.name || product.title || "Product";

  const productSlug = product.slug;

  const productPrice = Number(
    product.salePrice || product.sellingPrice || product.price || 0
  );
  const oldPrice = Number(
    product.oldPrice || product.mrp || product.regularPrice || product.price || productPrice
  );
  const badge =
    oldPrice > productPrice
      ? `-${Math.round(((oldPrice - productPrice) / oldPrice) * 100)}%`
      : product.badge;

  const productImage = buildProductImageUrl(product.image, product.base_url);
  const productWithImage = {
    ...product,
    image: productImage,
    price: productPrice,
  };

  return (
    <article className="product-card-lift flex h-full flex-col overflow-hidden rounded-[8px] border border-[#eadfd4] bg-white shadow-[0_8px_24px_rgba(73,44,24,0.08)]">

      {/* IMAGE */}
      <Link
        href={`/product-details/${productSlug}`}
        className={`relative block overflow-hidden ${
          compact ? "aspect-[1.28/1]" : ""
        }`}
      >
        <img
          src={productImage}
          alt={productName}
          width={420}
          height={328}
          className={`${
            compact ? "h-full" : "h-[220px]"
          } w-full bg-[#f7f0e7] object-cover transition-transform duration-500 hover:scale-[1.03]`}
        />

        {badge && (
          <span className="absolute left-4 top-4 rounded-[4px] bg-[#8b572f] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
            {badge}
          </span>
        )}
      </Link>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col">

        {/* NAME */}
        <div className="border-t border-[#f0e7df] px-5 py-4 text-center">

          {product.category && (
            <span className="text-[15px] leading-6 text-[#5d5d5d]">
              {product.category}
            </span>
          )}

          <h3 className="mt-3 text-[18px] font-semibold leading-[1.35] text-[#1a1a1a]">

            <Link
              href={`/product-details/${productSlug}`}
              className="transition hover:text-[#8b572f]"
            >
              {productName}
            </Link>

          </h3>

        </div>

        {/* PRICE */}
        <div className="border-t border-[#f0e7df] px-5 py-4 text-center">

          <p className="text-[18px]">
            {oldPrice > productPrice && (
              <span className="mr-3 text-[#8f8177] line-through">
                Rs. {oldPrice.toLocaleString("en-IN")}
              </span>
            )}
            <span className="font-bold text-[#8b572f]">
              Rs. {productPrice.toLocaleString("en-IN")}
            </span>
          </p>

        </div>

        {/* ACTIONS */}
        <div className="mt-auto border-t border-[#f0e7df] px-5 py-5">

          <div className="flex justify-center gap-[3px]">

            {/* WISHLIST */}
            <button
              type="button"
              aria-label={`Add ${productName} to wishlist`}
              onClick={() => {
                const next = toggleWishlist(productWithImage);

                const exists = next.some(
                  (item) => item.slug === product.slug
                );

                showMessage(
                  exists
                    ? "Added to wishlist"
                    : "Removed from wishlist"
                );
              }}
              className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#f7f0e7] text-[#221915] transition-colors duration-300 hover:bg-[#8b572f] hover:text-white"
            >
              <Heart
                className="h-6 w-6"
                strokeWidth={1.8}
              />
            </button>

            {/* ADD TO CART */}
            <button
              type="button"
              onClick={() => {
                addToCart(productWithImage);
                showMessage("Added to cart");
              }}
              className="h-11 min-w-[128px] rounded-[4px] bg-[#f7f0e7] px-6 text-[16px] font-semibold text-[#4a3428] transition-colors duration-300 hover:bg-[#8b572f] hover:text-white"
            >
              Add To Cart
            </button>

          </div>

          {message && (
            <p className="mt-3 text-center text-sm font-semibold text-[#8b572f]">
              {message}
            </p>
          )}

        </div>

      </div>

    </article>
  );
}
