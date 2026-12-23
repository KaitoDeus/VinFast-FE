"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, RefreshCw, Search, X, IdCard } from "lucide-react";
import { api } from "@/lib/api/client";
import { DriverDto } from "@/lib/api/types";
import { extractArray, safeAvatar } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

const DUTY_STATUSES = ["ON_DUTY", "IN_TRANSIT", "OFF_DUTY", "SICK_LEAVE"];

export default function DriversPage() {
  const { lang } = useLanguage();
  const [drivers, setDrivers] = useState<DriverDto[]>([]);
  const [selected, setSelected] = useState<DriverDto | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", licenseNumber: "", experienceYears: "3" });

  const loadDrivers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: "0", size: "50" });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter !== "ALL") qs.set("status", statusFilter);
      const res = await api.get<unknown>(`/drivers?${qs.toString()}`);
      const list = extractArray<DriverDto>(res, ["drivers"]);
      setDrivers(list);
      setSelected((prev) => list.find((d) => d.id === prev?.id) || list[0] || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách tài xế.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadDrivers(); }, 0);
    return () => clearTimeout(t);
  }, [loadDrivers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post("/drivers", { ...form, experienceYears: Number(form.experienceYears || 3) });
      setModalOpen(false);
      setForm({ fullName: "", phone: "", email: "", licenseNumber: "", experienceYears: "3" });
      await loadDrivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm tài xế.");
    } finally {
      setSaving(false);
    }
  };

  const handleDutyChange = async (driverId: number, dutyStatus: string) => {
    setError(null);
    try {
      await api.patch(`/drivers/${driverId}/duty-status`, { dutyStatus });
      await loadDrivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật ca trực thất bại.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
            <IdCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tài xế" : "Drivers"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Quản lý phân công & ca trực thực tế" : "Live assignments & duty shifts"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === "vi" ? "Tìm tên, SĐT..." : "Search name, phone..."} className="pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
            <option value="ALL">{lang === "vi" ? "Tất cả ca trực" : "All shifts"}</option>
            {DUTY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="button" onClick={() => void loadDrivers()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm tài xế" : "Add Driver"}</button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadDrivers()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tài xế" : "Driver"}</th>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "SĐT" : "Phone"}</th>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Xe phụ trách" : "Assigned Car"}</th>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                  {drivers.length === 0 ? (
                    <tr><td colSpan={4} className="py-10 text-center text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa có tài xế nào." : "No drivers found."}</td></tr>
                  ) : (
                    drivers.map((d) => (
                      <tr key={d.id} onClick={() => setSelected(d)} className={`cursor-pointer ${selected?.id === d.id ? "bg-sky-50 dark:bg-sky-950/30" : "hover:bg-slate-50 dark:hover:bg-[#262626]"}`}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <Image src={safeAvatar(d.avatarUrl, d.fullName)} alt={d.fullName} width={32} height={32} unoptimized className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-[#333333]" />
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{d.fullName}</p>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400">{d.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{d.phone || "—"}</td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{d.assignedCar || "—"}</td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/40">
                            {d.dutyStatus || d.status || "ON_DUTY"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-4">
            {selected ? (
              <>
                <div className="flex flex-col items-center text-center space-y-2">
                  <Image src={safeAvatar(selected.avatarUrl, selected.fullName)} alt={selected.fullName} width={80} height={80} unoptimized className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 dark:border-[#3a3a3a]" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{selected.fullName}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{selected.id} • ⭐ {selected.rating ?? 5.0}</p>
                </div>
                <div className="space-y-2 text-xs border-t border-slate-200 dark:border-[#333333] pt-4">
                  <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "SĐT" : "Phone"}</span><span className="font-semibold text-slate-900 dark:text-white">{selected.phone || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "GPLX" : "License"}</span><span className="font-semibold text-slate-900 dark:text-white">{selected.licenseNumber || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Giờ làm" : "Hours"}</span><span className="font-semibold text-slate-900 dark:text-white">{selected.monthlyWorkHours || `${selected.workHours ?? 0}h`}</span></div>
                </div>
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Cập nhật trạng thái trực" : "Update Duty Status"}</label>
                  <select
                    value={selected.status || "ON_DUTY"}
                    onChange={(e) => void handleDutyChange(selected.numericId, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    {DUTY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-400 text-center py-8">{lang === "vi" ? "Chọn tài xế để xem chi tiết." : "Select a driver."}</p>
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Thêm tài xế mới" : "Add Driver"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Họ và tên" : "Full name"} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required placeholder={lang === "vi" ? "Số điện thoại" : "Phone"} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input placeholder={lang === "vi" ? "Số GPLX" : "License #"} value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input type="number" min={0} placeholder={lang === "vi" ? "Số năm kinh nghiệm" : "Experience (years)"} value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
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
