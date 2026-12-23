"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, CheckCircle2, X, Receipt, CreditCard, Pencil, Trash2, FileDown } from "lucide-react";
import { ConfirmModal } from "@/components/dashboard/common/ConfirmModal";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { downloadProtectedPdf } from "@/lib/api/download";
import { FinancialOverviewDto, InvoiceDto } from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function PaymentsPage() {
  const { lang } = useLanguage();
  const router = useRouter();
  const [overview, setOverview] = useState<FinancialOverviewDto | null>(null);
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [txns, setTxns] = useState<Array<{ id: number; txnRef: string; gateway: string; targetType: string; targetCode: string; amount: number; status: string; sandboxMode: boolean; createdAt?: string }>>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ amount: "5000000", paymentMethod: "VNPAY", status: "PENDING", dueDate: new Date().toISOString().slice(0, 10) });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = statusFilter === "ALL" ? "" : `&status=${encodeURIComponent(statusFilter)}`;
      const [oRes, iRes, tRes] = await Promise.all([
        api.get<FinancialOverviewDto>("/financials/overview"),
        api.get<unknown>(`/invoices?page=0&size=50${qs}`),
        api.get<unknown>("/payments"),
      ]);
      setOverview(oRes);
      setInvoices(extractArray<InvoiceDto>(iRes, ["invoices"]));
      setTxns(extractArray(tRes));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu hóa đơn.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ amount: "5000000", paymentMethod: "VNPAY", status: "PENDING", dueDate: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
  };

  const openEdit = (inv: InvoiceDto) => {
    setEditingId(inv.numericId);
    setForm({
      amount: String(Math.round(inv.amountValue || 0)),
      paymentMethod: inv.paymentMethod || "VNPAY",
      status: inv.status.toUpperCase(),
      dueDate: inv.dueDate || new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        status: form.status,
        dueDate: form.dueDate,
      };
      if (editingId !== null) {
        await api.put(`/invoices/${editingId}`, payload);
      } else {
        await api.post("/invoices", payload);
      }
      setModalOpen(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu hóa đơn.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/invoices/${id}`);
      setDeleteId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa hóa đơn.");
    } finally {
      setDeleting(false);
    }
  };

  const handleMarkPaid = async (numericId: number) => {
    setError(null);
    try {
      await api.patch(`/invoices/${numericId}/pay`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xác nhận thanh toán thất bại.");
    }
  };

  const handleOnlineCheckout = async (numericId: number, gateway: "VNPAY" | "MOMO" | "STRIPE") => {
    setError(null);
    try {
      const txn = await api.post<{ paymentUrl?: string; txnRef: string }>("/payments/checkout", {
        gateway,
        targetType: "INVOICE",
        targetId: numericId,
      });
      if (txn?.paymentUrl?.includes("/payments/sandbox-checkout")) {
        router.push(`/payments/sandbox-checkout?txnRef=${encodeURIComponent(txn.txnRef)}`);
      } else if (txn?.paymentUrl) {
        window.location.assign(txn.paymentUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể khởi tạo cổng thanh toán.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{lang === "vi" ? "Tổng doanh thu (VNĐ)" : "Total Revenue (VND)"}</p>
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{formatVND(overview?.totalRevenueValue ?? 0, lang)}</p>
        </div>
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chờ thanh toán (VNĐ)" : "Pending Payments (VND)"}</p>
          <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 mt-1">{formatVND(overview?.pendingPaymentsValue ?? 0, lang)}</p>
        </div>
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{lang === "vi" ? "Lợi nhuận ròng (VNĐ)" : "Net Profit (VND)"}</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{formatVND(overview?.netProfitValue ?? 0, lang)}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Receipt className="w-5 h-5 text-sky-700 dark:text-[#38bdf8]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Khoản thu & Hóa đơn" : "Payments & Invoices"}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
            <option value="ALL">{lang === "vi" ? "Tất cả" : "All"}</option>
            <option value="PENDING">PENDING</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>
          <button type="button" onClick={() => void loadData()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Lập hóa đơn" : "Create Invoice"}</button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[740px]">
              <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Số HĐ" : "Invoice"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Khách hàng" : "Client"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Phương thức" : "Method"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Số tiền (VNĐ)" : "Amount (VND)"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Hạn TT" : "Due"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {invoices.length === 0 ? (
                  <tr><td colSpan={7} className="py-10 text-center text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa có hóa đơn nào." : "No invoices yet."}</td></tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{inv.id}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{inv.clientName}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{inv.paymentMethod}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{formatVND(inv.amountValue, lang)}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{inv.dueDate || "—"}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/40">
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {inv.status.toUpperCase() !== "COMPLETED" && (
                            <>
                              <button type="button" onClick={() => void handleOnlineCheckout(inv.numericId, "VNPAY")} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1464f4] hover:bg-[#0f52cc] text-white text-[11px] font-semibold cursor-pointer">
                                <CreditCard className="w-3 h-3" /> VNPay
                              </button>
                              <button type="button" onClick={() => void handleOnlineCheckout(inv.numericId, "MOMO")} className="px-2 py-1 rounded-lg bg-[#be123c] hover:bg-[#9f1239] text-white text-[11px] font-semibold cursor-pointer">
                                MoMo
                              </button>
                              <button type="button" onClick={() => void handleOnlineCheckout(inv.numericId, "STRIPE")} className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-semibold cursor-pointer">
                                Stripe
                              </button>
                              <button type="button" onClick={() => void handleMarkPaid(inv.numericId)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer">
                                <CheckCircle2 className="w-3 h-3" /> {lang === "vi" ? "Đã thu" : "Mark Paid"}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => void downloadProtectedPdf(`/reports/invoices/${inv.numericId}/pdf`, `${inv.id || `invoice-${inv.numericId}`}.pdf`).catch(() => setError(lang === "vi" ? "Không thể tải PDF hóa đơn." : "Failed to download invoice PDF."))}
                            aria-label="Download invoice PDF"
                            title={lang === "vi" ? "Tải hóa đơn VAT (PDF)" : "Download VAT Invoice PDF"}
                            className="p-1.5 rounded-lg text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => openEdit(inv)} aria-label="Edit invoice" className="p-1.5 rounded-lg text-sky-700 dark:text-[#38bdf8] hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => setDeleteId(inv.numericId)} aria-label="Delete invoice" className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {txns.length > 0 && (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-[#333333]">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Lịch sử giao dịch cổng thanh toán (VNPay / MoMo / Stripe)" : "Gateway Payment Transactions"}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead className="bg-slate-50 dark:bg-[#262626] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">TxnRef</th>
                  <th className="py-2.5 px-4 font-semibold">{lang === "vi" ? "Cổng" : "Gateway"}</th>
                  <th className="py-2.5 px-4 font-semibold">{lang === "vi" ? "Đối tượng" : "Target"}</th>
                  <th className="py-2.5 px-4 font-semibold">{lang === "vi" ? "Số tiền" : "Amount"}</th>
                  <th className="py-2.5 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {txns.slice(0, 15).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-4 font-mono text-slate-900 dark:text-white">{t.txnRef}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700 dark:text-slate-300">{t.gateway}{t.sandboxMode ? " (Sandbox)" : ""}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400">{t.targetType} · {t.targetCode}</td>
                    <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{formatVND(Number(t.amount), lang)}</td>
                    <td className="py-2.5 px-4 font-bold text-sky-700 dark:text-[#38bdf8]">{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{editingId !== null ? (lang === "vi" ? "Chỉnh sửa hóa đơn" : "Edit Invoice") : (lang === "vi" ? "Lập hóa đơn mới (VNĐ)" : "New Invoice (VND)")}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required type="number" min={1000} placeholder={lang === "vi" ? "Số tiền (VNĐ)" : "Amount (VND)"} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                <option value="VNPAY">VNPAY</option>
                <option value="MOMO">MOMO</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                <option value="CASH">CASH</option>
              </select>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{saving ? "..." : lang === "vi" ? "Lưu" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={deleteId !== null}
        title={lang === "vi" ? "Xóa hóa đơn?" : "Delete invoice?"}
        description={lang === "vi" ? "Hóa đơn đã chọn sẽ bị xóa khỏi sổ cái." : "This invoice will be permanently removed."}
        confirmLabel={lang === "vi" ? "Xóa hóa đơn" : "Delete"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        loading={deleting}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId !== null) void handleDelete(deleteId); }}
      />
    </div>
  );
}
