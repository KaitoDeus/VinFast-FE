"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileCheck2, RefreshCw, Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { WarrantyPolicyDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";
import { ConfirmModal } from "@/components/dashboard/common/ConfirmModal";

export default function WarrantyPoliciesPage() {
  const { lang } = useLanguage();
  const { hasRole } = useAuth();
  const canEdit = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF");

  const [policies, setPolicies] = useState<WarrantyPolicyDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", durationMonths: "48", mileageLimit: "100000", coverageType: "BUMPER_TO_BUMPER", applicableModels: "VF 8, VF 9" });

  const loadPolicies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<WarrantyPolicyDto[]>("/policies");
      setPolicies(extractArray<WarrantyPolicyDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải chính sách bảo hành.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadPolicies(); }, 0);
    return () => clearTimeout(t);
  }, [loadPolicies]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/policies", { ...form, durationMonths: Number(form.durationMonths), mileageLimit: Number(form.mileageLimit), isActive: true });
      setModalOpen(false);
      await loadPolicies();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo chính sách.");
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    try {
      await api.delete(`/policies/${id}`);
      setConfirmDeleteId(null);
      await loadPolicies();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xóa chính sách thất bại.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center"><FileCheck2 className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Chính sách Bảo hành" : "Warranty Policies"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Điều khoản thời hạn và số km bảo hành theo dòng xe." : "Duration and mileage warranty rules."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadPolicies()} className="p-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-4 h-4" /></button>
          {canEdit && <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm chính sách" : "Add Policy"}</button>}
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadPolicies()} />}

      {loading ? <LoadingSkeleton rows={4} /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((p) => (
            <div key={p.id} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-sky-700 dark:text-[#38bdf8]">{p.coverageType}</span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{p.name}</h3>
                </div>
                {canEdit && <button type="button" onClick={() => setConfirmDeleteId(p.id)} className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"><Trash2 className="w-4 h-4" /></button>}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{p.description || "—"}</p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-[#2a2a2a]">
                <span>{p.durationMonths} {lang === "vi" ? "tháng" : "months"}</span>
                <span>• {(p.mileageLimit ?? 0).toLocaleString()} km</span>
                <span>• {p.applicableModels || "All"}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Thêm chính sách bảo hành" : "Add Policy"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Tên chính sách" : "Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select value={form.coverageType} onChange={(e) => setForm({ ...form, coverageType: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                <option value="BUMPER_TO_BUMPER">BUMPER_TO_BUMPER</option>
                <option value="BATTERY">BATTERY</option>
                <option value="POWERTRAIN">POWERTRAIN</option>
                <option value="FULL">FULL</option>
                <option value="EXTENDED">EXTENDED</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" required placeholder={lang === "vi" ? "Số tháng" : "Months"} value={form.durationMonths} onChange={(e) => setForm({ ...form, durationMonths: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                <input type="number" required placeholder="Km" value={form.mileageLimit} onChange={(e) => setForm({ ...form, mileageLimit: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
              <input placeholder={lang === "vi" ? "Dòng xe áp dụng" : "Applicable models"} value={form.applicableModels} onChange={(e) => setForm({ ...form, applicableModels: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Mô tả" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{lang === "vi" ? "Lưu" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={confirmDeleteId !== null}
        title={lang === "vi" ? "Xóa chính sách bảo hành?" : "Delete warranty policy?"}
        description={lang === "vi" ? "Chính sách bảo hành này sẽ bị gỡ bỏ khỏi danh mục áp dụng." : "This policy will be removed from the active catalog."}
        confirmLabel={lang === "vi" ? "Xóa chính sách" : "Delete"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        loading={deleting}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => { if (confirmDeleteId !== null) void handleDelete(confirmDeleteId); }}
      />
    </div>
  );
}
