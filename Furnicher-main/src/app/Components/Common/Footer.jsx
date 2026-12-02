"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  FaFacebookF,
  FaInstagram,
  FaTelegramPlane,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import { buildProductImageUrl, getBackendUrl } from "../../utils/imageUrl";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getWebApiUrl() {
  const baseUrl = (API_URL || "http://localhost:8000/web").replace(/\/+$/, "");

  return /\/web$/i.test(baseUrl) ? baseUrl : `${baseUrl}/web`;
}

const socialIcons = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  twitter: FaTwitter,
  youtube: FaYoutube,
  telegram: FaTelegramPlane,
};

function FooterLinkGroup({ title, links = [] }) {
  return (
    <div>
      <h3 className="mb-5 text-xl font-semibold text-[#242424]">
        {title}
      </h3>

      <ul className="space-y-3 text-sm text-[#666]">
        {links.map((link, index) => (
          <li key={`${link.href}-${index}`}>
            <Link
              href={link.href}
              className="transition hover:text-[#8b572f]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Product image URL
function getProductImage(image) {
  return buildProductImageUrl(image);
}

// Payment image URL
function getPaymentImage(image) {
  if (!image) return "";

  if (/^(https?:)?\/\//i.test(image) || image.startsWith("/")) {
    return image;
  }

  return `${getBackendUrl()}/${image.replace(/^\/+/, "")}`;
}

export default function Footer() {
  const [footerData, setFooterData] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getFooterData = async () => {
      try {
        const response = await fetch(
          `${getWebApiUrl()}/footer`
        );

        if (!response.ok) {
          throw new Error("Footer request failed");
        }

        const result = await response.json();

        if (result.success) {
          setFooterData(result.footer);
          setTopProducts(result.topProducts || []);
        } else {
          setFooterData(null);
          setTopProducts([]);
        }
      } catch (error) {
        console.error("Footer API Error:", error);
        setFooterData(null);
        setTopProducts([]);
      } finally {
        setLoading(false);
      }
    };

    getFooterData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <footer className="border-t border-[#eadfd4] bg-[#fffaf4]">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center">
          Loading footer...
        </div>
      </footer>
    );
  }

  // API fail hone par
  if (!footerData) {
    return null;
  }

  return (
    <footer className="border-t border-[#eadfd4] bg-[#fffaf4] text-[#6f625b]">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-6">

        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.4fr]">

          {/* CONTACT US */}
          <div>
            <h3 className="mb-5 text-xl font-bold text-[#221915]">
              Contact Us
            </h3>

            <div className="space-y-3 text-sm leading-7">
              <p>
                Address: {footerData.address}
              </p>

              <p>
                Phone:{" "}
                <a
                  href={`tel:${footerData.phone}`}
                  className="transition hover:text-[#8b572f]"
                >
                  {footerData.phone}
                </a>
              </p>

              <p>
                Email:{" "}
                <a
                  href={`mailto:${footerData.email}`}
                  className="transition hover:text-[#8b572f]"
                >
                  {footerData.email}
                </a>
              </p>
            </div>

            {/* SOCIAL MEDIA */}
            <div className="mt-6 flex flex-wrap gap-3">
              {footerData.socialLinks?.map(
                ({ platform, url }, index) => {
                  const Icon =
                    socialIcons[platform?.toLowerCase()];

                  if (!Icon || !url) {
                    return null;
                  }

                  return (
                    <a
                      key={`${platform}-${index}`}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={platform}
                      className="grid h-10 w-10 place-items-center rounded-full border border-[#d8c8bc] bg-white text-[#221915] transition hover:border-[#8b572f] hover:bg-[#8b572f] hover:text-white"
                    >
                      <Icon className="text-sm" />
                    </a>
                  );
                }
              )}
            </div>
          </div>

          {/* INFORMATION */}
          <FooterLinkGroup
            title="Information"
            links={footerData.informationLinks}
          />

          {/* MY ACCOUNT */}
          <FooterLinkGroup
            title="My Account"
            links={footerData.accountLinks}
          />

          {/* TOP RATED PRODUCTS */}
          <div>
            <h3 className="mb-5 text-xl font-bold text-[#221915]">
              Top Rated Products
            </h3>

            <div className="space-y-5">
              {topProducts.map((product) => {
                const categoryName =
                  product.parentCategory?.name ||
                  product.subcategory?.name ||
                  "Furniture";

                const finalPrice =
                  Number(product.salePrice) > 0
                    ? Number(product.salePrice)
                    : Number(product.price);

                return (
                  <div
                    className="flex gap-4"
                    key={product._id}
                  >
                    {/* PRODUCT IMAGE */}
                    <Link
                      href={`/product-details/${product.slug}`}
                    className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-[6px] border border-[#eadfd4] bg-white"
                    >
                      <img
                        src={getProductImage(product.image)}
                        alt={product.name}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </Link>

                    {/* PRODUCT DETAILS */}
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wide text-[#9a7e6a]">
                        {categoryName}
                      </p>

                      <h4 className="mt-1 text-sm font-semibold leading-6 text-[#242424]">
                        <Link
                          href={`/product-details/${product.slug}`}
                        className="transition hover:text-[#8b572f]"
                        >
                          {product.name}
                        </Link>
                      </h4>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">

                        {/* OLD PRICE */}
                        {Number(product.salePrice) > 0 && (
                          <span className="text-[#999] line-through">
                            Rs.{" "}
                            {Number(
                              product.price
                            ).toLocaleString()}
                          </span>
                        )}

                        {/* FINAL PRICE */}
                        <span className="font-bold text-[#8b572f]">
                          Rs. {finalPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {topProducts.length === 0 && (
                <p className="text-sm text-[#999]">
                  No products found
                </p>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM LINKS */}
        <div className="mt-12 border-t border-[#eadfd4] pt-6">
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm">
            {footerData.bottomLinks?.map(
              (link, index) => (
                <Link
                  key={`${link.href}-${index}`}
                  href={link.href}
                  className="transition hover:text-[#8b572f]"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </div>

        {/* COPYRIGHT + PAYMENT */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#eadfd4] pt-6 text-center md:flex-row md:text-left">

          <p className="text-sm text-[#555]">
            {footerData.copyrightText} | ©{" "}
            {new Date().getFullYear()}
          </p>

          {footerData.paymentImage && (
            <img
              src={getPaymentImage(
                footerData.paymentImage
              )}
              alt="Payment methods"
              width={220}
              height={28}
              className="h-auto w-auto object-contain"
            />
          )}
        </div>
      </div>
    </footer>
  );
}
