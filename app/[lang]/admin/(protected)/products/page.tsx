import React from "react";
import type { Metadata } from "next";
import AdminProductsView from "@/components/admin/views/AdminProductsView";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(hasLocale(lang) ? lang : defaultLocale);
  return { title: dict.admin.navProducts };
}

export default function AdminProductsPage() {
  return <AdminProductsView />;
}
