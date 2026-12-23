"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, ThemeProvider, useAuth, useTheme } from "@/components/providers";
import { SidebarProvider, Sidebar, TopHeader, DashboardFooter } from "@/components/dashboard";

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const isDark = theme === "dark";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme, isDark]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? "bg-[#1f1f1f] text-slate-700 dark:text-slate-300" : "bg-[#f4f6f9] text-slate-600"
        }`}
      >
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className="h-4 w-4 rounded-full border-2 border-[#38bdf8] border-t-transparent animate-spin" />
          <span>Đang kiểm tra phiên đăng nhập...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div
      className={`${
        isDark
          ? "dark bg-[#1f1f1f] text-white"
          : "bg-[#f4f6f9] text-slate-900"
      } min-h-screen flex font-sans transition-colors duration-300 selection:bg-primary selection:text-white relative overflow-x-hidden`}
    >
      <Sidebar />
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen ${
          isDark ? "bg-[#1f1f1f]" : "bg-[#f4f6f9]"
        }`}
      >
        <TopHeader />
        <main
          className={`flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto flex flex-col justify-between ${
            isDark ? "bg-[#1f1f1f]" : "bg-[#f4f6f9]"
          }`}
        >
          <div className="space-y-6">{children}</div>
          <DashboardFooter />
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <SidebarProvider>
          <DashboardShell>{children}</DashboardShell>
        </SidebarProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
