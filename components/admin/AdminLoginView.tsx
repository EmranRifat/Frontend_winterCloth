"use client";

import React, { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import {
  authService,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
} from "@/services/authService";
import { useI18n } from "@/i18n/I18nProvider";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";

function AdminLoginContent() {
  const searchParams = useSearchParams();
  const { dict, localePath } = useI18n();
  const l = dict.admin.login;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFillDemo = () => {
    setEmail(DEMO_ADMIN_EMAIL);
    setPassword(DEMO_ADMIN_PASSWORD);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError(l.errRequired);
      return;
    }

    try {
      setLoading(true);
      await authService.loginAdmin(email, password);

      const redirectTarget = searchParams.get("redirect");
      const isSafeRedirect =
        Boolean(redirectTarget) &&
        redirectTarget!.startsWith("/") &&
        !redirectTarget!.startsWith("//") &&
        !redirectTarget!.includes("/admin/login");
      const safeTarget = isSafeRedirect
        ? redirectTarget!
        : localePath("/admin");

      window.location.replace(safeTarget);
    } catch (err) {
      if (err instanceof Error && err.message === "NOT_ADMIN") {
        setError(l.errNotAdmin);
      } else {
        setError(l.errFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3F4F6] px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href={localePath("/")}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
          >
            {l.backToStore}
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
          <div className="bg-slate-900 px-6 py-7 text-center text-white sm:px-8">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 ring-1 ring-slate-700">
              <ShoppingBag className="h-5 w-5 text-amber-400" />
            </div>
            <h1 className="font-serif text-xl font-black uppercase tracking-wider text-white">
              {l.title}
            </h1>
            <p className="mt-1.5 text-xs text-slate-400">{l.subtitle}</p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  {l.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={l.emailPlaceholder}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  {l.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={l.passwordPlaceholder}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-10 font-mono text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? dict.common.hide : dict.common.show
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <span>{loading ? l.signingIn : l.submit}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>{l.demoHint}</span>
              </div>
              <button
                type="button"
                onClick={handleFillDemo}
                className="font-semibold text-slate-900 underline underline-offset-2 hover:text-slate-700 cursor-pointer"
              >
                {l.fillDemo}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginView() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
