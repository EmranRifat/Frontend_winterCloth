"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Heart,
  Search,
  Menu,
  X,
  Compass,
  ArrowRight,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useI18n } from "@/i18n/I18nProvider";
import { stripLocaleFromPath } from "@/i18n/config";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationBell from "./NotificationBell";

const emptySubscribe = () => () => {};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const basePath = stripLocaleFromPath(pathname);

  const [prevPathname, setPrevPathname] = useState(pathname);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rawCartItems = useCartStore((state) => state.getTotalItems());
  const openCart = useCartStore((state) => state.openCart);
  const rawWishlistCount = useWishlistStore((state) => state.items.length);

  const totalCartItems = isHydrated ? rawCartItems : 0;
  const wishlistCount = isHydrated ? rawWishlistCount : 0;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(
        localePath(`/shop?search=${encodeURIComponent(searchQuery.trim())}`)
      );
      setSearchOpen(false);
    }
  };

  const navLinks = [
    { label: dict.navbar.collection, href: "/shop" },
    { label: dict.navbar.aboutUs, href: "/about" },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-200/80"
            : "bg-white border-b border-slate-100"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-2 text-slate-700 hover:text-slate-900 rounded-md focus:outline-none"
                aria-label={dict.navbar.openMenu}
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Brand Logo */}
            <div className="flex-1 lg:flex-none flex items-center justify-center lg:justify-start">
              <Link href={localePath("/")} className="group flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center text-white shadow-md transition-all duration-300 group-hover:bg-slate-800 group-hover:scale-105">
                  <ShoppingBag className="w-5 h-5 text-amber-400 transition-transform duration-500 group-hover:-rotate-6" />
                </div>

                <div className="flex flex-col">
                  <span className="font-serif tracking-[0.12em] text-xl font-black text-slate-900 uppercase">
                    {dict.common.brandName}
                  </span>

                  <span className="text-[9px] tracking-[0.2em] font-medium text-slate-500 uppercase -mt-0.5">
                    {dict.common.brandTagline}
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-7 text-[13px] font-medium tracking-wide text-slate-700 uppercase">
              {navLinks.map((link) => {
                const isActive = basePath === link.href;
                return (
                  <Link
                    key={link.href}
                    href={localePath(link.href)}
                    className={`transition-colors py-1 relative hover:text-slate-950 ${
                      isActive ? "text-slate-950 font-semibold" : "text-slate-600"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-slate-900" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Action Icons */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Language Switcher */}
              <LanguageSwitcher compact className="hidden md:inline-flex" />

              {/* Search Toggle */}
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-full transition"
                aria-label={dict.navbar.searchProducts}
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Real-Time Order Notifications */}
              <NotificationBell variant="storefront" />

              {/* Wishlist Link */}
              <Link
                href={localePath("/wishlist")}
                className="p-2 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-full transition relative"
                aria-label={dict.navbar.wishlist}
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={openCart}
                className="flex items-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full transition-all duration-200 text-sm font-medium shadow-sm active:scale-95"
                aria-label={dict.navbar.viewBag}
              >
                <ShoppingBag className="w-4 h-4 text-sky-300" />
                <span className="hidden sm:inline text-xs uppercase tracking-wider font-semibold">
                  {dict.navbar.bag}
                </span>
                <span className="w-5 h-5 rounded-full bg-sky-500 text-slate-950 text-xs font-black flex items-center justify-center">
                  {totalCartItems}
                </span>
              </button>

              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={localePath("/admin/login")}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full text-xs font-mono font-bold transition flex items-center gap-1"
                  title={dict.navbar.adminDashboard}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{dict.navbar.admin}</span>
                </Link>
                <Link
                  href={localePath("/login")}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-sm font-medium"
                >
                  {dict.navbar.login}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-slate-200 bg-white/95 backdrop-blur-md py-4 px-4 sm:px-6 shadow-md animate-in slide-in-from-top-2 duration-200">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={dict.navbar.searchPlaceholder}
                  className="w-full pl-12 pr-28 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-2 px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-slate-800 transition"
                >
                  {dict.navbar.searchButton}
                </button>
              </form>
              <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {dict.navbar.popular}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("Expedition Parka");
                    router.push(localePath("/shop?search=Expedition Parka"));
                    setSearchOpen(false);
                  }}
                  className="hover:text-slate-900 underline"
                >
                  {dict.navbar.popularParka}
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("Cashmere");
                    router.push(localePath("/shop?search=Cashmere"));
                    setSearchOpen(false);
                  }}
                  className="hover:text-slate-900 underline"
                >
                  {dict.navbar.popularCashmere}
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("Ski Bib");
                    router.push(localePath("/shop?search=Ski Bib"));
                    setSearchOpen(false);
                  }}
                  className="hover:text-slate-900 underline"
                >
                  {dict.navbar.popularSkiBib}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-300">
            <div className="p-5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-500" />
                <span className="font-serif tracking-widest font-black text-slate-900 uppercase">
                  {dict.common.norden}
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700"
                aria-label={dict.common.close}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Mobile Language Switcher */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {dict.common.language}
                </span>
                <LanguageSwitcher />
              </div>

              <div className="space-y-1">
                <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2">
                  {dict.navbar.alpineCatalog}
                </p>
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={localePath(link.href)}
                    className="flex items-center justify-between py-3 text-base font-medium text-slate-800 hover:text-sky-600 border-b border-slate-50 transition"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </Link>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <Link
                  href={localePath("/wishlist")}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-950 font-medium text-sm"
                >
                  <Heart className="w-4 h-4" />
                  <span>
                    {dict.navbar.wishlist} ({wishlistCount})
                  </span>
                </Link>
                <Link
                  href={localePath("/contact")}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-950 font-medium text-sm"
                >
                  <Compass className="w-4 h-4" />
                  <span>{dict.navbar.expeditionConcierge}</span>
                </Link>
                <Link
                  href={localePath("/admin/login")}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-950 font-medium text-sm"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>{dict.navbar.admin}</span>
                </Link>
                <Link
                  href={localePath("/login")}
                  className="flex items-center gap-3 text-slate-700 hover:text-slate-950 font-medium text-sm"
                >
                  <span>{dict.navbar.login}</span>
                </Link>
              </div>

              <div className="bg-slate-900 text-slate-200 p-4 rounded-xl text-xs space-y-2">
                <p className="font-bold uppercase tracking-wider text-sky-400">
                  {dict.navbar.subZeroGuarantee}
                </p>
                <p className="text-slate-300 leading-relaxed">
                  {dict.navbar.subZeroGuaranteeDesc}
                </p>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 bg-slate-50">
              <Link
                href={localePath("/shop")}
                className="block w-full py-3 bg-slate-900 text-white text-center rounded-xl font-medium text-sm hover:bg-slate-800 transition"
              >
                {dict.navbar.exploreFullCollection}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
