"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass,
  ArrowRight,
  ShieldCheck,
  Feather,
  RefreshCw,
  Mail,
  CheckCircle,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function Footer() {
  const { dict, localePath } = useI18n();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
      {/* Brand Value Pillars */}
      <div className="border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-900 rounded-xl text-sky-400">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                  {dict.footer.pillar1Title}
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {dict.footer.pillar1Desc}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-900 rounded-xl text-emerald-400">
                <Feather className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                  {dict.footer.pillar2Title}
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {dict.footer.pillar2Desc}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-900 rounded-xl text-amber-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                  {dict.footer.pillar3Title}
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {dict.footer.pillar3Desc}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-900 rounded-xl text-purple-400">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                  {dict.footer.pillar4Title}
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {dict.footer.pillar4Desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand Manifesto & Newsletter */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-slate-950 font-bold">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-serif tracking-[0.25em] text-xl font-black text-white uppercase">
                {dict.common.norden}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {dict.footer.manifesto}
            </p>

            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-white mb-2">
                {dict.footer.dispatchTitle}
              </p>
              <p className="text-xs text-slate-400 mb-3">
                {dict.footer.dispatchDesc}
              </p>

              {isSubscribed ? (
                <div className="flex items-center gap-2 p-3 bg-slate-900 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>{dict.footer.subscribedMsg}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={dict.footer.emailPlaceholder}
                      required
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-white text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-slate-200 transition flex items-center gap-1.5"
                  >
                    <span>{dict.footer.join}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {dict.footer.col1Title}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href={localePath("/shop?category=parkas-down")} className="hover:text-white transition">
                  {dict.footer.col1Link1}
                </Link>
              </li>
              <li>
                <Link href={localePath("/shop?category=technical-shells")} className="hover:text-white transition">
                  {dict.footer.col1Link2}
                </Link>
              </li>
              <li>
                <Link href={localePath("/shop?category=knitwear-cashmere")} className="hover:text-white transition">
                  {dict.footer.col1Link3}
                </Link>
              </li>
              <li>
                <Link href={localePath("/shop?category=ski-snowboard")} className="hover:text-white transition">
                  {dict.footer.col1Link4}
                </Link>
              </li>
              <li>
                <Link href={localePath("/shop?category=thermal-boots")} className="hover:text-white transition">
                  {dict.footer.col1Link5}
                </Link>
              </li>
              <li>
                <Link href={localePath("/shop?category=accessories")} className="hover:text-white transition">
                  {dict.footer.col1Link6}
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {dict.footer.col2Title}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href={localePath("/about")} className="hover:text-white transition">
                  {dict.footer.col2Link1}
                </Link>
              </li>
              <li>
                <Link href={localePath("/about#sustainability")} className="hover:text-white transition">
                  {dict.footer.col2Link2}
                </Link>
              </li>
              <li>
                <Link href={localePath("/about#craftsmanship")} className="hover:text-white transition">
                  {dict.footer.col2Link3}
                </Link>
              </li>
              <li>
                <Link href={localePath("/about#warranty")} className="hover:text-white transition">
                  {dict.footer.col2Link4}
                </Link>
              </li>
              <li>
                <Link href={localePath("/about#expeditions")} className="hover:text-white transition">
                  {dict.footer.col2Link5}
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {dict.footer.col3Title}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href={localePath("/contact")} className="hover:text-white transition">
                  {dict.footer.col3Link1}
                </Link>
              </li>
              <li>
                <Link href={localePath("/contact")} className="hover:text-white transition">
                  {dict.footer.col3Link2}
                </Link>
              </li>
              <li>
                <Link href={localePath("/contact")} className="hover:text-white transition">
                  {dict.footer.col3Link3}
                </Link>
              </li>
              <li>
                <Link href={localePath("/contact")} className="hover:text-white transition">
                  {dict.footer.col3Link4}
                </Link>
              </li>
              <li>
                <Link href={localePath("/contact")} className="hover:text-white transition">
                  {dict.footer.col3Link5}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>{dict.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-6">
            <span>{dict.footer.privacyPolicy}</span>
            <span>{dict.footer.termsOfService}</span>
            <span>{dict.footer.securityCompliance}</span>
            <span className="font-mono text-slate-400">{dict.footer.backendReady}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
