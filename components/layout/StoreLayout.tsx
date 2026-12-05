"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import FloatingWhatsApp from "@/components/common/FloatingWhatsapp";
import { stripLocaleFromPath } from "@/i18n/config";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const basePath = stripLocaleFromPath(pathname);
  const isAdmin = basePath.startsWith("/admin");

  if (isAdmin) {
    return (
      <div className="flex-1 flex flex-col bg-white text-slate-900">
        {children}
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </>
  );
}
