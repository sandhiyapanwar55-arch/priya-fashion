"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import Link from "next/link";

import { fetchCartById } from "@/app/slice/cartSLise";
import {
  addToWishlist,
  fetchWishlist,
  removeFromWishlist,
} from "@/app/slice/wishlistSlice";
import { openCartDrawer } from "@/app/utils/store";

const tabs = [
  ["featured", "Featured"],
  ["new", "New Arrivals"],
  ["onsale", "Onsale"],
];

async function showToast(type, message) {
  const { default: iziToast } = await import("izitoast");

  iziToast[type]({
    title: type === "success" ? "Success" : "Info",
    message,
    position: "topRight",
  });
}

function getWishlistProductId(item) {
  return String(item?.productId?._id || item?.productId || "");
}

/* ==================================================
   CREATE PRODUCT SLUG
================================================== */

function getProductSlug(product) {
  // Backend se slug aa raha hai to wahi use karo
  if (product?.slug) {
    return product.slug;
  }

  // Agar slug nahi hai to name se banao
  if (product?.name) {
    return product.name
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  return "";
}

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function NewArrivalsSection({
  path,
  data = [],
}) {
  const [activeTab, setActiveTab] = useState("new");

  const dispatch = useDispatch();

  const token = useSelector(
    (state) => state.userStore.token
  );

  useEffect(() => {
    if (token) {
      dispatch(fetchWishlist());
    }
  }, [token, dispatch]);

  const normalizeBadge = (value) =>
    (value ?? "").toString().toLowerCase().trim();

  const hasBadgeData = data.some(
    (product) =>
      normalizeBadge(product?.badge) !== ""
  );

  const filteredProducts = (() => {
    if (hasBadgeData) {
      return data
        .filter((product) => {
          const badge = normalizeBadge(
            product?.badge
          );

          if (activeTab === "featured") {
            return (
              badge === "featured" ||
              badge === "bestseller"
            );
          }

          if (activeTab === "onsale") {
            return (
              badge === "on sale" ||
              badge === "onsale"
            );
          }

          return badge === "new";
        })
        .slice(0, 8);
    }

    const fallbackByTab = {
      featured: data.slice(0, 8),
      new: data.slice(8, 16),
      onsale: data.slice(16, 24),
    };

    return (
      fallbackByTab[activeTab] ??
      data.slice(0, 8)
    ).slice(0, 8);
  })();

  return (
    <section className="site-section bg-[#fffaf4]">
      <div className="site-container">
        <div className="mb-8 text-center reveal-up">
          <p className="section-kicker">Fresh Finds</p>
          <h2 className="section-title mt-2">Curated Furniture Picks</h2>
        </div>

        {/* Tabs */}
        <div className="mb-11 flex justify-center">
          <div className="inline-flex overflow-hidden rounded-[6px] border border-[#eadfd4] bg-white shadow-[0_8px_20px_rgba(73,44,24,0.06)]">

            {tabs.map(([value, label], index) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  setActiveTab(value)
                }
                className={`px-6 py-4 text-sm font-bold uppercase tracking-[0.08em] transition ${
                  index
                    ? "border-l border-[#eadfd4]"
                    : ""
                } ${
                  activeTab === value
                    ? "bg-[#8b572f] text-white"
                    : "text-[#221915] hover:bg-[#f7f0e7]"
                }`}
              >
                {label}
              </button>
            ))}

          </div>
        </div>

        {/* Products */}
        <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-4">

          {filteredProducts.length ? (
            filteredProducts.map((obj, index) => (
              <ProductCardDiv
                key={obj._id || index}
                path={path}
                productData={obj}
              />
            ))
          ) : (
            <h2>No Products Found</h2>
          )}

        </div>
      </div>
    </section>
  );
}


/* ==================================================
   PRODUCT CARD
================================================== */

