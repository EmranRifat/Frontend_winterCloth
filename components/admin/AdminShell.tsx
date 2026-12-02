"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { authService } from "@/services/authService";
import { useI18n } from "@/i18n/I18nProvider";

function SidebarFallback() {
  return (
    <aside className="hidden w-68 shrink-0 border-r border-slate-800 bg-slate-900 p-4 md:block">
      <div className="space-y-3">
        <div className="h-14 w-full animate-pulse rounded-2xl bg-slate-800" />
        <div className="h-9 w-full animate-pulse rounded-xl bg-slate-800/80" />
        <div className="pt-2 space-y-2">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 w-full animate-pulse rounded-xl bg-slate-800/70"
            />
          ))}
        </div>
      </div>
    </aside>
  );
}

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { localePath } = useI18n();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (!redirectingRef.current && !authService.isAdminAuthenticated()) {
      redirectingRef.current = true;
      // Clear stale admin cookie/storage before redirecting to prevent a redirect loop with proxy.ts
      authService.logout();
      const target = `${localePath("/admin/login")}?session=expired&redirect=${encodeURIComponent(
        pathname || localePath("/admin")
      )}`;
      window.location.replace(target);
    }
  }, [localePath, pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F4F6] text-gray-900">
      <AdminHeader onMenuClick={() => setMobileSidebarOpen((prev) => !prev)} />

      <div className="flex flex-1 flex-col md:flex-row">
        <Suspense fallback={<SidebarFallback />}>
          <AdminSidebar
            isOpen={mobileSidebarOpen}
            onClose={() => setMobileSidebarOpen(false)}
          />
        </Suspense>

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-7xl space-y-7">{children}</div>
        </main>
      </div>
    </div>
  );
}
