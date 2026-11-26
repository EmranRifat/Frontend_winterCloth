import React, { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { defaultLocale, hasLocale } from "@/i18n/config";

export const instant = false;

const ADMIN_SESSION_COOKIE = "pc_admin_auth";
const ADMIN_SESSION_TOKEN = "pc_admin_verified_v2";

async function ProtectedAdminGate({
  lang,
  children,
}: {
  lang: string;
  children: React.ReactNode;
}) {
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (token !== ADMIN_SESSION_TOKEN) {
    redirect(`/${locale}/admin/login`);
  }

  return <AdminShell>{children}</AdminShell>;
}

export default async function ProtectedAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
        </div>
      }
    >
      <ProtectedAdminGate lang={lang}>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
