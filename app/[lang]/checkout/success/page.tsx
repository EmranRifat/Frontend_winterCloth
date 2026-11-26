import React, { Suspense } from "react";
import type { Metadata } from "next";
import OrderSuccessView from "@/components/checkout/OrderSuccessView";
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
    title: dict.metadata.orderSuccessTitle,
    description: dict.metadata.orderSuccessDescription,
  };
}

export default function OrderSuccessPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
          </div>
        }
      >
        <OrderSuccessView />
      </Suspense>
    </div>
  );
}
