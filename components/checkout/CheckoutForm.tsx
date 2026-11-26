"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  ShieldCheck,
  CreditCard,
  Truck,
  ArrowRight,
  Lock,
  Tag,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { CheckoutFormData } from "@/types/order";
import { useCartStore } from "@/store/useCartStore";
import { orderService } from "@/services/orderService";
import { useI18n } from "@/i18n/I18nProvider";

export default function CheckoutForm() {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const ch = dict.checkout;

  const {
    items,
    getTotals,
    clearCart,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
  } = useCartStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoMessage, setPromoMessage] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const totals = getTotals();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      stateOrProvince: "",
      postalCode: "",
      country: "Bangladesh",
      paymentMethod: "credit_card",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
      saveInformation: true,
      agreeTerms: true,
      orderNotes: "",
    },
  });

  const selectedPaymentMethod = watch("paymentMethod");

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;
    const res = applyPromoCode(promoCodeInput);
    setPromoMessage(res);
    if (res.success) {
      setPromoCodeInput("");
    }
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      setSubmitError(ch.emptySubmitError);
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const finalizedOrder = await orderService.submitOrder(data, items, totals);
      clearCart();
      router.push(
        localePath(`/checkout/success?orderId=${finalizedOrder.orderNumber}`)
      );
    } catch (err: unknown) {
      console.error("Order submission failed:", err);
      setSubmitError(ch.txFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold uppercase text-slate-900">
          {ch.emptyTitle}
        </h2>
        <p className="text-xs text-slate-500">{ch.emptyDesc}</p>
        <Link
          href={localePath("/shop")}
          className="inline-block px-8 py-3.5 bg-slate-950 text-white rounded-xl text-xs uppercase font-bold tracking-wider hover:bg-slate-800 transition"
        >
          {ch.returnToShop}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-10 text-center sm:text-left">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
          {ch.eyebrow}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-950 mt-1">
          {ch.title}
        </h1>
        <p className="text-xs text-slate-500 mt-1 flex items-center justify-center sm:justify-start gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          <span>{ch.sslSecured}</span>
        </p>
      </div>

      {submitError && (
        <div className="mb-8 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700 text-xs">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-7 h-7 rounded-full bg-slate-950 text-white text-xs font-mono font-bold flex items-center justify-center">
                  1
                </div>
                <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-900">
                  {ch.step1Title}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.firstName}
                  </label>
                  <input
                    type="text"
                    {...register("firstName", { required: ch.firstNameRequired })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="e.g. Henrik"
                  />
                  {errors.firstName && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.lastName}
                  </label>
                  <input
                    type="text"
                    {...register("lastName", { required: ch.lastNameRequired })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="e.g. Lindqvist"
                  />
                  {errors.lastName && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.email}
                  </label>
                  <input
                    type="email"
                    {...register("email", {
                      required: ch.emailRequired,
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: ch.invalidEmail,
                      },
                    })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="henrik@polar-institute.no"
                  />
                  {errors.email && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.phone}
                  </label>
                  <input
                    type="tel"
                    {...register("phone", { required: ch.phoneRequired })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="+880 1700-000000"
                  />
                  {errors.phone && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-7 h-7 rounded-full bg-slate-950 text-white text-xs font-mono font-bold flex items-center justify-center">
                  2
                </div>
                <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-900">
                  {ch.step2Title}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.streetAddress}
                  </label>
                  <input
                    type="text"
                    {...register("addressLine1", {
                      required: ch.streetRequired,
                    })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="144 Alpine Lodge Way"
                  />
                  {errors.addressLine1 && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.addressLine1.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.aptSuite}
                  </label>
                  <input
                    type="text"
                    {...register("addressLine2")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="Apt #4B"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {ch.city}
                    </label>
                    <input
                      type="text"
                      {...register("city", { required: ch.cityRequired })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      placeholder="Dhaka"
                    />
                    {errors.city && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.city.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {ch.stateProvince}
                    </label>
                    <input
                      type="text"
                      {...register("stateOrProvince", {
                        required: ch.stateRequired,
                      })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      placeholder="Dhaka"
                    />
                    {errors.stateOrProvince && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.stateOrProvince.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {ch.postalCode}
                    </label>
                    <input
                      type="text"
                      {...register("postalCode", {
                        required: ch.postalRequired,
                      })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                      placeholder="1212"
                    />
                    {errors.postalCode && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.postalCode.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {ch.country}
                  </label>
                  <select
                    {...register("country")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    <option value="Bangladesh">Bangladesh</option>
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="Norway">Norway</option>
                    <option value="Switzerland">Switzerland</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Germany">Germany</option>
                    <option value="France">France</option>
                    <option value="Japan">Japan</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-7 h-7 rounded-full bg-slate-950 text-white text-xs font-mono font-bold flex items-center justify-center">
                  3
                </div>
                <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-900">
                  {ch.step3Title}
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: "credit_card", label: ch.pmCard, icon: CreditCard },
                  { id: "apple_pay", label: ch.pmWallet, icon: Sparkles },
                  { id: "klarna", label: ch.pmKlarna, icon: ShieldCheck },
                  { id: "cod", label: ch.pmCod, icon: Truck },
                ].map((pm) => {
                  const Icon = pm.icon;
                  const isChecked = selectedPaymentMethod === pm.id;
                  return (
                    <label
                      key={pm.id}
                      className={`cursor-pointer p-3.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 transition ${
                        isChecked
                          ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <input
                        type="radio"
                        value={pm.id}
                        {...register("paymentMethod")}
                        className="sr-only"
                      />
                      <Icon className="w-5 h-5" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        {pm.label}
                      </span>
                    </label>
                  );
                })}
              </div>

              {selectedPaymentMethod === "credit_card" && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 animate-in fade-in duration-200">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {ch.cardNumber}
                    </label>
                    <input
                      type="text"
                      {...register("cardNumber", {
                        required:
                          selectedPaymentMethod === "credit_card"
                            ? ch.cardNumberRequired
                            : false,
                      })}
                      placeholder="4000 1234 5678 9010"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white font-mono"
                    />
                    {errors.cardNumber && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {errors.cardNumber.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        {ch.expiryDate}
                      </label>
                      <input
                        type="text"
                        {...register("cardExpiry", {
                          required:
                            selectedPaymentMethod === "credit_card"
                              ? ch.expiryRequired
                              : false,
                        })}
                        placeholder="MM / YY"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white font-mono"
                      />
                      {errors.cardExpiry && (
                        <p className="text-rose-600 text-[11px] mt-1">
                          {errors.cardExpiry.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        {ch.securityCvc}
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        {...register("cardCvc", {
                          required:
                            selectedPaymentMethod === "credit_card"
                              ? ch.cvcRequired
                              : false,
                        })}
                        placeholder="•••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white font-mono"
                      />
                      {errors.cardCvc && (
                        <p className="text-rose-600 text-[11px] mt-1">
                          {errors.cardCvc.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  {ch.deliveryNotes}
                </label>
                <textarea
                  {...register("orderNotes")}
                  rows={2}
                  placeholder={ch.deliveryNotesPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 pt-2">
                <input
                  type="checkbox"
                  {...register("agreeTerms", {
                    required: ch.agreeTermsRequired,
                  })}
                  className="w-4 h-4 mt-0.5 rounded border-slate-300 text-slate-900 accent-slate-900"
                />
                <span>{ch.agreeTerms}</span>
              </label>
              {errors.agreeTerms && (
                <p className="text-rose-600 text-[11px]">
                  {errors.agreeTerms.message}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6 sticky top-28">
              <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-900 pb-4 border-b border-slate-100 flex items-center justify-between">
                <span>{dict.cart.expeditionBag}</span>
                <span className="text-xs font-mono font-normal text-slate-500">
                  {items.reduce((s, i) => s + i.quantity, 0)} {dict.common.items}
                </span>
              </h2>

              <div className="space-y-4 max-h-72 overflow-y-auto pr-1 divide-y divide-slate-100">
                {items.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex gap-3.5">
                    <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 flex-shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                          {item.name}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span>
                            {dict.common.size}: {item.selectedSize}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <span
                              className="w-2 h-2 rounded-full border"
                              style={{ backgroundColor: item.selectedColor.hex }}
                            />
                            {item.selectedColor.name}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-500">
                          {dict.common.qty}: {item.quantity}
                        </span>
                        <span className="font-bold text-slate-900">
                          ${item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100">
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2.5 rounded-xl">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      {dict.cart.promoApplied} <strong>{appliedPromo.code}</strong> (-
                      {appliedPromo.discountPercentage}%)
                    </span>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-xs text-emerald-700 underline hover:text-rose-600"
                    >
                      {dict.common.remove}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCodeInput}
                        onChange={(e) => setPromoCodeInput(e.target.value)}
                        placeholder={dict.cart.promoPlaceholderShort}
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 uppercase font-mono placeholder:normal-case"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition"
                      >
                        {dict.common.apply}
                      </button>
                    </div>
                    {promoMessage && !appliedPromo && (
                      <p className="text-[11px] text-amber-600">
                        {promoMessage.message}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>{dict.cart.subtotal}</span>
                  <span className="font-mono text-slate-900 font-medium">
                    ${totals.subtotal}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>
                      {dict.cart.discount} ({appliedPromo?.code})
                    </span>
                    <span className="font-mono">-${totals.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{ch.alpineAirCourier}</span>
                  <span className="font-mono text-slate-900 font-medium">
                    {totals.shipping === 0 ? dict.common.free : `$${totals.shipping}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{dict.cart.estimatedSalesTax}</span>
                  <span className="font-mono text-slate-900 font-medium">
                    ${totals.tax}
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-black text-slate-950">
                  <span>{ch.totalDue}</span>
                  <span className="font-mono text-xl">${totals.total}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-widest shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>{ch.authorizing}</span>
                ) : (
                  <>
                    <span>
                      {ch.placeOrder} • ${totals.total}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-[11px] text-slate-400 text-center space-y-1">
                <p>{ch.trialFooter}</p>
                <p className="font-mono text-slate-500">{ch.apiCompatible}</p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
