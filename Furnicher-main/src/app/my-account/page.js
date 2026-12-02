import Link from "next/link";
import InnerPageHero from "../Components/Page-Sections/InnerPageHero";

export default function MyAccountPage() {
  return (
    <div className="bg-white">
      <InnerPageHero title="My Account" />

      <section className="px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="border border-[#eadfd7] bg-[#faf8f6] px-6 py-8 md:px-8">
            <h2 className="text-[28px] font-semibold text-[#171717]">Login</h2>
            <div className="mt-7 space-y-5">
              <input
                type="email"
                placeholder="Email Address"
                className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
              />
              <input
                type="password"
                placeholder="Password"
                className="h-[52px] w-full border border-[#ececec] bg-white px-4 py-3 outline-none transition focus:border-[#c09578]"
              />
              <button className="inline-flex h-[52px] items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition hover:bg-[#ab8163]">
                Sign In
              </button>
            </div>
          </div>

          <div className="border border-[#eadfd7] bg-white px-6 py-8 md:px-8">
            <h2 className="text-[28px] font-semibold text-[#171717]">
              Create Account
            </h2>
            <div className="mt-7 grid gap-5 md:grid-cols-2">
              <input
                type="text"
                placeholder="First Name"
                className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]"
              />
              <input
                type="text"
                placeholder="Last Name"
                className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578]"
              />
              <input
                type="email"
                placeholder="Email Address"
                className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2"
              />
              <input
                type="password"
                placeholder="Password"
                className="h-[52px] border border-[#ececec] px-4 py-3 outline-none transition focus:border-[#c09578] md:col-span-2"
              />
            </div>
            <button className="mt-7 inline-flex h-[52px] items-center justify-center bg-[#171717] px-8 text-[16px] font-semibold text-white transition hover:bg-[#c09578]">
              Register
            </button>
            <p className="mt-6 text-[15px] text-[#5c6773]">
              Already have an account?{" "}
              <Link href="/my-dashboard" className="text-[#c09578]">
                Go to dashboard
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
