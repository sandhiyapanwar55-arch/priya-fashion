"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import AccountMenu from "../Components/Common/AccountMenu";
import { fetchCartById } from "../slice/cartSLise";
import { fetchWishlist, removeFromWishlist } from "../slice/wishlistSlice";
import { openCartDrawer } from "../utils/store";

export default function WishlistPage() {
  const [message, setMessage] = useState("");
  const apibaseUrl = process.env.NEXT_PUBLIC_API_URL;
  const dispatch = useDispatch();
  const token = useSelector((myAllstore) => myAllstore.userStore.token);
  const { wishlist } = useSelector((myAllstore) => myAllstore.wishlistStore);

  useEffect(() => {
    if (token) {
      dispatch(fetchWishlist());
    }
  }, [token, dispatch]);

  function flash(value) {
    setMessage(value);
    window.setTimeout(() => {
      setMessage("");
    }, 1400);
  }

  async function moveToCart(item) {
    if (!token) {
      flash("Please First Login");
      return;
    }

    const cartObj = {
      name: item.name,
      price: item.price,
      image: item.image,
      qty: 1,
      productId: item.productId?._id || item.productId,
      slug: item.slug,
      category: item.category,
    };

    try {
      const res = await axios.post(`${apibaseUrl}cart/add-to-cart`, cartObj, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data?.status) {
        const result = await dispatch(fetchCartById()).unwrap();
        openCartDrawer({
          product: cartObj,
          cart: result,
        });
        flash(`${item.name} added to cart`);
      } else {
        flash(res.data?.message || "Unable to add product to cart");
      }
    } catch (error) {
      console.log("Add Wishlist Item To Cart Error:", error);
      flash("Unable to add product to cart");
    }
  }

  async function handleRemove(id) {
    const result = await dispatch(removeFromWishlist(id));

    if (removeFromWishlist.fulfilled.match(result) && result.payload?.status) {
      flash(result.payload?.message || "Product removed from wishlist");
    } else {
      flash(result.payload?.message || "Unable to remove product from wishlist");
    }
  }

  return (
    <div className="bg-white">
      <InnerPageHero title="Wishlist" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[300px_1fr]">
          <AccountMenu />

          <div>
            {message && (
              <div className="mb-5 border border-[#eadfd7] bg-[#faf8f6] px-5 py-3 font-semibold text-[#c09578]">
                {message}
              </div>
            )}

            <div className="overflow-hidden border border-[#eadfd7] bg-white">
              {wishlist.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="bg-[#faf8f6] text-left text-[#171717]">
                        <th className="px-6 py-4 font-semibold">Product</th>
                        <th className="px-6 py-4 font-semibold">Price</th>
                        <th className="px-6 py-4 font-semibold">Availability</th>
                        <th className="px-6 py-4 font-semibold">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {wishlist.map((item) => (
                        <tr key={item._id} className="border-t border-[#efefef]">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <img
                                src={item.image}
                                alt={item.name || "Product"}
                                width={80}
                                height={80}
                                className="h-20 w-20 object-cover"
                              />

                              <div>
                                <Link
                                  href={`/product-details/${item.slug || ""}`}
                                  className="text-[18px] font-semibold text-[#171717] transition hover:text-[#c09578]"
                                >
                                  {item.name}
                                </Link>

                                <p className="mt-1 text-sm text-[#5c6773]">
                                  {item.category}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-[#5c6773]">Rs.{item.price}</td>

                          <td className="px-6 py-5 text-[#c09578]">In Stock</td>

                          <td className="px-6 py-5">
                            <div className="flex flex-wrap gap-3">
                              <button
                                type="button"
                                onClick={() => moveToCart(item)}
                                className="inline-flex h-[46px] items-center justify-center bg-[#c09578] px-6 text-sm font-semibold text-white transition hover:bg-[#ab8163]"
                              >
                                Add To Cart
                              </button>

                              <button
                                type="button"
                                onClick={() => handleRemove(item._id)}
                                className="text-sm font-semibold text-[#c09578] hover:text-[#171717]"
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-6 py-16 text-center">
                  <h2 className="text-2xl font-semibold text-[#171717]">
                    Your wishlist is empty
                  </h2>

                  <Link
                    href="/"
                    className="mt-5 inline-flex h-12 items-center justify-center bg-[#c09578] px-8 font-semibold text-white hover:bg-[#ab8163]"
                  >
                    Browse Products
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/cart"
                className="inline-flex h-[52px] items-center justify-center border border-[#d8c4b3] px-8 text-[16px] font-semibold text-[#171717] transition hover:border-[#c09578] hover:text-[#c09578]"
              >
                View Cart
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
