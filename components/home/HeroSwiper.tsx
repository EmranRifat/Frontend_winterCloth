"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useI18n } from "@/i18n/I18nProvider";

import "swiper/css";
import "swiper/css/pagination";

interface HeroSwiperProps {
  heroImages: string[];
}

export default function HeroSwiper({ heroImages }: HeroSwiperProps) {
  const { dict } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="relative h-full w-full">
        <Image
          src={heroImages[0]}
          alt={dict.home.hero.swiperTag}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <span className="text-amber-400 text-[10px] font-bold uppercase tracking-[0.25em]">
            {dict.home.hero.swiperTag}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
            {dict.home.hero.swiperHeadline}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      spaceBetween={0}
      slidesPerView={1}
      loop={heroImages.length > 1}
      autoplay={{
        delay: 3500,
        disableOnInteraction: false,
      }}
      pagination={{ clickable: true }}
      className="h-full w-full hero-swiper"
    >
      {heroImages.map((image, index) => (
        <SwiperSlide key={image}>
          <div className="relative h-full w-full">
            <Image
              src={image}
              alt={`${dict.home.hero.swiperTag} ${index + 1}`}
              fill
              priority={index === 0}
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-700 hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-amber-400 text-[10px] font-bold uppercase tracking-[0.25em]">
                {dict.home.hero.swiperTag}
              </span>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                {dict.home.hero.swiperHeadline}
              </h2>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
