import Link from "next/link";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";

export default function Thankyou() {
  return (
    <div className="min-h-screen bg-[#fcfaf7]">
      <InnerPageHero title="Thank You" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto max-w-6xl rounded-[24px] border border-[#eadfd7] bg-white p-8 shadow-[0_10px_40px_rgba(0,0,0,0.06)] md:p-12">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f2e6db] text-4xl text-[#c09578]">
              ✓
            </div>
            <h1 className="mt-6 text-3xl font-semibold text-[#171717] sm:text-4xl">
              Your order has been placed successfully!
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#5c6773]">
              Thank you for shopping with us. We have received your order and will start processing it shortly.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-[#eadfd7] bg-[#faf8f6] p-6 text-left">
              <h2 className="text-xl font-semibold text-[#171717]">Order Details</h2>
              <div className="mt-6 space-y-4 text-[15px] text-[#5c6773]">
                <div className="flex items-center justify-between border-b border-[#e6dacf] pb-3">
                  <span>Order Number</span>
                  <span className="font-semibold text-[#171717]">#FR-10245</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#e6dacf] pb-3">
                  <span>Status</span>
                  <span className="font-semibold text-[#2f8f4f]">Confirmed</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#e6dacf] pb-3">
                  <span>Payment</span>
                  <span className="font-semibold text-[#171717]">Cash on Delivery</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Estimated Delivery</span>
                  <span className="font-semibold text-[#171717]">3-5 business days</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#eadfd7] bg-white p-6 text-left">
              <h2 className="text-xl font-semibold text-[#171717]">What happens next?</h2>
              <ul className="mt-5 space-y-3 text-[15px] text-[#5c6773]">
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#c09578]" />
                  Our team will confirm your order shortly.
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#c09578]" />
                  You will receive an update on your phone or email.
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#c09578]" />
                  If needed, our support team will contact you.
                </li>
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/"
                  className="inline-flex h-[48px] items-center justify-center rounded-full bg-[#c09578] px-6 font-semibold text-white transition hover:bg-[#ab8163]"
                >
                  Continue Shopping
                </Link>
                <Link
                  href="/order"
                  className="inline-flex h-[48px] items-center justify-center rounded-full border border-[#eadfd7] px-6 font-semibold text-[#171717] transition hover:border-[#c09578] hover:text-[#c09578]"
                >
                  View Orders
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
