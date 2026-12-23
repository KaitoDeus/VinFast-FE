"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldCheck, RefreshCw, CheckCircle2, XCircle, Send, AlertCircle } from "lucide-react";
import { api } from "@/lib/api/client";
import { ClaimStatus, SpringPage, WarrantyClaimDto } from "@/lib/api/types";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { formatCurrency } from "@/lib/utils";

const STATUS_FILTERS: Array<"ALL" | ClaimStatus> = [
  "ALL",
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
];

function statusStyle(status: ClaimStatus, isDark: boolean) {
  switch (status) {
    case "APPROVED":
    case "COMPLETED":
      return isDark
        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-700/40"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "REJECTED":
      return isDark
        ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-700/40"
        : "bg-rose-50 text-rose-700 border-rose-200";
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return isDark
        ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-700/40"
        : "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return isDark
        ? "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-700/40"
        : "bg-sky-50 text-sky-700 border-sky-200";
  }
}

export default function WarrantyClaimsPage() {
  const { theme } = useTheme();
  const { hasRole } = useAuth();
  const isDark = theme === "dark";
  const canReview = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF");

  const [claims, setClaims] = useState<WarrantyClaimDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | ClaimStatus>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);

  const loadClaims = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const query = statusFilter === "ALL" ? "" : `&status=${statusFilter}`;
      const res = await api.get<SpringPage<WarrantyClaimDto> | WarrantyClaimDto[]>(
        `/evm/claims?page=0&size=20${query}`
      );
      if (Array.isArray(res)) {
        setClaims(res);
      } else {
        setClaims(res?.content || []);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách yêu cầu bảo hành."
      );
      setClaims([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    const query = statusFilter === "ALL" ? "" : `&status=${statusFilter}`;
    api
      .get<SpringPage<WarrantyClaimDto> | WarrantyClaimDto[]>(`/evm/claims?page=0&size=20${query}`)
      .then((res) => {
        if (!active) return;
        setError(null);
        setClaims(Array.isArray(res) ? res : res?.content || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Không thể tải danh sách yêu cầu bảo hành.");
        setClaims([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleAction = async (id: number, action: "approve" | "reject" | "submit") => {
    setActionId(id);
    setError(null);
    try {
      if (action === "approve") {
        await api.post(`/evm/claims/${id}/approve`);
      } else if (action === "reject") {
        const reason = window.prompt("Nhập lý do từ chối yêu cầu bảo hành:");
        if (!reason?.trim()) {
          setActionId(null);
          return;
        }
        await api.post(`/evm/claims/${id}/reject?rejectionReason=${encodeURIComponent(reason.trim())}`);
      } else {
        await api.post(`/sc/claims/${id}/submit`);
      }
      await loadClaims();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thao tác thất bại.");
    } finally {
      setActionId(null);
    }
  };

  const cardClass = isDark
    ? "bg-[#262626] border-[#333333]"
    : "bg-white border-slate-200";
  const textMain = isDark ? "text-white" : "text-slate-900";
  const textSub = isDark ? "text-slate-600 dark:text-slate-400" : "text-slate-600 dark:text-slate-400";

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${cardClass}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? "bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8]" : "bg-sky-50 text-sky-600"}`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`text-lg font-bold ${textMain}`}>Quản lý Yêu cầu Bảo hành</h2>
            <p className={`text-xs ${textSub}`}>
              Theo dõi, xét duyệt và hoàn tất hồ sơ bảo hành xe điện VinFast.
            </p>
          </div>
        </div>
        <button
          onClick={() => void loadClaims()}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            isDark
              ? "border-[#3a3a3a] bg-[#2a2a2a] text-slate-700 dark:text-slate-200 hover:bg-[#333333]"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => {
          const active = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? isDark
                    ? "bg-[#38bdf8]/15 text-sky-700 dark:text-[#38bdf8] border-[#38bdf8]/40"
                    : "bg-sky-50 text-sky-700 border-sky-300"
                  : isDark
                  ? "bg-[#262626] text-slate-600 dark:text-slate-400 border-[#333333] hover:text-white"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>

      {error && (
        <div className={`rounded-2xl border px-4 py-3 text-xs flex items-center gap-2 ${isDark ? "border-rose-700/40 bg-rose-50 dark:bg-rose-950/40 text-rose-200" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={isDark ? "bg-[#1f1f1f] text-slate-600 dark:text-slate-400 border-b border-[#333333]" : "bg-slate-50 text-slate-600 dark:text-slate-400 border-b border-slate-200"}>
              <tr>
                <th className="py-3 px-4 font-semibold">Mã claim</th>
                <th className="py-3 px-4 font-semibold">Xe / VIN</th>
                <th className="py-3 px-4 font-semibold">Trung tâm DV</th>
                <th className="py-3 px-4 font-semibold">Mô tả lỗi</th>
                <th className="py-3 px-4 font-semibold">Chi phí</th>
                <th className="py-3 px-4 font-semibold">Trạng thái</th>
                <th className="py-3 px-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className={isDark ? "divide-y divide-[#333333]" : "divide-y divide-slate-100"}>
              {loading ? (
                <tr>
                  <td colSpan={7} className={`py-10 text-center ${textSub}`}>
                    Đang tải dữ liệu bảo hành từ backend...
                  </td>
                </tr>
              ) : claims.length === 0 ? (
                <tr>
                  <td colSpan={7} className={`py-10 text-center ${textSub}`}>
                    Không có yêu cầu bảo hành nào cho bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                claims.map((c) => (
                  <tr key={c.id} className={isDark ? "hover:bg-[#2a2a2a]/60" : "hover:bg-slate-50"}>
                    <td className={`py-3 px-4 font-bold ${textMain}`}>{c.claimNumber || `#${c.id}`}</td>
                    <td className="py-3 px-4">
                      <div className={`font-semibold ${textMain}`}>{c.vehicle?.model || "VinFast EV"}</div>
                      <div className={`text-[11px] ${textSub}`}>{c.vehicle?.vin || "—"}</div>
                    </td>
                    <td className={`py-3 px-4 ${textSub}`}>{c.serviceCenter || "—"}</td>
                    <td className={`py-3 px-4 max-w-[260px] truncate ${textSub}`}>{c.failureDescription || "—"}</td>
                    <td className={`py-3 px-4 font-semibold ${textMain}`}>
                      {c.totalCost != null ? formatCurrency(c.totalCost) : "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-bold ${statusStyle(c.status, isDark)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {c.status === "DRAFT" && (
                        <button
                          disabled={actionId === c.id}
                          onClick={() => void handleAction(c.id, "submit")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-500 disabled:opacity-50 cursor-pointer"
                        >
                          <Send className="w-3 h-3" /> Gửi
                        </button>
                      )}
                      {canReview && (c.status === "SUBMITTED" || c.status === "UNDER_REVIEW") && (
                        <>
                          <button
                            disabled={actionId === c.id}
                            onClick={() => void handleAction(c.id, "approve")}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Duyệt
                          </button>
                          <button
                            disabled={actionId === c.id}
                            onClick={() => void handleAction(c.id, "reject")}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-500 disabled:opacity-50 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" /> Từ chối
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
