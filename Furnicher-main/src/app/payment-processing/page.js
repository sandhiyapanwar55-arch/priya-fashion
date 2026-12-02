"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";
import { clearCart, formatRupees, getOrder, saveOrder } from "../utils/store";

export default function PaymentProcessingPage() {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setOrder(getOrder()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function completePayment() {
    if (!order) {
      return;
    }

    setProcessing(true);
    window.setTimeout(() => {
      const paidOrder = { ...order, status: "Paid", paidAt: "11 Jun 2026" };
      saveOrder(paidOrder);
      clearCart();
      router.push("/my-dashboard");
    }, 1200);
  }

  return (
    <div className="bg-white">
      <InnerPageHero title="Payment Processing" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_380px]">
          <div className="border border-[#eadfd7] bg-white px-6 py-8 md:px-8">
            <h1 className="text-[30px] font-semibold text-[#171717]">Complete Your Payment</h1>
            <p className="mt-3 text-[#5c6773]">
              Payment details verify karo, phir success ke baad order dashboard me show hoga.
            </p>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="border border-[#eadfd7] bg-[#faf8f6] p-5">
                <p className="text-sm uppercase tracking-[0.18em] text-[#c09578]">UPI</p>
                <p className="mt-3 text-xl font-semibold text-[#171717]">furniture@upi</p>
                <p className="mt-2 text-sm text-[#5c6773]">Google Pay, PhonePe, Paytm supported</p>
              </div>
              <div className="border border-[#eadfd7] bg-[#faf8f6] p-5">
                <p className="text-sm uppercase tracking-[0.18em] text-[#c09578]">Card</p>
                <p className="mt-3 text-xl font-semibold text-[#171717]">Visa / Mastercard</p>
                <p className="mt-2 text-sm text-[#5c6773]">Secure demo card processing</p>
              </div>
            </div>

            <button
              type="button"
              onClick={completePayment}
              disabled={!order || processing}
              className="mt-8 inline-flex h-[52px] items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition hover:bg-[#ab8163] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processing ? "Processing..." : "Pay Now"}
            </button>
            <Link href="/checkout" className="ml-4 inline-flex h-[52px] items-center justify-center px-4 font-semibold text-[#5c6773] hover:text-[#c09578]">
              Back To Checkout
            </Link>
          </div>

          <aside className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-8">
            <h2 className="text-[26px] font-semibold text-[#171717]">Order Summary</h2>
            {order ? (
              <div className="mt-6 space-y-4 text-[#5c6773]">
                <div className="flex justify-between">
                  <span>Order ID</span>
                  <span>{order.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment</span>
                  <span className="uppercase">{order.payment}</span>
                </div>
                <div className="border-t border-[#e6dacf] pt-4">
                  {order.items.map((item) => (
                    <div key={item.slug} className="mb-3 flex justify-between gap-4">
                      <span>{item.title} x {item.qty}</span>
                      <span>{item.price}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between border-t border-[#e6dacf] pt-4 text-[18px] font-semibold text-[#171717]">
                  <span>Total</span>
                  <span>{formatRupees(order.total)}</span>
                </div>
              </div>
            ) : (
              <p className="mt-6 text-[#5c6773]">No pending order found.</p>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
