import React from "react";
import type { Metadata } from "next";
import CartPageView from "@/components/cart/CartPageView";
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
    title: dict.metadata.cartTitle,
    description: dict.metadata.cartDescription,
  };
}

export default function CartPage() {
  return <CartPageView />;
}
