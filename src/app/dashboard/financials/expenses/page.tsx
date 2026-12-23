"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, X, Wallet, Pencil, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/dashboard/common/ConfirmModal";
import { api } from "@/lib/api/client";
import { ExpenseDto, FinancialOverviewDto } from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

const CATEGORIES = ["MAINTENANCE", "FUEL_CHARGING", "SALARIES", "INSURANCE", "PARTS", "OTHER"];

export default function ExpensesPage() {
  const { lang } = useLanguage();
  const [overview, setOverview] = useState<FinancialOverviewDto | null>(null);
  const [expenses, setExpenses] = useState<ExpenseDto[]>([]);
  const [catFilter, setCatFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", category: "MAINTENANCE", amount: "1500000", recipientName: "", paymentMethod: "BANK_TRANSFER", description: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = catFilter === "ALL" ? "" : `&category=${encodeURIComponent(catFilter)}`;
      const [oRes, eRes] = await Promise.all([
        api.get<FinancialOverviewDto>("/financials/overview"),
        api.get<unknown>(`/expenses?page=0&size=50${qs}`),
      ]);
      setOverview(oRes);
      setExpenses(extractArray<ExpenseDto>(eRes, ["expenses"]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu khoản chi.");
    } finally {
      setLoading(false);
    }
  }, [catFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ title: "", category: "MAINTENANCE", amount: "1500000", recipientName: "", paymentMethod: "BANK_TRANSFER", description: "" });
    setModalOpen(true);
  };

  const openEdit = (ex: ExpenseDto) => {
    setEditingId(ex.id);
    setForm({
      title: ex.title || "",
      category: ex.category || "MAINTENANCE",
      amount: String(Math.round(ex.amountValue || 0)),
      recipientName: ex.recipientName || "",
      paymentMethod: ex.paymentMethod || "BANK_TRANSFER",
      description: ex.description || "",
    });
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editingId !== null) {
        await api.put(`/expenses/${editingId}`, payload);
      } else {
        await api.post("/expenses", payload);
      }
      setModalOpen(false);
      setEditingId(null);
      setForm({ title: "", category: "MAINTENANCE", amount: "1500000", recipientName: "", paymentMethod: "BANK_TRANSFER", description: "" });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu khoản chi.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/expenses/${id}`);
      setDeleteId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa khoản chi.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{lang === "vi" ? "Tổng chi phí (VNĐ)" : "Total Expenses (VND)"}</p>
          <p className="text-2xl font-extrabold text-rose-700 dark:text-rose-400 mt-1">{formatVND(overview?.totalExpensesValue ?? 0, lang)}</p>
        </div>
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{lang === "vi" ? "Doanh thu (VNĐ)" : "Revenue (VND)"}</p>
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{formatVND(overview?.totalRevenueValue ?? 0, lang)}</p>
        </div>
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{lang === "vi" ? "Lợi nhuận ròng (VNĐ)" : "Net Profit (VND)"}</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{formatVND(overview?.netProfitValue ?? 0, lang)}</p>
        </div>
      </div>

      {/* Category breakdown from real DB */}
      {(overview?.expensesByCategory || []).length > 0 && (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Phân bổ chi phí thực tế" : "Expense Breakdown"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {overview!.expensesByCategory.map((b) => (
              <div key={b.category} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">{b.category}</span>
                  <span className="text-slate-900 dark:text-white">{b.percentage}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-[#2a2a2a] overflow-hidden">
                  <div className="h-full bg-rose-600 rounded-full" style={{ width: `${Math.min(100, b.percentage)}%` }} />
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{formatVND(b.amount, lang)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Wallet className="w-5 h-5 text-rose-700 dark:text-rose-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Khoản chi vận hành" : "Operating Expenses"}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
            <option value="ALL">{lang === "vi" ? "Tất cả danh mục" : "All categories"}</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="button" onClick={() => void loadData()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Ghi chi phí" : "Add Expense"}</button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[720px]">
              <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Nội dung" : "Title"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Danh mục" : "Category"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Người nhận" : "Recipient"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Ngày chi" : "Date"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Số tiền (VNĐ)" : "Amount (VND)"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {expenses.length === 0 ? (
                  <tr><td colSpan={6} className="py-10 text-center text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa có khoản chi nào." : "No expenses recorded."}</td></tr>
                ) : (
                  expenses.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{ex.title}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{ex.category}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{ex.recipientName || "—"}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{ex.expenseDate || "—"}</td>
                      <td className="py-3 px-4 text-right font-bold text-rose-700 dark:text-rose-400">{formatVND(ex.amountValue, lang)}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button type="button" onClick={() => openEdit(ex)} aria-label="Edit expense" className="p-1.5 rounded-lg text-sky-700 dark:text-[#38bdf8] hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setDeleteId(ex.id)} aria-label="Delete expense" className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{editingId !== null ? (lang === "vi" ? "Chỉnh sửa khoản chi" : "Edit Expense") : (lang === "vi" ? "Ghi nhận khoản chi (VNĐ)" : "Record Expense (VND)")}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Nội dung chi" : "Title"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input required type="number" min={1000} placeholder={lang === "vi" ? "Số tiền (VNĐ)" : "Amount (VND)"} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input placeholder={lang === "vi" ? "Người nhận" : "Recipient"} value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Mô tả" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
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
        title={lang === "vi" ? "Xóa khoản chi?" : "Delete expense?"}
        description={lang === "vi" ? "Khoản chi vận hành đã chọn sẽ bị xóa khỏi sổ cái." : "This expense will be permanently removed."}
        confirmLabel={lang === "vi" ? "Xóa khoản chi" : "Delete"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        loading={deleting}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId !== null) void handleDelete(deleteId); }}
      />
    </div>
  );
}
