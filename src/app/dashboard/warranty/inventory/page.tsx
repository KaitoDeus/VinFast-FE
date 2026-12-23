"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Boxes, RefreshCw, Plus, Truck, CheckCircle2, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { AllocationDto, InventoryItemDto, InventoryListPayload, PartDto } from "@/lib/api/types";
import { extractArray, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";
import { PromptModal } from "@/components/dashboard/common/PromptModal";

const PART_CATEGORIES = ["BATTERY", "MOTOR", "POWERTRAIN", "CONTROLLER", "CHARGER", "SUSPENSION", "BRAKES", "ELECTRONICS", "BODY", "INTERIOR", "HVAC", "OTHER"];

export default function WarrantyInventoryPage() {
  const { lang } = useLanguage();
  const { hasRole } = useAuth();
  const canManageParts = hasRole("ADMIN", "SUPER_ADMIN", "EVM_STAFF");
  const canAdjustStock = hasRole("ADMIN", "SUPER_ADMIN", "SC_STAFF", "FLEET_MANAGER");
  const [tab, setTab] = useState<"stock" | "parts" | "allocations">("stock");
  const [items, setItems] = useState<InventoryItemDto[]>([]);
  const [parts, setParts] = useState<PartDto[]>([]);
  const [allocations, setAllocations] = useState<AllocationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partModalOpen, setPartModalOpen] = useState(false);
  const [shipTargetId, setShipTargetId] = useState<number | null>(null);
  const [shipping, setShipping] = useState(false);
  const [partForm, setPartForm] = useState({ partNumber: "", name: "", category: "BATTERY", price: "5000000", warrantyMonths: "24" });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, partRes, allocRes] = await Promise.all([
        api.get<InventoryListPayload>("/sc/inventory"),
        api.get<unknown>("/evm/parts?page=0&size=50"),
        api.get<AllocationDto[]>("/evm/allocations"),
      ]);
      setItems(invRes?.inventory || []);
      setParts(extractArray<PartDto>(partRes));
      setAllocations(extractArray<AllocationDto>(allocRes));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu kho linh kiện.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadAll(); }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleAdjust = async (id: number, delta: number) => {
    setError(null);
    try {
      await api.post(`/sc/inventory/${id}/adjust?adjustment=${delta}`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Điều chỉnh tồn kho thất bại.");
    }
  };

  const handleCreatePart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/evm/parts", { ...partForm, price: Number(partForm.price), warrantyMonths: Number(partForm.warrantyMonths) });
      setPartModalOpen(false);
      setPartForm({ partNumber: "", name: "", category: "BATTERY", price: "5000000", warrantyMonths: "24" });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm linh kiện.");
    }
  };

  const handleShip = (id: number) => {
    setShipTargetId(id);
  };

  const confirmShip = async (trackingNumber: string) => {
    if (shipTargetId == null) return;
    setShipping(true);
    setError(null);
    try {
      await api.post(`/evm/allocations/${shipTargetId}/ship?trackingNumber=${encodeURIComponent(trackingNumber)}`);
      setShipTargetId(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xuất kho thất bại.");
    } finally {
      setShipping(false);
    }
  };

  const handleReceive = async (id: number) => {
    await api.post(`/evm/allocations/${id}/receive`);
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Kho Linh kiện & Chuỗi cung ứng" : "Inventory & Supply Chain"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Quản lý tồn kho (gồm POWERTRAIN), danh mục phụ tùng và cấp phát." : "Manage stock, parts catalog, and allocations."}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadAll()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
          {canManageParts && (
            <button type="button" onClick={() => setPartModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold cursor-pointer"><Plus className="w-4 h-4" /> {lang === "vi" ? "Thêm linh kiện" : "New Part"}</button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["stock", "parts", "allocations"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === k
                ? "bg-[#1464f4] text-white border-[#1464f4]"
                : "bg-white text-slate-700 border-slate-200 dark:bg-[#262626] dark:text-slate-300 dark:border-[#333333]"
            }`}
          >
            {k === "stock" ? (lang === "vi" ? `Tồn kho (${items.length})` : `Stock (${items.length})`) : k === "parts" ? (lang === "vi" ? `Danh mục (${parts.length})` : `Parts (${parts.length})`) : (lang === "vi" ? `Điều phối (${allocations.length})` : `Allocations (${allocations.length})`)}
          </button>
        ))}
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadAll()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : tab === "stock" ? (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã LK" : "Part #"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tên linh kiện" : "Part"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Danh mục" : "Category"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trung tâm" : "Center"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tồn kho" : "Qty"}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Điều chỉnh" : "Adjust"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {items.map((i) => (
                <tr key={i.id}>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{i.part?.partNumber}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{i.part?.name}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{i.part?.category}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{i.serviceCenter}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{i.quantityOnHand ?? i.quantity ?? 0}</td>
                  <td className="py-3 px-4 text-right space-x-1">
                    {canAdjustStock ? (
                      <>
                        <button type="button" onClick={() => void handleAdjust(i.id, -1)} className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#2a2a2a] text-slate-900 dark:text-white font-bold cursor-pointer">-1</button>
                        <button type="button" onClick={() => void handleAdjust(i.id, 1)} className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">+1</button>
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chỉ xem" : "View"}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "parts" ? (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã LK" : "Part #"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tên" : "Name"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Danh mục" : "Category"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Đơn giá" : "Price"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Bảo hành" : "Warranty"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {parts.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{p.partNumber}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{p.name}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{p.category}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{formatVND(Number(p.price ?? p.unitPrice ?? 0), lang)}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{p.warrantyMonths ?? 0} {lang === "vi" ? "tháng" : "mo"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[680px]">
            <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Linh kiện" : "Part"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trung tâm" : "Center"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "SL" : "Qty"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Vận đơn" : "Tracking"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Thao tác" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {allocations.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{a.partName || a.partNumber}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{a.serviceCenter}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{a.quantity}</td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">{a.trackingNumber || "—"}</td>
                  <td className="py-3 px-4 font-bold text-sky-700 dark:text-[#38bdf8]">{a.status}</td>
                  <td className="py-3 px-4 text-right space-x-1">
                    {canManageParts && a.status === "PENDING" && <button type="button" onClick={() => void handleShip(a.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1464f4] text-white font-semibold cursor-pointer"><Truck className="w-3 h-3" /> {lang === "vi" ? "Xuất kho" : "Ship"}</button>}
                    {canAdjustStock && a.status === "SHIPPED" && <button type="button" onClick={() => void handleReceive(a.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer"><CheckCircle2 className="w-3 h-3" /> {lang === "vi" ? "Đã nhận" : "Receive"}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {partModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreatePart} className="w-full max-w-md bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Thêm linh kiện mới" : "Add Part"}</h3>
              <button type="button" onClick={() => setPartModalOpen(false)} className="text-slate-600 dark:text-slate-400 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input required placeholder={lang === "vi" ? "Mã linh kiện" : "Part number"} value={partForm.partNumber} onChange={(e) => setPartForm({ ...partForm, partNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <input required placeholder={lang === "vi" ? "Tên linh kiện" : "Part name"} value={partForm.name} onChange={(e) => setPartForm({ ...partForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              <select value={partForm.category} onChange={(e) => setPartForm({ ...partForm, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                {PART_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" required placeholder={lang === "vi" ? "Đơn giá (VNĐ)" : "Price"} value={partForm.price} onChange={(e) => setPartForm({ ...partForm, price: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPartModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">{lang === "vi" ? "Hủy" : "Cancel"}</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{lang === "vi" ? "Lưu" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
      <PromptModal
        open={shipTargetId !== null}
        title={lang === "vi" ? "Xác nhận xuất kho điều phối" : "Confirm Allocation Shipment"}
        description={lang === "vi" ? "Nhập mã vận đơn để theo dõi lô linh kiện giao đến trung tâm dịch vụ." : "Enter the tracking number for this service center shipment."}
        label={lang === "vi" ? "Mã vận đơn" : "Tracking number"}
        placeholder={lang === "vi" ? "Ví dụ: VNPOST-VF-2026-001" : "e.g., VNPOST-VF-2026-001"}
        confirmLabel={lang === "vi" ? "Xuất kho" : "Ship"}
        cancelLabel={lang === "vi" ? "Hủy" : "Cancel"}
        requiredMessage={lang === "vi" ? "Vui lòng nhập mã vận đơn." : "Tracking number is required."}
        loading={shipping}
        onSubmit={(trk) => void confirmShip(trk)}
        onCancel={() => setShipTargetId(null)}
      />
    </div>
  );
}
