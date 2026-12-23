"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CircleDollarSign,
  Calendar,
  Car,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  Clock,
} from "lucide-react";
import { api } from "@/lib/api/client";
import {
  BookingDto,
  CalendarEventDto,
  FinancialOverviewDto,
  VehicleDto,
} from "@/lib/api/types";
import { extractArray, formatShortVND, formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { ApiErrorBanner } from "./common/ApiErrorBanner";
import { LoadingSkeleton } from "./common/LoadingSkeleton";

interface DashboardStatsPayload {
  stats?: Record<string, number>;
  claimStats?: Record<string, number>;
  campaignStats?: Record<string, number>;
  vehicleStats?: Record<string, number>;
}

export function DashboardOverviewClient() {
  const { lang } = useLanguage();
  const { hasRole } = useAuth();
  const canViewFinance = hasRole("ADMIN", "SUPER_ADMIN", "FINANCE_OFFICER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashStats, setDashStats] = useState<DashboardStatsPayload | null>(null);
  const [financial, setFinancial] = useState<FinancialOverviewDto | null>(null);
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [events, setEvents] = useState<CalendarEventDto[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dRes, fRes, bRes, vRes, eRes] = await Promise.allSettled([
        api.get<DashboardStatsPayload>("/dashboard"),
        canViewFinance ? api.get<FinancialOverviewDto>("/financials/overview") : Promise.resolve(null),
        api.get<unknown>("/bookings?page=0&size=8"),
        api.get<unknown>("/vehicles?page=0&size=20"),
        api.get<CalendarEventDto[]>("/calendar/events"),
      ]);

      const failures: string[] = [];
      if (dRes.status === "fulfilled") setDashStats(dRes.value);
      else failures.push("Dashboard");

      if (fRes.status === "fulfilled" && fRes.value) setFinancial(fRes.value);

      if (bRes.status === "fulfilled") setBookings(extractArray<BookingDto>(bRes.value, ["bookings"]));
      else failures.push("Bookings");

      if (vRes.status === "fulfilled") setVehicles(extractArray<VehicleDto>(vRes.value, ["vehicles"]));
      else failures.push("Vehicles");

      if (eRes.status === "fulfilled") setEvents(extractArray<CalendarEventDto>(eRes.value));

      if (failures.length === 3) {
        setError(
          lang === "vi"
            ? "Không thể kết nối máy chủ VinFast-BE (http://localhost:8080). Vui lòng kiểm tra backend và thử lại."
            : "Cannot reach VinFast-BE (http://localhost:8080). Please verify the backend and retry."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu tổng quan.");
    } finally {
      setLoading(false);
    }
  }, [lang, canViewFinance]);

  useEffect(() => {
    const t = setTimeout(() => { void loadAll(); }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const totalVehicles =
    dashStats?.stats?.totalVehicles ?? vehicles.length;
  const totalClaims =
    dashStats?.stats?.totalClaims ?? 0;
  const activeCampaigns =
    dashStats?.stats?.activeCampaigns ?? 0;
  const availableVehicles =
    vehicles.filter((v) => (v.status || "").toUpperCase() === "AVAILABLE" || (v.status || "").toUpperCase() === "ACTIVE").length;

  const monthlyPoints = financial?.monthlyRevenueChart || [];
  const maxRev = Math.max(1, ...monthlyPoints.map((p) => Math.max(p.revenue || 0, p.expenses || 0)));

  const statusCounts = bookings.reduce<Record<string, number>>((acc, b) => {
    const key = (b.status || "OTHER").toUpperCase();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const typeCounts = vehicles.reduce<Record<string, number>>((acc, v) => {
    const key = v.carType || v.make || v.brand || "EV";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const cards = [
    ...(canViewFinance
      ? [
          {
            title: lang === "vi" ? "Tổng doanh thu" : "Total Revenue",
            value: financial ? formatShortVND(financial.totalRevenueValue, lang) : formatShortVND(0, lang),
            sub: financial ? formatVND(financial.netProfitValue, lang) + (lang === "vi" ? " lợi nhuận" : " net") : "—",
            icon: CircleDollarSign,
            tone: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/40",
          },
        ]
      : [
          {
            title: lang === "vi" ? "Sự kiện lịch" : "Scheduled Events",
            value: String(events.length),
            sub: lang === "vi" ? "Lịch biểu & bảo dưỡng" : "Calendar & maintenance",
            icon: CircleDollarSign,
            tone: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/40",
          },
        ]),
    {
      title: lang === "vi" ? "Đơn đặt xe" : "Bookings",
      value: String(bookings.length),
      sub: lang === "vi" ? "Từ PostgreSQL" : "Live from DB",
      icon: Calendar,
      tone: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-400 dark:border-sky-800/40",
    },
    {
      title: lang === "vi" ? "Đội xe quản lý" : "Fleet Vehicles",
      value: String(totalVehicles),
      sub: `${availableVehicles} ${lang === "vi" ? "sẵn sàng" : "active"}`,
      icon: Car,
      tone: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800/40",
    },
    {
      title: lang === "vi" ? "Hồ sơ bảo hành" : "Warranty Claims",
      value: String(totalClaims),
      sub: `${activeCampaigns} ${lang === "vi" ? "chiến dịch hoạt động" : "active campaigns"}`,
      icon: ShieldCheck,
      tone: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800/40",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] animate-pulse" />
          ))}
        </div>
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {lang === "vi" ? "Tổng quan vận hành trực tiếp" : "Live Operations Overview"}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === "vi" ? "Dữ liệu đồng bộ thời gian thực từ VinFast-BE (VNĐ)" : "Real-time data synced from VinFast-BE (VND)"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-white dark:bg-[#262626] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#333333] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{lang === "vi" ? "Làm mới" : "Refresh"}</span>
        </button>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadAll()} retryLabel={lang === "vi" ? "Thử lại" : "Retry"} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white dark:bg-[#1f1f1f] p-5 rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${card.tone}`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">{card.title}</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">{card.value}</p>
              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-8 space-y-6">
          {/* 12-Month Real Revenue vs Expenses Chart */}
          <div className="bg-white dark:bg-[#1f1f1f] p-6 rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === "vi" ? "Doanh thu & Chi phí 12 tháng (VNĐ)" : "12-Month Revenue & Expenses (VND)"}
              </h3>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {financial ? financial.totalRevenue : "0 ₫"}
              </span>
            </div>
            {monthlyPoints.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400 py-8 text-center">
                {lang === "vi" ? "Chưa có dữ liệu hóa đơn/chi phí." : "No invoice or expense records yet."}
              </p>
            ) : (
              <div className="grid grid-cols-12 gap-1.5 items-end h-[180px] pt-4 border-b border-slate-200 dark:border-[#333333]">
                {monthlyPoints.map((pt) => {
                  const revH = Math.max(4, Math.round(((pt.revenue || 0) / maxRev) * 140));
                  const expH = Math.max(4, Math.round(((pt.expenses || 0) / maxRev) * 140));
                  return (
                    <div key={pt.month} className="flex flex-col items-center justify-end gap-1 h-full">
                      <div className="flex items-end gap-0.5 w-full justify-center">
                        <div
                          title={`Rev: ${formatVND(pt.revenue, lang)}`}
                          style={{ height: `${revH}px` }}
                          className="w-2.5 sm:w-3 rounded-t bg-[#1464f4]"
                        />
                        <div
                          title={`Exp: ${formatVND(pt.expenses, lang)}`}
                          style={{ height: `${expH}px` }}
                          className="w-2.5 sm:w-3 rounded-t bg-rose-500"
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                        {pt.month.slice(0, 2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#1464f4]" /> {lang === "vi" ? "Doanh thu" : "Revenue"}</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500" /> {lang === "vi" ? "Chi phí" : "Expenses"}</span>
            </div>
          </div>

          {/* Recent Bookings Table */}
          <div className="bg-white dark:bg-[#1f1f1f] rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm overflow-hidden">
            <div className="p-5 flex items-center justify-between border-b border-slate-200 dark:border-[#333333]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === "vi" ? "Đơn đặt xe gần đây" : "Recent Bookings"}
              </h3>
              <Link href="/dashboard/bookings" className="text-xs font-bold text-[#1464f4] dark:text-[#38bdf8] inline-flex items-center gap-1 hover:underline">
                {lang === "vi" ? "Xem tất cả" : "View all"} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead className="bg-slate-50 dark:bg-[#262626] text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-[#333333]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Mã đơn" : "Code"}</th>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Khách hàng" : "Client"}</th>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Xe" : "Vehicle"}</th>
                    <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Giá trị" : "Amount"}</th>
                    <th className="py-3 px-4 font-semibold text-right">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                  {bookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-600 dark:text-slate-400">
                        {lang === "vi" ? "Chưa có đơn đặt xe nào trong DB." : "No bookings in database yet."}
                      </td>
                    </tr>
                  ) : (
                    bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-[#262626]">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{b.id}</td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{b.clientName}</td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{b.carModel}</td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{formatVND(b.totalAmount, lang)}</td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/40">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-span-12 xl:col-span-4 space-y-6">
          {/* Vehicle Type Breakdown */}
          <div className="bg-white dark:bg-[#1f1f1f] p-5 rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Phân bố loại xe" : "Fleet Distribution"}
            </h3>
            {Object.keys(typeCounts).length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === "vi" ? "Chưa có dữ liệu xe." : "No vehicle records."}
              </p>
            ) : (
              Object.entries(typeCounts).map(([type, count]) => {
                const pct = vehicles.length ? Math.round((count / vehicles.length) * 100) : 0;
                return (
                  <div key={type} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-200">{type}</span>
                      <span className="text-slate-900 dark:text-white">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#2a2a2a] overflow-hidden">
                      <div className="h-full bg-[#1464f4] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Booking Status Summary */}
          <div className="bg-white dark:bg-[#1f1f1f] p-5 rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "vi" ? "Trạng thái đơn đặt" : "Booking Status"}
            </h3>
            {Object.keys(statusCounts).length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">—</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(statusCounts).map(([st, cnt]) => (
                  <div key={st} className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{st}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-[#2a2a2a] font-bold text-slate-900 dark:text-white">
                      {cnt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Calendar Events */}
          <div className="bg-white dark:bg-[#1f1f1f] p-5 rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === "vi" ? "Lịch sắp tới" : "Upcoming Events"}
              </h3>
              <Link href="/dashboard/calendar" className="text-[11px] font-bold text-[#1464f4] dark:text-[#38bdf8] hover:underline">
                {lang === "vi" ? "Mở lịch" : "Open"}
              </Link>
            </div>
            {events.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === "vi" ? "Chưa có sự kiện nào." : "No events scheduled."}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {events.slice(0, 4).map((ev) => (
                  <div key={ev.id} className="py-2.5 flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{ev.title}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">{ev.startDate} • {ev.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
