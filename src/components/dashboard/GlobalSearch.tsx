"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Car, ShieldCheck, CheckSquare, Users, Compass, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { BookingDto, ClientDto, VehicleDto, WarrantyClaimDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/providers/auth-provider";

interface SearchHit {
  id: string;
  label: string;
  meta: string;
  href: string;
  kind: "route" | "vehicle" | "claim" | "booking" | "client";
}

const ROUTES: Array<{ href: string; vi: string; en: string; keywords: string }> = [
  { href: "/dashboard", vi: "Tổng quan", en: "Overview", keywords: "dashboard home kpi" },
  { href: "/dashboard/bookings", vi: "Đơn đặt xe", en: "Bookings", keywords: "booking order rent" },
  { href: "/dashboard/preorders", vi: "Đơn đặt cọc B2C", en: "B2C Pre-Orders", keywords: "preorder deposit lead" },
  { href: "/dashboard/reports", vi: "Báo cáo & Xuất file", en: "Reports & Export", keywords: "report csv excel pdf export" },
  { href: "/dashboard/settings", vi: "Hồ sơ & Cài đặt", en: "Profile & Settings", keywords: "profile password settings avatar" },
  { href: "/portal", vi: "Cổng Khách hàng (Tra cứu VIN)", en: "Customer Portal", keywords: "portal vin warranty lookup" },
  { href: "/dashboard/units", vi: "Kho xe đa hãng", en: "Fleet Units", keywords: "vehicle car vin vf8 vf9" },
  { href: "/dashboard/calendar", vi: "Lịch biểu & Lịch hẹn", en: "Calendar & Appointments", keywords: "calendar schedule appointment" },
  { href: "/dashboard/clients", vi: "Khách hàng", en: "Clients", keywords: "client customer" },
  { href: "/dashboard/drivers", vi: "Tài xế", en: "Drivers", keywords: "driver shift" },
  { href: "/dashboard/financials/payments", vi: "Khoản thu & Hóa đơn", en: "Payments & Invoices", keywords: "invoice payment vnd" },
  { href: "/dashboard/financials/expenses", vi: "Khoản chi vận hành", en: "Operating Expenses", keywords: "expense cost vnd" },
  { href: "/dashboard/warranty/claims", vi: "Yêu cầu bảo hành", en: "Warranty Claims", keywords: "claim warranty" },
  { href: "/dashboard/warranty/campaigns", vi: "Chiến dịch & Triệu hồi", en: "Campaigns & Recalls", keywords: "campaign recall" },
  { href: "/dashboard/warranty/inventory", vi: "Kho linh kiện", en: "Parts Inventory", keywords: "inventory part stock" },
  { href: "/dashboard/warranty/policies", vi: "Chính sách bảo hành", en: "Warranty Policies", keywords: "policy warranty" },
  { href: "/dashboard/admin/users", vi: "Quản lý người dùng", en: "User Management", keywords: "admin user rbac" },
  { href: "/dashboard/admin/audit-logs", vi: "Nhật ký kiểm toán", en: "Audit Logs", keywords: "audit log" },
  { href: "/dashboard/admin/ai-insights", vi: "Phân tích & Dự báo AI", en: "AI Insights", keywords: "ai predict risk forecast" },
  { href: "/dashboard/tracking", vi: "Định vị GPS & Trạm sạc", en: "GPS Tracking", keywords: "gps tracking map vgreen" },
  { href: "/dashboard/messages", vi: "Tin nhắn trực tuyến", en: "Messages", keywords: "chat message stomp" },
];

