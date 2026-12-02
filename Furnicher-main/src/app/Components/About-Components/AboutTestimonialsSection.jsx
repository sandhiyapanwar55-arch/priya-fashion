"use client";

import { Star } from "lucide-react";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

function Rating({ count }) {
  return (
    <div className="mt-5 flex items-center justify-center gap-1 text-[#c09578]">
      {Array.from({ length: count }).map((_, index) => (
        <Star key={index} className="h-4 w-4 fill-current" strokeWidth={1.8} />
      ))}
    </div>
  );
}

export default function AboutTestimonialsSection() {
  return (
    <section className="bg-white px-4 py-12 md:py-16">
      <div className="mx-auto max-w-[1640px]">
        <div className="mb-8 text-center">
          <h2 className="text-[34px] font-semibold text-[#151515] md:text-[40px]">
            What Our Custumers Say ?
          </h2>
        </div>

        <Swiper
          modules={[Pagination, Autoplay]}
          slidesPerView={1}
          loop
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
          <SwiperSlide>
            <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
              <p className="text-[20px] leading-[1.9] text-[#555] md:text-[22px]">
                These guys have been absolutely outstanding. Perfect Themes and
                the best of all that you have many options to choose! Best
                Support team ever! Very fast responding! Thank you very much! I
                highly recommend this theme and these people!
              </p>
              <img
                src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/testimonial/c6381687-5a5e-4914-9373-9cbec4937be6-1670161604.jpg"
                alt="Kathy Young"
                width={100}
                height={100}
                className="mt-8 h-[100px] w-[100px] rounded-full object-cover"
              />
              <span className="mt-5 block text-[20px] font-semibold text-[#151515]">
                Kathy Young
              </span>
              <span className="mt-1 block text-[16px] text-[#6a6a6a]">
                CEO of SunPark
              </span>
              <Rating count={3} />
            </div>
          </SwiperSlide>

          <SwiperSlide>
            <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
              <p className="text-[20px] leading-[1.9] text-[#555] md:text-[22px]">
                These guys have been absolutely outstanding. Perfect Themes and
                the best of all that you have many options to choose! Best
                Support team ever! Very fast responding! Thank you very much! I
                highly recommend this theme and these people!
              </p>
              <img
                src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/testimonial/35b5a0a0-e80f-4038-a75a-2811de92118b-1670161614.png"
                alt="Kathy Young"
                width={100}
                height={100}
                className="mt-8 h-[100px] w-[100px] rounded-full object-cover"
              />
              <span className="mt-5 block text-[20px] font-semibold text-[#151515]">
                Kathy Young
              </span>
              <span className="mt-1 block text-[16px] text-[#6a6a6a]">
                CEO of SunPark
              </span>
              <Rating count={4} />
            </div>
          </SwiperSlide>

          <SwiperSlide>
            <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
              <p className="text-[20px] leading-[1.9] text-[#555] md:text-[22px]">
                These guys have been absolutely outstanding. Perfect Themes and
                the best of all that you have many options to choose! Best
                Support team ever! Very fast responding! Thank you very much! I
                highly recommend this theme and these people!
              </p>
              <img
                src="https://wscubetech.co/Assignments/furniture/storage/app/public/uploads/images/testimonial/3023f95a-ce85-434c-b9c5-2b0943b865e2-1670161621.jpg"
                alt="Kathy Young"
                width={100}
                height={100}
                className="mt-8 h-[100px] w-[100px] rounded-full object-cover"
              />
              <span className="mt-5 block text-[20px] font-semibold text-[#151515]">
                Kathy Young
              </span>
              <span className="mt-1 block text-[16px] text-[#6a6a6a]">
                CEO of SunPark
              </span>
              <Rating count={5} />
            </div>
          </SwiperSlide>
        </Swiper>
      </div>
    </section>
  );
}
