"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  Compass,
  ArrowRight,
  ShieldCheck,
  Feather,
  RefreshCw,
  Mail,
  CheckCircle,
  Phone,
  MapPin,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useSiteSettingsStore } from "@/store/useSiteSettingsStore";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

export default function Footer() {
  const { dict, localePath } = useI18n();
  const f = dict.footer;

  const settings = useSiteSettingsStore((state) => state.settings);
  const hydrateSettings = useSiteSettingsStore(
    (state) => state.hydrateSettings
  );

  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    hydrateSettings();
  }, [hydrateSettings]);

  const custom = settings.footer;
  const pick = (value: string | undefined, fallback: string) =>
    value && value.trim().length > 0 ? value.trim() : fallback;

  const brandName = pick(
    custom.brandName,
    pick(settings.storeName, dict.common.norden)
  );
  const manifesto = pick(custom.manifesto, f.manifesto);
  const dispatchTitle = pick(custom.dispatchTitle, f.dispatchTitle);
  const dispatchDesc = pick(custom.dispatchDesc, f.dispatchDesc);

  const pillar1Title = pick(custom.pillar1Title, f.pillar1Title);
  const pillar1Desc = pick(custom.pillar1Desc, f.pillar1Desc);
  const pillar2Title = pick(custom.pillar2Title, f.pillar2Title);
  const pillar2Desc = pick(custom.pillar2Desc, f.pillar2Desc);
  const pillar3Title = pick(custom.pillar3Title, f.pillar3Title);
  const pillar3Desc = pick(custom.pillar3Desc, f.pillar3Desc);
  const pillar4Title = pick(custom.pillar4Title, f.pillar4Title);
  const pillar4Desc = pick(custom.pillar4Desc, f.pillar4Desc);

  const col1Title = pick(custom.col1Title, f.col1Title);
  const col2Title = pick(custom.col2Title, f.col2Title);
  const col3Title = pick(custom.col3Title, f.col3Title);
  const copyright = pick(custom.copyright, f.copyright);
  const bottomBadge = pick(custom.bottomBadge, "Cash on Delivery Available");

  const socialLinks = [
    { label: "Facebook", url: custom.facebookUrl?.trim() },
    { label: "Instagram", url: custom.instagramUrl?.trim() },
    { label: "YouTube", url: custom.youtubeUrl?.trim() },
    { label: "TikTok", url: custom.tiktokUrl?.trim() },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const whatsappHref = buildWhatsAppUrl(
    settings.supportPhone,
    "আসসালামু আলাইকুম, আমি অর্ডার করতে চাই।"
  );

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubscribed(true);
      setEmail("");
      toast.success(f.subscribedMsg);
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
      {/* Brand Value Pillars */}
      {custom.showPillars && (
        <div className="border-b border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-900 rounded-xl text-sky-400 shrink-0">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                    {pillar1Title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {pillar1Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-900 rounded-xl text-emerald-400 shrink-0">
                  <Feather className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                    {pillar2Title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {pillar2Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-900 rounded-xl text-amber-400 shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                    {pillar3Title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {pillar3Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-900 rounded-xl text-purple-400 shrink-0">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm uppercase tracking-wider">
                    {pillar4Title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {pillar4Desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
          {/* Brand Manifesto, Contact & Newsletter */}
          <div className="lg:col-span-2 space-y-5">
            <Link
              href={localePath("/")}
              className="inline-flex items-center gap-2.5 group"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-slate-950 font-bold group-hover:bg-amber-300 transition">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-serif tracking-[0.2em] text-xl font-black text-white uppercase">
                {brandName}
              </span>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {manifesto}
            </p>

            {/* Live Store Contact & WhatsApp */}
            {custom.showContactInfo && (
              <div className="space-y-2 pt-1 text-xs text-slate-400">
                {settings.supportPhone && (
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`tel:${settings.supportPhone}`}
                      className="inline-flex items-center gap-2 hover:text-white transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="font-mono">{settings.supportPhone}</span>
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/25 transition"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                )}

                {settings.supportEmail && (
                  <a
                    href={`mailto:${settings.supportEmail}`}
                    className="flex items-center gap-2 hover:text-white transition"
                  >
                    <Mail className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>{settings.supportEmail}</span>
                  </a>
                )}

                {settings.storeAddress && (
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <span>{settings.storeAddress}</span>
                  </p>
                )}
              </div>
            )}

            {/* Social Media Links */}
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-amber-400/50 hover:text-white transition"
                  >
                    <span>{social.label}</span>
                    <ExternalLink className="w-3 h-3 text-slate-500" />
                  </a>
                ))}
              </div>
            )}

            {/* Newsletter */}
            {custom.showNewsletter && (
              <div className="pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-white mb-1.5">
                  {dispatchTitle}
                </p>
                <p className="text-xs text-slate-400 mb-3">{dispatchDesc}</p>

                {isSubscribed ? (
                  <div className="flex items-center gap-2 p-3 bg-slate-900 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{f.subscribedMsg}</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex gap-2">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={f.emailPlaceholder}
                        required
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-amber-400 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-amber-300 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{f.join}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Links Column 1 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {col1Title}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link
                  href={localePath("/shop?category=parkas-down")}
                  className="hover:text-white transition"
                >
                  {f.col1Link1}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/shop?category=technical-shells")}
                  className="hover:text-white transition"
                >
                  {f.col1Link2}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/shop?category=knitwear-cashmere")}
                  className="hover:text-white transition"
                >
                  {f.col1Link3}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/shop?category=ski-snowboard")}
                  className="hover:text-white transition"
                >
                  {f.col1Link4}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/shop?category=thermal-boots")}
                  className="hover:text-white transition"
                >
                  {f.col1Link5}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/shop?category=accessories")}
                  className="hover:text-white transition"
                >
                  {f.col1Link6}
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {col2Title}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link
                  href={localePath("/about")}
                  className="hover:text-white transition"
                >
                  {f.col2Link1}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/about#sustainability")}
                  className="hover:text-white transition"
                >
                  {f.col2Link2}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/about#craftsmanship")}
                  className="hover:text-white transition"
                >
                  {f.col2Link3}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/about#warranty")}
                  className="hover:text-white transition"
                >
                  {f.col2Link4}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/about#expeditions")}
                  className="hover:text-white transition"
                >
                  {f.col2Link5}
                </Link>
              </li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              {col3Title}
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link
                  href={localePath("/contact")}
                  className="hover:text-white transition"
                >
                  {f.col3Link1}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/contact")}
                  className="hover:text-white transition"
                >
                  {f.col3Link2}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/contact")}
                  className="hover:text-white transition"
                >
                  {f.col3Link3}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/contact")}
                  className="hover:text-white transition"
                >
                  {f.col3Link4}
                </Link>
              </li>
              <li>
                <Link
                  href={localePath("/contact")}
                  className="hover:text-white transition"
                >
                  {f.col3Link5}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href={localePath("/about")}
              className="hover:text-slate-300 transition"
            >
              {f.privacyPolicy}
            </Link>
            <Link
              href={localePath("/about")}
              className="hover:text-slate-300 transition"
            >
              {f.termsOfService}
            </Link>
            <span>{f.securityCompliance}</span>
            {bottomBadge && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                {bottomBadge}
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
