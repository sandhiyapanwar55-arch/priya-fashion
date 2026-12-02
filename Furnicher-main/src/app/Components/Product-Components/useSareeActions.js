"use client";

import axios from "axios";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCartById } from "../../slice/cartSLise";
import { addToWishlist, fetchWishlist, removeFromWishlist } from "../../slice/wishlistSlice";
import { buildProductImageUrl } from "../../utils/imageUrl";
import { openCartDrawer } from "../../utils/store";

export function useSareeActions(product) {
  const token = useSelector((state) => state.userStore.token);
  const wishlist = useSelector((state) => state.wishlistStore.wishlist);
  const saved = wishlist.find((item) => String(item.productId?._id || item.productId) === String(product._id));
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const image = buildProductImageUrl(product.image, product.imageBase);
  const regular = Number(product.price) || 0;
  const sale = Number(product.salePrice);
  const discounted = sale > 0 && sale < regular;
  const price = discounted ? sale : regular;
  const href = `/product-details/${encodeURIComponent(product.slug)}`;
  const cartProduct = {
    name: product.name,
    price,
    image,
    qty: 1,
    productId: product._id,
    slug: product.slug,
    category: product.parentCategory?.name || "Sarees",
  };

  async function update(action, { qty = 1, sku, beforeOpen } = {}) {
    if (!token || busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (action === "wishlist") {
        const result = await dispatch(saved ? removeFromWishlist(saved._id) : addToWishlist({ ...product, image })).unwrap();
        if (!result?.status) throw new Error(result?.message || "Could not update the wishlist.");
        await dispatch(fetchWishlist());
        setMessage(saved ? "Removed from wishlist." : "Added to wishlist.");
      } else {
        const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/web/";
        const { data } = await axios.post(`${api.replace(/\/?$/, "/")}cart/add-to-cart`, { ...cartProduct, qty, sku }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!data.status) throw new Error(data.message || "Could not add this saree.");
        setMessage("Added to bag.");
        const result = await dispatch(fetchCartById());
        if (fetchCartById.fulfilled.match(result)) {
          beforeOpen?.();
          openCartDrawer({ product: { ...cartProduct, qty, sku }, cart: result.payload });
        }
      }
    } catch (error) {
      const reason = error?.response?.data?.message || error?.message;
      setMessage(reason === "Select a SKU for this product" ? "Open full details to select an option." : reason || "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return { token, saved, busy, message, image, regular, discounted, price, href, update };
}

