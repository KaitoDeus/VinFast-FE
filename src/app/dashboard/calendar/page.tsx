"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Trash2, X, CalendarDays } from "lucide-react";
import { api } from "@/lib/api/client";
import { CalendarEventDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function CalendarPage() {
  const { lang } = useLanguage();
  const [events, setEvents] = useState<CalendarEventDto[]>([]);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: "",
    type: "MAINTENANCE",
    startDate: today,
    endDate: today,
    startTime: "09:00 AM",
    endTime: "11:00 AM",
    vehicleName: "VinFast VF 8",
    notes: "",
    color: "#1464f4",
  });

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = typeFilter === "ALL" ? "" : `?type=${encodeURIComponent(typeFilter)}`;
      const res = await api.get<CalendarEventDto[]>(`/calendar/events${qs}`);
      setEvents(extractArray<CalendarEventDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải lịch sự kiện.");
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadEvents(); }, 0);
    return () => clearTimeout(t);
  }, [loadEvents]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post("/calendar/events", form);
      setModalOpen(false);
      setForm({ ...form, title: "", notes: "" });
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo sự kiện.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!id.startsWith("EVT-")) return;
    setError(null);
    try {
      await api.delete(`/calendar/events/${encodeURIComponent(id)}`);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa sự kiện.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Lịch biểu đội xe & Bảo dưỡng" : "Fleet & Maintenance Calendar"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "vi" ? "Lưu trữ bền vững trên PostgreSQL (bảng calendar_events)" : "Persisted in PostgreSQL (calendar_events)"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
          >
            <option value="ALL">{lang === "vi" ? "Tất cả" : "All"}</option>
            <option value="RENTAL">RENTAL</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
            <option value="INSPECTION">INSPECTION</option>
            <option value="DELIVERY">DELIVERY</option>
          </select>
          <button type="button" onClick={() => void loadEvents()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> {lang === "vi" ? "Làm mới" : "Refresh"}
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer">
            <Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm sự kiện" : "Add Event"}
          </button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadEvents()} />}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : events.length === 0 ? (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-10 text-center text-xs text-slate-600 dark:text-slate-400">
          {lang === "vi" ? "Chưa có sự kiện nào." : "No calendar events yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{ev.id} • {ev.type}</span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{ev.title}</h3>
                </div>
                {ev.id.startsWith("EVT-") && (
                  <button
                    type="button"
                    onClick={() => void handleDelete(ev.id)}
                    aria-label="Delete event"
                    className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <p>{ev.startDate} → {ev.endDate} ({ev.startTime || "09:00"})</p>
                {ev.vehicleName && <p>{lang === "vi" ? "Xe:" : "Vehicle:"} <strong>{ev.vehicleName}</strong></p>}
                {ev.notes && <p className="text-slate-600 dark:text-slate-400">{ev.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Thêm sự kiện lịch" : "Add Calendar Event"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Tiêu đề sự kiện" : "Event title"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="INSPECTION">INSPECTION</option>
                <option value="DELIVERY">DELIVERY</option>
                <option value="RENTAL">RENTAL</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
              <input placeholder={lang === "vi" ? "Dòng xe" : "Vehicle"} value={form.vehicleName} onChange={(e) => setForm({ ...form, vehicleName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Ghi chú" : "Notes"} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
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
