"use client";

import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/navigation";
import { useDispatch, useSelector } from "react-redux";

import {
  addToWishlist,
  fetchWishlist,
  removeFromWishlist,
} from "@/app/slice/wishlistSlice";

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

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function ProductsSection({ path, data = [] }) {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperRef = useRef(null);
  const dispatch = useDispatch();
  const token = useSelector((state) => state.userStore.token);

  useEffect(() => {
    if (token) {
      dispatch(fetchWishlist());
    }
  }, [token, dispatch]);

  return (
    <section className="site-section site-section-white">
      <div className="site-container">

        {/* ================= HEADING ================= */}

        <div className="relative mb-10 flex items-center justify-center reveal-up">

          <div className="flex min-w-0 w-full max-w-[950px] items-center gap-6">

            <span className="hidden h-px flex-1 bg-[#eadfd4] md:block" />

            <h2 className="shrink-0 text-center text-[31px] font-bold leading-none text-[#221915]">
              Bestselling Products
            </h2>

            <span className="hidden h-px flex-1 bg-[#eadfd4] md:block" />

          </div>

          {/* ================= ARROWS ================= */}

          <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-2 text-[#6f625b]">

            <button
              ref={prevRef}
              type="button"
              aria-label="Previous products"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#eadfd4] bg-white transition hover:border-[#8b572f] hover:text-[#8b572f]"
            >
              <ChevronLeft
                className="h-5 w-5"
                strokeWidth={1.8}
              />
            </button>

            <button
              ref={nextRef}
              type="button"
              aria-label="Next products"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#eadfd4] bg-white transition hover:border-[#8b572f] hover:text-[#8b572f]"
            >
              <ChevronRight
                className="h-5 w-5"
                strokeWidth={1.8}
              />
            </button>

          </div>

        </div>


        {/* ================= PRODUCT SLIDER ================= */}

        {data.length > 0 ? (

          <Swiper
            modules={[Navigation, Autoplay]}

            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}

            loop={data.length > 5}

            spaceBetween={18}

            slidesPerView={1}

            speed={1200}

            watchOverflow={true}

            autoplay={{
              delay: 2500,
              disableOnInteraction: false,
            }}

            navigation={true}

            onBeforeInit={(swiper) => {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }}

            breakpoints={{
              576: {
                slidesPerView: 2,
              },

              900: {
                slidesPerView: 3,
              },

              1200: {
                slidesPerView: 4,
              },

              1500: {
                slidesPerView: 5,
              },
            }}

            className="products-showcase-swiper"
          >

            {data.slice(0, 15).map((product, index) => (

              <SwiperSlide
                key={product?._id || index}
                className="h-auto py-2"
                onMouseEnter={() => {
                  if (swiperRef.current?.autoplay) {
                    swiperRef.current.autoplay.stop();
                  }
                }}
                onMouseLeave={() => {
                  if (swiperRef.current?.autoplay) {
                    swiperRef.current.autoplay.start();
                  }
                }}
              >

                <ProductCard
                  path={path}
                  productData={product}
                />

              </SwiperSlide>

            ))}

          </Swiper>

        ) : (

          <div className="py-10 text-center">
            <h2 className="text-xl text-gray-500">
              No Products Found
            </h2>
          </div>

        )}

      </div>
    </section>
  );
}


/* =========================================================
   PRODUCT CARD
========================================================= */

function ProductCard({ path, productData }) {
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const dispatch = useDispatch();
  const token = useSelector((state) => state.userStore.token);
  const wishlist = useSelector((state) => state.wishlistStore?.wishlist || []);

  const productImage =
    `${path || ""}${productData?.image || ""}`;

  const productCategory =
    productData?.parentCategory?.name ||
    productData?.category?.name ||
    "Furniture";

  const productPrice =
    Number(
      productData?.salePrice ||
        productData?.sellingPrice ||
        productData?.price ||
        0
    );

  const oldPrice =
    Number(
      productData?.oldPrice ||
        productData?.mrp ||
        productData?.regularPrice ||
        productData?.price ||
        productPrice
    );

  const productBadge =
    oldPrice > productPrice
      ? `-${Math.round(((oldPrice - productPrice) / oldPrice) * 100)}%`
      : productData?.badge || "New";

  const productSlug =
    productData?.slug ||
    productData?._id ||
    "";

  const wishlistItem = wishlist.find(
    (item) =>
      getWishlistProductId(item) === String(productData?._id || "")
  );

  const isWishlisted = Boolean(wishlistItem);

  const handleWishlist = async () => {
    if (!token) {
      showToast("warning", "Please First Login");
      return;
    }

    if (wishlistLoading) {
      return;
    }

    setWishlistLoading(true);

    try {
      const result = await dispatch(
        isWishlisted
          ? removeFromWishlist(wishlistItem._id)
          : addToWishlist({
              ...productData,
              image: productImage,
            })
      );

      if (result.payload?.status) {
        await showToast(
          "success",
          result.payload?.message ||
            (isWishlisted
              ? "Product removed from wishlist"
              : "Product added to wishlist")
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

  return (

    <article
      className="
        flex
        h-full
        flex-col
        overflow-hidden
        product-card-lift
        rounded-[8px]
        border
        border-[#eadfd4]
        bg-white
        shadow-[0_8px_24px_rgba(73,44,24,0.08)]
      "
    >

      {/* ================= IMAGE ================= */}

      <a
        href={`/product-details/${productSlug}`}
        className="relative block aspect-[1.28/1] overflow-hidden"
      >

        <img
          src={productImage}
          alt={productData?.name || "Product"}
          width={420}
          height={328}
          className="h-full w-full bg-[#f7f0e7] object-cover transition-transform duration-500 hover:scale-[1.03]"
        />

        {/* ================= BADGE ================= */}

        <span className="absolute left-5 top-5 rounded-[4px] bg-[#8b572f] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
          {productBadge}
        </span>

      </a>


      {/* ================= PRODUCT DETAILS ================= */}

      <div className="flex flex-1 flex-col">

        {/* ================= CATEGORY + NAME ================= */}

        <div className="border-t border-[#f0e7df] px-5 py-4 text-center">

          <a
            href={`/categories/${
              productData?.parentCategory?.slug || ""
            }`}
            className="text-[15px] leading-6 text-[#6f625b] transition hover:text-[#8b572f]"
          >
            {productCategory}
          </a>

          <h3 className="mt-3 text-[18px] font-bold leading-[1.35] text-[#221915]">

            <a
              href={`/product-details/${productSlug}`}
            >
              {productData?.name}
            </a>

          </h3>

        </div>


        {/* ================= PRICE ================= */}

        <div className="border-t border-[#f0e7df] px-5 py-5 text-center">

          <p className="text-[17px]">

            {oldPrice !== productPrice && (
              <span className="mr-3 text-[#8f8177] line-through">
                {formatPrice(oldPrice)}
              </span>
            )}

            <span className="text-[18px] font-bold text-[#8b572f]">
              {formatPrice(productPrice)}
            </span>

          </p>

        </div>

        <div className="mt-auto border-t border-[#f0e7df] px-5 py-5">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleWishlist}
              disabled={wishlistLoading}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`flex h-11 w-11 items-center justify-center transition-colors duration-300 ${
                isWishlisted
                  ? "bg-[#8b572f] text-white"
                  : "bg-[#f7f0e7] text-[#221915] hover:bg-[#8b572f] hover:text-white"
              }`}
            >
              <Heart
                className="h-6 w-6"
                fill={isWishlisted ? "currentColor" : "none"}
                strokeWidth={1.8}
              />
            </button>
          </div>
        </div>

      </div>

    </article>
  );
}
