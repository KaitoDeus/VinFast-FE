"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileDown, Printer, RefreshCw, BarChart3 } from "lucide-react";
import { api } from "@/lib/api/client";
import {
  AuditLogDto,
  ExpenseDto,
  InvoiceDto,
  PreOrderResponse,
  WarrantyClaimDto,
} from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) {
  const esc = (v: string | number | null | undefined) => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { lang } = useLanguage();
  const [claimStats, setClaimStats] = useState<Record<string, number>>({});
  const [forecast, setForecast] = useState<Record<string, number>>({});
  const [rootCauses, setRootCauses] = useState<Record<string, number>>({});
  const [dashboardStats, setDashboardStats] = useState<Record<string, unknown>>({});
  const [branches, setBranches] = useState<Array<{ serviceCenter: string; claimCount: number; approvedCount: number; completedCount: number; totalCostVnd: number }>>([]);
  const [monthly, setMonthly] = useState<Array<{ month: string; invoiceCount: number; revenueVnd: number; claimCount: number; warrantyCostVnd: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dRes, cRes, fRes, rRes, bRes] = await Promise.all([
        api.get<Record<string, unknown>>("/reports/dashboard"),
        api.get<Record<string, number>>("/reports/claims/status"),
        api.get<Record<string, number>>("/reports/ai/forecast-costs"),
        api.get<Record<string, number>>("/reports/ai/root-causes"),
        api.get<{ branches?: Array<{ serviceCenter: string; claimCount: number; approvedCount: number; completedCount: number; totalCostVnd: number }>; monthly?: Array<{ month: string; invoiceCount: number; revenueVnd: number; claimCount: number; warrantyCostVnd: number }> }>("/reports/branch-comparison"),
      ]);
      setDashboardStats(dRes || {});
      setClaimStats(cRes || {});
      setForecast(fRes || {});
      setRootCauses(rRes || {});
      setBranches(bRes?.branches || []);
      setMonthly(bRes?.monthly || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu báo cáo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleExport = async (kind: "invoices" | "expenses" | "claims" | "preorders" | "audit") => {
    setExporting(kind);
    setError(null);
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      if (kind === "invoices") {
        const res = await api.get<unknown>("/invoices?page=1&limit=200");
        const list = extractArray<InvoiceDto>(res, ["items", "invoices"]);
        downloadCsv(`vinfast-invoices-${stamp}.csv`, ["Invoice", "Client", "Method", "Amount_VND", "Status", "DueDate", "PaidDate"], list.map((i) => [i.id, i.clientName, i.paymentMethod, i.amountValue, i.status, i.dueDate, i.paidDate]));
      } else if (kind === "expenses") {
        const res = await api.get<unknown>("/expenses?page=1&limit=200");
        const list = extractArray<ExpenseDto>(res, ["items", "expenses"]);
        downloadCsv(`vinfast-expenses-${stamp}.csv`, ["ID", "Title", "Category", "Amount_VND", "Method", "Recipient", "Date"], list.map((e) => [e.id, e.title, e.category, e.amountValue, e.paymentMethod, e.recipientName, e.expenseDate]));
      } else if (kind === "claims") {
        const res = await api.get<unknown>("/evm/claims?page=0&size=200");
        const list = extractArray<WarrantyClaimDto>(res);
        downloadCsv(`vinfast-warranty-claims-${stamp}.csv`, ["ClaimNumber", "VIN", "Model", "Status", "ServiceCenter", "TotalCost_VND", "Description"], list.map((c) => [c.claimNumber, c.vehicle?.vin, c.vehicle?.model, c.status, c.serviceCenter, c.totalCost ?? 0, c.failureDescription]));
      } else if (kind === "preorders") {
        const res = await api.get<unknown>("/preorders?page=1&limit=200");
        const list = extractArray<PreOrderResponse>(res, ["items"]);
        downloadCsv(`vinfast-preorders-${stamp}.csv`, ["Code", "FullName", "Phone", "Email", "Model", "Color", "Deposit", "Status", "CreatedAt"], list.map((p) => [p.preorderId || p.id, p.fullName, p.phone, p.email, p.scooterModel, p.color, p.depositAmountFormatted, p.status, p.createdAt]));
      } else {
        const res = await api.get<unknown>("/audit/logs?page=0&size=200");
        const list = extractArray<AuditLogDto>(res);
        downloadCsv(`vinfast-audit-logs-${stamp}.csv`, ["ID", "Username", "Action", "ResourceType", "ResourceID", "Details", "CreatedAt"], list.map((l) => [l.id, l.username, l.action, l.resourceType, l.resourceId, l.details, l.createdAt]));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xuất báo cáo thất bại.");
    } finally {
      setExporting(null);
    }
  };

  const exports = [
    { key: "invoices" as const, vi: "Hóa đơn & Khoản thu (CSV/Excel)", en: "Invoices & Revenue (CSV/Excel)" },
    { key: "expenses" as const, vi: "Chi phí vận hành (CSV/Excel)", en: "Operating Expenses (CSV/Excel)" },
    { key: "claims" as const, vi: "Yêu cầu bảo hành (CSV/Excel)", en: "Warranty Claims (CSV/Excel)" },
    { key: "preorders" as const, vi: "Đơn đặt cọc B2C (CSV/Excel)", en: "B2C Pre-Orders (CSV/Excel)" },
    { key: "audit" as const, vi: "Nhật ký kiểm toán (CSV/Excel)", en: "Audit Logs (CSV/Excel)" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Trung tâm Báo cáo & Xuất dữ liệu" : "Reports & Export Center"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "vi" ? "Xuất báo cáo tổng hợp định dạng CSV (Excel) và In / Lưu PDF" : "Export summary reports in Excel-ready CSV and Print / PDF"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadData()} className="p-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-4 h-4" /></button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">
            <Printer className="w-4 h-4" />
            {lang === "vi" ? "In / Lưu PDF" : "Print / Save PDF"}
          </button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}

      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3 print:hidden">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Xuất file CSV (tương thích Excel)" : "Export CSV (Excel-ready)"}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {exports.map((ex) => (
            <button
              key={ex.key}
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleExport(ex.key)}
              className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#262626] hover:bg-sky-50 dark:hover:bg-[#2e2e2e] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer disabled:opacity-60"
            >
              <span>{lang === "vi" ? ex.vi : ex.en}</span>
              <FileDown className="w-4 h-4 text-sky-700 dark:text-[#38bdf8] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Chỉ số tổng quan hệ thống" : "System KPIs"}</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {Object.entries(dashboardStats).slice(0, 8).map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333]">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{k}</p>
                  <p className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{String(v ?? 0)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Phân bổ claim theo trạng thái" : "Claims by Status"}</h3>
            <div className="space-y-2 text-xs">
              {Object.entries(claimStats).length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">—</p>
              ) : (
                Object.entries(claimStats).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-[#2a2a2a]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{k}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{v}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Dự báo chi phí bảo hành 6 tháng (AI)" : "6-Month Cost Forecast (AI)"}</h3>
            <div className="space-y-2 text-xs">
              {Object.entries(forecast).map(([month, amount]) => (
                <div key={month} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-[#2a2a2a]">
                  <span className="text-slate-700 dark:text-slate-300">{month}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatVND(Number(amount || 0), lang)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Phân tích nguyên nhân gốc rễ (AI)" : "AI Root-Cause Breakdown"}</h3>
            <div className="space-y-2 text-xs">
              {Object.entries(rootCauses).map(([cause, pct]) => (
                <div key={cause} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-700 dark:text-slate-300">{cause}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{Number(pct).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-[#2a2a2a] overflow-hidden">
                    <div className="h-full bg-[#1464f4] rounded-full" style={{ width: `${Math.min(100, Number(pct))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3 overflow-x-auto">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "So sánh theo chi nhánh dịch vụ" : "Service Center Comparison"}</h3>
            <table className="w-full text-left text-xs min-w-[420px]">
              <thead className="border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-semibold">{lang === "vi" ? "Chi nhánh" : "Center"}</th>
                  <th className="py-2 px-2 font-semibold text-right">{lang === "vi" ? "Tổng" : "Total"}</th>
                  <th className="py-2 px-2 font-semibold text-right">{lang === "vi" ? "Hoàn tất" : "Done"}</th>
                  <th className="py-2 pl-2 font-semibold text-right">{lang === "vi" ? "Chi phí (VNĐ)" : "Cost (VND)"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {branches.length === 0 ? (
                  <tr><td colSpan={4} className="py-4 text-center text-slate-600 dark:text-slate-400">—</td></tr>
                ) : (
                  branches.map((b) => (
                    <tr key={b.serviceCenter}>
                      <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">{b.serviceCenter}</td>
                      <td className="py-2 px-2 text-right text-slate-700 dark:text-slate-300">{b.claimCount}</td>
                      <td className="py-2 px-2 text-right text-emerald-700 dark:text-emerald-400 font-semibold">{b.completedCount}</td>
                      <td className="py-2 pl-2 text-right font-bold text-slate-900 dark:text-white">{formatVND(Number(b.totalCostVnd || 0), lang)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3 overflow-x-auto">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "So sánh doanh thu & bảo hành theo tháng" : "Monthly Revenue vs Warranty Cost"}</h3>
            <table className="w-full text-left text-xs min-w-[420px]">
              <thead className="border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-semibold">{lang === "vi" ? "Tháng" : "Month"}</th>
                  <th className="py-2 px-2 font-semibold text-right">{lang === "vi" ? "Doanh thu" : "Revenue"}</th>
                  <th className="py-2 pl-2 font-semibold text-right">{lang === "vi" ? "Chi bảo hành" : "Warranty Cost"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {monthly.length === 0 ? (
                  <tr><td colSpan={3} className="py-4 text-center text-slate-600 dark:text-slate-400">—</td></tr>
                ) : (
                  monthly.map((m) => (
                    <tr key={m.month}>
                      <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">{m.month}</td>
                      <td className="py-2 px-2 text-right font-bold text-emerald-700 dark:text-emerald-400">{formatVND(Number(m.revenueVnd || 0), lang)}</td>
                      <td className="py-2 pl-2 text-right font-bold text-rose-700 dark:text-rose-400">{formatVND(Number(m.warrantyCostVnd || 0), lang)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
