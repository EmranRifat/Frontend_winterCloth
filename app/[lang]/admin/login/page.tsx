import React from "react";
import type { Metadata } from "next";
import AdminLoginView from "@/components/admin/AdminLoginView";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(hasLocale(lang) ? lang : defaultLocale);
  return { title: dict.admin.login.title };
}

export default function AdminLoginPage() {
  return <AdminLoginView />;
}
