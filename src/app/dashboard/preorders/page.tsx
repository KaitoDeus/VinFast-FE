"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShoppingBag, RefreshCw, Search, CreditCard, ArrowRightCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { PreOrderResponse } from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

const STATUSES = ["PENDING", "CONTACTED", "CONFIRMED", "DEPOSIT_PAID", "CANCELED"];

export default function PreOrdersAdminPage() {
  const { lang } = useLanguage();
  const router = useRouter();
  const [items, setItems] = useState<PreOrderResponse[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [convertingId, setConvertingId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: "1", limit: "50" });
      if (search.trim()) qs.set("query", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      const res = await api.get<unknown>(`/preorders?${qs.toString()}`);
      setItems(extractArray<PreOrderResponse>(res, ["items"]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách đặt cọc.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleStatusChange = async (numericId: number, status: string) => {
    setError(null);
    try {
      await api.patch(`/preorders/${numericId}/status`, { status });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật trạng thái thất bại.");
    }
  };

  const handleConvert = async (numericId: number) => {
    setConvertingId(numericId);
    setError(null);
    setToast(null);
    try {
      const res = await api.post<{ bookingCode: string }>(`/preorders/${numericId}/convert`);
      setToast(
        lang === "vi"
          ? `Đã chuyển đổi sang Booking ${res?.bookingCode || ""}!`
          : `Converted to Booking ${res?.bookingCode || ""}!`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chuyển đổi sang Booking thất bại.");
    } finally {
      setConvertingId(null);
    }
  };

  const handlePayDeposit = async (numericId: number, gateway: "VNPAY" | "MOMO" | "STRIPE") => {
    setPayingId(numericId);
    setError(null);
    try {
      const txn = await api.post<{ paymentUrl?: string; txnRef: string }>("/payments/checkout", {
        gateway,
        targetType: "PREORDER",
        targetId: numericId,
      });
      if (txn?.paymentUrl?.startsWith("http")) {
        if (txn.paymentUrl.includes("/payments/sandbox-checkout")) {
          router.push(`/payments/sandbox-checkout?txnRef=${encodeURIComponent(txn.txnRef)}`);
        } else {
          window.location.assign(txn.paymentUrl);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể khởi tạo thanh toán cọc.");
    } finally {
      setPayingId(null);
    }
  };

  const badgeClass = (status: string) => {
    const s = status.toUpperCase();
    if (s === "DEPOSIT_PAID" || s === "CONFIRMED") return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40";
    if (s === "CANCELED") return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700/40";
    if (s === "CONTACTED") return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-700/40";
    return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/40";
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Quản lý Đơn đặt cọc B2C (PreOrders)" : "B2C Pre-Orders Management"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "vi" ? "Theo dõi lead từ Landing Page, chuyển đổi trạng thái và thu cọc VNPay/MoMo/Stripe" : "Track landing page leads, update status, and collect deposits"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === "vi" ? "Tìm tên, SĐT, email..." : "Search name, phone, email..."}
              className="pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
          >
            <option value="">{lang === "vi" ? "Tất cả trạng thái" : "All statuses"}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button
            type="button"
            onClick={() => void loadData()}
            aria-label="Refresh"
            className="p-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}
      {toast && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[820px]">
              <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã đơn" : "Code"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Khách hàng" : "Customer"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mẫu xe / Màu" : "Model / Color"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tiền cọc" : "Deposit"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-600 dark:text-slate-400">
                      {lang === "vi" ? "Chưa có đơn đặt cọc nào từ Landing Page." : "No pre-orders yet."}
                    </td>
                  </tr>
                ) : (
                  items.map((po) => {
                    const numId = po.numericId ?? 0;
                    const normalizedStatus = (po.status || "PENDING").toUpperCase();
                    return (
                      <tr key={po.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">{po.preorderId || po.id}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 dark:text-white">{po.fullName}</p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">{po.phone} · {po.email}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                          <p className="font-semibold">{po.scooterModel || "—"}</p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">{po.color || "—"}</p>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {po.depositAmountFormatted || formatVND(2000000, lang)}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeClass(normalizedStatus)}`}>
                            {normalizedStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <select
                              value={normalizedStatus}
                              onChange={(e) => void handleStatusChange(numId, e.target.value)}
                              className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
                            >
                              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                            {normalizedStatus !== "CANCELED" && numId > 0 && (
                              <button
                                type="button"
                                disabled={convertingId === numId}
                                onClick={() => void handleConvert(numId)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                              >
                                <ArrowRightCircle className="w-3 h-3" />
                                {lang === "vi" ? "→ Booking" : "→ Booking"}
                              </button>
                            )}
                            {normalizedStatus !== "DEPOSIT_PAID" && normalizedStatus !== "CANCELED" && numId > 0 && (
                              <button
                                type="button"
                                disabled={payingId === numId}
                                onClick={() => void handlePayDeposit(numId, "VNPAY")}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1464f4] hover:bg-[#0f52cc] text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                              >
                                <CreditCard className="w-3 h-3" />
                                {lang === "vi" ? "Thu cọc" : "Collect"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
