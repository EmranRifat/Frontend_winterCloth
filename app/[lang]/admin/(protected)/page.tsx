import React from "react";
import type { Metadata } from "next";
import AdminOverviewView from "@/components/admin/views/AdminOverviewView";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(hasLocale(lang) ? lang : defaultLocale);
  return { title: dict.admin.navDashboard };
}

export default function AdminPage() {
  return <AdminOverviewView />;
}
