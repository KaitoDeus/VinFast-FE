"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Boxes, RefreshCw, AlertCircle } from "lucide-react";
import { api } from "@/lib/api/client";
import { InventoryItemDto, SpringPage } from "@/lib/api/types";
import { useTheme } from "@/components/theme-provider";
import { formatCurrency } from "@/lib/utils";

export default function WarrantyInventoryPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [items, setItems] = useState<InventoryItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<SpringPage<InventoryItemDto> | InventoryItemDto[]>("/sc/inventory?page=0&size=50");
      setItems(Array.isArray(res) ? res : res?.content || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải kho linh kiện.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<SpringPage<InventoryItemDto> | InventoryItemDto[]>("/sc/inventory?page=0&size=50")
      .then((res) => {
        if (!active) return;
        setError(null);
        setItems(Array.isArray(res) ? res : res?.content || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Không thể tải kho linh kiện.");
        setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cardClass = isDark
    ? "bg-[#262626] border-[#333333]"
    : "bg-white border-slate-200";
  const textMain = isDark ? "text-white" : "text-slate-900";
  const textSub = isDark ? "text-slate-600 dark:text-slate-400" : "text-slate-600 dark:text-slate-400";

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-5 flex items-center justify-between gap-4 ${cardClass}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`text-lg font-bold ${textMain}`}>Kho Linh kiện & Phụ tùng</h2>
            <p className={`text-xs ${textSub}`}>Theo dõi số lượng tồn kho tại các Trung tâm Dịch vụ VinFast.</p>
          </div>
        </div>
        <button
          onClick={() => void loadInventory()}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
            isDark
              ? "border-[#3a3a3a] bg-[#2a2a2a] text-slate-700 dark:text-slate-200 hover:bg-[#333333]"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Làm mới
        </button>
      </div>

      {error && (
        <div className={`rounded-2xl border px-4 py-3 text-xs flex items-center gap-2 ${isDark ? "border-rose-700/40 bg-rose-50 dark:bg-rose-950/40 text-rose-200" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={isDark ? "bg-[#1f1f1f] text-slate-600 dark:text-slate-400 border-b border-[#333333]" : "bg-slate-50 text-slate-600 dark:text-slate-400 border-b border-slate-200"}>
              <tr>
                <th className="py-3 px-4 font-semibold">Mã linh kiện</th>
                <th className="py-3 px-4 font-semibold">Tên linh kiện</th>
                <th className="py-3 px-4 font-semibold">Danh mục</th>
                <th className="py-3 px-4 font-semibold">Trung tâm DV</th>
                <th className="py-3 px-4 font-semibold">Đơn giá</th>
                <th className="py-3 px-4 font-semibold text-right">Tồn kho</th>
              </tr>
            </thead>
            <tbody className={isDark ? "divide-y divide-[#333333]" : "divide-y divide-slate-100"}>
              {loading ? (
                <tr>
                  <td colSpan={6} className={`py-10 text-center ${textSub}`}>
                    Đang tải tồn kho từ backend...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`py-10 text-center ${textSub}`}>
                    Không có dữ liệu tồn kho linh kiện.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const lowStock = (item.quantity ?? 0) <= (item.minThreshold ?? 5);
                  return (
                    <tr key={item.id} className={isDark ? "hover:bg-[#2a2a2a]/60" : "hover:bg-slate-50"}>
                      <td className={`py-3 px-4 font-bold ${textMain}`}>{item.part?.partNumber || `#${item.id}`}</td>
                      <td className={`py-3 px-4 font-semibold ${textMain}`}>{item.part?.name || "—"}</td>
                      <td className={`py-3 px-4 ${textSub}`}>{item.part?.category || "—"}</td>
                      <td className={`py-3 px-4 ${textSub}`}>{item.serviceCenter || item.location || "—"}</td>
                      <td className={`py-3 px-4 ${textMain}`}>
                        {item.part?.unitPrice != null ? formatCurrency(item.part.unitPrice) : "—"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                            lowStock
                              ? isDark
                                ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-700/40"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                              : isDark
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-700/40"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {item.quantity ?? 0}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
