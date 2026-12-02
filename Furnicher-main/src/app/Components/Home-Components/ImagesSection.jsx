import Link from "next/link";

export default function ImagesSection() {
  return (
    <section
      className="banner-fullwidth-banner relative overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage:
          "url('https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/home-page/e9234fa4-3ff6-4a6e-a00e-0c9ff26e7b20-1670180400.jpg')",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-[#fff7ec]/95 via-[#fff7ec]/60 to-transparent" />
      <div className="banner-fullwidth-surface">
        <div className="site-container relative">
          <div className="flex min-h-[300px] items-center md:min-h-[360px]">
            <div className="banner-fullwidth-copy max-w-lg text-left text-black">
              <p className="section-kicker">New Season</p>
              <h2 className="section-title mt-2">
                New Trending Collection
              </h2>
              <span className="mt-4 block text-base leading-7 text-[#5f514a] md:text-lg">
                We Believe That Good Design is Always in Season
              </span>
              <Link
                href="/ready-to-ship"
                className="mt-7 inline-flex h-12 items-center justify-center rounded-[4px] bg-[#8b572f] px-7 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#221915]"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
