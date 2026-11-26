import React from "react";
import type { Metadata } from "next";
import AdminLogsView from "@/components/admin/views/AdminLogsView";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(hasLocale(lang) ? lang : defaultLocale);
  return { title: dict.admin.navLogs };
}

export default function AdminLogsPage() {
  return <AdminLogsView />;
}
