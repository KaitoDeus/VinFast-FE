"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, RefreshCw, Search, X, Users } from "lucide-react";
import { api } from "@/lib/api/client";
import { ClientDto } from "@/lib/api/types";
import { extractArray, formatVND, safeAvatar } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function ClientsPage() {
  const { lang } = useLanguage();
  const [clients, setClients] = useState<ClientDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", address: "", residenceCardNumber: "", driverLicenseNumber: "" });

  const loadClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = search.trim() ? `&search=${encodeURIComponent(search.trim())}` : "";
      const res = await api.get<unknown>(`/clients?page=0&size=50${qs}`);
      setClients(extractArray<ClientDto>(res, ["clients"]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách khách hàng.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => { void loadClients(); }, 0);
    return () => clearTimeout(t);
  }, [loadClients]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post("/clients", form);
      setModalOpen(false);
      setForm({ fullName: "", email: "", phone: "", address: "", residenceCardNumber: "", driverLicenseNumber: "" });
      await loadClients();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm khách hàng.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Khách hàng" : "Clients"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Quản lý hồ sơ khách hàng và thông tin liên hệ" : "Manage customer profiles and contact details"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === "vi" ? "Tìm tên, email..." : "Search name, email..."} className="pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </div>
          <button type="button" onClick={() => void loadClients()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> {lang === "vi" ? "Làm mới" : "Refresh"}
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer">
            <Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm khách hàng" : "Add Client"}
          </button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadClients()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã KH" : "ID"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Khách hàng" : "Client"}</th>
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Điện thoại" : "Phone"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Chi tiêu" : "Spent"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Điểm" : "Points"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {clients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-600 dark:text-slate-400">
                      {lang === "vi" ? "Chưa có hồ sơ khách hàng." : "No clients found."}
                    </td>
                  </tr>
                ) : (
                  clients.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{c.id}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Image src={safeAvatar(c.avatarUrl, c.fullName)} alt={c.fullName} width={32} height={32} unoptimized className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-[#333333]" />
                          <span className="font-semibold text-slate-900 dark:text-white">{c.fullName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{c.email}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{c.phone || "—"}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{formatVND(Number(c.totalSpentValue || 0), lang)}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{c.points ?? 0} pts</td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/40">
                          {c.status || "ACTIVE"}
                        </span>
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
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Thêm khách hàng mới" : "Add Client"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Họ và tên" : "Full name"} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input placeholder={lang === "vi" ? "Số điện thoại" : "Phone"} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input placeholder={lang === "vi" ? "Địa chỉ" : "Address"} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="CCCD / CMND" value={form.residenceCardNumber} onChange={(e) => setForm({ ...form, residenceCardNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                <input placeholder="GPLX" value={form.driverLicenseNumber} onChange={(e) => setForm({ ...form, driverLicenseNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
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
