"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Compass,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

interface ContactFormData {
  fullName: string;
  email: string;
  inquiryType:
    | "expedition_advisory"
    | "sizing_consultation"
    | "order_inquiry"
    | "warranty_repair"
    | "general";
  orderNumber?: string;
  message: string;
}

export default function ContactPage() {
  const { dict } = useI18n();
  const c = dict.contact;
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    defaultValues: {
      fullName: "",
      email: "",
      inquiryType: "expedition_advisory",
      orderNumber: "",
      message: "",
    },
  });

  const onSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    setSubmitted(true);
    reset();
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
            {c.eyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-black uppercase tracking-tight text-slate-950">
            {c.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-light leading-relaxed">
            {c.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold uppercase text-slate-900">
                  {c.receivedTitle}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {c.receivedDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 bg-slate-950 text-white rounded-xl text-xs uppercase font-bold tracking-wider hover:bg-slate-800 transition"
                >
                  {c.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {c.fullName}
                    </label>
                    <input
                      type="text"
                      {...register("fullName", { required: c.fullNameRequired })}
                      placeholder={c.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    {errors.fullName && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {c.email}
                    </label>
                    <input
                      type="email"
                      {...register("email", {
                        required: c.emailRequired,
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: c.invalidEmail,
                        },
                      })}
                      placeholder="erik@adventures.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    {errors.email && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {c.inquiryCategory}
                    </label>
                    <select
                      {...register("inquiryType")}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="expedition_advisory">{c.optExpedition}</option>
                      <option value="sizing_consultation">{c.optSizing}</option>
                      <option value="order_inquiry">{c.optOrder}</option>
                      <option value="warranty_repair">{c.optWarranty}</option>
                      <option value="general">{c.optGeneral}</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {c.orderRef}
                    </label>
                    <input
                      type="text"
                      {...register("orderNumber")}
                      placeholder="e.g. NP-2026-ARCTIC"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {c.messageLabel}
                  </label>
                  <textarea
                    rows={5}
                    {...register("message", {
                      required: c.messageRequired,
                      minLength: {
                        value: 10,
                        message: c.messageMinLength,
                      },
                    })}
                    placeholder={c.messagePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                  {errors.message && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-widest shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50"
                >
                  <Send className="w-4 h-4 text-sky-400" />
                  <span>{isSubmitting ? c.transmitting : c.submit}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl space-y-6">
              <div className="flex items-center gap-2 text-sky-400">
                <Compass className="w-5 h-5" />
                <h3 className="font-serif text-lg font-bold uppercase tracking-wider text-white">
                  {c.channelsTitle}
                </h3>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-sky-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-white block">
                      {c.emailDispatch}
                    </span>
                    <a
                      href="mailto:concierge@norden-alpin.com"
                      className="text-slate-300 hover:text-white underline font-mono"
                    >
                      concierge@norden-alpin.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-sky-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-white block">{c.hotline}</span>
                    <span className="text-slate-300 font-mono">+47 77 60 40 00</span>
                    <p className="text-[11px] text-slate-500">{c.hours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-sky-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-white block">{c.hq}</span>
                    <p className="text-slate-300">
                      Storgata 42, 9008 Tromsø, Norway (69°40&apos;N)
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-400 inline mr-1" />
                <span>{c.repairNote}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
