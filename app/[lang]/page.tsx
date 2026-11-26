import React from "react";
import type { Metadata } from "next";
import HeroBanner from "@/components/home/HeroBanner";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import FeaturedSection from "@/components/home/FeaturedSection";
import ThermalTechExplorer from "@/components/home/ThermalTechExplorer";
import EditorialLookbook from "@/components/home/EditorialLookbook";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import { productService } from "@/services/productService";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata.title,
    description: dict.metadata.description,
  };
}

export default async function HomePage() {
  "use cache";
  const featuredProducts = await productService.getFeaturedProducts();

  return (
    <main className="flex-1 flex flex-col">
      <HeroBanner />
      <CategoryShowcase />
      <FeaturedSection products={featuredProducts} />
      <ThermalTechExplorer />
      <EditorialLookbook />
      <TestimonialsSection />
    </main>
  );
}
