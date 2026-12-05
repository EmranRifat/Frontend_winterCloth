"use client";

import React, { useSyncExternalStore } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useI18n } from "@/i18n/I18nProvider";
import { DEFAULT_HERO_IMAGES } from "@/store/useSiteSettingsStore";

import "swiper/css";
import "swiper/css/pagination";

const emptySubscribe = () => () => {};

interface HeroSwiperProps {
  heroImages: string[];
  swiperTag?: string;
  swiperHeadline?: string;
}

export default function HeroSwiper({
  heroImages,
  swiperTag,
  swiperHeadline,
}: HeroSwiperProps) {
  const { dict } = useI18n();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const safeImages =
    heroImages && heroImages.length > 0 ? heroImages : DEFAULT_HERO_IMAGES;
  const activeTag = swiperTag || dict.home.hero.swiperTag;
  const activeHeadline = swiperHeadline || dict.home.hero.swiperHeadline;
  const swiperKey = safeImages
    .map((img, i) => `${i}:${img.length}:${img.slice(-16)}`)
    .join("|");

  if (!mounted) {
    return (
      <div className="relative h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeImages[0]}
          alt={activeTag}
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <span className="text-amber-400 text-[10px] font-bold uppercase tracking-[0.25em]">
            {activeTag}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
            {activeHeadline}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <Swiper
      key={swiperKey}
      modules={[Autoplay, Pagination]}
      spaceBetween={0}
      slidesPerView={1}
      loop={safeImages.length > 1}
      autoplay={
        safeImages.length > 1
          ? {
              delay: 3500,
              disableOnInteraction: false,
            }
          : false
      }
      pagination={{ clickable: true }}
      className="h-full w-full hero-swiper"
    >
      {safeImages.map((image, index) => (
        <SwiperSlide key={`${index}-${image.length}-${image.slice(-24)}`}>
          <div className="relative h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={`${activeTag} ${index + 1}`}
              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-amber-400 text-[10px] font-bold uppercase tracking-[0.25em]">
                {activeTag}
              </span>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                {activeHeadline}
              </h2>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
