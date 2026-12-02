"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FolderTree,
  ShoppingBag,
  Users,
  Star,
  HelpCircle,
  ScrollText,
  Settings,
  Store,
  LogOut,
  Search,
  X,
} from "lucide-react";
import { useAdminProductStore } from "@/store/useAdminProductStore";
import { INITIAL_ORDERS } from "@/data/mockAdminData";
import { authService } from "@/services/authService";
import { useI18n } from "@/i18n/I18nProvider";
import { stripLocaleFromPath } from "@/i18n/config";

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  highlightBadge?: boolean;
  isActive: (pathname: string) => boolean;
}

interface SidebarSection {
  title: string;
  items: SidebarNavItem[];
}

export default function AdminSidebar({
  isOpen = false,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const basePath = stripLocaleFromPath(pathname);
  const { dict, localePath } = useI18n();
  const a = dict.admin;
  const productCount = useAdminProductStore((state) => state.products.length);
  const [menuQuery, setMenuQuery] = useState("");

  const handleLogout = () => {
    authService.logout();
    if (onClose) onClose();
    window.location.replace(`${localePath("/admin/login")}?session=logged_out`);
  };

  const sections: SidebarSection[] = [
    {
      title: "",
      items: [
        {
          label: a.navDashboard,
          href: "/admin",
          icon: LayoutDashboard,
          isActive: (path) => path === "/admin",
        },
        {
          label: a.navProducts,
          href: "/admin/products",
          icon: Package,
          badge: String(productCount),
          isActive: (path) =>
            path === "/admin/products" ||
            (path.startsWith("/admin/products/") &&
              !path.startsWith("/admin/products/add")),
        },
        {
          label: a.navAddProduct,
          href: "/admin/products/add",
          icon: PlusCircle,
          badge: "+NEW",
          highlightBadge: true,
          isActive: (path) =>
            path === "/admin/products/add" ||
            path.startsWith("/admin/products/add/"),
        },
        {
          label: a.navCategories,
          href: "/admin/categories",
          icon: FolderTree,
          isActive: (path) =>
            path === "/admin/categories" || path.startsWith("/admin/categories/"),
        },
        {
          label: a.navOrders,
          href: "/admin/orders",
          icon: ShoppingBag,
          badge: String(INITIAL_ORDERS.length),
          isActive: (path) =>
            path === "/admin/orders" || path.startsWith("/admin/orders/"),
        },
        {
          label: a.navCustomers,
          href: "/admin/customers",
          icon: Users,
          isActive: (path) =>
            path === "/admin/customers" || path.startsWith("/admin/customers/"),
        },
        {
          label: a.navReviews,
          href: "/admin/reviews",
          icon: Star,
          isActive: (path) =>
            path === "/admin/reviews" || path.startsWith("/admin/reviews/"),
        },
      ],
    },
    {
      title: a.groupSystem,
      items: [
        {
          label: a.navFaq,
          href: "/admin/faq",
          icon: HelpCircle,
          isActive: (path) =>
            path === "/admin/faq" || path.startsWith("/admin/faq/"),
        },
        {
          label: a.navLogs,
          href: "/admin/logs",
          icon: ScrollText,
          isActive: (path) =>
            path === "/admin/logs" || path.startsWith("/admin/logs/"),
        },
        {
          label: a.navSettings,
          href: "/admin/settings",
          icon: Settings,
          isActive: (path) =>
            path === "/admin/settings" || path.startsWith("/admin/settings/"),
        },
      ],
    },
  ];

  const normalizedQuery = menuQuery.trim().toLowerCase();
  const filteredSections = sections
    .map((section) => ({
      ...section,
      items: normalizedQuery
        ? section.items.filter((item) =>
          item.label.toLowerCase().includes(normalizedQuery)
        )
        : section.items,
    }))
    .filter((section) => section.items.length > 0);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4 text-slate-300">
      <div className="space-y-4">
        {/* Mobile Header */}
        {onClose && (
          <div className="flex items-center justify-between px-1 md:hidden">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {a.brandTitle}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.common.close}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Workspace Summary Pill */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-800/70 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {a.brandTitle}
            </p>
            <p className="text-[10px] font-medium text-slate-400">
              {a.workspaceRole}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {a.storeHealthBadge}
          </span>
        </div>

        {/* Quick Menu Filter */}
        {/* <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={menuQuery}
            onChange={(e) => setMenuQuery(e.target.value)}
            placeholder={a.searchMenu}
            className="w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 transition focus:border-slate-600 focus:bg-slate-950 focus:outline-none"
          />
        </div> */}

        {/* Navigation Groups */}
        <nav aria-label="Admin navigation" className="space-y-5 pt-1">
          {filteredSections.map((section) => (
            <div key={section.title} className="space-y-1.5">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.isActive(basePath);

                  return (
                    <Link
                      key={item.href}
                      href={localePath(item.href)}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-150 ${active
                        ? "bg-white text-slate-950 shadow-md shadow-black/20"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${active
                            ? "bg-slate-900 text-amber-400"
                            : "bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-white"
                            }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span>{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={
                            item.highlightBadge
                              ? `rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${active
                                ? "bg-slate-900 text-amber-400"
                                : "bg-amber-400 text-slate-950"
                              }`
                              : `rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${active
                                ? "bg-slate-100 text-slate-800"
                                : "bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200"
                              }`
                          }
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="mt-6 space-y-1.5 border-t border-slate-800 pt-4">
        <Link
          href={localePath("/")}
          onClick={onClose}
          className="group flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800/80 hover:text-white"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-slate-400 transition group-hover:bg-slate-700 group-hover:text-white">
            <Store className="h-3.5 w-3.5" />
          </span>
          <span>{a.backToStorefront}</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 transition group-hover:bg-rose-500/20">
            <LogOut className="h-3.5 w-3.5" />
          </span>
          <span>{a.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-68 shrink-0 border-r border-slate-800 bg-slate-900 md:sticky md:top-16 md:block md:h-[calc(100vh-4rem)] md:overflow-y-auto">
        {sidebarContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-slate-800 bg-slate-900 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
