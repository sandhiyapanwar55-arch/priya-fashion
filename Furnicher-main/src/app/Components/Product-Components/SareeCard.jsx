"use client";

import { Eye, Heart, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { useSareeActions } from "./useSareeActions";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

export default function SareeCard({ product }) {
  const dialog = useRef(null);
  const { token, saved, busy, message, image, regular, discounted, price, href, update } = useSareeActions(product);

  const prices = <p className="saree-price">{currency.format(price)} {discounted && <del>{currency.format(regular)}</del>}</p>;
  const addButton = token
    ? <button className="saree-button saree-outline" type="button" disabled={busy} onClick={() => update("cart", { beforeOpen: () => dialog.current?.close() })}>Add to bag</button>
    : <Link className="saree-button saree-outline" href="/login-register">Sign in to add</Link>;

  return (
    <article className="saree-card">
      <div className="saree-card-photo">
        <Link href={href}><img src={image} alt={product.name} loading="lazy" /></Link>
        {discounted && <span className="saree-sale">{Math.round((1 - price / regular) * 100)}% off</span>}
        {token ? (
          <button type="button" className="saree-heart" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={Boolean(saved)} disabled={busy} onClick={() => update("wishlist")}>
            <Heart size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        ) : (
          <Link className="saree-heart" href="/login-register" aria-label="Sign in to save to wishlist"><Heart size={18} /></Link>
        )}
      </div>
      <div className="saree-card-copy">
        {product.weave && <p className="saree-kicker">{product.weave}</p>}
        <h3><Link href={href}>{product.name}</Link></h3>
        {prices}
        <div className="saree-card-actions">
          {addButton}
          <button className="saree-button saree-outline saree-view" type="button" aria-label={`Quick view ${product.name}`} onClick={() => dialog.current.showModal()}><Eye size={18} /></button>
        </div>
        <p role="status" className="saree-status">{message}</p>
      </div>
      <dialog ref={dialog} className="saree-dialog" aria-label={product.name}>
        <button className="saree-dialog-close" aria-label="Close quick view" type="button" onClick={() => dialog.current.close()}><X size={22} /></button>
        <img src={image} alt={product.name} loading="lazy" />
        <div>
          <h2>{product.name}</h2>
          {prices}
          {product.weave && <p>{product.weave}</p>}
          {product.occasion && <p>{product.occasion}</p>}
          <div className="saree-card-actions">{addButton}<Link className="saree-button" href={href}>Full details</Link></div>
          <p role="status" className="saree-status">{message}</p>
        </div>
      </dialog>
    </article>
  );
}

