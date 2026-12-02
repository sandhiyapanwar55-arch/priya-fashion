import Link from "next/link";

export default function InnerPageHero({ title, current }) {
  return (
    <section className="bg-[#f8f6f3] px-4 py-14 md:py-20">
      <div className="mx-auto max-w-[1640px] text-center">
        <p className="text-sm uppercase tracking-[0.24em] text-[#c09578]">
          Furniture Store
        </p>
        <h1 className="mt-4 text-[34px] font-semibold text-[#171717] md:text-[44px]">
          {title}
        </h1>
        <div className="mt-5 flex items-center justify-center gap-3 text-[15px] text-[#5c6773]">
          <Link href="/" className="transition hover:text-[#c09578]">
            Home
          </Link>
          <span>/</span>
          <span>{current ?? title}</span>
        </div>
      </div>
    </section>
  );
}
