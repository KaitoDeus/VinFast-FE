"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useSidebar } from "@/components/dashboard/SidebarContext";
import {
  Search,
  Settings,
  Bell,
  Menu,
  LogOut,
  User,
  Shield,
  ChevronDown,
  Sun,
  Moon,
} from "lucide-react";

export function TopHeader() {
  const { lang, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { toggleMobileSidebar } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const isDark = theme === "dark";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    if (userMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    router.replace("/login");
  };

  const displayName = user?.fullName || "VinFast User";
  const displayEmail = user?.email || "";
  const displayRole = user?.role || "USER";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "VF";

  const renderPageTitle = () => {
    if (pathname === "/dashboard/tracking") return t("header.tracking");
    if (pathname === "/dashboard/messages") return t("header.messages");
    if (pathname === "/dashboard/bookings") return t("header.bookings");
    if (pathname === "/dashboard/units") return t("header.units");
    if (pathname.startsWith("/dashboard/units/")) {
      return lang === "vi" ? "Chi tiết xe" : "Unit Details";
    }
    if (pathname === "/dashboard/calendar") return t("header.calendar");
    if (pathname === "/dashboard/clients") return t("header.clients");
    if (pathname === "/dashboard/drivers") return t("header.drivers");
    if (pathname.startsWith("/dashboard/financials/payments")) {
      return lang === "vi" ? "Tài chính - Khoản thu" : "Financials - Payments";
    }
    if (pathname.startsWith("/dashboard/financials/expenses")) {
      return lang === "vi" ? "Tài chính - Khoản chi" : "Financials - Expenses";
    }
    if (pathname.startsWith("/dashboard/financials")) return t("header.financials");
    if (pathname.startsWith("/dashboard/warranty/claims")) {
      return lang === "vi" ? "Yêu cầu bảo hành" : "Warranty Claims";
    }
    if (pathname.startsWith("/dashboard/warranty/campaigns")) {
      return lang === "vi" ? "Chiến dịch dịch vụ" : "Service Campaigns";
    }
    if (pathname.startsWith("/dashboard/warranty/inventory")) {
      return lang === "vi" ? "Kho linh kiện" : "Parts Inventory";
    }
    if (pathname.startsWith("/dashboard/warranty/policies")) {
      return lang === "vi" ? "Chính sách bảo hành" : "Warranty Policies";
    }
    if (pathname.startsWith("/dashboard/admin/users")) {
      return lang === "vi" ? "Quản lý người dùng" : "User Management";
    }
    if (pathname.startsWith("/dashboard/admin/audit-logs")) {
      return lang === "vi" ? "Nhật ký kiểm toán" : "Audit Logs";
    }
    if (pathname.startsWith("/dashboard/admin/ai-insights")) {
      return lang === "vi" ? "Phân tích & Dự báo AI" : "AI Insights";
    }
    return t("header.dashboard");
  };

  const btnSurface = isDark
    ? "border-[#333333] bg-[#2a2a2a] text-slate-700 dark:text-slate-300 hover:text-white hover:bg-[#333333]"
    : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100";

  return (
    <header
      className={`w-full flex items-center justify-between py-3 sm:py-4 px-3 sm:px-6 lg:px-8 border-b sticky top-0 z-30 transition-colors ${
        isDark
          ? "bg-[#1f1f1f] border-[#333333]"
          : "bg-white/90 backdrop-blur-md border-slate-200"
      }`}
    >
      {/* Left Title & Mobile Hamburger */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 mr-2">
        <button
          onClick={toggleMobileSidebar}
          className={`p-1.5 sm:p-2 rounded-xl border transition-colors lg:hidden cursor-pointer shrink-0 ${btnSurface}`}
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1
          className={`text-base sm:text-xl lg:text-[26px] font-bold tracking-tight truncate leading-tight ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          {renderPageTitle()}
        </h1>
      </div>

      {/* Right Action Icons & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t("header.search")}
            className={`pl-9 pr-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-xl border outline-none focus:ring-2 focus:ring-[#38bdf8] w-[150px] lg:w-[230px] transition-all ${
              isDark
                ? "bg-[#2a2a2a] border-[#3a3a3a] text-white placeholder:text-slate-400"
                : "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500"
            }`}
          />
        </div>

        {/* Theme Switcher (Dark #1f1f1f <-> Light) */}
        <button
          onClick={toggleTheme}
          className={`p-1.5 sm:p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${btnSurface}`}
          title={isDark ? "Chuyển sang Light Mode" : "Chuyển sang Dark Mode"}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-700 dark:text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Notification Bell */}
        <button
          className={`p-1.5 sm:p-2.5 rounded-xl border transition-colors relative cursor-pointer flex items-center justify-center shrink-0 ${btnSurface}`}
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span
            className={`w-2 h-2 rounded-full bg-rose-500 absolute top-1 right-1 sm:top-1.5 sm:right-1.5 ring-2 ${
              isDark ? "ring-[#1f1f1f]" : "ring-white"
            }`}
          />
        </button>

        {/* Language Switcher */}
        <button
          onClick={() => setLanguage(lang === "vi" ? "en" : "vi")}
          className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl border transition-colors text-xs font-bold uppercase cursor-pointer shrink-0 ${btnSurface}`}
        >
          {lang}
        </button>

        {/* Profile Dropdown */}
        <div className="relative shrink-0" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen((prev) => !prev)}
            className={`flex items-center gap-2 pl-0.5 sm:pl-1 p-1 rounded-2xl transition-all cursor-pointer ${
              isDark ? "hover:bg-[#2a2a2a]" : "hover:bg-slate-100"
            }`}
            aria-expanded={userMenuOpen}
            aria-label="User profile menu"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1464f4] text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-md shrink-0">
              {initials}
            </div>
            <div className="hidden xl:block text-left">
              <span
                className={`block text-xs sm:text-sm font-bold leading-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {displayName}
              </span>
              <p
                className={`text-[11px] leading-none ${
                  isDark ? "text-slate-600 dark:text-slate-400" : "text-slate-600"
                }`}
              >
                {displayRole}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 hidden sm:block" />
          </button>

          {userMenuOpen && (
            <div
              className={`absolute right-0 top-12 mt-1 w-64 border rounded-2xl shadow-2xl p-2.5 z-50 ${
                isDark
                  ? "bg-[#262626] border-[#3a3a3a]"
                  : "bg-white border-slate-200"
              }`}
            >
              <div
                className={`p-3 rounded-xl border space-y-1 mb-2 ${
                  isDark
                    ? "bg-[#1f1f1f] border-[#333333]"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#1464f4] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h5
                      className={`text-xs font-bold leading-tight truncate ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {displayName}
                    </h5>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate">{displayEmail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-semibold pt-1">
                  <Shield className="w-3 h-3" />
                  <span>{displayRole}</span>
                </div>
              </div>

              <div className="space-y-1">
                <Link
                  href="/dashboard"
                  onClick={() => setUserMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
                    isDark
                      ? "text-slate-700 dark:text-slate-300 hover:text-white hover:bg-[#333333]"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <User className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  <span>{t("profile.overview")}</span>
                </Link>
                <Link
                  href="/dashboard/warranty/claims"
                  onClick={() => setUserMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
                    isDark
                      ? "text-slate-700 dark:text-slate-300 hover:text-white hover:bg-[#333333]"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Settings className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  <span>{lang === "vi" ? "Quản lý bảo hành" : "Warranty Center"}</span>
                </Link>
                <div className={`h-px my-1 ${isDark ? "bg-[#3a3a3a]" : "bg-slate-200"}`} />
                <button
                  onClick={handleLogout}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer text-left ${
                    isDark
                      ? "text-rose-700 dark:text-rose-400 hover:text-rose-300 hover:bg-rose-950/40"
                      : "text-rose-600 hover:bg-rose-50"
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t("profile.logout")}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
