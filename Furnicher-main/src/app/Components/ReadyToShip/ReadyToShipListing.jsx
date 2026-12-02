"use client";

import {
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Heart,
  List,
  Search,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getReadyToShipProducts } from "../../api-services/readyToShipApi";
import { buildProductImageUrl } from "../../utils/imageUrl";
import { addToCart, toggleWishlist } from "../../utils/store";

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN")}.00`;
}

function getDiscount(product) {
  const price = Number(product.price || 0);
  const oldPrice = Number(product.oldPrice || product.mrp || 0);

  if (!oldPrice || oldPrice <= price) return "";

  return `- ${Math.round(((oldPrice - price) / oldPrice) * 100)}%`;
}

function getFilterValue(item) {
  return String(item?._id || item?.name || item || "");
}

export default function ReadyToShipListing({ initialData }) {
  const initialPagination = initialData?.pagination || {
    page: 1,
    limit: 9,
    total: initialData?.products?.length || 0,
    totalPages: 1,
  };
  const initialPrice = initialData?.filters?.price || {
    min: 0,
    max: 110000,
  };
  const [products, setProducts] = useState(initialData?.products || []);
  const [pagination, setPagination] = useState(initialPagination);
  const [filters, setFilters] = useState(
    initialData?.filters || {
      colors: [],
      materials: [],
      categories: [],
      sizes: [],
      price: initialPrice,
    }
  );
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const [minPrice, setMinPrice] = useState(initialPrice.min || 0);
  const [maxPrice, setMaxPrice] = useState(initialPrice.max || 110000);
  const [sort, setSort] = useState("best-selling");
  const [page, setPage] = useState(initialPagination.page || 1);
  const [limit] = useState(initialPagination.limit || 9);
  const [loading, setLoading] = useState(false);

  const priceRange = {
    min: filters?.price?.min || 0,
    max: filters?.price?.max || 110000,
  };

  useEffect(() => {
    const getFilteredProducts = async () => {
      try {
        setLoading(true);

        const response = await getReadyToShipProducts({
          color: selectedColors.join(","),
          material: selectedMaterials.join(","),
          size: selectedSizes.join(","),
          parentCategory: selectedCategory,
          availability,
          minPrice,
          maxPrice,
          sort,
          page,
          limit,
        });

        if (response?.success) {
          setProducts(response.products || []);
          setFilters((currentFilters) => response.filters || currentFilters);
          setPagination(
            response.pagination || {
              page,
              limit,
              total: response.products?.length || 0,
              totalPages: 1,
            }
          );
        }
      } catch (error) {
        console.error("Ready to ship listing error:", error);
      } finally {
        setLoading(false);
      }
    };

    getFilteredProducts();
  }, [
    selectedColors,
    selectedMaterials,
    selectedSizes,
    selectedCategory,
    availability,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  ]);

  const toggleValue = (value, setter) => {
    setPage(1);
    setter((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  };

  const resetFilters = () => {
    setSelectedColors([]);
    setSelectedMaterials([]);
    setSelectedSizes([]);
    setSelectedCategory("");
    setAvailability("");
    setMinPrice(priceRange.min);
    setMaxPrice(priceRange.max);
    setSort("best-selling");
    setPage(1);
  };

  return (
    <section className="w-full overflow-x-clip bg-[#f7f0e7] px-4 py-8 lg:px-6">
      <div className="mx-auto grid w-full max-w-[1640px] gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="h-fit space-y-8 bg-[#f7f0e7]">
          <FilterBlock title="Availability">
            <FilterCheck
              label="In stock"
              checked={availability === "in-stock"}
              onChange={() => {
                setPage(1);
                setAvailability(availability === "in-stock" ? "" : "in-stock");
              }}
            />
            <FilterCheck
              label="Out of stock"
              checked={availability === "out-of-stock"}
              muted
              onChange={() => {
                setPage(1);
                setAvailability(
                  availability === "out-of-stock" ? "" : "out-of-stock"
                );
              }}
            />
          </FilterBlock>

          <FilterBlock title="Price">
            <div className="flex justify-between text-sm text-[#20160f]">
              <span>Rs.{minPrice}</span>
              <span>Rs.{maxPrice}</span>
            </div>
            <div className="mt-2 space-y-3">
              <input
                type="range"
                min={priceRange.min}
                max={priceRange.max}
                value={minPrice}
                onChange={(event) => {
                  setPage(1);
                  setMinPrice(Math.min(Number(event.target.value), maxPrice));
                }}
                className="w-full accent-[#6f3f16]"
              />
              <input
                type="range"
                min={priceRange.min}
                max={priceRange.max}
                value={maxPrice}
                onChange={(event) => {
                  setPage(1);
                  setMaxPrice(Math.max(Number(event.target.value), minPrice));
                }}
                className="w-full accent-[#6f3f16]"
              />
            </div>
          </FilterBlock>

          <FilterBlock title="Size">
            {(filters?.sizes?.length
              ? filters.sizes
              : [
                  { _id: "4 Seater", name: "4 Seater" },
                  { _id: "6 Seater", name: "6 Seater" },
                  { _id: "8 Seater", name: "8 Seater" },
                ]
            ).map((size) => {
              const value = getFilterValue(size);

              return (
                <FilterCheck
                  key={value}
                  label={size.name}
                  checked={selectedSizes.includes(value)}
                  onChange={() => toggleValue(value, setSelectedSizes)}
                />
              );
            })}
          </FilterBlock>

          <FilterBlock title="Categories">
            <div className="space-y-1">
              {filters?.categories?.map((category) => {
                const value = getFilterValue(category);
                const active = selectedCategory === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setSelectedCategory(active ? "" : value);
                    }}
                    className="flex w-full items-center justify-between py-2 text-left text-[18px] text-black"
                  >
                    <span>{category.name}</span>
                    <span className="text-3xl leading-none">
                      {active ? "-" : "+"}
                    </span>
                  </button>
                );
              })}
            </div>
          </FilterBlock>

          {!!filters?.colors?.length && (
            <FilterBlock title="Color">
              {filters.colors.map((color) => {
                const value = getFilterValue(color);

                return (
                  <FilterCheck
                    key={value}
                    label={color.name}
                    checked={selectedColors.includes(value)}
                    onChange={() => toggleValue(value, setSelectedColors)}
                  />
                );
              })}
            </FilterBlock>
          )}

          {!!filters?.materials?.length && (
            <FilterBlock title="Material">
              {filters.materials.map((material) => {
                const value = getFilterValue(material);

                return (
                  <FilterCheck
                    key={value}
                    label={material.name}
                    checked={selectedMaterials.includes(value)}
                    onChange={() => toggleValue(value, setSelectedMaterials)}
                  />
                );
              })}
            </FilterBlock>
          )}

          <button
            type="button"
            onClick={resetFilters}
            className="border border-[#6f3f16] px-6 py-3 text-sm font-semibold uppercase text-[#6f3f16]"
          >
            Reset Filters
          </button>
        </aside>

        <main className="min-w-0 overflow-hidden">
          <div className="mb-7 flex items-center justify-between gap-4">
            <div className="flex gap-3">
              <button
                type="button"
                aria-label="Grid view"
                className="text-black"
              >
                <Grid3X3 className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="List view"
                className="text-[#888]"
              >
                <List className="h-6 w-6" />
              </button>
            </div>

            <select
              value={sort}
              onChange={(event) => {
                setPage(1);
                setSort(event.target.value);
              }}
              className="h-11 rounded-[4px] border border-[#7d5737] bg-white px-4 text-[15px] text-[#1b1b1b] outline-none"
            >
              <option value="best-selling">Best Selling</option>
              <option value="name-az">A to Z</option>
              <option value="name-za">Z to A</option>
              <option value="price-low">Price Low to High</option>
              <option value="price-high">Price High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          {loading ? (
            <div className="py-24 text-center text-[#6f3f16]">
              Loading products...
            </div>
          ) : products.length ? (
            <>
              <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ReadyToShipProductCard key={product._id} product={product} />
                ))}
              </div>

              <Pagination
                page={pagination.page || page}
                totalPages={pagination.totalPages || 1}
                total={pagination.total || products.length}
                limit={pagination.limit || limit}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="bg-white py-20 text-center">
              <h3 className="text-xl font-semibold text-[#242424]">
                No Ready To Ship Products Found
              </h3>
              <p className="mt-3 text-sm text-[#777]">
                Admin backend se product data nahi mila.
              </p>
            </div>
          )}
        </main>
      </div>
    </section>
  );
}

