import React from "react";
import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout/CheckoutForm";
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
    title: dict.metadata.checkoutTitle,
    description: dict.metadata.checkoutDescription,
  };
}

export default function CheckoutPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <CheckoutForm />
    </div>
  );
}
