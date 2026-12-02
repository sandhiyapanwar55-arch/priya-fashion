"use client";

import { Heart, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useSareeActions } from "./useSareeActions";
import { useState } from "react";
import { addToCart, toggleWishlist } from "../../utils/store";

export default function ProductActions({ product }) {
  return product._id ? <LiveProductActions product={product} /> : <LocalProductActions product={product} />;
}

function LiveProductActions({ product }) {
  const [qty, setQty] = useState(1);
  const [selection, setSelection] = useState("");
  const variants = product.variants || [];
  const variant = variants.find(({ sku }) => sku === selection) || (variants.length === 1 ? variants[0] : undefined);
  const { token, saved, busy, message, update } = useSareeActions(product);

  if (!token) return <Link className="saree-button mt-7" href="/login-register">Sign in to shop</Link>;

  return (
    <div className="mt-7">
      {variants.length > 1 && (
        <label className="flex flex-wrap items-center gap-2">
          Saree option
          <select className="border border-[#e4d5c4] bg-white p-2" value={selection} onChange={(event) => setSelection(event.target.value)}>
            <option value="">Select an option</option>
            {variants.map(({ sku, label, available }) => (
              <option key={sku} value={sku} disabled={available < 1}>{label || sku}{available < 1 ? " (Sold out)" : ""}</option>
            ))}
          </select>
        </label>
      )}
      <div className="saree-card-actions">
        <label className="flex items-center gap-2">
          Quantity
          <input className="w-16 border border-[#e4d5c4] p-2" type="number" min="1" value={qty}
            onChange={(event) => setQty(Math.max(1, Math.floor(Number(event.target.value) || 1)))} />
        </label>
        <button className="saree-button" type="button" disabled={busy || (variants.length > 0 && !variant) || (variant && qty > variant.available)} onClick={() => update("cart", { qty, sku: variant?.sku })}>Add to bag</button>
        <button className="saree-button saree-outline" type="button" disabled={busy} aria-pressed={Boolean(saved)} onClick={() => update("wishlist")}>
          <Heart size={18} fill={saved ? "currentColor" : "none"} />&nbsp; Wishlist
        </button>
      </div>
      <p className="saree-status" role="status">{message || (variant && qty > variant.available ? "The selected quantity is unavailable." : "")}</p>
    </div>
  );
}

function LocalProductActions({ product }) {
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState("");
  const productPrice = Number(
    product?.salePrice || product?.sellingPrice || product?.price || 0
  );
  const productForCart = {
    ...product,
    price: productPrice,
  };

  function flash(value) {
    setMessage(value);
    window.setTimeout(() => setMessage(""), 1400);
  }

  return (
    <div className="mt-7">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-12 w-32 border border-[#ededed]">
          <button
            type="button"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            className="w-10 text-xl text-[#555] hover:text-[#8b572f]"
            aria-label="Decrease quantity"
          >
            -
          </button>
          <span className="grid flex-1 place-items-center font-semibold text-[#242424]">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((value) => value + 1)}
            className="w-10 text-xl text-[#555] hover:text-[#8b572f]"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            addToCart(productForCart, qty);
            flash(`${qty} item added to cart`);
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[4px] bg-[#8b572f] px-8 font-semibold uppercase tracking-wide text-white transition hover:bg-[#242424]"
        >
          <ShoppingCart className="h-5 w-5" />
          Add To Cart
        </button>
        <button
          type="button"
          onClick={() => {
            const next = toggleWishlist(product);
            const exists = next.some((item) => item.slug === product.slug);
            flash(exists ? "Added to wishlist" : "Removed from wishlist");
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[4px] border border-[#eadfd4] px-8 font-semibold uppercase tracking-wide text-[#242424] transition hover:border-[#8b572f] hover:text-[#8b572f]"
        >
          <Heart className="h-5 w-5" />
          Wishlist
        </button>
      </div>
      {message && <p className="mt-3 font-semibold text-[#8b572f]">{message}</p>}
    </div>
  );
}


