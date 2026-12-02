"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  FaAngleDown,
  FaFacebookF,
  FaInstagram,
  FaRegUser,
  FaSearch,
  FaTwitter,
} from "react-icons/fa";

import HeaderActions from "./HeaderActions";

import { useDispatch, useSelector } from "react-redux";
import { fetchCartById } from "@/app/slice/cartSLise";
import { fetchWishlist } from "@/app/slice/wishlistSlice";
import { CgProfile } from "react-icons/cg";


// ======================================================
// PAGES
// ======================================================

const pages = [
  ["About Us", "/about-us"],
  ["Cart", "/cart"],
  ["Checkout", "/checkout"],
  ["Frequently Questions", "/frequently-questions"],
];


// ======================================================
// LOGO
// ======================================================

function Logo() {
  return (
    <Link href="/" className="inline-flex items-center">
      <img
        src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/company-profile/logo/cccfbdab-3bec-439f-88b9-5694698cd302-1670132652.png"
        alt="Furniture store"
        width={220}
        height={50}
        className="h-auto w-[180px] sm:w-[200px] lg:w-[220px]"
      />
    </Link>
  );
}


// ======================================================
// DYNAMIC CATEGORY MEGA MENU
// ======================================================

function MegaMenu({
  item,
  backendUrl,
  index,
  totalItems,
}) {
  const positionClass =
    index === 0
      ? "left-0"
      : index === totalItems - 1
      ? "right-0"
      : "left-1/2 -translate-x-1/2";

  return (
    <li className="group relative flex h-full items-center">

      {/* CATEGORY BUTTON */}

      <button
        type="button"
        className="
          flex
          h-full
          items-center
          gap-1
          whitespace-nowrap
          px-4
          text-sm
          font-semibold
          uppercase
          tracking-wide
          text-[#242424]
          transition-all
          duration-300
          hover:text-[#c09578]
        "
      >
        {item.name}

        <FaAngleDown
          className="
            text-xs
            transition-transform
            duration-300
            group-hover:rotate-180
          "
        />
      </button>


      {/* MEGA MENU */}

      <div
        className={`
          pointer-events-none
          invisible
          absolute
          top-full
          z-[100]

          w-[820px]
          max-w-[calc(100vw-30px)]

          overflow-hidden

          rounded-sm
          border
          border-[#e8e3df]
          bg-white

          opacity-0

          shadow-[0_18px_50px_rgba(0,0,0,0.14)]

          origin-top

          [transform:perspective(1200px)_translateY(-8px)_scaleY(0.96)]

          transition-all
          duration-300
          ease-[cubic-bezier(0.16,1,0.3,1)]

          group-hover:pointer-events-auto
          group-hover:visible
          group-hover:opacity-100

          group-hover:[transform:perspective(1200px)_translateY(0)_scaleY(1)]

          ${positionClass}
        `}
      >
        <div className="flex min-h-[300px] max-h-[430px]">

          {/* CATEGORY IMAGE */}

          <div
            className="
              relative
              hidden
              w-[190px]
              shrink-0
              overflow-hidden
              bg-[#f7f4f1]
              lg:block
            "
          >
            {item.image ? (
              <img
                src={`${backendUrl}/uploads/category/${item.image}`}
                alt={item.name}
                className="
                  h-full
                  w-full
                  object-cover
                  transition-transform
                  duration-700
                  group-hover:scale-105
                "
              />
            ) : (
              <div
                className="
                  flex
                  h-full
                  w-full
                  items-center
                  justify-center
                  bg-[#f7f4f1]
                  text-sm
                  text-[#999]
                "
              >
                {item.name}
              </div>
            )}

            <div
              className="
                absolute
                inset-0
                bg-gradient-to-t
                from-black/65
                via-black/10
                to-transparent
              "
            />

            <div className="absolute bottom-5 left-4 right-4">

              <p
                className="
                  text-[9px]
                  uppercase
                  tracking-[3px]
                  text-white/75
                "
              >
                Explore
              </p>

              <h3
                className="
                  mt-1
                  text-lg
                  font-semibold
                  uppercase
                  leading-tight
                  text-white
                "
              >
                {item.name}
              </h3>

            </div>
          </div>


          {/* RIGHT CONTENT */}

          <div className="min-w-0 flex-1 p-6">

            {/* HEADER */}

            <div
              className="
                mb-5
                flex
                items-center
                justify-between
                gap-4
                border-b
                border-[#ededed]
                pb-4
              "
            >
              <div className="min-w-0">

                <p
                  className="
                    text-[9px]
                    font-medium
                    uppercase
                    tracking-[2px]
                    text-[#b09582]
                  "
                >
                  Furniture Collection
                </p>

                <h3
                  className="
                    mt-1
                    truncate
                    text-lg
                    font-semibold
                    text-[#242424]
                  "
                >
                  {item.name}
                </h3>

              </div>

              <Link
                href={`/categories/${item.slug || item._id}`}
                className="
                  shrink-0
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-wider
                  text-[#c09578]
                  transition
                  hover:text-[#242424]
                "
              >
                View All →
              </Link>

            </div>


            {/* SUB CATEGORIES */}

            <div
              className="
                grid
                max-h-[320px]
                grid-cols-2
                gap-x-6
                gap-y-7
                overflow-y-auto
                pr-2
                lg:grid-cols-3

                [&::-webkit-scrollbar]:w-[3px]
                [&::-webkit-scrollbar-track]:bg-[#f5f5f5]
                [&::-webkit-scrollbar-thumb]:bg-[#c09578]
              "
            >
              {item.subcategories?.map((subcategory) => (

                <div
                  key={subcategory._id}
                  className="min-w-0"
                >
                  <Link
                    href={`/categories/${
                      subcategory.slug || subcategory._id
                    }`}
                    className="
                      group/sub
                      mb-2
                      block
                      truncate
                      text-[13px]
                      font-semibold
                      text-[#242424]
                      transition
                      hover:text-[#c09578]
                    "
                  >
                    <span className="relative">

                      {subcategory.name}

                      <span
                        className="
                          absolute
                          -bottom-1
                          left-0
                          h-[1px]
                          w-0
                          bg-[#c09578]
                          transition-all
                          duration-300
                          group-hover/sub:w-full
                        "
                      />

                    </span>
                  </Link>


                  {/* SUB SUB CATEGORY */}

                  <ul className="space-y-[2px]">

                    {subcategory.subSubcategories
                      ?.slice(0, 6)
                      .map((subSubcategory) => (

                        <li key={subSubcategory._id}>

                          <Link
                            href={`/categories/${
                              subSubcategory.slug ||
                              subSubcategory._id
                            }`}
                            className="
                              block
                              truncate
                              py-[2px]
                              text-[12px]
                              leading-5
                              text-[#777]
                              transition-all
                              duration-200
                              hover:translate-x-1
                              hover:text-[#c09578]
                            "
                          >
                            {subSubcategory.name}
                          </Link>

                        </li>

                      ))}


                    {subcategory.subSubcategories?.length > 6 && (

                      <li className="pt-1">

                        <Link
                          href={`/categories/${
                            subcategory.slug ||
                            subcategory._id
                          }`}
                          className="
                            text-[10px]
                            font-semibold
                            uppercase
                            tracking-wider
                            text-[#c09578]
                            transition
                            hover:text-[#242424]
                          "
                        >
                          + View More
                        </Link>

                      </li>

                    )}

                  </ul>

                </div>

              ))}
            </div>

          </div>

        </div>
      </div>

    </li>
  );
}


// ======================================================
// READY TO SHIP MEGA MENU
// ======================================================

function ReadyToShipMegaMenu() {
  return (
    <li className="group relative flex h-full items-center">

      {/* BUTTON */}

      <Link
        href="/ready-to-ship"
        className="
          flex
          h-full
          items-center
          gap-1
          whitespace-nowrap
          px-4
          text-sm
          font-semibold
          uppercase
          tracking-wide
          text-[#242424]
          transition-all
          duration-300
          hover:text-[#c09578]
        "
      >
        Ready To Ship

        <FaAngleDown
          className="
            text-xs
            transition-transform
            duration-300
            group-hover:rotate-180
          "
        />
      </Link>


      {/* DROPDOWN */}

      <div
        className="
          pointer-events-none
          invisible
          absolute
          left-1/2
          top-full
          z-[100]

          w-[780px]
          max-w-[calc(100vw-30px)]

          -translate-x-1/2

          overflow-hidden

          border
          border-[#e8e3df]
          bg-white

          opacity-0

          shadow-[0_18px_50px_rgba(0,0,0,0.14)]

          origin-top
          [transform:perspective(1200px)_translateY(-8px)_scaleY(0.96)]

          transition-all
          duration-300

          group-hover:pointer-events-auto
          group-hover:visible
          group-hover:opacity-100
          group-hover:[transform:perspective(1200px)_translateY(0)_scaleY(1)]
        "
      >

        <div className="grid grid-cols-4">


          {/* READY TO SHIP INFO */}

          <div className="border-r border-[#ededed] p-6">

            <p
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[2px]
                text-[#c09578]
              "
            >
              Quick Delivery
            </p>

            <h3 className="mt-2 text-lg font-semibold text-[#242424]">
              Ready To Ship
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#777]">
              Furniture available for quick dispatch
              and delivery.
            </p>

            <Link
              href="/ready-to-ship"
              className="
                mt-5
                inline-block
                text-xs
                font-semibold
                uppercase
                tracking-wider
                text-[#c09578]
                transition
                hover:text-[#242424]
              "
            >
              Shop All →
            </Link>

          </div>


          {/* SHOP BY TYPE */}

          <div className="border-r border-[#ededed] p-6">

            <h4
              className="
                mb-4
                text-sm
                font-semibold
                uppercase
                text-[#242424]
              "
            >
              Shop By Type
            </h4>

            <div className="space-y-3 text-sm text-[#666]">

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Sofas
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Beds
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Tables
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Chairs
              </Link>

            </div>

          </div>


          {/* SHOP BY COLOR */}

          <div className="border-r border-[#ededed] p-6">

            <h4
              className="
                mb-4
                text-sm
                font-semibold
                uppercase
                text-[#242424]
              "
            >
              Shop By Color
            </h4>

            <div className="space-y-3 text-sm text-[#666]">

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Brown
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Beige
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Black
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                White
              </Link>

            </div>

          </div>


          {/* MATERIAL */}

          <div className="p-6">

            <h4
              className="
                mb-4
                text-sm
                font-semibold
                uppercase
                text-[#242424]
              "
            >
              Material
            </h4>

            <div className="space-y-3 text-sm text-[#666]">

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Solid Wood
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Rattan
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Metal
              </Link>

              <Link
                href="/ready-to-ship"
                className="
                  block
                  transition
                  hover:text-[#c09578]
                "
              >
                Fabric
              </Link>

            </div>

          </div>

        </div>
      </div>

    </li>
  );
}


// ======================================================
// HEADER
// ======================================================

export default function Header() {

  const {
    token,
  } = useSelector(
    (myAllstore) => myAllstore.userStore
  );

  const dispatch = useDispatch();


  // STATES

  const [mounted, setMounted] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [megaMenu, setMegaMenu] =
    useState([]);

  const [
    megaMenuLoading,
    setMegaMenuLoading,
  ] = useState(true);


  // API URL

  const apibaseUrl =
    process.env.NEXT_PUBLIC_API_URL;


  // BACKEND URL

  const backendUrl = apibaseUrl
    ? apibaseUrl.replace(/\/web\/?$/, "")
    : "";


  // ======================================================
  // GET MEGA MENU
  // ======================================================

  useEffect(() => {

    const getMegaMenu = async () => {

      try {

        setMegaMenuLoading(true);

        const response = await fetch(
          `${apibaseUrl}mega-menu`
        );

        if (!response.ok) {
          throw new Error(
            "Mega menu request failed"
          );
        }

        const data =
          await response.json();

        if (data.success || data.status) {

          setMegaMenu(
            data.data ||
            data.categories ||
            []
          );

        } else {

          setMegaMenu([]);

        }

      } catch (error) {

        console.error(
          "Mega Menu Error:",
          error
        );

        setMegaMenu([]);

      } finally {

        setMegaMenuLoading(false);

      }
    };


    if (apibaseUrl) {
      getMegaMenu();
    }

  }, [apibaseUrl]);


  // ======================================================
  // SEARCH
  // ======================================================

  const handleSearch = async (e) => {

    const value = e.target.value;

    setSearch(value);


    if (value.trim() === "") {

      setProducts([]);
      setLoading(false);

      return;

    }


    try {

      setLoading(true);

      const response = await fetch(
        `${apibaseUrl}products/search?search=${encodeURIComponent(
          value.trim()
        )}`
      );


      if (!response.ok) {
        throw new Error(
          "Search request failed"
        );
      }


      const data =
        await response.json();


      if (data.success) {

        setProducts(
          data.products || []
        );

      } else {

        setProducts([]);

      }

    } catch (error) {

      console.error(
        "Search error:",
        error
      );

      setProducts([]);

    } finally {

      setLoading(false);

    }

  };


  // ======================================================
  // MOUNT
  // ======================================================

  useEffect(() => {

    const timer =
      window.setTimeout(() => {
        setMounted(true);
      }, 0);


    return () => {
      window.clearTimeout(timer);
    };

  }, []);


  // ======================================================
  // CART + WISHLIST
  // ======================================================

  useEffect(() => {

    dispatch(fetchCartById());
    dispatch(fetchWishlist());

  }, [token, dispatch]);


  // ======================================================
  // RETURN
  // ======================================================

  return (

    <header className="w-full bg-white text-[#4f4844] shadow-[0_8px_30px_rgba(34,25,21,0.04)]">


      {/* ==================================================
          TOP HEADER
      ================================================== */}

      <div className="border-b border-[#3a2d26] bg-[#221915] text-sm text-[#f2e5dc]">

        <div
          className="
            mx-auto
            flex
            max-w-[1640px]
            flex-col
            gap-3
            px-4
            py-2.5
            md:flex-row
            md:items-center
            md:justify-between
            lg:px-8
          "
        >

          <p className="text-center text-[12px] font-semibold uppercase tracking-[0.16em] text-[#ead8cc] md:text-left">
            Book now with 50%, pay the rest later
          </p>


          <div className="flex flex-wrap items-center justify-center gap-4 md:justify-end">
            <p className="text-[12px] text-[#d8c9c0]">
              Contact us 24/7: +91-98745612330 / furniture@gmail.com
            </p>

            {/* SOCIAL */}

            <div className="flex items-center gap-3 border-x border-white/15 px-4 text-[#e6d5c9]">

              <Link
                href="#"
                aria-label="Facebook"
                className="
                  transition
                  hover:text-[#c09578]
                "
              >
                <FaFacebookF />
              </Link>

              <Link
                href="#"
                aria-label="Twitter"
                className="
                  transition
                  hover:text-[#c09578]
                "
              >
                <FaTwitter />
              </Link>

              <Link
                href="#"
                aria-label="Instagram"
                className="
                  transition
                  hover:text-[#c09578]
                "
              >
                <FaInstagram />
              </Link>

            </div>


            {/* LOGIN */}

            {mounted &&
            token !== "" &&
            token != null ? (

              <Link
                href="/my-dashboard"
                aria-label="my-Dashboard"
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/20
                  px-4
                  py-2
                  text-[11px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-white
                  transition
                  hover:border-[#c09578]
                  hover:bg-[#c09578]
                "
              >
                <CgProfile />

                Dashboard

              </Link>

            ) : (

              <Link
                href="/login-register"
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/20
                  px-4
                  py-2
                  text-[11px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-white
                  transition
                  hover:border-[#c09578]
                  hover:bg-[#c09578]
                "
              >
                <FaRegUser className="text-xs" />

                Login / Register

              </Link>

            )}

          </div>

        </div>

      </div>


      {/* ==================================================
          LOGO + SEARCH + ACTIONS
      ================================================== */}

      <div className="border-b border-[#eadfd4] bg-[#fffaf4]">

        <div
          className="
            mx-auto
            flex
            max-w-[1640px]
            flex-wrap
            items-center
            justify-between
            gap-5
            px-4
            py-5
            lg:px-8
          "
        >

          <Logo />


          {/* SEARCH */}

          <div
            className="
              relative
              order-3
              w-full
              md:order-none
              md:max-w-2xl
            "
          >

            <div
              className="
                flex
                h-12
                overflow-hidden
                border
                border-[#dccfc2]
                bg-white
                shadow-[0_10px_24px_rgba(73,44,24,0.05)]
              "
            >

              <input
                name="search"
                placeholder="Search product..."
                type="search"
                value={search}
                onChange={handleSearch}
                autoComplete="off"
                className="
                  min-w-0
                  flex-1
                  px-4
                  text-sm
                  text-[#4f4844]
                  outline-none
                  placeholder:text-[#9a8d84]
                "
              />

              <button
                type="button"
                aria-label="Search"
                className="
                  flex
                  w-14
                  items-center
                  justify-center
                  bg-[#221915]
                  text-white
                  transition
                  hover:bg-[#8b572f]
                "
              >
                <FaSearch />
              </button>

            </div>


            {/* SEARCH DROPDOWN */}

            {search.trim() !== "" && (

              <div
                className="
                  absolute
                  left-0
                  top-full
                  z-[200]
                  mt-1
                  w-full
                  overflow-hidden
                  border
                  border-[#ededed]
                  bg-white
                  shadow-xl
                "
              >

                {loading && (

                  <div className="p-4 text-center text-sm text-[#666]">
                    Searching...
                  </div>

                )}


                {!loading &&
                products.length > 0 && (

                  <div className="max-h-[400px] overflow-y-auto">

                    {products.map((product) => (

                      <Link
                        key={product._id}
                        href={`/product-details/${product.slug}`}

                        onClick={() => {
                          setSearch("");
                          setProducts([]);
                        }}

                        className="
                          flex
                          items-center
                          gap-3
                          border-b
                          border-[#ededed]
                          p-3
                          transition
                          hover:bg-[#f8f5f2]
                        "
                      >

                        <img
                          src={`${backendUrl}/uploads/product/${product.image}`}
                          alt={product.name}
                          className="
                            h-16
                            w-16
                            shrink-0
                            object-cover
                          "
                        />


                        <div className="min-w-0 flex-1">

                          <h3
                            className="
                              truncate
                              text-sm
                              font-semibold
                              text-[#242424]
                            "
                          >
                            {product.name}
                          </h3>

                          <p
                            className="
                              mt-1
                              text-sm
                              font-semibold
                              text-[#c09578]
                            "
                          >
                            ₹{product.price}
                          </p>

                        </div>

                      </Link>

                    ))}

                  </div>

                )}


                {!loading &&
                products.length === 0 && (

                  <div className="p-4 text-center text-sm text-[#666]">
                    No products found
                  </div>

                )}

              </div>

            )}

          </div>


          {/* HEADER ACTIONS */}

          <HeaderActions />

        </div>

      </div>


      {/* ==================================================
          DESKTOP NAVIGATION
      ================================================== */}

      <div
        className="
          sticky
          top-0
          z-50
          border-b
          border-[#eadfd4]
          bg-white
        "
      >

        <div
          className="
            mx-auto
            hidden
            h-14
            max-w-[1640px]
            items-center
            justify-center
            px-4
            lg:flex
            lg:px-8
          "
        >

          <nav className="h-full">

            <ul
              className="
                flex
                h-full
                items-center
                justify-center
              "
            >


              {/* HOME */}

              <li className="flex h-full items-center">

                <Link
                  href="/"
                  className="
                    flex
                    h-full
                    items-center
                    px-4
                    text-sm
                    font-semibold
                    uppercase
                    tracking-wide
                    text-[#c09578]
                  "
                >
                  Home
                </Link>

              </li>


              {/* DYNAMIC CATEGORY MENU */}

              {!megaMenuLoading &&
                megaMenu.map(
                  (item, index) => (

                    <MegaMenu
                      key={item._id}
                      item={item}
                      backendUrl={backendUrl}
                      index={index}
                      totalItems={megaMenu.length}
                    />

                  )
                )}


              {/* READY TO SHIP */}

              <ReadyToShipMegaMenu />


              {/* PAGES */}

              <li className="group relative flex h-full items-center">

                <button
                  type="button"
                  className="
                    flex
                    h-full
                    items-center
                    gap-1
                    whitespace-nowrap
                    px-4
                    text-sm
                    font-semibold
                    uppercase
                    tracking-wide
                    text-[#242424]
                    transition-colors
                    duration-300
                    hover:text-[#c09578]
                  "
                >

                  Pages

                  <FaAngleDown
                    className="
                      text-xs
                      transition-transform
                      duration-300
                      group-hover:rotate-180
                    "
                  />

                </button>


                <ul
                  className="
                    pointer-events-none
                    invisible
                    absolute
                    right-0
                    top-full
                    z-[100]
                    w-56
                    border
                    border-[#ededed]
                    bg-white
                    py-3
                    opacity-0
                    shadow-xl
                    origin-top-right

                    [transform:perspective(1200px)_translateY(-8px)_scaleY(0.88)]

                    transition-[opacity,transform,visibility]
                    duration-300

                    group-hover:pointer-events-auto
                    group-hover:visible
                    group-hover:opacity-100

                    group-hover:[transform:perspective(1200px)_translateY(0)_scaleY(1)]
                  "
                >

                  {pages.map(
                    ([label, href]) => (

                      <li key={href}>

                        <Link
                          href={href}
                          className="
                            block
                            px-5
                            py-2
                            text-sm
                            text-[#666]
                            transition
                            hover:bg-[#f8f5f2]
                            hover:text-[#c09578]
                          "
                        >
                          {label}
                        </Link>

                      </li>

                    )
                  )}

                </ul>

              </li>


              {/* CONTACT */}

              <li className="flex h-full items-center">

                <Link
                  href="/contact-us"
                  className="
                    flex
                    h-full
                    items-center
                    whitespace-nowrap
                    px-4
                    text-sm
                    font-semibold
                    uppercase
                    tracking-wide
                    text-[#242424]
                    transition-colors
                    duration-300
                    hover:text-[#c09578]
                  "
                >
                  Contact Us
                </Link>

              </li>

            </ul>

          </nav>

        </div>


        {/* ==================================================
            MOBILE MENU
        ================================================== */}

        <div
          className="
            mx-auto
            max-w-7xl
            px-4
            py-3
            lg:hidden
          "
        >

          <details className="group">

            <summary
              className="
                flex
                cursor-pointer
                list-none
                items-center
                justify-between
                text-sm
                font-semibold
                uppercase
                text-[#242424]
              "
            >

              Menu

              <FaAngleDown
                className="
                  transition
                  group-open:rotate-180
                "
              />

            </summary>


            <nav
              className="
                mt-4
                border-t
                border-[#ededed]
                pt-3
              "
            >


              {/* HOME */}

              <Link
                href="/"
                className="
                  block
                  py-2
                  text-sm
                  font-semibold
                  text-[#c09578]
                "
              >
                Home
              </Link>


              {/* MOBILE CATEGORIES */}

              {!megaMenuLoading &&
                megaMenu.map((item) => (

                  <details
                    key={item._id}
                    className="
                      border-t
                      border-[#ededed]
                      py-2
                    "
                  >

                    <summary
                      className="
                        flex
                        cursor-pointer
                        list-none
                        items-center
                        justify-between
                        text-sm
                        font-semibold
                        uppercase
                        text-[#242424]
                      "
                    >

                      {item.name}

                      <FaAngleDown className="text-xs" />

                    </summary>


                    <div className="mt-3 space-y-4 pl-3">

                      {item.subcategories?.map(
                        (subcategory) => (

                          <div
                            key={subcategory._id}
                          >

                            <Link
                              href={`/categories/${
                                subcategory.slug ||
                                subcategory._id
                              }`}
                              className="
                                mb-2
                                block
                                text-sm
                                font-semibold
                                text-[#242424]
                              "
                            >
                              {subcategory.name}
                            </Link>


                            {subcategory.subSubcategories?.map(
                              (subSubcategory) => (

                                <Link
                                  key={
                                    subSubcategory._id
                                  }
                                  href={`/categories/${
                                    subSubcategory.slug ||
                                    subSubcategory._id
                                  }`}
                                  className="
                                    block
                                    py-1
                                    text-sm
                                    text-[#666]
                                  "
                                >
                                  {
                                    subSubcategory.name
                                  }
                                </Link>

                              )
                            )}

                          </div>

                        )
                      )}

                    </div>

                  </details>

                ))}


              {/* READY TO SHIP MOBILE */}

              <Link
                href="/ready-to-ship"
                className="
                  flex
                  items-center
                  justify-between
                  border-t
                  border-[#ededed]
                  py-3
                  text-sm
                  font-semibold
                  uppercase
                  text-[#242424]
                  transition
                  hover:text-[#c09578]
                "
              >
                Ready To Ship

                <FaAngleDown className="text-xs" />

              </Link>


              {/* PAGES */}

              <details
                className="
                  border-t
                  border-[#ededed]
                  py-2
                "
              >

                <summary
                  className="
                    flex
                    cursor-pointer
                    list-none
                    items-center
                    justify-between
                    text-sm
                    font-semibold
                    uppercase
                    text-[#242424]
                  "
                >

                  Pages

                  <FaAngleDown className="text-xs" />

                </summary>


                <div className="mt-2 pl-3">

                  {pages.map(
                    ([label, href]) => (

                      <Link
                        key={href}
                        href={href}
                        className="
                          block
                          py-1
                          text-sm
                          text-[#666]
                        "
                      >
                        {label}
                      </Link>

                    )
                  )}

                </div>

              </details>


              {/* CONTACT */}

              <Link
                href="/contact-us"
                className="
                  block
                  border-t
                  border-[#ededed]
                  py-3
                  text-sm
                  font-semibold
                  uppercase
                  text-[#242424]
                "
              >
                Contact Us
              </Link>

            </nav>

          </details>

        </div>

      </div>

    </header>

  );
}
