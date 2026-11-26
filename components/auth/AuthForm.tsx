"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  Compass,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  KeyRound,
} from "lucide-react";
import { LoginFormData, RegisterFormData } from "@/types/user";
import { authService } from "@/services/authService";
import { useI18n } from "@/i18n/I18nProvider";

export default function AuthForm() {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const a = dict.auth;

  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/shop";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    setValue: setLoginValue,
    formState: { errors: loginErrors },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const {
    register: regRegister,
    handleSubmit: handleRegSubmit,
    watch: regWatch,
    formState: { errors: regErrors },
  } = useForm<RegisterFormData>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      newsletterOptIn: true,
    },
  });

  const onLogin = async (data: LoginFormData) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await authService.login(data);
      setSuccessMsg(`${a.welcomeBack}, ${res.user.name}`);

      setTimeout(() => {
        if (res.user.role === "admin") {
          router.push(localePath("/admin"));
        } else {
          router.push(localePath(redirectUrl));
        }
      }, 700);
    } catch {
      setErrorMsg(a.authFailed);
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      await authService.register(data);
      setSuccessMsg(a.regSuccess);
      setTimeout(() => {
        router.push(localePath(redirectUrl));
      }, 900);
    } catch {
      setErrorMsg(a.regFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (type: "admin" | "customer") => {
    if (type === "admin") {
      setLoginValue("email", "admin@gmail.com");
      setLoginValue("password", "admin123");
      onLogin({
        email: "admin@gmail.com",
        password: "admin123",
        rememberMe: true,
      });
    } else {
      setLoginValue("email", "explorer@polar-arctic.no");
      setLoginValue("password", "SubZeroExpedition!");
      onLogin({
        email: "explorer@polar-arctic.no",
        password: "SubZeroExpedition!",
        rememberMe: true,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200/80 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative bg-slate-950 p-8 sm:p-12 text-white flex flex-col justify-between hidden md:flex">
          <Image
            src="https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?q=80&w=1200&auto=format&fit=crop"
            alt="Arctic Alpine Glacier"
            fill
            priority
            sizes="50vw"
            className="object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="relative z-10">
            <Link href={localePath("/")} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-slate-950 font-bold">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-serif tracking-[0.25em] text-lg font-black uppercase text-white">
                {dict.common.norden}
              </span>
            </Link>
          </div>

          <div className="relative z-10 space-y-4 my-auto py-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-sky-400">
              <Sparkles className="w-3.5 h-3.5" />
              {a.memberBadge}
            </span>
            <h2 className="font-serif text-3xl font-black uppercase tracking-tight text-white leading-tight">
              {a.editorialTitle}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              {a.editorialDesc}
            </p>
          </div>

          <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center gap-3 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{a.sslBadge}</span>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div className="flex space-x-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                  }}
                  className={`text-sm font-serif uppercase tracking-wider font-bold pb-1 transition relative ${
                    mode === "login"
                      ? "text-slate-950"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  {a.signIn}
                  {mode === "login" && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-slate-900" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg(null);
                  }}
                  className={`text-sm font-serif uppercase tracking-wider font-bold pb-1 transition relative ${
                    mode === "register"
                      ? "text-slate-950"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  {a.createAccount}
                  {mode === "register" && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-slate-900" />
                  )}
                </button>
              </div>

              <Link
                href={localePath("/shop")}
                className="text-xs font-mono text-slate-400 hover:text-slate-900 transition"
              >
                {a.skipToShop}
              </Link>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <Lock className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="mb-6 p-3.5 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-sky-400" />
                <span className="font-medium text-slate-200">{a.quickDemo}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo("admin")}
                  className="px-3 py-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-lg text-[11px] uppercase tracking-wider transition"
                >
                  {a.adminDemo}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo("customer")}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg text-[11px] uppercase tracking-wider transition"
                >
                  {a.customerDemo}
                </button>
              </div>
            </div>

            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {a.email}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      {...loginRegister("email", {
                        required: a.emailRequired,
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: a.validEmailRequired,
                        },
                      })}
                      placeholder="alexander@alpine.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  {loginErrors.email && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {loginErrors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {a.password}
                    </label>
                    <button
                      type="button"
                      onClick={() => alert(a.forgotPasswordAlert)}
                      className="text-[11px] text-sky-700 hover:text-sky-950 underline"
                    >
                      {a.forgotPassword}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      {...loginRegister("password", {
                        required: a.passwordRequired,
                      })}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {loginErrors.password && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {loginErrors.password.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...loginRegister("rememberMe")}
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900"
                    />
                    <span>{a.rememberDevice}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-widest shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50"
                >
                  <span>{loading ? a.authenticating : a.signInCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegSubmit(onRegister)} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {a.fullName}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      {...regRegister("name", {
                        required: a.fullNameRequired,
                      })}
                      placeholder="Erik Lindqvist"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  {regErrors.name && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {regErrors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    {a.email}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      {...regRegister("email", {
                        required: a.emailRequired,
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: a.validEmailRequired,
                        },
                      })}
                      placeholder="erik@polar.no"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  {regErrors.email && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {regErrors.email.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {a.password}
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      {...regRegister("password", {
                        required: a.passwordRequired,
                        minLength: {
                          value: 6,
                          message: a.minChars6,
                        },
                      })}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono"
                    />
                    {regErrors.password && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {regErrors.password.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      {a.confirmPassword}
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      {...regRegister("confirmPassword", {
                        required: a.confirmRequired,
                        validate: (val) =>
                          val === regWatch("password") || a.passwordMismatch,
                      })}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-mono"
                    />
                    {regErrors.confirmPassword && (
                      <p className="text-rose-600 text-[11px] mt-1">
                        {regErrors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 pt-1">
                  <input
                    type="checkbox"
                    {...regRegister("newsletterOptIn")}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-slate-900 accent-slate-900"
                  />
                  <span>{a.newsletterOptIn}</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-widest shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50"
                >
                  <span>{loading ? a.creatingProfile : a.createAccountCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase tracking-wider font-mono">
                <span className="bg-white px-3 text-slate-400">
                  {a.orContinueWith}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickDemo("customer")}
                className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo("customer")}
                className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <span>Apple</span>
              </button>
            </div>
          </div>

          <div className="text-center text-[11px] text-slate-400 pt-4 border-t border-slate-100">
            <span>{a.termsFooter}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
