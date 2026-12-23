"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Search, X, CheckCircle2, XCircle, Pencil, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/dashboard/common/ConfirmModal";
import { api } from "@/lib/api/client";
import { BookingDto, BookingKpiDto, VehicleDto } from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

interface BookingsPayload {
  bookings?: BookingDto[];
  items?: BookingDto[];
  kpis?: BookingKpiDto;
}

export default function BookingsPage() {
  const { lang } = useLanguage();
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [kpis, setKpis] = useState<BookingKpiDto | null>(null);
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => ({
    vehicleId: "",
    rentalPlan: "DAILY",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    totalAmount: "2500000",
    notes: "",
  }));

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = statusFilter === "ALL" ? "" : `&status=${encodeURIComponent(statusFilter)}`;
      const [bRes, vRes] = await Promise.all([
        api.get<BookingsPayload>(`/bookings?page=0&size=50${qs}`),
        api.get<unknown>("/vehicles?page=0&size=50"),
      ]);
      setBookings(extractArray<BookingDto>(bRes, ["bookings", "items"]));
      setKpis(bRes?.kpis || null);
      setVehicles(extractArray<VehicleDto>(vRes, ["vehicles"]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách đơn đặt xe.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const filtered = bookings.filter(
    (b) =>
      !search.trim() ||
      b.id?.toLowerCase().includes(search.toLowerCase()) ||
      b.clientName?.toLowerCase().includes(search.toLowerCase()) ||
      b.carModel?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingId(null);
    setForm({
      vehicleId: vehicles[0] ? String(vehicles[0].id) : "",
      rentalPlan: "DAILY",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      totalAmount: "2500000",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEdit = (b: BookingDto) => {
    setEditingId(b.numericId);
    setForm({
      vehicleId: b.vehicleId ? String(b.vehicleId) : (vehicles[0] ? String(vehicles[0].id) : ""),
      rentalPlan: b.rentalPlan?.toUpperCase() || "DAILY",
      startDate: b.startDate || new Date().toISOString().slice(0, 10),
      endDate: b.endDate || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      totalAmount: String(Math.round(b.totalAmount || 0)),
      notes: b.notes || "",
    });
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vehicleId) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        vehicleId: Number(form.vehicleId),
        rentalPlan: form.rentalPlan,
        startDate: form.startDate,
        endDate: form.endDate,
        totalAmount: Number(form.totalAmount || 0),
        notes: form.notes,
      };
      if (editingId !== null) {
        await api.put(`/bookings/${editingId}`, payload);
      } else {
        await api.post("/bookings", payload);
      }
      setModalOpen(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu đơn đặt xe.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/bookings/${id}`);
      setDeleteId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa đơn đặt xe.");
    } finally {
      setDeleting(false);
    }
  };

  const handleStatus = async (id: number, status: string) => {
    setError(null);
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật trạng thái thất bại.");
    }
  };

  const kpiCards = [
    { label: lang === "vi" ? "Sắp tới" : "Upcoming", val: kpis?.upcomingBookings ?? 0 },
    { label: lang === "vi" ? "Chờ duyệt" : "Pending", val: kpis?.pendingBookings ?? 0 },
    { label: lang === "vi" ? "Hoàn tất" : "Completed", val: kpis?.completedBookings ?? 0 },
    { label: lang === "vi" ? "Đã hủy" : "Canceled", val: kpis?.canceledBookings ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((c) => (
          <div key={c.label} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{c.label}</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{c.val}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === "vi" ? "Tìm mã đơn, khách, xe..." : "Search code, client, vehicle..."}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
          >
            <option value="ALL">{lang === "vi" ? "Tất cả trạng thái" : "All statuses"}</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELED">CANCELED</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> {lang === "vi" ? "Làm mới" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> {lang === "vi" ? "Tạo đơn đặt xe" : "New Booking"}
          </button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã đơn" : "Code"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Khách hàng" : "Client"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Xe" : "Vehicle"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Thời gian" : "Period"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tổng tiền" : "Amount"}</th>
                  <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-600 dark:text-slate-400">
                      {lang === "vi" ? "Chưa có đơn đặt xe nào." : "No bookings found."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{b.id}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{b.clientName}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{b.carModel}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{b.rentalPeriod}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{formatVND(b.totalAmount, lang)}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/40">
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void handleStatus(b.numericId, "APPROVED")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" /> {lang === "vi" ? "Duyệt" : "Approve"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleStatus(b.numericId, "CANCELED")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3 h-3" /> {lang === "vi" ? "Hủy" : "Cancel"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          aria-label="Edit booking"
                          className="p-1.5 rounded-lg text-sky-700 dark:text-[#38bdf8] hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(b.numericId)}
                          aria-label="Delete booking"
                          className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId !== null
                  ? lang === "vi" ? "Chỉnh sửa đơn đặt xe" : "Edit Booking"
                  : lang === "vi" ? "Tạo đơn đặt xe mới" : "Create New Booking"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{lang === "vi" ? "Chọn xe" : "Vehicle"}</label>
                <select
                  required
                  value={form.vehicleId}
                  onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
                >
                  <option value="">-- {lang === "vi" ? "Chọn xe" : "Select vehicle"} --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.modelName || v.model} ({v.vin})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{lang === "vi" ? "Ngày bắt đầu" : "Start"}</label>
                  <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{lang === "vi" ? "Ngày kết thúc" : "End"}</label>
                  <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{lang === "vi" ? "Tổng tiền (VNĐ)" : "Total Amount (VND)"}</label>
                <input type="number" min={0} required value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{lang === "vi" ? "Ghi chú" : "Notes"}</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold disabled:opacity-50 cursor-pointer">{saving ? "..." : lang === "vi" ? "Lưu đơn" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={deleteId !== null}
        title={lang === "vi" ? "Xóa đơn đặt xe?" : "Delete booking?"}
        description={lang === "vi" ? "Đơn đặt xe đã chọn sẽ bị xóa khỏi hệ thống." : "This booking will be permanently removed."}
        confirmLabel={lang === "vi" ? "Xóa đơn" : "Delete"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        loading={deleting}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId !== null) void handleDelete(deleteId); }}
      />
    </div>
  );
}
