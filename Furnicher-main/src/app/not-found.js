import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#f8f6f3] px-4 py-16">
      <div className="w-full max-w-[720px] rounded-sm bg-white px-8 py-14 text-center shadow-[0_18px_45px_rgba(0,0,0,0.08)] md:px-14">
        <span className="inline-block border border-[#e2d1c4] px-4 py-2 text-[13px] font-medium uppercase tracking-[0.25em] text-[#c09578]">
          Page Not Found
        </span>

        <h1 className="mt-8 text-[58px] font-semibold leading-none text-[#171717] md:text-[80px]">
          404
        </h1>
        <h2 className="mt-5 text-[30px] font-semibold text-[#171717] md:text-[38px]">
          Sorry, we could not find this page
        </h2>
        <p className="mx-auto mt-4 max-w-[520px] text-[17px] leading-8 text-[#5c6773]">
          The page you are looking for may have been moved, deleted, or never
          existed in this collection.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-[54px] items-center justify-center bg-[#c09578] px-8 text-[16px] font-semibold text-white transition-colors duration-300 hover:bg-[#ab8163]"
          >
            Back To Home
          </Link>
          <Link
            href="/"
            className="inline-flex h-[54px] items-center justify-center border border-[#d8c4b3] px-8 text-[16px] font-semibold text-[#171717] transition-colors duration-300 hover:border-[#c09578] hover:text-[#c09578]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