function ProductCardDiv({
  path,
  productData,
}) {
  const apibaseUrl =
    process.env.NEXT_PUBLIC_API_URL;

  const [wishlistLoading, setWishlistLoading] =
    useState(false);

  const dispatch = useDispatch();

  /* USER TOKEN */

  const token = useSelector(
    (state) => state.userStore.token
  );

  /* CART */

  const cart = useSelector(
    (state) => state.cartStore.cart
  );

  const cartItem = cart.find(
    (item) =>
      item.productId === productData._id
  );

  /* WISHLIST */

  const wishlist = useSelector(
    (state) =>
      state.wishlistStore?.wishlist || []
  );

  const wishlistItem = wishlist.find(
    (item) =>
      getWishlistProductId(item) ===
      String(productData._id || "")
  );

  const isWishlisted = Boolean(wishlistItem);

  /* PRODUCT DATA */

  const productImage =
    `${path || ""}${productData.image || ""}`;

  const productCategory =
    productData?.parentCategory?.name ||
    "Furniture";

  /*
    IMPORTANT:
    slug available hai to use hoga.
    slug nahi hai to name se banega.
  */

  const productSlug =
    getProductSlug(productData);

  const productUrl =
    productSlug
      ? `/product-details/${productSlug}`
      : "/product-details";

  const productPrice = Number(
    productData?.salePrice ||
      productData?.sellingPrice ||
      productData?.price ||
      0
  );

  const oldPrice = Number(
    productData?.mrp ||
      productData?.oldPrice ||
      productData?.regularPrice ||
      productData?.price ||
      productPrice
  );

  const badge =
    oldPrice > productPrice
      ? `-${Math.round(((oldPrice - productPrice) / oldPrice) * 100)}%`
      : productData.badge || "New";

  /* ADD TO WISHLIST */

  const handleWishlist = async () => {
    if (!token) {
      showToast(
        "warning",
        "Please First Login"
      );
      return;
    }

    if (wishlistLoading) {
      return;
    }

    setWishlistLoading(true);

    try {
      const result = await dispatch(
        isWishlisted
          ? removeFromWishlist(
              wishlistItem._id
            )
          : addToWishlist({
              ...productData,
              image: productImage,
            })
      );

      if (result.payload?.status) {
        await showToast(
          "success",
          result.payload?.message ||
            (
              isWishlisted
                ? "Product removed from wishlist"
                : "Product added to wishlist"
            )
        );

        dispatch(fetchWishlist());
      } else {
        await showToast(
          "warning",
          result.payload?.message ||
            "Unable to update wishlist"
        );
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  /* ADD TO CART */

  const handleAddToCart = () => {
    if (!token) {
      showToast("warning", "Please First Login");
      return;
    }

    const cartObj = {
      name: productData.name,
      price: productPrice,
      image: productImage,
      qty: 1,
      productId: productData._id,
      slug: productSlug,
      category: productCategory,
    };

    axios
      .post(
        `${apibaseUrl}cart/add-to-cart`,
        cartObj,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      )
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes.status) {
          dispatch(fetchCartById())
            .unwrap()
            .then((updatedCart) => {
              openCartDrawer({
                product: cartObj,
                cart: updatedCart,
              });
            })
            .catch(() => {
              openCartDrawer({
                product: cartObj,
                cart: [...cart, cartObj],
              });
            });
          showToast("success", finalRes.message || "Product added to cart");
        }
      })
      .catch((error) => {
        console.log(
          "Add To Cart Error:",
          error
        );
      });
  };

  /* UPDATE CART */

  const updateQty = (nextQty) => {
    if (!token || !cartItem) {
      return;
    }

    /* REMOVE */

    if (nextQty <= 0) {
      axios
        .delete(
          `${apibaseUrl}cart/remove-cart/${cartItem._id}`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        )
        .then((res) => res.data)
        .then((finalRes) => {
          if (finalRes.status) {
            dispatch(fetchCartById());
          }
        })
        .catch((error) => {
          console.log(
            "Remove Cart Error:",
            error
          );
        });

      return;
    }

    /* CHANGE QUANTITY */

    axios
      .put(
        `${apibaseUrl}cart/change-qty/${cartItem._id}`,
        {
          qty: nextQty,
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      )
      .then((res) => res.data)
      .then((finalRes) => {
        if (finalRes.status) {
          dispatch(fetchCartById());
        }
      })
      .catch((error) => {
        console.log(
          "Change Quantity Error:",
          error
        );
      });
  };

  /* ==================================================
     RETURN
  ================================================== */

  return (
    <article className="product-card-lift flex h-full flex-col overflow-hidden rounded-[8px] border border-[#eadfd4] bg-white shadow-[0_8px_24px_rgba(73,44,24,0.08)]">

      {/* PRODUCT IMAGE */}

      <Link
        href={productUrl}
        className="relative block aspect-[1.28/1] overflow-hidden"
      >
        <img
          alt={
            productData.name ||
            "Product"
          }
          width={420}
          height={328}
          className="h-full w-full bg-[#f7f0e7] object-cover transition-transform duration-500 hover:scale-[1.03]"
          src={productImage}
        />

        <span className="absolute left-4 top-4 rounded-[4px] bg-[#8b572f] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
          {badge}
        </span>
      </Link>

      {/* PRODUCT CONTENT */}

      <div className="flex flex-1 flex-col">

        {/* CATEGORY + NAME */}

        <div className="border-t border-[#f0e7df] px-5 py-4 text-center">

          <span className="text-[15px] leading-6 text-[#6f625b]">
            {productCategory}
          </span>

          <h3 className="mt-3 text-[18px] font-bold leading-[1.35] text-[#221915]">

            <Link
              href={productUrl}
              className="transition hover:text-[#8b572f]"
            >
              {productData.name}
            </Link>

          </h3>

        </div>

        {/* PRICE */}

        <div className="border-t border-[#f0e7df] px-5 py-4 text-center">

          <p className="text-[17px]">
            {oldPrice > productPrice && (
              <span className="mr-3 text-[#8f8177] line-through">
                {formatPrice(oldPrice)}
              </span>
            )}

            <span className="text-[18px] font-bold text-[#8b572f]">
              {formatPrice(productPrice)}
            </span>

          </p>

        </div>

        {/* ACTIONS */}

        <div className="mt-auto border-t border-[#f0e7df] px-5 py-5">

          <div className="flex justify-center gap-[3px]">

            {/* WISHLIST */}

            <button
              type="button"
              onClick={handleWishlist}
              disabled={wishlistLoading}
              aria-label={
                isWishlisted
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
              className={`flex h-11 w-11 items-center justify-center transition-colors duration-300 ${
                isWishlisted
                  ? "bg-[#8b572f] text-white"
                  : "bg-[#f7f0e7] text-[#221915] hover:bg-[#8b572f] hover:text-white"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill={
                  isWishlisted
                    ? "currentColor"
                    : "none"
                }
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
              </svg>
            </button>

            {/* CART */}

            {cartItem &&
            cartItem.qty > 0 ? (

              <div className="flex h-11 items-center overflow-hidden border border-[#eadfd7] bg-white">

                <button
                  type="button"
                  onClick={() =>
                    updateQty(
                      cartItem.qty - 1
                    )
                  }
                  className="flex h-full w-11 items-center justify-center text-xl text-[#221915] transition hover:bg-[#f7f1ec] hover:text-[#8b572f]"
                >
                  -
                </button>

                <span className="grid w-14 place-items-center text-base font-semibold text-[#171717]">
                  {cartItem.qty}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    updateQty(
                      cartItem.qty + 1
                    )
                  }
                  className="flex h-full w-11 items-center justify-center text-xl text-[#221915] transition hover:bg-[#f7f1ec] hover:text-[#8b572f]"
                >
                  +
                </button>

              </div>

            ) : (

              <button
                onClick={handleAddToCart}
                type="button"
                className="h-11 min-w-[128px] cursor-pointer rounded-[4px] bg-[#8b572f] px-6 text-[16px] font-semibold text-white transition-colors duration-300 hover:bg-[#221915]"
              >
                Add To Cart
              </button>

            )}

          </div>

        </div>

      </div>

    </article>
  );
}
