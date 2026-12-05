"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  Save,
  CheckCircle2,
  Globe,
  Truck,
  Store,
  ImagePlus,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  ClipboardCheck,
  Sparkles,
  Upload,
  PanelBottom,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_HERO_IMAGES,
  useSiteSettingsStore,
  type FooterSettings,
  type HeroSettings,
  type OrderMandatorySettings,
  type SiteSettings,
} from "@/store/useSiteSettingsStore";

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL
 * so multiple hero slider images fit comfortably inside localStorage.
 */
function compressImageFile(file: File, maxWidth = 960, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminSettingsView() {
  const { locale, dict, switchLocale } = useI18n();
  const s = dict.admin.settings;
  const h = dict.home.hero;
  const f = dict.footer;

  const storedSettings = useSiteSettingsStore((state) => state.settings);
  const hydrateSettings = useSiteSettingsStore(
    (state) => state.hydrateSettings
  );
  const saveSettings = useSiteSettingsStore((state) => state.saveSettings);
  const resetSettings = useSiteSettingsStore((state) => state.resetSettings);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [draftOverrides, setDraftOverrides] = useState<SiteSettings | null>(
    null
  );
  const draft = draftOverrides ?? storedSettings;

  const setDraft = (updater: React.SetStateAction<SiteSettings>) => {
    setDraftOverrides((prev) => {
      const base = prev ?? storedSettings;
      return typeof updater === "function" ? updater(base) : updater;
    });
  };

  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    hydrateSettings();
  }, [hydrateSettings]);

  const updateHeroField = <K extends keyof HeroSettings>(
    key: K,
    value: HeroSettings[K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      hero: { ...prev.hero, [key]: value },
    }));
  };

  const updateOrderField = <K extends keyof OrderMandatorySettings>(
    key: K,
    value: OrderMandatorySettings[K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      order: { ...prev.order, [key]: value },
    }));
  };

  const updateFooterField = <K extends keyof FooterSettings>(
    key: K,
    value: FooterSettings[K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      footer: { ...prev.footer, [key]: value },
    }));
  };

  const persistHeroImages = async (
    nextImages: string[],
    successMessage: string
  ) => {
    const base = draftOverrides ?? useSiteSettingsStore.getState().settings;
    const nextSettings: SiteSettings = {
      ...base,
      hero: {
        ...base.hero,
        images: nextImages,
      },
    };
    const ok = await saveSettings(nextSettings);
    if (ok) {
      setDraftOverrides(null);
      toast.success(successMessage);
    } else {
      toast.error(
        "Browser storage is full — remove an older uploaded slide or use a smaller image / URL."
      );
    }
  };

  const handleUploadHeroImages = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;

    try {
      setUploadingImages(true);
      const encoded = await Promise.all(
        files.map((file) => compressImageFile(file))
      );
      const currentImages = (
        draftOverrides ?? useSiteSettingsStore.getState().settings
      ).hero.images;
      await persistHeroImages(
        [...currentImages, ...encoded],
        `Uploaded & saved ${encoded.length} hero slider image(s)!`
      );
    } catch {
      toast.error("Failed to process selected image(s).");
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddHeroImageUrl = async () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    const isValid =
      trimmed.startsWith("/") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:image/");
    if (!isValid) {
      toast.error("Enter a valid image URL (https://... or /assets/...)");
      return;
    }
    const currentImages = (
      draftOverrides ?? useSiteSettingsStore.getState().settings
    ).hero.images;
    await persistHeroImages(
      [...currentImages, trimmed],
      "Added & saved hero slider image URL!"
    );
    setNewImageUrl("");
  };

  const handleMoveSlide = async (index: number, direction: -1 | 1) => {
    const currentImages = (
      draftOverrides ?? useSiteSettingsStore.getState().settings
    ).hero.images;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= currentImages.length) return;
    const next = [...currentImages];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    await persistHeroImages(next, "Updated hero slider order!");
  };

  const handleRemoveSlide = async (index: number) => {
    const currentImages = (
      draftOverrides ?? useSiteSettingsStore.getState().settings
    ).hero.images;
    if (currentImages.length <= 1) {
      toast.warning("At least 1 hero slider image is required.");
      return;
    }
    await persistHeroImages(
      currentImages.filter((_, idx) => idx !== index),
      "Removed slide from hero slider."
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const langChanged = draft.defaultLang !== storedSettings.defaultLang;
    const ok = await saveSettings(draft);
    if (ok) {
      setDraftOverrides(null);
      setSaved(true);
      toast.success("Hero, Order & Store settings saved!");
      setTimeout(() => setSaved(false), 3000);
      if (langChanged && draft.defaultLang !== locale) {
        switchLocale(draft.defaultLang);
      }
    } else {
      toast.error(
        "Storage quota exceeded — try fewer or smaller uploaded hero images."
      );
    }
  };

  const handleResetAll = async () => {
    const confirmed = window.confirm(
      "Reset all Hero texts, Slider images, Order mandatory rules, and Store settings to default?"
    );
    if (!confirmed) return;
    await resetSettings();
    setDraftOverrides(null);
    toast.info("All settings reset to default.");
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none";

  const labelClass = "mb-1 block text-xs font-semibold text-gray-700";

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 animate-in fade-in duration-300"
    >
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {s.eyebrow}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {s.title}
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage landing page hero slider &amp; texts, checkout mandatory order fields, and store preferences (saved in localStorage &amp; cookies).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-700 shadow-xs transition hover:bg-gray-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-gray-800 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{s.saveChanges}</span>
          </button>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>{s.savedSuccess}</span>
        </div>
      )}

      {/* 1. HERO SECTION MANAGER (Landing Page Slider Images + All Texts) */}
      <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
              Landing Page Hero Section
            </h2>
          </div>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 border border-amber-200">
            Live Synced · localStorage
          </span>
        </div>

        {/* Hero Slider Images */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Hero Slider Images ({draft.hero.images.length})
            </label>
            <button
              type="button"
              onClick={() =>
                persistHeroImages(
                  [...DEFAULT_HERO_IMAGES],
                  "Restored default hero slider images."
                )
              }
              className="font-mono text-[11px] font-semibold text-gray-500 underline underline-offset-2 hover:text-gray-900 cursor-pointer"
            >
              Restore default slides
            </button>
          </div>

          {/* Upload File OR Add Image URL */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={uploadingImages}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-gray-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-gray-800 disabled:opacity-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingImages ? "Processing..." : "Upload Slide Image(s)"}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleUploadHeroImages}
              className="hidden"
            />

            <div className="flex flex-1 gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddHeroImageUrl();
                  }
                }}
                placeholder="Or paste image URL (https://... or /assets/banner_img.jpeg)"
                className={inputClass}
              />
              <button
                type="button"
                onClick={handleAddHeroImageUrl}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-gray-200 bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-800 transition hover:bg-gray-200 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add URL</span>
              </button>
            </div>
          </div>

          {/* Slide Preview Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {draft.hero.images.map((img, idx) => (
              <div
                key={`slide-${idx}`}
                className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
              >
                <div className="relative h-32 w-full bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`Hero slide ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                    Slide #{idx + 1}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 bg-white px-2.5 py-2 border-t border-gray-100">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveSlide(idx, -1)}
                      title="Move left"
                      className="rounded-lg border border-gray-200 p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.hero.images.length - 1}
                      onClick={() => handleMoveSlide(idx, 1)}
                      title="Move right"
                      className="rounded-lg border border-gray-200 p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveSlide(idx)}
                    title="Remove slide"
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/70 p-4 text-center text-gray-500 transition hover:border-gray-900 hover:text-gray-900 cursor-pointer"
            >
              <ImagePlus className="h-6 w-6" />
              <span className="text-xs font-semibold">Add Slide Photo</span>
            </button>
          </div>
        </div>

        {/* Hero Texts */}
        <div className="space-y-4 border-t border-gray-100 pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Hero Texts &amp; Buttons{" "}
            <span className="font-normal normal-case text-gray-400">
              (Leave blank to use default localized text)
            </span>
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Top Badge Text</label>
              <input
                type="text"
                value={draft.hero.badge}
                onChange={(e) => updateHeroField("badge", e.target.value)}
                placeholder={h.badge}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelClass}>Shop CTA Button</label>
                <input
                  type="text"
                  value={draft.hero.shopCta}
                  onChange={(e) => updateHeroField("shopCta", e.target.value)}
                  placeholder={h.shopCta}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Contact CTA Button</label>
                <input
                  type="text"
                  value={draft.hero.contactCta}
                  onChange={(e) => updateHeroField("contactCta", e.target.value)}
                  placeholder={h.contactCta}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Headline Start</label>
              <input
                type="text"
                value={draft.hero.titleStart}
                onChange={(e) => updateHeroField("titleStart", e.target.value)}
                placeholder={h.titleStart}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Headline Accent (Amber)</label>
              <input
                type="text"
                value={draft.hero.titleAccent}
                onChange={(e) => updateHeroField("titleAccent", e.target.value)}
                placeholder={h.titleAccent}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Headline End</label>
              <input
                type="text"
                value={draft.hero.titleEnd}
                onChange={(e) => updateHeroField("titleEnd", e.target.value)}
                placeholder={h.titleEnd}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Hero Description</label>
            <textarea
              rows={2}
              value={draft.hero.description}
              onChange={(e) => updateHeroField("description", e.target.value)}
              placeholder={h.description}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Slider Overlay Tag</label>
              <input
                type="text"
                value={draft.hero.swiperTag}
                onChange={(e) => updateHeroField("swiperTag", e.target.value)}
                placeholder={h.swiperTag}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Slider Overlay Headline</label>
              <input
                type="text"
                value={draft.hero.swiperHeadline}
                onChange={(e) =>
                  updateHeroField("swiperHeadline", e.target.value)
                }
                placeholder={h.swiperHeadline}
                className={inputClass}
              />
            </div>
          </div>

          {/* 4 Hero Highlights */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                {
                  label: "Highlight 1",
                  titleKey: "highlight1Title",
                  subKey: "highlight1Sub",
                  defTitle: h.highlight1Title,
                  defSub: h.highlight1Sub,
                },
                {
                  label: "Highlight 2",
                  titleKey: "highlight2Title",
                  subKey: "highlight2Sub",
                  defTitle: h.highlight2Title,
                  defSub: h.highlight2Sub,
                },
                {
                  label: "Highlight 3",
                  titleKey: "highlight3Title",
                  subKey: "highlight3Sub",
                  defTitle: h.highlight3Title,
                  defSub: h.highlight3Sub,
                },
                {
                  label: "Highlight 4",
                  titleKey: "highlight4Title",
                  subKey: "highlight4Sub",
                  defTitle: h.highlight4Title,
                  defSub: h.highlight4Sub,
                },
              ] as const
            ).map((hl) => (
              <div
                key={hl.label}
                className="space-y-2 rounded-xl border border-gray-100 bg-gray-50/70 p-3"
              >
                <span className="font-mono text-[10px] font-bold uppercase text-gray-400">
                  {hl.label}
                </span>
                <input
                  type="text"
                  value={draft.hero[hl.titleKey]}
                  onChange={(e) => updateHeroField(hl.titleKey, e.target.value)}
                  placeholder={hl.defTitle}
                  className={inputClass}
                />
                <input
                  type="text"
                  value={draft.hero[hl.subKey]}
                  onChange={(e) => updateHeroField(hl.subKey, e.target.value)}
                  placeholder={hl.defSub}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. ORDER MANDATORY FIELDS & CHECKOUT RULES */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-gray-700" />
              <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
                Order Mandatory Fields
              </h2>
            </div>
            <span className="font-mono text-[10px] text-gray-400">
              Applied on /checkout
            </span>
          </div>

          <p className="text-xs text-gray-500">
            Choose which checkout inputs are mandatory before customers can place an order.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-100 px-3 py-2.5 text-xs font-medium text-gray-500">
              <input
                type="checkbox"
                checked
                disabled
                className="h-4 w-4 accent-gray-900"
              />
              <span>First Name (Required)</span>
            </label>

            {(
              [
                { key: "requireLastName", label: "Last Name" },
                { key: "requireEmail", label: "Email Address" },
                { key: "requirePhone", label: "Phone Number" },
                { key: "requireAddress", label: "Street Address" },
                { key: "requireCity", label: "City" },
                { key: "requireState", label: "State / Province" },
                { key: "requirePostalCode", label: "Postal Code" },
                { key: "requireOrderNotes", label: "Delivery Notes" },
              ] as const
            ).map((field) => (
              <label
                key={field.key}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                <input
                  type="checkbox"
                  checked={draft.order[field.key]}
                  onChange={(e) =>
                    updateOrderField(field.key, e.target.checked)
                  }
                  className="h-4 w-4 accent-gray-900"
                />
                <span>{field.label}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Minimum Order Amount ($)</label>
              <input
                type="number"
                min="0"
                value={draft.order.minOrderAmount}
                onChange={(e) =>
                  updateOrderField("minOrderAmount", Number(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                <input
                  type="checkbox"
                  checked={draft.order.enableCod}
                  onChange={(e) =>
                    updateOrderField("enableCod", e.target.checked)
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                <span>Cash on Delivery (COD) Active</span>
              </label>
            </div>
          </div>

          <div>
            <label className={labelClass}>Checkout COD Notice</label>
            <input
              type="text"
              value={draft.order.codNote}
              onChange={(e) => updateOrderField("codNote", e.target.value)}
              placeholder="Pay in cash directly to the courier when your order arrives."
              className={inputClass}
            />
          </div>
        </div>

        {/* 3. SHIPPING, TAX & STORE INFO */}
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Truck className="h-4 w-4 text-gray-700" />
              <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
                {s.shippingTaxTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className={labelClass}>{s.freeShippingThreshold}</label>
                <input
                  type="number"
                  min="0"
                  value={draft.freeShippingMin}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      freeShippingMin: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{s.flatShippingFee}</label>
                <input
                  type="number"
                  min="0"
                  value={draft.flatShippingFee}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      flatShippingFee: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{s.taxRate}</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.taxRate}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      taxRate: Number(e.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Store className="h-4 w-4 text-gray-700" />
              <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
                {s.generalTitle} &amp; WhatsApp
              </h2>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{s.storeName}</label>
                  <input
                    type="text"
                    value={draft.storeName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, storeName: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp / Support Phone</label>
                  <input
                    type="text"
                    value={draft.supportPhone}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        supportPhone: e.target.value,
                      }))
                    }
                    placeholder="01738435502"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{s.supportEmail}</label>
                  <input
                    type="email"
                    value={draft.supportEmail}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        supportEmail: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{s.storeAddress}</label>
                  <input
                    type="text"
                    value={draft.storeAddress}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        storeAddress: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-gray-700">
                    <Globe className="h-3.5 w-3.5 text-gray-500" />
                    <span>{s.defaultLanguage}</span>
                  </label>
                  <select
                    value={draft.defaultLang}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        defaultLang: e.target.value as Locale,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="bn">বাংলা (BN - Default)</option>
                    <option value="en">English (EN)</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{s.currency}</label>
                  <select
                    value={draft.currency}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, currency: e.target.value }))
                    }
                    className={inputClass}
                  >
                    <option value="BDT (৳)">BDT (৳)</option>
                    <option value="USD ($)">USD ($)</option>
                    <option value="EUR (€)">EUR (€)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. FOOTER SECTION MANAGER */}
      <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <PanelBottom className="h-4 w-4 text-sky-600" />
            <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
              Storefront Footer Section
            </h2>
          </div>
          <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-700 border border-sky-200">
            Live Synced · Storefront Footer
          </span>
        </div>

        {/* Visibility Toggles */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              {
                key: "showPillars",
                label: "Show Value Pillars Bar",
                hint: "Top 4 feature highlights strip",
              },
              {
                key: "showNewsletter",
                label: "Show Newsletter Signup",
                hint: "Email subscription box",
              },
              {
                key: "showContactInfo",
                label: "Show Contact & WhatsApp",
                hint: "Phone, email, address from Store Info",
              },
            ] as const
          ).map((item) => {
            const enabled = draft.footer[item.key];
            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                  enabled
                    ? "border-sky-200 bg-sky-50/70"
                    : "border-gray-200 bg-gray-50/70 hover:bg-gray-100/70"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800">
                    {item.label}
                  </p>
                  <p className="text-[10px] text-gray-500">{item.hint}</p>
                </div>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) =>
                    updateFooterField(item.key, e.target.checked)
                  }
                  className="h-4 w-4 shrink-0 rounded accent-sky-600 cursor-pointer"
                />
              </label>
            );
          })}
        </div>

        {/* Brand, Manifesto & Newsletter */}
        <div className="space-y-4 border-t border-gray-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Footer Brand, About &amp; Newsletter
            </h3>
            <span className="text-[11px] text-gray-400">
              Leave blank to use default language text
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Footer Brand Name</label>
              <input
                type="text"
                value={draft.footer.brandName}
                onChange={(e) => updateFooterField("brandName", e.target.value)}
                placeholder={draft.storeName || dict.common.norden}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Bottom Right Badge</label>
              <input
                type="text"
                value={draft.footer.bottomBadge}
                onChange={(e) =>
                  updateFooterField("bottomBadge", e.target.value)
                }
                placeholder="Cash on Delivery Available"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Footer Brand Description / About</label>
            <textarea
              rows={2}
              value={draft.footer.manifesto}
              onChange={(e) => updateFooterField("manifesto", e.target.value)}
              placeholder={f.manifesto}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Newsletter Title</label>
              <input
                type="text"
                value={draft.footer.dispatchTitle}
                onChange={(e) =>
                  updateFooterField("dispatchTitle", e.target.value)
                }
                placeholder={f.dispatchTitle}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Newsletter Description</label>
              <input
                type="text"
                value={draft.footer.dispatchDesc}
                onChange={(e) =>
                  updateFooterField("dispatchDesc", e.target.value)
                }
                placeholder={f.dispatchDesc}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Social Media URLs */}
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Social Media Links
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelClass}>Facebook URL</label>
              <input
                type="url"
                value={draft.footer.facebookUrl}
                onChange={(e) =>
                  updateFooterField("facebookUrl", e.target.value)
                }
                placeholder="https://facebook.com/yourpage"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Instagram URL</label>
              <input
                type="url"
                value={draft.footer.instagramUrl}
                onChange={(e) =>
                  updateFooterField("instagramUrl", e.target.value)
                }
                placeholder="https://instagram.com/yourpage"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>YouTube URL</label>
              <input
                type="url"
                value={draft.footer.youtubeUrl}
                onChange={(e) =>
                  updateFooterField("youtubeUrl", e.target.value)
                }
                placeholder="https://youtube.com/@yourchannel"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>TikTok URL</label>
              <input
                type="url"
                value={draft.footer.tiktokUrl}
                onChange={(e) => updateFooterField("tiktokUrl", e.target.value)}
                placeholder="https://tiktok.com/@yourpage"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* 4 Value Pillars */}
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Footer Value Pillars (4 Feature Highlights)
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                {
                  tKey: "pillar1Title",
                  dKey: "pillar1Desc",
                  tPh: f.pillar1Title,
                  dPh: f.pillar1Desc,
                  num: 1,
                },
                {
                  tKey: "pillar2Title",
                  dKey: "pillar2Desc",
                  tPh: f.pillar2Title,
                  dPh: f.pillar2Desc,
                  num: 2,
                },
                {
                  tKey: "pillar3Title",
                  dKey: "pillar3Desc",
                  tPh: f.pillar3Title,
                  dPh: f.pillar3Desc,
                  num: 3,
                },
                {
                  tKey: "pillar4Title",
                  dKey: "pillar4Desc",
                  tPh: f.pillar4Title,
                  dPh: f.pillar4Desc,
                  num: 4,
                },
              ] as const
            ).map((pillar) => (
              <div
                key={pillar.num}
                className="space-y-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3"
              >
                <span className="font-mono text-[10px] font-bold uppercase text-gray-500">
                  Pillar #{pillar.num}
                </span>
                <input
                  type="text"
                  value={draft.footer[pillar.tKey]}
                  onChange={(e) =>
                    updateFooterField(pillar.tKey, e.target.value)
                  }
                  placeholder={pillar.tPh}
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  value={draft.footer[pillar.dKey]}
                  onChange={(e) =>
                    updateFooterField(pillar.dKey, e.target.value)
                  }
                  placeholder={pillar.dPh}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Column Titles & Copyright */}
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Column 1 Heading</label>
              <input
                type="text"
                value={draft.footer.col1Title}
                onChange={(e) => updateFooterField("col1Title", e.target.value)}
                placeholder={f.col1Title}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Column 2 Heading</label>
              <input
                type="text"
                value={draft.footer.col2Title}
                onChange={(e) => updateFooterField("col2Title", e.target.value)}
                placeholder={f.col2Title}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Column 3 Heading</label>
              <input
                type="text"
                value={draft.footer.col3Title}
                onChange={(e) => updateFooterField("col3Title", e.target.value)}
                placeholder={f.col3Title}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Copyright Text</label>
            <input
              type="text"
              value={draft.footer.copyright}
              onChange={(e) => updateFooterField("copyright", e.target.value)}
              placeholder={f.copyright}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-gray-800 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{s.saveChanges}</span>
        </button>
      </div>
    </form>
  );
}
