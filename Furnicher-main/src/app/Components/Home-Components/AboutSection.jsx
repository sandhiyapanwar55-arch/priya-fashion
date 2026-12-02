"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

function Rating({ count }) {
  const safeCount = Number(count) || 0;

  return (
    <div className="mt-5 flex items-center justify-center gap-1 text-[#c09578]">
      {Array.from({ length: Math.max(0, Math.min(5, safeCount)) }).map((_, index) => (
        <Star key={index} className="h-4 w-4 fill-current" strokeWidth={1.8} />
      ))}
    </div>
  );
}

export default function AboutSection({ imagespath, rsdata }) {
  let [ImagePath, setImagePath] = useState(imagespath);
  let [ReviewData, setReviewData] = useState(rsdata);

  return (
    <section className="site-section site-section-white">
      <div className="site-container">
        <div className="mb-10 text-center reveal-up">
          <p className="section-kicker">Testimonials</p>
          <h2 className="section-title mt-2">
            What Our Customers Say
          </h2>
        </div>

        {ReviewData.length ? (
          <Swiper
            modules={[Pagination, Autoplay]}
            slidesPerView={1}
            loop={ReviewData.length > 1}
            speed={700}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
            }}
            pagination={{
              clickable: true,
            }}
            className="about-testimonial-swiper"
          >
            {ReviewData.map((obj, index) => (
              <SwiperSlide key={obj.id || index}>
                <div className="mx-auto flex max-w-[920px] flex-col items-center rounded-[10px] border border-[#eadfd4] bg-[#fffaf4] px-6 py-10 text-center shadow-[0_14px_34px_rgba(73,44,24,0.08)]">
                  {/* <p className="text-[20px] leading-[1.9] text-[#555] md:text-[22px]">
                    {obj.description}
                  </p> */}
                  <img
                    src={ImagePath + obj.image}
                    alt={obj.title}
                    width={100}
                    height={100}
                    className="h-[104px] w-[104px] rounded-full border-4 border-white object-cover shadow-[0_12px_28px_rgba(73,44,24,0.16)]"
                  />
                  <span className="mt-5 block text-[20px] font-bold text-[#221915]">
                    {obj.title}
                  </span>
                  <span className="mt-1 block text-[16px] text-[#6f625b]">
                    {obj.description}
                  </span>
                  <Rating count={obj.rating} />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : null}
      </div>
    </section>
  );
}
