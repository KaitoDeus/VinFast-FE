"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { useSidebar } from "@/components/dashboard/SidebarContext";
import {
  LayoutGrid,
  CheckSquare,
  Car,
  CalendarDays,
  UserCircle,
  IdCard,
  PieChart,
  Activity,
  MessageCircle,
  LogOut,
  ChevronDown,
  X,
  ShieldCheck,
  Megaphone,
  Boxes,
  FileCheck2,
  Settings2,
  Users,
  ScrollText,
  Sparkles,
  ShoppingBag,
  BarChart3,
  UserCog,
} from "lucide-react";

export function Sidebar() {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const { logout, hasRole } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { isMobileOpen, closeMobileSidebar } = useSidebar();
  const isDark = theme === "dark";

  const [financialsOpen, setFinancialsOpen] = useState(
    pathname.startsWith("/dashboard/financials")
  );
  const [warrantyOpen, setWarrantyOpen] = useState(
    pathname.startsWith("/dashboard/warranty")
  );
  const [adminOpen, setAdminOpen] = useState(
    pathname.startsWith("/dashboard/admin")
  );

  const canViewWarranty = hasRole(
    "ADMIN",
    "SUPER_ADMIN",
    "EVM_STAFF",
    "SC_STAFF",
    "SC_TECHNICIAN",
    "FLEET_MANAGER"
  );
  const canViewInventory = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF", "SC_STAFF", "FLEET_MANAGER");
  const canViewAdmin = hasRole("ADMIN", "SUPER_ADMIN");
  const canViewStaffOps = hasRole("ADMIN", "SUPER_ADMIN", "DISPATCHER", "FLEET_MANAGER", "SC_STAFF");
  const canViewFinance = hasRole("ADMIN", "SUPER_ADMIN", "FINANCE_OFFICER", "DISPATCHER");
  const canViewReports = hasRole("ADMIN", "SUPER_ADMIN", "FLEET_MANAGER", "EVM_STAFF", "SC_STAFF", "DISPATCHER");
  const isClientOnly = !canViewWarranty && !canViewStaffOps && !canViewFinance;

  const navItems = [
    { name: t("sidebar.dashboard"), icon: LayoutGrid, href: "/dashboard" },
    { name: t("sidebar.bookings"), icon: CheckSquare, href: "/dashboard/bookings" },
    ...(canViewStaffOps
      ? [{ name: lang === "vi" ? "Đặt cọc B2C" : "Pre-Orders", icon: ShoppingBag, href: "/dashboard/preorders" }]
      : []),
    { name: t("sidebar.units"), icon: Car, href: "/dashboard/units" },
    { name: t("sidebar.calendar"), icon: CalendarDays, href: "/dashboard/calendar" },
    ...(canViewStaffOps
      ? [
          { name: t("sidebar.clients"), icon: UserCircle, href: "/dashboard/clients" },
          { name: t("sidebar.drivers"), icon: IdCard, href: "/dashboard/drivers" },
        ]
      : []),
    ...(canViewFinance
      ? [
          {
            name: t("sidebar.financials"),
            icon: PieChart,
            href: "/dashboard/financials/payments",
            key: "financials",
            subItems: [
              { name: t("sidebar.payments"), href: "/dashboard/financials/payments" },
              ...(hasRole("ADMIN", "SUPER_ADMIN", "FINANCE_OFFICER")
                ? [{ name: t("sidebar.expenses"), href: "/dashboard/financials/expenses" }]
                : []),
            ],
          },
        ]
      : []),
    ...(canViewWarranty
      ? [
          {
            name: lang === "vi" ? "Bảo hành" : "Warranty",
            icon: ShieldCheck,
            href: "/dashboard/warranty/claims",
            key: "warranty",
            subItems: [
              {
                name: lang === "vi" ? "Yêu cầu bảo hành" : "Claims",
                href: "/dashboard/warranty/claims",
                icon: ShieldCheck,
              },
              {
                name: lang === "vi" ? "Chiến dịch" : "Campaigns",
                href: "/dashboard/warranty/campaigns",
                icon: Megaphone,
              },
              ...(canViewInventory
                ? [
                    {
                      name: lang === "vi" ? "Kho linh kiện" : "Inventory",
                      href: "/dashboard/warranty/inventory",
                      icon: Boxes,
                    },
                  ]
                : []),
              {
                name: lang === "vi" ? "Chính sách" : "Policies",
                href: "/dashboard/warranty/policies",
                icon: FileCheck2,
              },
            ],
          },
        ]
      : []),
    ...(canViewAdmin
      ? [
          {
            name: lang === "vi" ? "Quản trị" : "Admin",
            icon: Settings2,
            href: "/dashboard/admin/users",
            key: "admin",
            subItems: [
              {
                name: lang === "vi" ? "Người dùng" : "Users",
                href: "/dashboard/admin/users",
                icon: Users,
              },
              {
                name: lang === "vi" ? "Nhật ký Audit" : "Audit Logs",
                href: "/dashboard/admin/audit-logs",
                icon: ScrollText,
              },
              {
                name: lang === "vi" ? "Phân tích AI" : "AI Insights",
                href: "/dashboard/admin/ai-insights",
                icon: Sparkles,
              },
            ],
          },
        ]
      : []),
    ...(canViewReports
      ? [{ name: lang === "vi" ? "Báo cáo & Xuất file" : "Reports", icon: BarChart3, href: "/dashboard/reports" }]
      : []),
    { name: t("sidebar.tracking"), icon: Activity, href: "/dashboard/tracking" },
    { name: t("sidebar.messages"), icon: MessageCircle, href: "/dashboard/messages" },
    ...(isClientOnly
      ? [{ name: lang === "vi" ? "Tra cứu bảo hành" : "Warranty Portal", icon: ShieldCheck, href: "/portal" }]
      : []),
    { name: lang === "vi" ? "Hồ sơ & Cài đặt" : "Settings", icon: UserCog, href: "/dashboard/settings" },
  ];

  const handleLogout = async () => {
    closeMobileSidebar();
    await logout();
    router.replace("/login");
  };

  const activeClass = isDark
    ? "bg-[#2a2a2a] text-sky-700 dark:text-[#38bdf8] border-[#38bdf8]/40 font-bold"
    : "bg-sky-50 text-sky-700 border-sky-200 font-bold";
  const idleClass = isDark
    ? "border-transparent text-slate-700 dark:text-slate-300 hover:bg-[#2a2a2a] hover:text-white"
    : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900";

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={closeMobileSidebar}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[270px] sm:w-[260px] shrink-0 border-r flex flex-col justify-between p-6 min-h-screen overflow-y-auto transition-all duration-300 lg:static lg:translate-x-0 ${
          isDark
            ? "bg-[#1f1f1f] border-[#333333]"
            : "bg-white border-slate-200"
        } ${isMobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}`}
      >
        <div className="space-y-7">
          <div className="flex items-center justify-between px-1">
            <Link href="/" onClick={closeMobileSidebar} className="flex items-center gap-2.5">
              <Image
                src="/VinFast-logo-2026.webp"
                alt="VinFast"
                width={150}
                height={38}
                style={isDark ? { filter: "brightness(0) invert(1)" } : undefined}
                className="h-7 sm:h-8 w-auto object-contain transition-all block"
                priority
              />
            </Link>
            <button
              onClick={closeMobileSidebar}
              className={`p-1.5 rounded-xl lg:hidden cursor-pointer ${
                isDark ? "text-slate-600 dark:text-slate-400 hover:text-white hover:bg-[#2a2a2a]" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100"
              }`}
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              if (item.subItems) {
                const isWarranty = item.key === "warranty";
                const isAdmin = item.key === "admin";
                const isOpen = isWarranty ? warrantyOpen : isAdmin ? adminOpen : financialsOpen;
                const toggle = isWarranty
                  ? () => setWarrantyOpen((v) => !v)
                  : isAdmin
                  ? () => setAdminOpen((v) => !v)
                  : () => setFinancialsOpen((v) => !v);
                const isSubActive = isWarranty
                  ? pathname.startsWith("/dashboard/warranty")
                  : isAdmin
                  ? pathname.startsWith("/dashboard/admin")
                  : pathname.startsWith("/dashboard/financials");

                return (
                  <div key={item.name} className="space-y-1">
                    <button
                      onClick={toggle}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all border group cursor-pointer ${
                        isSubActive ? activeClass : idleClass
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-5 h-5 shrink-0" />
                        <span className="tracking-tight">{item.name}</span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="pl-11 space-y-1 pt-0.5">
                        {item.subItems.map((sub) => {
                          const isCurrentSub = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={closeMobileSidebar}
                              className={`block px-4 py-2 rounded-xl text-xs transition-all border ${
                                isCurrentSub ? activeClass : idleClass
                              }`}
                            >
                              {sub.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const isParentActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileSidebar}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all border group ${
                    isParentActive ? activeClass : idleClass
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 shrink-0" />
                    <span className="tracking-tight">{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              isDark
                ? "text-slate-700 dark:text-slate-300 hover:bg-rose-950/30 hover:text-rose-400"
                : "text-slate-600 hover:bg-rose-50 hover:text-rose-600"
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>{t("sidebar.logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
