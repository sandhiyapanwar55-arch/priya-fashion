"use client";

import Link from "next/link";
import { RefreshCw, ShoppingBag } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import AccountMenu from "../Components/Common/AccountMenu";
import { getOrders } from "../api-services/orderApi";

export default function OrderPage() {
  const router = useRouter();

  const token = useSelector((myStore) => myStore.userStore.token);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      await Promise.resolve();
      setLoading(true);
      setError(null);

      const response = await getOrders(token);

      console.log("Orders Response:", response);

      if (response?.status) {
        setOrders(response.data || response.orders || []);
      } else {
        setOrders([]);
        setError(response?.message || "Failed to load orders");
      }
    } catch (err) {
      console.log("Order Error:", err);

      setError(err?.message || "Error fetching orders");

      toast.error("Kuch error aaya order load karte waqt");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      router.push("/login-register");
      return;
    }

    const timer = window.setTimeout(() => {
      fetchOrders();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [token, router, fetchOrders]);

  const handleRefresh = () => {
    fetchOrders();
  };

  return (
    <>
      <div className="bg-white">
        <InnerPageHero title="My Orders" />

        <section className="px-4 py-14 md:py-20">
          <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[300px_1fr]">

            {/* ACCOUNT MENU */}
            <AccountMenu />

            {/* MAIN */}
            <div>

              {/* TITLE */}
              <div className="mb-8 flex flex-col justify-between gap-5 border border-[#eadfd7] bg-white px-6 py-7 md:flex-row md:items-center">

                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-[#c09578]">
                    Account Orders
                  </p>

                  <h1 className="mt-3 text-[28px] font-semibold text-[#171717] md:text-[34px]">
                    Order History
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={loading}
                  className="inline-flex h-[48px] items-center justify-center gap-2 border border-[#d8c4b3] px-6 font-semibold text-[#171717] transition hover:border-[#c09578] hover:text-[#c09578] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      loading ? "animate-spin" : ""
                    }`}
                  />

                  Refresh
                </button>
              </div>

              {/* ERROR */}
              {error && (
                <div className="mb-6 border border-[#eadfd7] bg-[#faf8f6] px-5 py-4 text-[#c09578]">
                  {error}
                </div>
              )}

              {/* LOADING */}
              {loading && (
                <div className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-14 text-center">
                  <p className="text-lg text-[#5c6773]">
                    Loading Orders...
                  </p>
                </div>
              )}

              {/* NO ORDERS */}
              {!loading && orders.length === 0 && !error && (
                <div className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-14 text-center">

                  <ShoppingBag className="mx-auto h-12 w-12 text-[#c09578]" />

                  <h2 className="mt-5 text-2xl font-semibold text-[#171717]">
                    No Orders Found
                  </h2>

                  <p className="mt-3 text-[#5c6773]">
                    Abhi tak koi order place nahi kiya hai.
                  </p>

                  <Link
                    href="/"
                    className="mt-6 inline-flex bg-[#c09578] px-7 py-3 font-semibold text-white"
                  >
                    Start Shopping
                  </Link>

                </div>
              )}

              {/* ORDERS LIST */}
              {!loading && orders.length > 0 && (
                <div className="space-y-6">

                  {orders.map((order) => {

                    const orderId = order?._id || order?.id;

                    return (
                      <div
                        key={orderId}
                        className="border border-[#eadfd7] bg-white p-5"
                      >

                        {/* ORDER HEADER */}
                        <div className="mb-3 flex items-start justify-between">

                          <div>
                            <div className="text-sm text-[#c09578]">
                              Order ID
                            </div>

                            <div className="mt-1 break-all font-semibold text-[#171717]">
                              {orderId}
                            </div>
                          </div>

                          <div className="text-sm text-[#5c6773]">
                            <div className="font-semibold capitalize text-[#c09578]">
                              {order?.status || "Pending"}
                            </div>
                          </div>

                        </div>

                        {/* PRODUCTS */}
                        <div className="text-sm text-[#5c6773]">

                          <div className="mb-2 font-semibold text-[#171717]">
                            Products:
                          </div>

                          <ul className="space-y-2">

                            {order?.items && order.items.length > 0 ? (

                              order.items.map((item, idx) => {

                                const quantity =
                                  item?.qty ||
                                  item?.quantity ||
                                  1;

                                const price =
                                  Number(item?.price) || 0;

                                return (
                                  <li
                                    key={item?._id || idx}
                                    className="flex justify-between gap-4 border-b border-[#f0e7df] pb-2"
                                  >

                                    <span>
                                      {item?.name || "Product"} x{" "}
                                      {quantity}
                                    </span>

                                    <span className="font-semibold">
                                      ₹{price * quantity}
                                    </span>

                                  </li>
                                );
                              })

                            ) : (

                              <li className="text-[#c09578]">
                                No products
                              </li>

                            )}

                          </ul>

                        </div>

                        {/* TOTAL + DETAILS */}
                        <div className="mt-4 flex items-center justify-between">

                          <div className="text-sm text-[#5c6773]">

                            <div className="font-semibold text-[#171717]">
                              Total
                            </div>

                            <div className="mt-1 font-semibold text-[#c09578]">
                              ₹{order?.totalAmount || 0}
                            </div>

                          </div>

                          <Link
                            href={`/order-details/${orderId}`}
                            className="text-[#c09578] underline hover:text-[#171717]"
                          >
                            View Details
                          </Link>

                        </div>

                      </div>
                    );
                  })}

                </div>
              )}

            </div>
          </div>
        </section>
      </div>

      <ToastContainer position="top-right" />
    </>
  );
}
