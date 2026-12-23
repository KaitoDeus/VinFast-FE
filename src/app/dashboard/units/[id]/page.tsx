"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles, BatteryCharging, Gauge, Shield } from "lucide-react";
import { api } from "@/lib/api/client";
import { PredictionResultDto, VehicleDto } from "@/lib/api/types";
import { extractArray, formatVND, resolveCarImage } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function UnitDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { lang } = useLanguage();
  const [unit, setUnit] = useState<VehicleDto | null>(null);
  const [predictions, setPredictions] = useState<PredictionResultDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [predicting, setPredicting] = useState(false);

  const loadUnit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<VehicleDto>(`/vehicles/${encodeURIComponent(id)}`);
      setUnit(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải thông tin xe.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const t = setTimeout(() => { void loadUnit(); }, 0);
    return () => clearTimeout(t);
  }, [loadUnit]);

  const handlePredict = async () => {
    if (!unit) return;
    setPredicting(true);
    setError(null);
    try {
      const res = await api.get<PredictionResultDto[]>(`/ai/predict/${unit.id}`);
      setPredictions(extractArray<PredictionResultDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể chạy dự đoán AI.");
    } finally {
      setPredicting(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard/units" className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-[#1464f4]">
          <ArrowLeft className="w-4 h-4" /> {lang === "vi" ? "Quay lại kho xe" : "Back to Fleet"}
        </Link>
        {unit && (
          <button type="button" onClick={() => void handlePredict()} disabled={predicting} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer disabled:opacity-60">
            <Sparkles className="w-4 h-4" /> {predicting ? "..." : lang === "vi" ? "Dự đoán lỗi AI" : "Run AI Prediction"}
          </button>
        )}
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadUnit()} />}

      {unit && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-5">
            <div className="relative w-full aspect-[16/9] max-h-[420px] bg-slate-100 dark:bg-[#262626] rounded-xl overflow-hidden">
              <Image
                src={resolveCarImage(unit.image || unit.heroImageUrl, unit.brand || unit.make, unit.modelName || unit.model)}
                alt={unit.modelName || unit.model || unit.vin}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 58vw"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = "1";
                    img.src = "/cars/vf8.jpg";
                  }
                }}
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-sky-700 dark:text-[#38bdf8]">{unit.brand || unit.make} • {unit.carType || "SUV"}</p>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{unit.modelName || unit.model}</h2>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400">VIN: {unit.vin} • {unit.licensePlate || "—"}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333]">
                <BatteryCharging className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1" />
                <p className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Pin" : "Battery"}</p>
                <p className="font-bold text-slate-900 dark:text-white">{unit.batteryFuel || `${unit.batteryFuelPercent ?? 90}%`}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333]">
                <Gauge className="w-4 h-4 text-sky-600 dark:text-sky-400 mb-1" />
                <p className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Số km" : "Mileage"}</p>
                <p className="font-bold text-slate-900 dark:text-white">{(unit.mileage ?? 0).toLocaleString()} km</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333]">
                <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mb-1" />
                <p className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Giá thuê" : "Daily Rate"}</p>
                <p className="font-bold text-slate-900 dark:text-white">{formatVND(Number(unit.priceValue ?? 0), lang)}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Dự đoán hư hỏng linh kiện (AI)" : "AI Failure Prediction"}</h3>
            {predictions.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === "vi" ? "Nhấn “Dự đoán lỗi AI” để phân tích rủi ro dựa trên lịch sử bảo hành và số km." : "Click Run AI Prediction to analyze risk."}
              </p>
            ) : (
              <div className="space-y-3">
                {predictions.map((p, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333] space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                      <span>{p.partName || `Part #${idx + 1}`}</span>
                      <span className="text-amber-700 dark:text-amber-400">{p.severity || `${Math.round((p.riskScore ?? p.probability ?? 0) * 100)}%`}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">{p.recommendation || p.reason || "—"}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
