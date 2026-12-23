"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  AlertTriangle,
  ShieldCheck,
  ScrollText,
  CheckCheck,
  RefreshCw,
} from "lucide-react";
import { api } from "@/lib/api/client";
import {
  AuditLogDto,
  InventoryListPayload,
  WarrantyClaimDto,
} from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/providers/auth-provider";

const READ_STORAGE_KEY = "vinfast_read_notifications_v1";

interface NotificationItem {
  id: string;
  kind: "low_stock" | "claim" | "audit";
  title: string;
  subtitle: string;
  href: string;
  timestamp?: string;
}

function loadReadIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function NotificationBell() {
  const { lang } = useLanguage();
  const { theme } = useTheme();
  const { hasRole } = useAuth();
  const isDark = theme === "dark";
  const canViewAudit = hasRole("ADMIN", "SUPER_ADMIN");
  const canViewInventory = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF", "SC_STAFF", "FLEET_MANAGER", "DISPATCHER");
  const canViewEvmClaims = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF", "FLEET_MANAGER");
  const canViewScClaims = !canViewEvmClaims && hasRole("SC_STAFF", "SC_TECHNICIAN");

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(() => loadReadIds());
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    if (!canViewInventory && !canViewEvmClaims && !canViewScClaims && !canViewAudit) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const [invRes, claimRes, auditRes] = await Promise.allSettled([
        canViewInventory
          ? api.get<InventoryListPayload>("/sc/inventory")
          : Promise.resolve(null),
        canViewEvmClaims
          ? api.get<unknown>("/evm/claims?page=0&size=10&status=SUBMITTED")
          : canViewScClaims
          ? api.get<unknown>("/sc/claims?page=0&size=10")
          : Promise.resolve([]),
        canViewAudit
          ? api.get<unknown>("/audit/logs?page=0&size=5")
          : Promise.resolve([]),
      ]);

      const next: NotificationItem[] = [];

      if (invRes.status === "fulfilled" && invRes.value) {
        const low = invRes.value?.lowStockItems || [];
        for (const item of low.slice(0, 5)) {
          next.push({
            id: `low-${item.id}`,
            kind: "low_stock",
            title:
              lang === "vi"
                ? `Sắp hết linh kiện: ${item.part?.name || item.part?.partNumber || `#${item.id}`}`
                : `Low stock: ${item.part?.name || item.part?.partNumber || `#${item.id}`}`,
            subtitle: `${item.serviceCenter || "SC"} · ${lang === "vi" ? "Tồn" : "Qty"}: ${item.quantityOnHand ?? item.quantity ?? 0}`,
            href: "/dashboard/warranty/inventory",
          });
        }
      }

      if (claimRes.status === "fulfilled") {
        const claims = extractArray<WarrantyClaimDto>(claimRes.value);
        for (const c of claims.slice(0, 5)) {
          next.push({
            id: `claim-${c.id}-${c.status}`,
            kind: "claim",
            title:
              lang === "vi"
                ? `Claim chờ duyệt: ${c.claimNumber || `#${c.id}`}`
                : `Pending claim: ${c.claimNumber || `#${c.id}`}`,
            subtitle: `${c.vehicle?.model || "VinFast"} · ${c.serviceCenter || ""}`.trim(),
            href: "/dashboard/warranty/claims",
            timestamp: c.createdAt,
          });
        }
      }

      if (auditRes.status === "fulfilled" && canViewAudit) {
        const logs = extractArray<AuditLogDto>(auditRes.value);
        for (const l of logs.slice(0, 4)) {
          next.push({
            id: `audit-${l.id}`,
            kind: "audit",
            title: `${l.action} · ${l.resourceType}`,
            subtitle: `${l.username}${l.details ? ` — ${l.details}` : ""}`,
            href: "/dashboard/admin/audit-logs",
            timestamp: l.createdAt,
          });
        }
      }

      setItems(next);
    } finally {
      setLoading(false);
    }
  }, [lang, canViewAudit, canViewInventory, canViewEvmClaims, canViewScClaims]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchNotifications();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchNotifications]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const persistRead = (nextSet: Set<string>) => {
    setReadIds(nextSet);
    try {
      window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...nextSet]));
    } catch {
      // ignore storage quota errors
    }
  };

  const unreadCount = useMemo(
    () => items.filter((i) => !readIds.has(i.id)).length,
    [items, readIds]
  );

  const handleMarkAllRead = () => {
    persistRead(new Set(items.map((i) => i.id)));
  };

  const handleItemClick = (id: string) => {
    const next = new Set(readIds);
    next.add(id);
    persistRead(next);
    setOpen(false);
  };

  const handleToggle = () => {
    const willOpen = !open;
    setOpen(willOpen);
    if (willOpen) void fetchNotifications();
  };

  const btnSurface = isDark
    ? "border-[#333333] bg-[#2a2a2a] text-slate-300 hover:text-white hover:bg-[#333333]"
    : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100";

  const iconFor = (kind: NotificationItem["kind"]) => {
    if (kind === "low_stock") {
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/40 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
      );
    }
    if (kind === "claim") {
      return (
        <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-400 dark:border-sky-800/40 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 dark:bg-[#2a2a2a] dark:text-slate-300 dark:border-[#3a3a3a] flex items-center justify-center shrink-0">
        <ScrollText className="w-4 h-4" />
      </div>
    );
  };

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-label={lang === "vi" ? "Thông báo" : "Notifications"}
        title={lang === "vi" ? "Thông báo" : "Notifications"}
        className={`p-1.5 sm:p-2.5 rounded-xl border transition-colors relative cursor-pointer flex items-center justify-center ${btnSurface}`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            className={`min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold leading-none flex items-center justify-center absolute -top-1 -right-1 ring-2 ${
              isDark ? "ring-[#1f1f1f]" : "ring-white"
            }`}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={lang === "vi" ? "Danh sách thông báo" : "Notifications panel"}
          className={`absolute right-0 top-12 mt-1 w-80 sm:w-96 border rounded-2xl shadow-2xl overflow-hidden z-50 ${
            isDark
              ? "bg-[#262626] border-[#3a3a3a]"
              : "bg-white border-slate-200"
          }`}
        >
          <div
            className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
              isDark ? "border-[#3a3a3a]" : "border-slate-200"
            }`}
          >
            <div className="min-w-0">
              <h2
                className={`text-sm font-bold leading-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {lang === "vi" ? "Thông báo" : "Notifications"}
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {unreadCount > 0
                  ? lang === "vi"
                    ? `${unreadCount} chưa đọc`
                    : `${unreadCount} unread`
                  : lang === "vi"
                  ? "Đã đọc tất cả"
                  : "All caught up"}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void fetchNotifications()}
                title={lang === "vi" ? "Làm mới" : "Refresh"}
                aria-label={lang === "vi" ? "Làm mới thông báo" : "Refresh notifications"}
                className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                  isDark
                    ? "text-slate-300 hover:bg-[#333333]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>{lang === "vi" ? "Đọc hết" : "Mark read"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-[#333333]">
            {loading && items.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
                {lang === "vi" ? "Đang tải thông báo..." : "Loading notifications..."}
              </p>
            ) : items.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
                {lang === "vi" ? "Không có thông báo mới." : "No new notifications."}
              </p>
            ) : (
              items.map((item) => {
                const isUnread = !readIds.has(item.id);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => handleItemClick(item.id)}
                    className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                      isUnread
                        ? isDark
                          ? "bg-sky-950/25 hover:bg-[#303030]"
                          : "bg-sky-50/70 hover:bg-sky-50"
                        : isDark
                        ? "hover:bg-[#303030]"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {iconFor(item.kind)}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-xs font-semibold leading-snug line-clamp-2 ${
                            isDark ? "text-white" : "text-slate-900"
                          }`}
                        >
                          {item.title}
                        </p>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
