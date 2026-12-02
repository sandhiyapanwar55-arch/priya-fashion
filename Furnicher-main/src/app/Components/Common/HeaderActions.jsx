"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { getCart, openCartDrawer, STORE_EVENT } from "../../utils/store";

export default function HeaderActions() {
  const { cart = [] } = useSelector((myAllstore) => myAllstore.cartStore);
  const { wishlist = [] } = useSelector((myAllstore) => myAllstore.wishlistStore);
  const [localCart, setLocalCart] = useState([]);

  useEffect(() => {
    const syncLocalCart = () => setLocalCart(getCart());

    syncLocalCart();
    window.addEventListener(STORE_EVENT, syncLocalCart);
    window.addEventListener("storage", syncLocalCart);

    return () => {
      window.removeEventListener(STORE_EVENT, syncLocalCart);
      window.removeEventListener("storage", syncLocalCart);
    };
  }, []);

  const activeCart = cart.length ? cart : localCart;
  const cartCount = useMemo(
    () => activeCart.reduce((sum, item) => sum + Number(item.qty || 1), 0),
    [activeCart]
  );

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/wishlist"
        aria-label="Wishlist"
        className="relative grid h-11 w-11 place-items-center rounded-[4px] border border-[#dccfc2] bg-white text-[#221915] transition hover:border-[#8b572f] hover:bg-[#8b572f] hover:text-white"
      >
        <Heart className="h-5 w-5" strokeWidth={1.9} />
        <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[#8b572f] px-1 text-xs text-white">
          {wishlist.length}
        </span>
      </Link>
      <button
        type="button"
        aria-label="Open cart"
        onClick={() => openCartDrawer({ cart: activeCart })}
        className="relative inline-flex h-11 items-center gap-2 rounded-[4px] border border-[#dccfc2] bg-white px-4 text-sm font-bold uppercase tracking-[0.08em] text-[#221915] transition hover:border-[#8b572f] hover:bg-[#8b572f] hover:text-white"
      >
        <ShoppingBag className="h-5 w-5" strokeWidth={1.9} />
        <span className="hidden sm:inline">Cart</span>
        <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[#8b572f] px-1 text-xs text-white">
          {cartCount}
        </span>
      </button>
    </div>
  );
}