export function GlobalSearch() {
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const { hasRole } = useAuth();
  const router = useRouter();
  const isDark = theme === "dark";
  const canEvmClaims = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF", "FLEET_MANAGER");
  const canScClaims = !canEvmClaims && hasRole("SC_STAFF", "SC_TECHNICIAN");
  const canClients = hasRole("ADMIN", "SUPER_ADMIN", "DISPATCHER", "FLEET_MANAGER", "SC_STAFF");

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [remoteHits, setRemoteHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const tFocus = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(tFocus);
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      const clearTimer = setTimeout(() => {
        setRemoteHits([]);
        setSearching(false);
      }, 0);
      return () => clearTimeout(clearTimer);
    }

    let cancelled = false;
    const q = query.trim();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const [vRes, cRes, bRes, clRes] = await Promise.allSettled([
          api.get<unknown>(`/vehicles?page=0&size=4&search=${encodeURIComponent(q)}`),
          canEvmClaims
            ? api.get<unknown>(`/evm/claims?page=0&size=4`)
            : canScClaims
            ? api.get<unknown>(`/sc/claims?page=0&size=4`)
            : Promise.resolve([]),
          api.get<unknown>(`/bookings?page=0&size=4`),
          canClients
            ? api.get<unknown>(`/clients?page=0&size=4&search=${encodeURIComponent(q)}`)
            : Promise.resolve([]),
        ]);
        if (cancelled) return;
        const ql = q.toLowerCase();
        const hits: SearchHit[] = [];

        if (vRes.status === "fulfilled") {
          for (const v of extractArray<VehicleDto>(vRes.value, ["vehicles"]).slice(0, 4)) {
            hits.push({
              id: `v-${v.id}`,
              label: `${v.modelName || v.model || v.vin}`,
              meta: `VIN ${v.vin} · ${v.licensePlate || ""}`.trim(),
              href: `/dashboard/units/${v.id}`,
              kind: "vehicle",
            });
          }
        }
        if (cRes.status === "fulfilled") {
          for (const c of extractArray<WarrantyClaimDto>(cRes.value)) {
            if (
              c.claimNumber?.toLowerCase().includes(ql) ||
              c.vehicle?.vin?.toLowerCase().includes(ql) ||
              c.failureDescription?.toLowerCase().includes(ql)
            ) {
              hits.push({
                id: `clm-${c.id}`,
                label: c.claimNumber || `Claim #${c.id}`,
                meta: `${c.status} · ${c.vehicle?.model || ""}`.trim(),
                href: "/dashboard/warranty/claims",
                kind: "claim",
              });
            }
          }
        }
        if (bRes.status === "fulfilled") {
          for (const b of extractArray<BookingDto>(bRes.value, ["bookings", "items"])) {
            if (
              b.id?.toLowerCase().includes(ql) ||
              b.clientName?.toLowerCase().includes(ql) ||
              b.carModel?.toLowerCase().includes(ql)
            ) {
              hits.push({
                id: `bk-${b.id}`,
                label: `${b.id} · ${b.clientName}`,
                meta: `${b.carModel} · ${b.status}`,
                href: "/dashboard/bookings",
                kind: "booking",
              });
            }
          }
        }
        if (clRes.status === "fulfilled") {
          for (const cl of extractArray<ClientDto>(clRes.value, ["clients"]).slice(0, 3)) {
            hits.push({
              id: `cli-${cl.id}`,
              label: cl.fullName,
              meta: `${cl.email} · ${cl.phone || ""}`.trim(),
              href: "/dashboard/clients",
              kind: "client",
            });
          }
        }
        setRemoteHits(hits.slice(0, 10));
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, canEvmClaims, canScClaims, canClients]);

  const routeHits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    return ROUTES.filter(
      (r) =>
        !q ||
        r.vi.toLowerCase().includes(q) ||
        r.en.toLowerCase().includes(q) ||
        r.keywords.includes(q)
    )
      .slice(0, q ? 5 : 8)
      .map((r) => ({
        id: `route-${r.href}`,
        label: lang === "vi" ? r.vi : r.en,
        meta: r.href,
        href: r.href,
        kind: "route",
      }));
  }, [query, lang]);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const iconFor = (kind: SearchHit["kind"]) => {
    switch (kind) {
      case "vehicle":
        return <Car className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />;
      case "claim":
        return <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case "booking":
        return <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      case "client":
        return <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />;
      default:
        return <Compass className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0" />;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={lang === "vi" ? "Tìm kiếm nhanh (Ctrl+K)" : "Quick search (Ctrl+K)"}
        className={`hidden md:flex items-center justify-between gap-2 pl-3 pr-2 py-1.5 sm:py-2 text-xs rounded-xl border w-[170px] lg:w-[230px] transition-all cursor-pointer ${
          isDark
            ? "bg-[#2a2a2a] border-[#3a3a3a] text-slate-300 hover:bg-[#333333]"
            : "bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="w-4 h-4 shrink-0" />
          <span className="truncate">{t("header.search")}</span>
        </span>
        <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-[#1f1f1f] text-slate-700 dark:text-slate-300 shrink-0">
          Ctrl+K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label={lang === "vi" ? "Tìm kiếm nhanh" : "Quick search"}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
              isDark
                ? "bg-[#1f1f1f] border-[#3a3a3a]"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-[#333333]">
              <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "vi"
                    ? "Tìm xe, VIN, claim, khách hàng hoặc trang..."
                    : "Search vehicles, VIN, claims, clients, or pages..."
                }
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="p-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#2a2a2a] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-2">
              {routeHits.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase text-slate-600 dark:text-slate-400">
                    {lang === "vi" ? "Điều hướng nhanh" : "Quick navigation"}
                  </p>
                  {routeHits.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => go(h.href)}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left text-xs hover:bg-slate-100 dark:hover:bg-[#2a2a2a] cursor-pointer"
                    >
                      {iconFor(h.kind)}
                      <span className="font-semibold text-slate-900 dark:text-white flex-1 truncate">{h.label}</span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-[180px]">{h.meta}</span>
                    </button>
                  ))}
                </div>
              )}

              {searching && (
                <p className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
                  {lang === "vi" ? "Đang tìm dữ liệu từ backend..." : "Searching backend..."}
                </p>
              )}

              {remoteHits.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase text-slate-600 dark:text-slate-400">
                    {lang === "vi" ? "Kết quả dữ liệu thực" : "Live records"}
                  </p>
                  {remoteHits.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => go(h.href)}
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left text-xs hover:bg-slate-100 dark:hover:bg-[#2a2a2a] cursor-pointer"
                    >
                      {iconFor(h.kind)}
                      <span className="font-semibold text-slate-900 dark:text-white truncate">{h.label}</span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 truncate ml-auto max-w-[180px]">{h.meta}</span>
                    </button>
                  ))}
                </div>
              )}

              {!searching && query.trim().length >= 2 && routeHits.length === 0 && remoteHits.length === 0 && (
                <p className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
                  {lang === "vi" ? "Không tìm thấy kết quả phù hợp." : "No matching results."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
