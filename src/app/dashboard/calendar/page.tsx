"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Trash2, X, CalendarDays, CalendarCheck2 } from "lucide-react";
import { api } from "@/lib/api/client";
import { CalendarEventDto, VehicleDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

interface AppointmentDto {
  id: number;
  vehicleId: number;
  vehicleVin: string;
  vehicleModel: string;
  campaignId: number;
  campaignTitle: string;
  appointmentDate: string;
  status: string;
  serviceCenter: string;
  notes: string;
}

const APPT_STATUSES = ["SCHEDULED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

export default function CalendarPage() {
  const { lang } = useLanguage();
  const [tab, setTab] = useState<"events" | "appointments">("events");
  const [events, setEvents] = useState<CalendarEventDto[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [apptModalOpen, setApptModalOpen] = useState(false);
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
  const [apptForm, setApptForm] = useState({
    vehicleId: "",
    appointmentDate: `${today}T09:00:00`,
    serviceCenter: "SC-HANOI-01",
    notes: "",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = typeFilter === "ALL" ? "" : `?type=${encodeURIComponent(typeFilter)}`;
      const [evRes, apRes, vRes] = await Promise.allSettled([
        api.get<CalendarEventDto[]>(`/calendar/events${qs}`),
        api.get<AppointmentDto[]>("/appointments"),
        api.get<unknown>("/vehicles?page=0&size=50"),
      ]);
      if (evRes.status === "fulfilled") setEvents(extractArray<CalendarEventDto>(evRes.value));
      if (apRes.status === "fulfilled") setAppointments(extractArray<AppointmentDto>(apRes.value));
      if (vRes.status === "fulfilled") setVehicles(extractArray<VehicleDto>(vRes.value, ["vehicles"]));
      if (evRes.status === "rejected" && apRes.status === "rejected") {
        setError(lang === "vi" ? "Không thể tải lịch biểu và lịch hẹn." : "Failed to load calendar and appointments.");
      }
    } finally {
      setLoading(false);
    }
  }, [typeFilter, lang]);

  useEffect(() => {
    const t = setTimeout(() => { void loadAll(); }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post("/calendar/events", form);
      setModalOpen(false);
      setForm({ ...form, title: "", notes: "" });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo sự kiện.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!id.startsWith("EVT-")) return;
    setError(null);
    try {
      await api.delete(`/calendar/events/${encodeURIComponent(id)}`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa sự kiện.");
    }
  };

  const handleCreateAppt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptForm.vehicleId) return;
    setSaving(true);
    setError(null);
    try {
      await api.post("/appointments", {
        vehicleId: Number(apptForm.vehicleId),
        appointmentDate: apptForm.appointmentDate.length === 16 ? `${apptForm.appointmentDate}:00` : apptForm.appointmentDate,
        serviceCenter: apptForm.serviceCenter,
        notes: apptForm.notes,
      });
      setApptModalOpen(false);
      setApptForm({ ...apptForm, notes: "" });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đặt lịch hẹn.");
    } finally {
      setSaving(false);
    }
  };

  const handleApptStatus = async (id: number, status: string) => {
    setError(null);
    try {
      await api.patch(`/appointments/${id}/status?status=${encodeURIComponent(status)}`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật trạng thái lịch hẹn thất bại.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            {tab === "events" ? <CalendarDays className="w-5 h-5" /> : <CalendarCheck2 className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Lịch biểu đội xe & Lịch hẹn bảo dưỡng" : "Fleet Calendar & Service Appointments"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "vi" ? "Lưu trữ bền vững trên PostgreSQL (calendar_events & appointments)" : "Persisted in PostgreSQL (calendar_events & appointments)"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tab === "events" && (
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
          )}
          <button type="button" onClick={() => void loadAll()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> {lang === "vi" ? "Làm mới" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => (tab === "events" ? setModalOpen(true) : setApptModalOpen(true))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {tab === "events" ? (lang === "vi" ? "Thêm sự kiện" : "Add Event") : lang === "vi" ? "Đặt lịch hẹn" : "New Appointment"}
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("events")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            tab === "events"
              ? "bg-[#1464f4] text-white border-[#1464f4]"
              : "bg-white text-slate-700 border-slate-200 dark:bg-[#262626] dark:text-slate-300 dark:border-[#333333]"
          }`}
        >
          {lang === "vi" ? `Sự kiện lịch (${events.length})` : `Events (${events.length})`}
        </button>
        <button
          type="button"
          onClick={() => setTab("appointments")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            tab === "appointments"
              ? "bg-[#1464f4] text-white border-[#1464f4]"
              : "bg-white text-slate-700 border-slate-200 dark:bg-[#262626] dark:text-slate-300 dark:border-[#333333]"
          }`}
        >
          {lang === "vi" ? `Lịch hẹn bảo dưỡng (${appointments.length})` : `Appointments (${appointments.length})`}
        </button>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadAll()} />}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : tab === "events" ? (
        events.length === 0 ? (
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
                    <button type="button" onClick={() => void handleDeleteEvent(ev.id)} aria-label="Delete event" className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer">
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
        )
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[740px]">
            <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Xe / VIN" : "Vehicle / VIN"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Ngày hẹn" : "Date"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trung tâm" : "Center"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Ghi chú / Chiến dịch" : "Notes / Campaign"}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Trạng thái" : "Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {appointments.length === 0 ? (
                <tr><td colSpan={5} className="py-10 text-center text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa có lịch hẹn bảo dưỡng nào." : "No appointments yet."}</td></tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{a.vehicleModel || "VinFast"}</p>
                      <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">{a.vehicleVin}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">{a.appointmentDate?.replace("T", " ").slice(0, 16) || "—"}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">{a.serviceCenter}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-xs truncate">{a.campaignTitle || a.notes || "—"}</td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={a.status}
                        onChange={(e) => void handleApptStatus(a.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-[11px] font-bold text-slate-900 dark:text-white cursor-pointer"
                      >
                        {APPT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateEvent} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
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

      {apptModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateAppt} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Đặt lịch hẹn bảo dưỡng" : "Schedule Appointment"}</h3>
              <button type="button" onClick={() => setApptModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <select required value={apptForm.vehicleId} onChange={(e) => setApptForm({ ...apptForm, vehicleId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                <option value="">-- {lang === "vi" ? "Chọn xe" : "Select vehicle"} --</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.modelName || v.model} ({v.vin})</option>)}
              </select>
              <input type="datetime-local" required value={apptForm.appointmentDate.slice(0, 16)} onChange={(e) => setApptForm({ ...apptForm, appointmentDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required placeholder={lang === "vi" ? "Trung tâm DV" : "Service center"} value={apptForm.serviceCenter} onChange={(e) => setApptForm({ ...apptForm, serviceCenter: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <textarea rows={2} placeholder={lang === "vi" ? "Nội dung kiểm tra / bảo dưỡng" : "Notes"} value={apptForm.notes} onChange={(e) => setApptForm({ ...apptForm, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setApptModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{saving ? "..." : lang === "vi" ? "Đặt lịch" : "Schedule"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
