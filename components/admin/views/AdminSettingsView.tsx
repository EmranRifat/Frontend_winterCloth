"use client";

import React, { useState } from "react";
import { Save, CheckCircle2, Globe, Truck, CreditCard, Bell, Store } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { Locale } from "@/i18n/config";

export default function AdminSettingsView() {
  const { locale, dict, switchLocale } = useI18n();
  const s = dict.admin.settings;

  const [storeName, setStoreName] = useState("Premium Corner");
  const [supportEmail, setSupportEmail] = useState("support@premiumcorner.com");
  const [supportPhone, setSupportPhone] = useState("+880 1700-000000");
  const [storeAddress, setStoreAddress] = useState("Gulshan-2, Dhaka 1212, Bangladesh");
  const [defaultLang, setDefaultLang] = useState<Locale>(locale);
  const [currency, setCurrency] = useState("USD ($)");
  const [freeShippingMin, setFreeShippingMin] = useState("250");
  const [flatShippingFee, setFlatShippingFee] = useState("25");
  const [taxRate, setTaxRate] = useState("8.25");
  const [enableCod, setEnableCod] = useState(true);
  const [enableCards, setEnableCards] = useState(true);
  const [enableMobileBanking, setEnableMobileBanking] = useState(true);
  const [notifyNewOrder, setNotifyNewOrder] = useState(true);
  const [notifyLowStock, setNotifyLowStock] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    if (defaultLang !== locale) {
      switchLocale(defaultLang);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs text-gray-900 focus:border-gray-900 focus:bg-white focus:outline-none";

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 animate-in fade-in duration-300"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {s.eyebrow}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {s.title}
          </h1>
          <p className="mt-1 text-xs text-gray-500">{s.subtitle}</p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-gray-800 sm:self-auto"
        >
          <Save className="h-4 w-4" />
          <span>{s.saveChanges}</span>
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>{s.savedSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Store className="h-4 w-4 text-gray-700" />
            <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
              {s.generalTitle}
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.storeName}
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  {s.supportEmail}
                </label>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  {s.supportPhone}
                </label>
                <input
                  type="text"
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.storeAddress}
              </label>
              <input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Globe className="h-4 w-4 text-gray-700" />
            <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
              {s.localizationTitle}
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.defaultLanguage}
              </label>
              <select
                value={defaultLang}
                onChange={(e) => setDefaultLang(e.target.value as Locale)}
                className={inputClass}
              >
                <option value="bn">বাংলা (BN - Default)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.currency}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={inputClass}
              >
                <option value="BDT (৳)">BDT (৳)</option>
                <option value="USD ($)">USD ($)</option>
                <option value="EUR (€)">EUR (€)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Truck className="h-4 w-4 text-gray-700" />
            <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
              {s.shippingTaxTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.freeShippingThreshold}
              </label>
              <input
                type="number"
                value={freeShippingMin}
                onChange={(e) => setFreeShippingMin(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.flatShippingFee}
              </label>
              <input
                type="number"
                value={flatShippingFee}
                onChange={(e) => setFlatShippingFee(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {s.taxRate}
              </label>
              <input
                type="number"
                step="0.01"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <CreditCard className="h-4 w-4 text-gray-700" />
              <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
                {s.paymentsTitle}
              </h2>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={enableCod}
                onChange={(e) => setEnableCod(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>{s.enableCod}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={enableCards}
                onChange={(e) => setEnableCards(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>{s.enableCards}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={enableMobileBanking}
                onChange={(e) => setEnableMobileBanking(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>{s.enableMobileBanking}</span>
            </label>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <Bell className="h-4 w-4 text-gray-700" />
              <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-gray-900">
                {s.notificationsTitle}
              </h2>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={notifyNewOrder}
                onChange={(e) => setNotifyNewOrder(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>{s.notifyNewOrder}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={notifyLowStock}
                onChange={(e) => setNotifyLowStock(e.target.checked)}
                className="h-4 w-4 accent-gray-900"
              />
              <span>{s.notifyLowStock}</span>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
