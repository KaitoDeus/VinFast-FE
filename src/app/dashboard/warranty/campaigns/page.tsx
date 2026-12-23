"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Megaphone, RefreshCw, Plus, Play, CheckCircle2, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { ServiceCampaignDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function WarrantyCampaignsPage() {
  const { lang } = useLanguage();
  const { hasRole } = useAuth();
  const canManage = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF");

  const [campaigns, setCampaigns] = useState<ServiceCampaignDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    campaignType: "SERVICE_BULLETIN",
    severityLevel: "MEDIUM",
    affectedModels: "VF 8, VF 9",
    remedyDescription: "",
    startDate: new Date().toISOString().slice(0, 10),
  });

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<unknown>("/evm/campaigns?page=0&size=50");
      setCampaigns(extractArray<ServiceCampaignDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách chiến dịch.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadCampaigns(); }, 0);
    return () => clearTimeout(t);
  }, [loadCampaigns]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post("/evm/campaigns", form);
      setModalOpen(false);
      setForm({ ...form, title: "", description: "", remedyDescription: "" });
      await loadCampaigns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo chiến dịch.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: number, action: "activate" | "complete") => {
    setError(null);
    try {
      await api.post(`/evm/campaigns/${id}/${action}`);
      await loadCampaigns();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật chiến dịch thất bại.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Chiến dịch Dịch vụ & Triệu hồi" : "Service Campaigns & Recalls"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Tạo, kích hoạt và theo dõi tiến độ các chiến dịch bảo dưỡng." : "Create, activate, and track recall campaigns."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadCampaigns()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
          {canManage && (
            <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Tạo chiến dịch" : "New Campaign"}</button>
          )}
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadCampaigns()} />}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {campaigns.map((c) => (
            <div key={c.id} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{c.campaignCode || c.campaignNumber} • {c.severityLevel || "MEDIUM"}</div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg border text-[11px] font-bold bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-700/40">{c.status}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{c.description || "—"}</p>
                <p className="text-[11px] text-slate-700 dark:text-slate-300"><strong>{lang === "vi" ? "Dòng xe:" : "Models:"}</strong> {c.affectedModels || "—"}</p>
              </div>
              {canManage && (
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-[#2a2a2a]">
                  {c.status !== "ACTIVE" && c.status !== "COMPLETED" && (
                    <button type="button" onClick={() => void handleStatus(c.id, "activate")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"><Play className="w-3 h-3" /> {lang === "vi" ? "Kích hoạt" : "Activate"}</button>
                  )}
                  {c.status === "ACTIVE" && (
                    <button type="button" onClick={() => void handleStatus(c.id, "complete")} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1464f4] text-white text-xs font-semibold cursor-pointer"><CheckCircle2 className="w-3 h-3" /> {lang === "vi" ? "Hoàn tất" : "Complete"}</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-lg bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tạo chiến dịch mới" : "Create Campaign"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Tiêu đề chiến dịch" : "Title"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.campaignType} onChange={(e) => setForm({ ...form, campaignType: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                  <option value="SERVICE_BULLETIN">SERVICE_BULLETIN</option>
                  <option value="RECALL">RECALL</option>
                  <option value="SAFETY_RECALL">SAFETY_RECALL</option>
                </select>
                <select value={form.severityLevel} onChange={(e) => setForm({ ...form, severityLevel: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
              <input placeholder={lang === "vi" ? "Các dòng xe ảnh hưởng" : "Affected models"} value={form.affectedModels} onChange={(e) => setForm({ ...form, affectedModels: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Mô tả chi tiết" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Phương án khắc phục" : "Remedy"} value={form.remedyDescription} onChange={(e) => setForm({ ...form, remedyDescription: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{saving ? "..." : lang === "vi" ? "Lưu" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
