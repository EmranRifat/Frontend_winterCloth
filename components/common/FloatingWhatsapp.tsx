"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { stripLocaleFromPath } from "@/i18n/config";
import { buildWhatsAppUrl } from "@/utils/whatsapp";
import { useSiteSettingsStore } from "@/store/useSiteSettingsStore";

const DEFAULT_WHATSAPP_NUMBER =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801738435502";

export default function FloatingWhatsApp({
    phone = DEFAULT_WHATSAPP_NUMBER,
}: {
    phone?: string;
}) {
    const pathname = usePathname();
    const basePath = stripLocaleFromPath(pathname);
    const isProductDetailPage =
        basePath.startsWith("/shop/") || basePath.startsWith("/products/");

    const [productTitle, setProductTitle] = useState("");
    const supportPhone = useSiteSettingsStore((s) => s.settings.supportPhone);
    const hydrateSettings = useSiteSettingsStore((s) => s.hydrateSettings);

    useEffect(() => {
        hydrateSettings();
    }, [hydrateSettings]);

    const activePhone = supportPhone?.trim() || phone;

    // Detect product title when viewing product detail pages
    useEffect(() => {
        if (!isProductDetailPage) {
            return;
        }

        const timer = setTimeout(() => {
            const h1 = document.querySelector("h1")?.textContent?.trim();
            if (h1) {
                setProductTitle(h1);
                return;
            }

            const docTitle = document.title?.split("|")?.[0]?.trim();
            if (docTitle && !docTitle.toLowerCase().includes("not found")) {
                setProductTitle(docTitle);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [isProductDetailPage, pathname]);

    // Don't show in admin routes
    if (basePath.startsWith("/admin")) {
        return null;
    }

    const getDynamicWhatsAppUrl = () => {
        const activeTitle = isProductDetailPage
            ? productTitle ||
            (typeof document !== "undefined"
                ? document.querySelector("h1")?.textContent?.trim() ||
                document.title?.split("|")?.[0]?.trim() ||
                ""
                : "")
            : "";

        const msg =
            activeTitle && !activeTitle.toLowerCase().includes("not found")
                ? `আসসালামু আলাইকুম, আমি এই প্রোডাক্টটি অর্ডার করতে চাই! প্রোডাক্টটির নাম হলো "${activeTitle}"`
                : "আসসালামু আলাইকুম, আমি অর্ডার করতে চাই।";

        return buildWhatsAppUrl(activePhone, msg);
    };

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        const url = getDynamicWhatsAppUrl();
        window.open(url, "_blank", "noopener,noreferrer");
    };

    const defaultHref = buildWhatsAppUrl(
        activePhone,
        "আসসালামু আলাইকুম, আমি অর্ডার করতে চাই।"
    );

    return (
        <aside
            aria-label="WhatsApp Support"
            className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 group"
        >
            {/* Label Tooltip for desktop */}
            <div className="hidden sm:flex items-center rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-md border border-gray-100 opacity-90 group-hover:opacity-100 transition-opacity">
                <span>কথা বলুন</span>
            </div>

            <a
                href={defaultHref}
                onClick={handleClick}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-green-600/30 hover:bg-[#20bd5a] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
                {/* Subtle Ping Animation */}
                <span className="absolute -inset-1 rounded-full bg-green-400 opacity-40 animate-ping pointer-events-none" />

                <svg
                    className="relative h-6 w-6 sm:h-7 sm:w-7 fill-current"
                    viewBox="0 0 24 24"
                >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
            </a>
        </aside>
    );
}
