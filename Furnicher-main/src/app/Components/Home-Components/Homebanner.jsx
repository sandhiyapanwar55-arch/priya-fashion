"use client";

import Link from "next/link";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function Homebanner({ imagepath, sdata }) {
  const sliderData = sdata || [];
  const imagePath = imagepath || "";

  return (
    <section className="relative overflow-hidden">
      <Swiper
        modules={[Autoplay, EffectFade, Navigation, Pagination]}
        slidesPerView={1}
        loop={sliderData.length > 1}
        effect="fade"
        speed={900}
        autoplay={{ delay: 3500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation
        className="home-banner-swiper"
      >
        {sliderData.map((obj, index) => (
          <SwiperSlide key={obj.id || index} className="!w-full">
            <div
              className="banner-panel relative h-[390px] w-full bg-cover bg-center bg-no-repeat sm:h-[470px] lg:h-[560px]"
              style={{
                backgroundImage: `url("${imagePath}${obj.image}")`,
                backgroundSize: "cover",
                backgroundPosition: "center center",
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-black/58 via-black/18 to-transparent" />
              <div className="relative flex h-full w-full items-center">
                <div className="mx-auto w-full max-w-[1640px] px-5 lg:px-8">
                  <div className="banner-copy max-w-[620px] text-white">
                    <p className="section-kicker text-[#f0c4a1]">
                      Curated Home Living
                    </p>
                    <h1 className="mt-3 text-[38px] font-bold leading-[1.05] md:text-[58px]">
                      {obj.title || "Furniture Made for Real Homes"}
                    </h1>
                    <p className="mt-5 max-w-lg text-base leading-7 text-white/82 md:text-lg">
                      Warm materials, practical comfort, and refined silhouettes
                      for rooms that feel finished.
                    </p>
                    <Link
                      href={obj.link || "/ready-to-ship"}
                      className="mt-7 inline-flex h-12 items-center justify-center rounded-[4px] bg-[#8b572f] px-7 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:bg-white hover:text-[#221915]"
                    >
                      Shop Collection
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
