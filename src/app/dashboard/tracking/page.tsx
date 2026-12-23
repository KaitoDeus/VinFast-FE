"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { RefreshCw, Search, Activity, Zap, Wifi, WifiOff, Play, Square } from "lucide-react";

const LiveFleetMap = dynamic(() => import("@/components/dashboard/LiveFleetMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center text-xs text-slate-600 dark:text-slate-400">Đang tải bản đồ Leaflet...</div>,
});
import { api } from "@/lib/api/client";
import { subscribeTopic } from "@/lib/api/stomp";
import { ChargingStationDto, TelemetryVehicleDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function TrackingPage() {
  const { lang } = useLanguage();
  const [vehicles, setVehicles] = useState<TelemetryVehicleDto[]>([]);
  const [stations, setStations] = useState<ChargingStationDto[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [trails, setTrails] = useState<Record<string, Array<[number, number]>>>({});
  const [simulating, setSimulating] = useState(false);
  const simStepRef = useRef(0);
  const [search, setSearch] = useState("");
  const [wsLive, setWsLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const appendTrail = useCallback((id: string, coords?: number[]) => {
    if (!coords || coords.length < 2) return;
    const pt: [number, number] = [coords[0], coords[1]];
    setTrails((prev) => {
      const existing = prev[id] || [];
      const last = existing[existing.length - 1];
      if (last && last[0] === pt[0] && last[1] === pt[1]) return prev;
      return { ...prev, [id]: [...existing.slice(-29), pt] };
    });
  }, []);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [vRes, sRes] = await Promise.all([
        api.get<TelemetryVehicleDto[]>("/tracking/vehicles"),
        api.get<ChargingStationDto[]>("/tracking/charging-stations"),
      ]);
      const vList = extractArray<TelemetryVehicleDto>(vRes);
      setVehicles(vList);
      setStations(extractArray<ChargingStationDto>(sRes));
      const initialTrails: Record<string, Array<[number, number]>> = {};
      for (const v of vList) {
        if (v.coordinates?.length === 2) {
          initialTrails[v.id] = [[v.coordinates[0], v.coordinates[1]]];
        }
      }
      setTrails((prev) => (Object.keys(prev).length === 0 ? initialTrails : prev));
      setSelectedId((prev) => prev || vList[0]?.id || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu GPS.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadSnapshot(); }, 0);
    const unsub = subscribeTopic("/topic/telemetry/fleet", (msg) => {
      setWsLive(true);
      try {
        const update = JSON.parse(msg.body) as TelemetryVehicleDto;
        appendTrail(update.id, update.coordinates);
        setVehicles((prev) => {
          const exists = prev.some((v) => v.id === update.id);
          return exists ? prev.map((v) => (v.id === update.id ? update : v)) : [update, ...prev];
        });
      } catch {
        // ignore malformed telemetry frames
      }
    });
    return () => {
      clearTimeout(t);
      unsub();
    };
  }, [loadSnapshot, appendTrail]);

  useEffect(() => {
    if (!simulating || !selectedId) return;
    const interval = setInterval(() => {
      simStepRef.current += 1;
      const angle = simStepRef.current * 0.45;
      const dLat = Math.sin(angle) * 0.0022;
      const dLng = Math.cos(angle) * 0.0026;
      setVehicles((prev) =>
        prev.map((v) => {
          if (v.id !== selectedId || !v.coordinates || v.coordinates.length < 2) return v;
          const nextCoords: [number, number] = [
            Number((v.coordinates[0] + dLat).toFixed(6)),
            Number((v.coordinates[1] + dLng).toFixed(6)),
          ];
          appendTrail(v.id, nextCoords);
          const nextSpeed = 38 + Math.round(Math.abs(Math.sin(angle)) * 27);
          return {
            ...v,
            coordinates: nextCoords,
            speed: `${nextSpeed} km/h`,
            speedKmh: nextSpeed,
            status: "Moving (Demo)",
          };
        })
      );
    }, 1200);
    return () => clearInterval(interval);
  }, [simulating, selectedId, appendTrail]);

  const filtered = vehicles.filter(
    (v) =>
      !search.trim() ||
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.plateNumber?.toLowerCase().includes(search.toLowerCase()) ||
      v.id?.toLowerCase().includes(search.toLowerCase())
  );

  const selected = filtered.find((v) => v.id === selectedId) || filtered[0] || null;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Định vị GPS & Trạm sạc V-GREEN" : "Live GPS & V-GREEN Stations"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              {wsLive ? <><Wifi className="w-3.5 h-3.5 text-emerald-600" /> {lang === "vi" ? "Đang kết nối trực tuyến" : "Live tracking"}</> : <><WifiOff className="w-3.5 h-3.5" /> {lang === "vi" ? "Chế độ đồng bộ định kỳ" : "Snapshot mode"}</>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulating((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              simulating
                ? "bg-[#be123c] hover:bg-[#9f1239] text-white"
                : "bg-[#1464f4] hover:bg-[#0f52cc] text-white"
            }`}
          >
            {simulating ? (
              <>
                <Square className="w-3.5 h-3.5" /> {lang === "vi" ? "Dừng giả lập" : "Stop Sim"}
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> {lang === "vi" ? "Giả lập xe chạy" : "Simulate Route"}
              </>
            )}
          </button>
          <button type="button" onClick={() => void loadSnapshot()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> {lang === "vi" ? "Làm mới" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadSnapshot()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === "vi" ? "Tìm xe, biển số..." : "Search vehicle..."} className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
              <div className="space-y-2 max-h-[340px] overflow-y-auto">
                {filtered.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      selected?.id === v.id
                        ? "bg-sky-50 border-sky-300 dark:bg-sky-950/40 dark:border-sky-700/50"
                        : "bg-slate-50 border-slate-200 dark:bg-[#262626] dark:border-[#333333]"
                    }`}
                  >
                    <div className="flex justify-between text-xs font-bold text-slate-900 dark:text-white">
                      <span>{v.name}</span>
                      <span>{v.battery || `${v.batteryPercent ?? 0}%`}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{v.plateNumber || v.id} • {v.speed || `${v.speedKmh ?? 0} km/h`} • {v.status || "—"}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {lang === "vi" ? "Trạm sạc V-GREEN" : "V-GREEN Stations"} ({stations.length})
              </h3>
              {stations.map((s) => (
                <div key={s.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333] text-[11px]">
                  <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                  <p className="text-slate-600 dark:text-slate-400">{s.portsAvailable || `${s.availablePorts}/${s.totalPorts}`} • {s.power || `${s.powerKw} kW`}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {selected && (
              <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div><span className="text-slate-600 dark:text-slate-400 block">{lang === "vi" ? "Xe" : "Vehicle"}</span><strong className="text-slate-900 dark:text-white">{selected.name}</strong></div>
                <div><span className="text-slate-600 dark:text-slate-400 block">{lang === "vi" ? "Tốc độ" : "Speed"}</span><strong className="text-slate-900 dark:text-white">{selected.speed || `${selected.speedKmh ?? 0} km/h`}</strong></div>
                <div><span className="text-slate-600 dark:text-slate-400 block">{lang === "vi" ? "Pin" : "Battery"}</span><strong className="text-emerald-700 dark:text-emerald-400">{selected.battery || `${selected.batteryPercent ?? 0}%`}</strong></div>
                <div><span className="text-slate-600 dark:text-slate-400 block">{lang === "vi" ? "Động cơ" : "Engine"}</span><strong className="text-slate-900 dark:text-white">{selected.engine || "ON"}</strong></div>
              </div>
            )}
            <div className="w-full h-[460px] rounded-2xl overflow-hidden border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1f1f1f] relative z-0">
              <LiveFleetMap
                vehicles={filtered}
                stations={stations}
                selectedId={selected?.id || ""}
                trails={trails}
                onSelectVehicle={setSelectedId}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
