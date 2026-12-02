"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import Link from "next/link";
import { ArrowLeft, Package, MapPin, DollarSign, Calendar } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import InnerPageHero from "../../Components/Page-Sections/InnerPageHero";
import AccountMenu from "../../Components/Common/AccountMenu";
import { getOrderDetails } from "../../api-services/orderApi";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const token = useSelector((myStore) => myStore.userStore.token);
  const orderId = params?.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrderDetails = useCallback(async () => {
    try {
      await Promise.resolve();
      setLoading(true);
      setError(null);

      const response = await getOrderDetails(orderId, token);

      console.log("Order Details Response:", response);

      if (response?.status) {
        setOrder(response.data || response.order || response);
      } else {
        setError(response?.message || "Failed to load order details");
        toast.error("Order details load nahi ho sake");
      }
    } catch (err) {
      console.log("Order Details Error:", err);
      setError(err?.message || "Error fetching order details");
      toast.error("Kuch error aya order details load karte waqt");
    } finally {
      setLoading(false);
    }
  }, [orderId, token]);

  useEffect(() => {
    if (!token) {
      router.push("/login-register");
      return;
    }

    if (orderId) {
      const timer = window.setTimeout(() => {
        fetchOrderDetails();
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [token, orderId, router, fetchOrderDetails]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
      case "completed":
        return "text-green-600";
      case "pending":
        return "text-yellow-600";
      case "failed":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="bg-white">
      <InnerPageHero title="Order Details" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
            {/* Account Menu Sidebar */}
            <AccountMenu />

            {/* Main Content */}
            <div>
          {/* Back Button */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-[#c09578] hover:text-[#a07860] transition"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Orders
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="border border-[#eadfd7] bg-[#faf8f6] rounded-lg px-6 py-14 text-center">
              <Package className="mx-auto h-12 w-12 text-[#c09578] mb-4" />
              <p className="text-lg text-[#5c6773]">Loading order details...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="border border-red-300 bg-red-50 rounded-lg px-6 py-4 mb-6">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {/* Order Details */}
          {!loading && order && (
            <>
              {/* Order Header */}
              <div className="border border-[#eadfd7] rounded-lg bg-white p-6 mb-6 shadow-sm">
                <div className="grid md:grid-cols-3 gap-6">
                  {/* <div>
                    <p className="text-sm text-[#c09578] font-semibold uppercase">Order ID</p>
                    <p className="mt-2 text-lg font-bold text-[#171717]">{order._id || order.id}</p>
                  </div> */}

                  <div>
                    <p className="text-sm text-[#c09578] font-semibold uppercase">Order Date</p>
                    <p className="mt-2 text-lg font-bold text-[#171717]">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#c09578] font-semibold uppercase">Status</p>
                    <p className={`mt-2 px-3 py-1 rounded text-sm font-semibold w-fit ${getStatusColor(order.status)}`}>
                      {order.status || "Pending"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#c09578] font-semibold uppercase">Payment</p>
                    <p className={`mt-2 text-sm font-semibold ${getPaymentStatusColor(order.paymentStatus)}`}>
                      {order.paymentStatus || order.paymentMethod || "Pending"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Products Section */}
              <div className="border border-[#eadfd7] rounded-lg bg-white p-6 mb-6 shadow-sm">
                <h2 className="text-2xl font-bold text-[#171717] mb-6 flex items-center gap-2">
                  <Package className="h-6 w-6 text-[#c09578]" />
                  Order Items
                </h2>

                <div className="space-y-6">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, idx) => (
                      <div key={idx} className="border border-[#eadfd7] rounded-lg p-4 hover:shadow-md transition">
                        <div className="grid md:grid-cols-4 gap-4 items-start">
                          {/* Product Image */}
                          <div className="md:col-span-1">
                            <img
                              src={item.image || "https://via.placeholder.com/150?text=Product"}
                              alt={item.name || "Product"}
                              className="w-full h-40 object-cover rounded-lg bg-[#f8f5f2]"
                            />
                          </div>

                          {/* Product Info */}
                          <div className="md:col-span-3">
                            <div className="grid md:grid-cols-3 gap-6">
                              <div>
                                <p className="text-sm text-[#c09578] font-semibold uppercase">Product Name</p>
                                <p className="mt-1 text-lg font-bold text-[#171717]">{item.name || "N/A"}</p>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm text-[#c09578] font-semibold uppercase">Quantity</p>
                                  <p className="mt-1 text-lg font-bold text-[#171717]">
                                    {item.qty || 1} pcs
                                  </p>
                                </div>

                                <div>
                                  <p className="text-sm text-[#c09578] font-semibold uppercase">Price</p>
                                  <p className="mt-1 text-lg font-bold text-[#171717]">
                                    ₹{item.price || 0}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <p className="text-sm text-[#c09578] font-semibold uppercase">Total</p>
                                <p className="mt-1 text-xl font-bold text-[#c09578]">
                                  ₹{(item.price * item.qty) || 0}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-[#5c6773]">No items in this order</p>
                  )}
                </div>
              </div>

              {/* Shipping Address */}
              {order.shippingAddress && (
                <div className="border border-[#eadfd7] rounded-lg bg-white p-6 mb-6 shadow-sm">
                  <h2 className="text-2xl font-bold text-[#171717] mb-6 flex items-center gap-2">
                    <MapPin className="h-6 w-6 text-[#c09578]" />
                    Shipping Address
                  </h2>

                  <div className="bg-[#faf8f6] rounded-lg p-6">
                    <p className="text-lg font-semibold text-[#171717]">
                      {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                    </p>
                    <p className="mt-2 text-[#5c6773]">{order.shippingAddress.address}</p>
                    <p className="text-[#5c6773]">
                      {order.shippingAddress.city}, {order.shippingAddress.postal}
                    </p>
                    <p className="mt-2 font-semibold text-[#171717]">{order.shippingAddress.email}</p>
                    <p className="text-[#171717]">{order.shippingAddress.phone}</p>
                  </div>
                </div>
              )}

              {/* Order Summary */}
              <div className="border border-[#eadfd7] rounded-lg bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-[#171717] mb-6 flex items-center gap-2">
                  <DollarSign className="h-6 w-6 text-[#c09578]" />
                  Order Summary
                </h2>

                <div className="space-y-3 bg-[#faf8f6] rounded-lg p-6">
                  <div className="flex justify-between text-[#5c6773]">
                    <span>Subtotal</span>
                    <span>₹{order.subtotal || order.totalAmount || 0}</span>
                  </div>

                  <div className="flex justify-between text-[#5c6773]">
                    <span>Shipping</span>
                    <span>₹{order.shipping || 0}</span>
                  </div>

                  <div className="flex justify-between text-[#5c6773]">
                    <span>Tax</span>
                    <span>₹{order.tax || 0}</span>
                  </div>

                  <div className="border-t border-[#eadfd7] pt-3 mt-3">
                    <div className="flex justify-between text-xl font-bold text-[#171717]">
                      <span>Total Amount</span>
                      <span className="text-[#c09578]">₹{order.totalAmount || 0}</span>
                    </div>
                  </div>

                  {order.paymentMethod && (
                    <div className="text-sm text-[#5c6773] mt-4">
                      <p>Payment Method: <span className="font-semibold">{order.paymentMethod}</span></p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => fetchOrderDetails()}
                  className="flex-1 bg-[#c09578] text-white px-6 py-3 font-semibold rounded hover:bg-[#a07860] transition"
                >
                  Refresh
                </button>

                <Link
                  href="/order"
                  className="flex-1 bg-[#eadfd7] text-[#171717] px-6 py-3 font-semibold rounded hover:bg-[#d8c4b3] transition text-center"
                >
                  Back to Orders
                </Link>
              </div>
            </>
          )}
            </div>
          </div>
        </div>
      </section>

      <ToastContainer />
    </div>
  );
}
