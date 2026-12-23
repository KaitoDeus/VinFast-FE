"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, RefreshCw, Search, Trash2, X, Car } from "lucide-react";
import { api } from "@/lib/api/client";
import { VehicleDto } from "@/lib/api/types";
import { extractArray, formatVND, resolveCarImage } from "@/lib/format";
import { CAR_BRAND_CATALOG, CAR_CATEGORIES } from "@/data/carCatalog";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";
import { ConfirmModal } from "@/components/dashboard/common/ConfirmModal";

const FALLBACK_CAR_IMG = "/cars/vf8.jpg";

export default function UnitsPage() {
  const { lang } = useLanguage();
  const [units, setUnits] = useState<VehicleDto[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    vin: "",
    brand: "VinFast",
    modelName: "VF 8",
    carType: "SUV",
    licensePlate: "",
    year: "2026",
    color: "White",
    dailyPrice: "1500000",
    rangeKm: "450",
    batteryFuelPercent: "90",
  });

  const selectedBrandModels =
    CAR_BRAND_CATALOG.find((b) => b.brand === form.brand)?.models || [];

  const loadUnits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: "0", size: "50" });
      if (search.trim()) qs.set("search", search.trim());
      if (typeFilter !== "ALL") qs.set("carType", typeFilter.toUpperCase().replace(/\s+/g, "_").replace(/-/g, "_"));
      const res = await api.get<unknown>(`/vehicles?${qs.toString()}`);
      setUnits(extractArray<VehicleDto>(res, ["vehicles"]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách xe.");
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => {
    const t = setTimeout(() => { void loadUnits(); }, 0);
    return () => clearTimeout(t);
  }, [loadUnits]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const carTypeEnum = form.carType.toUpperCase().replace(/\s+/g, "_").replace(/-/g, "_");
      await api.post("/vehicles", {
        vin: form.vin.trim().toUpperCase(),
        brand: form.brand,
        make: form.brand,
        model: `${form.brand} ${form.modelName}`,
        modelName: form.modelName,
        carType: carTypeEnum,
        licensePlate: form.licensePlate.trim(),
        year: Number(form.year || 2026),
        color: form.color,
        dailyPrice: Number(form.dailyPrice || 0),
        rangeKm: Number(form.rangeKm || 450),
        batteryFuelPercent: Number(form.batteryFuelPercent || 90),
        heroImageUrl: resolveCarImage(null, form.brand, form.modelName),
        fleetStatus: "AVAILABLE",
      });
      setModalOpen(false);
      setForm({ ...form, vin: "", licensePlate: "" });
      await loadUnits();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm xe mới.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/vehicles/${id}`);
      setConfirmDeleteId(null);
      await loadUnits();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa xe.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Kho xe đa hãng (20 hãng / 12 phân khúc)" : "Fleet Units (20 Brands / 12 Categories)"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Quản lý danh sách và tình trạng kỹ thuật đội xe" : "Manage fleet inventory and technical status"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === "vi" ? "Tìm VIN, biển số, mẫu..." : "Search VIN, plate, model..."} className="pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
            <option value="ALL">{lang === "vi" ? "Tất cả phân khúc" : "All categories"}</option>
            {CAR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="button" onClick={() => void loadUnits()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm xe" : "Add Vehicle"}</button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadUnits()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : units.length === 0 ? (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-10 text-center text-xs text-slate-600 dark:text-slate-400">
          {lang === "vi" ? "Chưa có xe nào khớp bộ lọc." : "No vehicles match the filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {units.map((u) => (
            <div key={u.id} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-hidden flex flex-col">
              <div className="h-44 bg-slate-100 dark:bg-[#262626] overflow-hidden relative">
                <Image
                  src={resolveCarImage(u.image || u.heroImageUrl, u.brand || u.make, u.modelName || u.model)}
                  alt={u.modelName || u.model || u.vin}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = "1";
                      img.src = FALLBACK_CAR_IMG;
                    }
                  }}
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{u.brand || u.make} • {u.carType || "SUV"}</p>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{u.modelName || u.model}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/40">
                      {u.status || "ACTIVE"}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1">VIN: {u.vin} {u.licensePlate ? `• ${u.licensePlate}` : ""}</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white mt-2">
                    {formatVND(Number(u.priceValue ?? 0), lang)} <span className="font-normal text-slate-600 dark:text-slate-400">/ {lang === "vi" ? "ngày" : "day"}</span>
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#2a2a2a]">
                  <Link href={`/dashboard/units/${u.id}`} className="text-xs font-bold text-[#1464f4] dark:text-[#38bdf8] hover:underline">
                    {lang === "vi" ? "Chi tiết & Dự đoán AI →" : "Details & AI Predict →"}
                  </Link>
                  <button type="button" onClick={() => setConfirmDeleteId(u.id)} aria-label="Delete vehicle" className="p-1.5 rounded-lg text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-lg bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Thêm xe mới" : "Add Vehicle"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input required maxLength={17} placeholder="VIN (17 chars)" value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white font-mono" />
              <input placeholder={lang === "vi" ? "Biển số xe" : "License plate"} value={form.licensePlate} onChange={(e) => setForm({ ...form, licensePlate: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select
                value={form.brand}
                onChange={(e) => {
                  const nextBrand = e.target.value;
                  const models = CAR_BRAND_CATALOG.find((b) => b.brand === nextBrand)?.models || [];
                  setForm({ ...form, brand: nextBrand, modelName: models[0] || "" });
                }}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
              >
                {CAR_BRAND_CATALOG.map((b) => <option key={b.brand} value={b.brand}>{b.brand} ({b.country})</option>)}
              </select>
              <select value={form.modelName} onChange={(e) => setForm({ ...form, modelName: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                {selectedBrandModels.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={form.carType} onChange={(e) => setForm({ ...form, carType: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                {CAR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" placeholder={lang === "vi" ? "Năm SX" : "Year"} value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input placeholder={lang === "vi" ? "Màu sắc" : "Color"} value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input type="number" placeholder={lang === "vi" ? "Giá thuê/ngày (VNĐ)" : "Daily price (VND)"} value={form.dailyPrice} onChange={(e) => setForm({ ...form, dailyPrice: e.target.value })} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{saving ? "..." : lang === "vi" ? "Lưu xe" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={confirmDeleteId !== null}
        title={lang === "vi" ? "Xóa xe khỏi hệ thống?" : "Delete vehicle?"}
        description={lang === "vi" ? "Dữ liệu xe đã chọn sẽ bị xóa khỏi kho xe đa hãng." : "The selected vehicle will be removed from the fleet catalog."}
        confirmLabel={lang === "vi" ? "Xóa xe" : "Delete"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        loading={deleting}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => { if (confirmDeleteId !== null) void handleDelete(confirmDeleteId); }}
      />
    </div>
  );
}
