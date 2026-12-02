"use client";

import { Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  CART_DRAWER_EVENT,
  STORE_EVENT,
  formatRupees,
  getCart,
  normalizeCartItems,
  removeFromCart,
  updateCartQty,
} from "../../utils/store";
import { buildProductImageUrl } from "../../utils/imageUrl";

function cartTotal(items) {
  return items.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.qty || 1),
    0
  );
}

function cartItemKey(item) {
  return String(item.slug || item.productId || item._id || item.name || "");
}

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [lastProduct, setLastProduct] = useState(null);
  const reduxCart = useSelector((state) => state.cartStore?.cart || []);
  const normalizedReduxCart = useMemo(
    () => normalizeCartItems(reduxCart),
    [reduxCart]
  );

  useEffect(() => {
    const syncCart = () => {
      setCart(normalizedReduxCart.length ? normalizedReduxCart : getCart());
    };

    const openDrawer = (event) => {
      const eventCart = normalizeCartItems(event.detail?.cart || []);
      const product = event.detail?.product || null;
      const fallbackCart = product ? normalizeCartItems([product]) : [];

      setCart(
        eventCart.length
          ? eventCart
          : normalizedReduxCart.length
          ? normalizedReduxCart
          : getCart().length
          ? getCart()
          : fallbackCart
      );
      setLastProduct(product);
      setOpen(true);
    };

    syncCart();
    window.addEventListener(STORE_EVENT, syncCart);
    window.addEventListener(CART_DRAWER_EVENT, openDrawer);
    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener(STORE_EVENT, syncCart);
      window.removeEventListener(CART_DRAWER_EVENT, openDrawer);
      window.removeEventListener("storage", syncCart);
    };
  }, [normalizedReduxCart]);

  const total = useMemo(() => cartTotal(cart), [cart]);
  const itemCount = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);

  const changeQty = (key, qty) => {
    const nextCart = updateCartQty(key, qty);

    setCart((current) => {
      if (nextCart.some((item) => cartItemKey(item) === key)) {
        return nextCart;
      }

      return current.map((item) =>
        cartItemKey(item) === key ? { ...item, qty: Math.max(1, qty) } : item
      );
    });
  };

  const removeItem = (key) => {
    const existedInLocalCart = getCart().some((item) => cartItemKey(item) === key);
    const nextCart = removeFromCart(key);

    setCart((current) => {
      if (existedInLocalCart) {
        return nextCart;
      }

      return current.filter((item) => cartItemKey(item) !== key);
    });
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-[250] bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      />

      <aside
        className={`fixed right-0 top-0 z-[260] flex h-dvh w-[min(460px,94vw)] flex-col bg-white shadow-[-22px_0_70px_rgba(31,19,12,0.22)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div className="bg-[#221915] px-5 py-3 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#f3dfcf]">
          Book now with 50%, pay the rest later
        </div>

        <div className="flex items-center justify-between border-b border-[#eadfd4] bg-[#fffaf4] px-5 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8b572f]">
              Your Cart
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#221915]">
              {itemCount} {itemCount === 1 ? "Item" : "Items"}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setOpen(false)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#d9c1ad] bg-white text-[#221915] transition hover:border-[#8b572f] hover:bg-[#8b572f] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {lastProduct && (
          <div className="mx-5 mt-5 flex items-center gap-3 rounded-[8px] border border-[#d9c1ad] bg-[#fffaf4] px-4 py-3 text-[#221915]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#8b572f] text-white">
              <Check className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold">Added to cart</p>
              <p className="truncate text-sm text-[#6f625b]">
                {lastProduct.name || lastProduct.title || "Product"}
              </p>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {cart.length ? (
            <div className="space-y-4">
              {cart.map((item) => {
                const image = buildProductImageUrl(item.image, item.base_url);
                const qty = Number(item.qty || 1);

                return (
                  <div
                    key={cartItemKey(item)}
                    className="grid grid-cols-[92px_1fr] gap-4 rounded-[8px] border border-[#eadfd4] bg-white p-3 shadow-[0_10px_24px_rgba(73,44,24,0.06)]"
                  >
                    <Link
                      href={`/product-details/${item.slug || item._id}`}
                      onClick={() => setOpen(false)}
                      className="relative aspect-square overflow-hidden rounded-[6px] bg-[#f7f0e7]"
                    >
                      <img
                        src={image}
                        alt={item.name || item.title || "Product"}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={`/product-details/${item.slug || item._id}`}
                          onClick={() => setOpen(false)}
                          className="line-clamp-2 text-sm font-bold leading-5 text-[#221915] transition hover:text-[#8b572f]"
                        >
                          {item.name || item.title || "Product"}
                        </Link>

                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => removeItem(cartItemKey(item))}
                          className="text-[#9b8575] transition hover:text-[#8b572f]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-bold text-[#8b572f]">
                        {formatRupees(Number(item.price || 0))}
                      </p>

                      <div className="mt-3 inline-flex h-9 overflow-hidden rounded-[4px] border border-[#eadfd4]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => changeQty(cartItemKey(item), qty - 1)}
                          className="grid w-9 place-items-center text-[#221915] transition hover:bg-[#f7f0e7]"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="grid w-11 place-items-center border-x border-[#eadfd4] text-sm font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => changeQty(cartItemKey(item), qty + 1)}
                          className="grid w-9 place-items-center text-[#221915] transition hover:bg-[#f7f0e7]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid h-full place-items-center text-center">
              <div>
                <ShoppingBag className="mx-auto h-12 w-12 text-[#8b572f]" />
                <h3 className="mt-4 text-xl font-bold text-[#221915]">
                  Your cart is empty
                </h3>
                <p className="mt-2 text-sm text-[#6f625b]">
                  Add a product and it will appear here.
                </p>
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-[4px] bg-[#8b572f] px-6 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#221915]"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
        )}
        </div>

        <div className="border-t border-[#eadfd4] bg-[#fffaf4] px-5 py-5">
          <div className="mb-4 flex items-center justify-between text-base">
            <span className="font-semibold text-[#6f625b]">Subtotal</span>
            <span className="text-xl font-bold text-[#221915]">
              {formatRupees(total)}
            </span>
          </div>

          <div className="grid gap-3">
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-[4px] bg-[#8b572f] text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#221915]"
            >
              Proceed To Checkout
            </Link>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-[4px] border border-[#8b572f] text-sm font-bold uppercase tracking-[0.14em] text-[#8b572f] transition hover:bg-[#8b572f] hover:text-white"
            >
              View Cart
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
