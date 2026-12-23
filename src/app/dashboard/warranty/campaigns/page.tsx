"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Megaphone, RefreshCw, AlertCircle } from "lucide-react";
import { api } from "@/lib/api/client";
import { ServiceCampaignDto, SpringPage } from "@/lib/api/types";
import { useTheme } from "@/components/theme-provider";

export default function WarrantyCampaignsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [campaigns, setCampaigns] = useState<ServiceCampaignDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<SpringPage<ServiceCampaignDto> | ServiceCampaignDto[]>("/campaigns");
      setCampaigns(Array.isArray(res) ? res : res?.content || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách chiến dịch.");
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<SpringPage<ServiceCampaignDto> | ServiceCampaignDto[]>("/campaigns")
      .then((res) => {
        if (!active) return;
        setError(null);
        setCampaigns(Array.isArray(res) ? res : res?.content || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Không thể tải danh sách chiến dịch.");
        setCampaigns([]);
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
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400" : "bg-amber-50 text-amber-600"}`}>
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`text-lg font-bold ${textMain}`}>Chiến dịch Dịch vụ & Triệu hồi</h2>
            <p className={`text-xs ${textSub}`}>Theo dõi các đợt bảo dưỡng và cập nhật phần mềm toàn đội xe.</p>
          </div>
        </div>
        <button
          onClick={() => void loadCampaigns()}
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

      {loading ? (
        <div className={`rounded-2xl border p-10 text-center text-xs ${cardClass} ${textSub}`}>
          Đang tải chiến dịch từ backend...
        </div>
      ) : campaigns.length === 0 ? (
        <div className={`rounded-2xl border p-10 text-center text-xs ${cardClass} ${textSub}`}>
          Chưa có chiến dịch dịch vụ nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {campaigns.map((c) => (
            <div key={c.id} className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`text-[11px] font-bold ${textSub}`}>{c.campaignCode || `CMP-${c.id}`}</div>
                  <h3 className={`text-sm font-bold ${textMain}`}>{c.title || c.name || "Chiến dịch VinFast"}</h3>
                </div>
                <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold ${isDark ? "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-700/40" : "bg-sky-50 text-sky-700 border-sky-200"}`}>
                  {c.status || "ACTIVE"}
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${textSub}`}>{c.description || "Không có mô tả."}</p>
              <div className={`text-[11px] flex justify-between pt-2 border-t ${isDark ? "border-[#333333] text-slate-600 dark:text-slate-400" : "border-slate-100 text-slate-600 dark:text-slate-400"}`}>
                <span>Dòng xe: {c.affectedModels || "Tất cả"}</span>
                <span>{c.startDate || "—"}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
