"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import { api } from "@/lib/api/client";
import { formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function AdminAiInsightsPage() {
  const { lang } = useLanguage();
  const [rootCauses, setRootCauses] = useState<Record<string, number>>({});
  const [forecast, setForecast] = useState<Record<string, number>>({});
  const [modelName, setModelName] = useState("VF8 Plus");
  const [riskScore, setRiskScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [rc, fc] = await Promise.all([
        api.get<Record<string, number>>("/reports/ai/root-causes"),
        api.get<Record<string, number>>("/reports/ai/forecast-costs"),
      ]);
      setRootCauses(rc || {});
      setForecast(fc || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải phân tích AI.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const checkRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const score = await api.get<number>(`/reports/ai/risk-score?model=${encodeURIComponent(modelName.trim())}`);
      setRiskScore(typeof score === "number" ? score : 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tính điểm rủi ro.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center"><Sparkles className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Phân tích & Dự báo AI" : "AI Insights & Forecasting"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Tính toán trực tiếp từ số lượng xe thật trong PostgreSQL (không còn hardcode 1000)." : "Computed from real vehicle counts in PostgreSQL."}</p>
          </div>
        </div>
        <button type="button" onClick={() => void loadData()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /></button>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? <LoadingSkeleton rows={5} /> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Nguyên nhân gốc lỗi bảo hành (%)" : "Warranty Root Causes (%)"}</h3>
            {Object.keys(rootCauses).length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa đủ dữ liệu hồ sơ hoàn tất." : "Not enough completed claims yet."}</p>
            ) : (
              Object.entries(rootCauses).map(([k, v]) => (
                <div key={k} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">{k}</span>
                    <span className="text-slate-900 dark:text-white">{Number(v).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-[#2a2a2a] overflow-hidden">
                    <div className="h-full bg-[#1464f4] rounded-full" style={{ width: `${Math.min(100, Number(v))}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Dự báo chi phí bảo hành 6 tháng (VNĐ)" : "6-Month Warranty Cost Forecast (VND)"}</h3>
            {Object.keys(forecast).length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa đủ dữ liệu." : "No data."}</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#2a2a2a] text-xs">
                {Object.entries(forecast).map(([month, amt]) => (
                  <div key={month} className="py-2.5 flex justify-between font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">{month}</span>
                    <span className="text-slate-900 dark:text-white">{formatVND(Number(amt), lang)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tính điểm rủi ro theo dòng xe" : "Model Risk Score Calculator"}</h3>
            <form onSubmit={checkRisk} className="flex flex-wrap gap-3 items-center">
              <input value={modelName} onChange={(e) => setModelName(e.target.value)} placeholder="VF8 Plus, VF9 Eco, Model 3..." className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-xs text-slate-900 dark:text-white min-w-[240px]" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">{lang === "vi" ? "Tính điểm" : "Calculate"}</button>
              {riskScore !== null && (
                <span className="text-sm font-extrabold text-amber-700 dark:text-amber-400">
                  {lang === "vi" ? "Risk Score:" : "Risk Score:"} {riskScore.toFixed(1)} / 100
                </span>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
