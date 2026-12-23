"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useMobileMenu } from "@/hooks";
import { AnalyticsManager } from "@/infrastructure/analytics";
import { Sun, Moon, Menu, X } from "lucide-react";

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { lang, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { mobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useMobileMenu();

  const navLinks = [
    { name: t("nav.about"), href: "#about" },
    { name: t("nav.features"), href: "#features" },
    { name: t("nav.specs"), href: "#specs" },
    { name: t("nav.colors"), href: "#colors" },
    { name: t("nav.faq"), href: "#faq" },
  ];

  const handlePreorderClick = () => {
    AnalyticsManager.getInstance().trackPreorderClick("mobile_header_cta");
  };

  return (
    <header className="sticky top-0 z-50 transition-colors duration-300 theme-header">
      <div className="flex items-center justify-between px-5 h-[64px]">
        {/* Mobile Logo (Bright Pure White in Dark Mode & Solid Black in Light Mode) */}
        <Link href="/" className="flex items-center gap-2 focus:outline-none">
          <Image
            src="/VinFast-logo-2026.webp"
            alt="VinFast Mobile Logo"
            width={140}
            height={35}
            style={{
              filter: theme === "dark" ? "brightness(0) invert(1)" : "brightness(0)",
            }}
            className="h-7 w-auto object-contain transition-all"
            priority
          />
        </Link>

        {/* Mobile Action Controls */}
        <div className="flex items-center gap-2.5">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Chuyển đổi giao diện Sáng / Tối"
            suppressHydrationWarning
            className="p-2 rounded-full border border-slate-700/60 dark:border-slate-700/60 theme-text hover:bg-slate-800/40 transition-all"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* CTA Pre-order Button */}
          <Link
            href="#preorder"
            onClick={handlePreorderClick}
            className="bg-[#00a8ff] hover:bg-[#0093e0] text-white font-extrabold text-xs px-4 py-2.5 rounded-full shadow-md active:scale-95"
          >
            {t("nav.preorder")}
          </Link>

          <button
            onClick={toggleMobileMenu}
            aria-label="Mở menu"
            className="p-2 rounded-lg theme-text hover:bg-slate-800/40 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Touch Drawer */}
      {mobileMenuOpen && (
        <div className="theme-header border-b border-slate-800 px-5 py-4 space-y-4 animate-in slide-in-from-top duration-200 shadow-2xl">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMobileMenu}
                className="theme-text hover:text-primary font-semibold text-base py-2.5 border-b border-slate-800/30 transition-colors flex items-center justify-between"
              >
                <span>{link.name}</span>
                <span className="text-xs text-primary">→</span>
              </Link>
            ))}
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              onClick={closeMobileMenu}
              className="theme-text hover:text-primary font-bold text-base py-2.5 transition-colors flex items-center justify-between"
            >
              <span>
                {isAuthenticated
                  ? "Dashboard"
                  : lang === "vi"
                  ? "Đăng nhập"
                  : "Sign in"}
              </span>
              <span className="text-xs text-primary">→</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export { Header as MobileHeader };