function Pagination({ page, totalPages, total, limit, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#e2d4c5] pt-6 sm:flex-row">
      <p className="text-sm font-medium text-[#6f625b]">
        Showing {startItem}-{endItem} of {total} products
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="grid h-10 w-10 place-items-center rounded-[4px] border border-[#7d5737] bg-white text-[#221915] transition hover:bg-[#6f3f16] hover:text-white disabled:cursor-not-allowed disabled:border-[#d8c9b8] disabled:text-[#b8aa9a] disabled:hover:bg-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            aria-label={`Page ${pageNumber}`}
            aria-current={pageNumber === page ? "page" : undefined}
            onClick={() => onPageChange(pageNumber)}
            className={`h-10 min-w-10 rounded-[4px] border px-3 text-sm font-semibold transition ${
              pageNumber === page
                ? "border-[#6f3f16] bg-[#6f3f16] text-white"
                : "border-[#7d5737] bg-white text-[#221915] hover:bg-[#6f3f16] hover:text-white"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="grid h-10 w-10 place-items-center rounded-[4px] border border-[#7d5737] bg-white text-[#221915] transition hover:bg-[#6f3f16] hover:text-white disabled:cursor-not-allowed disabled:border-[#d8c9b8] disabled:text-[#b8aa9a] disabled:hover:bg-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function FilterBlock({ title, children }) {
  return (
    <div>
      <h2 className="mb-5 text-[20px] font-bold uppercase text-black">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function FilterCheck({ label, checked, onChange, muted = false }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 text-[16px] ${
        muted ? "text-[#888]" : "text-black"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-5 w-5 rounded-none border border-[#c9bba9] accent-[#6f3f16]"
      />
      <span>{label}</span>
    </label>
  );
}

function ReadyToShipProductCard({ product }) {
  const productImage = buildProductImageUrl(
    product.image,
    product.base_url || product.imageBase
  );
  const productName = product.name || product.title || "Product";
  const productSlug = product.slug || product._id;
  const discount = getDiscount(product);

  return (
    <article className="group">
      <Link
        href={`/product-details/${productSlug}`}
        className="relative block aspect-square overflow-hidden rounded-[14px] bg-white"
      >
        <img
          src={productImage}
          alt={productName}
          width={620}
          height={620}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        {discount && (
          <span className="absolute left-4 top-4 rounded-[8px] bg-[#6f3f16] px-4 py-2 text-sm font-bold text-white">
            {discount}
          </span>
        )}

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 overflow-hidden rounded-[4px] opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            aria-label={`Add ${productName} to wishlist`}
            className="grid h-14 w-14 place-items-center bg-black text-white transition hover:bg-[#6f3f16]"
            onClick={(event) => {
              event.preventDefault();
              toggleWishlist({
                ...product,
                image: productImage,
              });
            }}
          >
            <Heart className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={`Add ${productName} to cart`}
            className="grid h-14 w-14 place-items-center bg-black text-white transition hover:bg-[#6f3f16]"
            onClick={(event) => {
              event.preventDefault();
              addToCart({
                ...product,
                image: productImage,
              });
            }}
          >
            <ShoppingCart className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={`View ${productName}`}
            className="grid h-14 w-14 place-items-center bg-black text-white transition hover:bg-[#6f3f16]"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>
      </Link>

      <div className="px-3 pt-4 text-center">
        <h3 className="truncate text-[18px] font-bold text-black">
          <Link href={`/product-details/${productSlug}`}>{productName}</Link>
        </h3>
        <p className="mt-3 text-[16px]">
          {product.oldPrice > product.price && (
            <span className="mr-4 text-[#8f8f8f] line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
          <span className="font-bold text-[#5b2f10]">
            {formatPrice(product.price)}
          </span>
        </p>
      </div>
    </article>
  );
}
