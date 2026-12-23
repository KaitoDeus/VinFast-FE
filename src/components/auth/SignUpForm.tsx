"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/components/providers/auth-provider";

export function SignUpForm() {
  const { lang, t } = useLanguage();
  const { register, login } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Calculate password strength score (0 to 4)
  const calculateStrength = (pwd: string): number => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return Math.min(4, Math.max(1, score));
  };

  const strengthScore = calculateStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      await login(email.trim(), password, true);
      router.push("/dashboard");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === "vi"
          ? "Đăng ký thất bại. Vui lòng thử lại."
          : "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#1f1f1f] border border-[#333333] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
      {/* Official VinFast Logo at the top center of the form (Prominent & High) */}
      <div className="flex flex-col items-center text-center space-y-2 pt-1 pb-1">
        <Link href="/" className="group block">
          <div className="relative w-44 sm:w-48 h-12 transition-transform group-hover:scale-105">
            <Image
              src="/VinFast-logo-2026.webp"
              alt="VinFast"
              fill
              priority
              sizes="192px"
              className="object-contain filter brightness-0 invert"
            />
          </div>
        </Link>

        {/* Scaled-down clean Headline */}
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight pt-1">
          {t("auth.signUpTitle")}
        </h1>
      </div>

      {/* Sign Up Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-200">
            {errorMsg}
          </div>
        )}
        {/* Full Name Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 block">
            {t("auth.fullName")}
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("auth.fullNamePlaceholder")}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#262626] border border-[#3a3a3a] text-white text-xs font-medium placeholder:text-slate-500 outline-none focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 transition-all"
            />
          </div>
        </div>

        {/* Email Address Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 block">
            {t("auth.email")}
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("auth.emailPlaceholder")}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#262626] border border-[#3a3a3a] text-white text-xs font-medium placeholder:text-slate-500 outline-none focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 transition-all"
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-300 block">
            {t("auth.password")}
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("auth.passwordPlaceholder")}
              className="w-full pl-10 pr-11 py-3 rounded-2xl bg-[#262626] border border-[#3a3a3a] text-white text-xs font-medium placeholder:text-slate-500 outline-none focus:border-[#00a8ff] focus:ring-2 focus:ring-[#00a8ff]/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              aria-pressed={showPassword}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Real-time Password Strength Meter */}
          {password.length > 0 && (
            <PasswordStrengthMeter score={strengthScore} />
          )}
        </div>

        {/* Primary Sign Up CTA Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-4 rounded-2xl bg-[#1464f4] hover:bg-[#0f52cc] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#1464f4]/25 transition-all active:scale-[0.98] cursor-pointer"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>{t("auth.signUpButton")}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </>
          )}
        </button>
      </form>

      {/* Switch to Sign In */}
      <div className="text-center text-xs text-slate-400 font-medium">
        <span>{t("auth.alreadyHaveAccount")} </span>
        <Link
          href="/login"
          className="text-[#38bdf8] font-bold hover:underline transition-all"
        >
          {t("auth.signInLink")}
        </Link>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-[#333333]" />
      </div>

      {/* Social Sign Up with Google (OAuth2 pending production credentials) */}
      <button
        type="button"
        disabled
        title="Google OAuth2 chưa được cấu hình ở môi trường local"
        className="w-full py-3 px-4 rounded-2xl bg-[#262626]/60 border border-[#3a3a3a] text-slate-400 font-bold text-xs flex items-center justify-center gap-3 cursor-not-allowed opacity-70"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>{t("auth.signUpWithGoogle")}</span>
      </button>
    </div>
  );
}
