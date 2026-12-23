"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Search,
  CalendarPlus,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  Sun,
  Moon,
  CreditCard,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { formatVND, resolveCarImage } from "@/lib/format";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/components/language-provider";

interface WarrantyLookupData {
  vehicle: {
    vin: string;
    brand: string;
    model: string;
    carType: string;
    year?: number;
    color?: string;
    licensePlate?: string;
    mileage?: number;
    warrantyStartDate?: string;
    warrantyEndDate?: string;
    underWarranty?: boolean;
    heroImageUrl?: string;
  };
  policies: Array<{ id: number; name: string; coverageType: string; durationMonths: number; mileageLimit: number; description: string }>;
  claims: Array<{ claimNumber: string; status: string; serviceCenter: string; failureDescription: string; totalCost: number; submittedAt: string; completedAt: string }>;
}

interface PreOrderLookupData {
  preorderCode: string;
  numericId: number;
  fullName: string;
  scooterModel: string;
  color: string;
  depositAmount: number;
  status: string;
  createdAt: string;
}

export default function CustomerPortalPage() {
  const { theme, toggleTheme } = useTheme();
  const { lang } = useLanguage();
  const router = useRouter();
  const [tab, setTab] = useState<"warranty" | "appointment" | "preorder">("warranty");

  const [vin, setVin] = useState("VF8E3400123456789");
  const [lookup, setLookup] = useState<WarrantyLookupData | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [apptVin, setApptVin] = useState("VF8E3400123456789");
  const [serviceCenter, setServiceCenter] = useState("SC-HANOI-01");
  const [apptDate, setApptDate] = useState(() => new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16));
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [apptSuccess, setApptSuccess] = useState<string | null>(null);

  const [poCode, setPoCode] = useState("");
  const [poEmail, setPoEmail] = useState("");
  const [poData, setPoData] = useState<PreOrderLookupData | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupLoading(true);
    setError(null);
    setLookup(null);
    try {
      const data = await api.get<WarrantyLookupData>(
        `/portal/warranty-lookup?vin=${encodeURIComponent(vin.trim().toUpperCase())}`,
        { skipAuth: true }
      );
      setLookup(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tìm thấy thông tin bảo hành cho số VIN này.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleBookAppt = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setApptSuccess(null);
    try {
      const res = await api.post<{ id: number; appointmentDate: string }>(
        "/portal/appointments",
        {
          vin: apptVin.trim().toUpperCase(),
          serviceCenter,
          appointmentDate: `${apptDate}:00`,
          contactPhone: contactPhone.trim(),
          notes: notes.trim(),
        },
        { skipAuth: true }
      );
      setApptSuccess(
        lang === "vi"
          ? `Đã đặt lịch #${res.id} tại ${serviceCenter} (${res.appointmentDate.replace("T", " ").slice(0, 16)}).`
          : `Appointment #${res.id} booked at ${serviceCenter}.`
      );
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đặt lịch bảo dưỡng.");
    }
  };

  const handleLookupPreOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPoData(null);
    try {
      const data = await api.get<PreOrderLookupData>(
        `/portal/preorder-lookup?code=${encodeURIComponent(poCode.trim().toUpperCase())}&email=${encodeURIComponent(poEmail.trim())}`,
        { skipAuth: true }
      );
      setPoData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tìm thấy đơn đặt cọc.");
    }
  };

  const handlePayDeposit = async (gateway: "VNPAY" | "MOMO" | "STRIPE") => {
    if (!poData) return;
    setError(null);
    try {
      const txn = await api.post<{ paymentUrl?: string; txnRef: string }>(
        "/payments/preorder-checkout",
        { gateway, preorderCode: poData.preorderCode, email: poEmail.trim() },
        { skipAuth: true }
      );
      if (txn?.paymentUrl?.includes("/payments/sandbox-checkout")) {
        router.push(`/payments/sandbox-checkout?txnRef=${encodeURIComponent(txn.txnRef)}`);
      } else if (txn?.paymentUrl) {
        window.location.assign(txn.paymentUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể khởi tạo thanh toán cọc.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] dark:bg-[#121212] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-[#2a2a2a] bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/VinFast-logo-2026.webp"
              alt="VinFast"
              width={130}
              height={32}
              style={{ filter: theme === "dark" ? "brightness(0) invert(1)" : "brightness(0)" }}
              className="h-6 w-auto object-contain"
            />
            <span className="hidden sm:inline text-xs font-bold text-slate-600 dark:text-slate-400 border-l border-slate-300 dark:border-[#333] pl-3">
              {lang === "vi" ? "Cổng Khách Hàng" : "Customer Portal"}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="p-2 rounded-xl border border-slate-200 dark:border-[#333] cursor-pointer">
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
            <Link href="/" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#333] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#2a2a2a]">
              <ArrowLeft className="w-3.5 h-3.5" /> {lang === "vi" ? "Trang chủ" : "Home"}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {lang === "vi" ? "Tra cứu Bảo hành & Dịch vụ VinFast" : "VinFast Warranty & Service Portal"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === "vi" ? "Chủ xe tự tra cứu hạn bảo hành, tiến độ claim theo VIN, đặt lịch bảo dưỡng và thanh toán tiền cọc." : "Look up warranty coverage by VIN, track claim status, book maintenance, and pay deposits."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "warranty" as const, icon: ShieldCheck, label: lang === "vi" ? "Tra cứu bảo hành (VIN)" : "Warranty Lookup" },
            { id: "appointment" as const, icon: CalendarPlus, label: lang === "vi" ? "Đặt lịch bảo dưỡng" : "Book Maintenance" },
            { id: "preorder" as const, icon: ShoppingBag, label: lang === "vi" ? "Tra cứu đơn đặt cọc" : "Pre-Order Status" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => { setTab(item.id); setError(null); }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                tab === item.id
                  ? "bg-[#1464f4] text-white border-[#1464f4]"
                  : "bg-white dark:bg-[#1f1f1f] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#333]"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-700/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        {tab === "warranty" && (
          <div className="space-y-6">
            <form onSubmit={handleLookup} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl p-5 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                  placeholder="VD: VF8E3400123456789"
                  className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white"
                />
              </div>
              <button type="submit" disabled={lookupLoading} className="px-6 py-2.5 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer disabled:opacity-60">
                {lookupLoading ? "..." : lang === "vi" ? "Tra cứu ngay" : "Lookup"}
              </button>
            </form>

            {lookup && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl overflow-hidden">
                  <div className="relative h-48 bg-slate-100 dark:bg-[#262626]">
                    <Image
                      src={resolveCarImage(lookup.vehicle.heroImageUrl, lookup.vehicle.brand, lookup.vehicle.model)}
                      alt={lookup.vehicle.model}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{lookup.vehicle.brand} • {lookup.vehicle.carType}</p>
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{lookup.vehicle.model}</h2>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${lookup.vehicle.underWarranty ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40" : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700/40"}`}>
                        {lookup.vehicle.underWarranty ? (lang === "vi" ? "Còn bảo hành" : "Covered") : (lang === "vi" ? "Hết bảo hành" : "Expired")}
                      </span>
                    </div>
                    <p className="font-mono text-slate-600 dark:text-slate-400">VIN: {lookup.vehicle.vin}{lookup.vehicle.licensePlate ? ` • ${lookup.vehicle.licensePlate}` : ""}</p>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-[#2a2a2a]">
                      <div><p className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Số km" : "Mileage"}</p><p className="font-bold">{(lookup.vehicle.mileage ?? 0).toLocaleString()} km</p></div>
                      <div><p className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Hạn bảo hành" : "Warranty Until"}</p><p className="font-bold">{lookup.vehicle.warrantyEndDate || "—"}</p></div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tiến độ yêu cầu bảo hành (Claims)" : "Warranty Claim History"}</h3>
                    {lookup.claims.length === 0 ? (
                      <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Chưa có yêu cầu bảo hành nào." : "No warranty claims found."}</p>
                    ) : (
                      <div className="space-y-2.5">
                        {lookup.claims.map((c) => (
                          <div key={c.claimNumber} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333] text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-slate-900 dark:text-white">{c.claimNumber}</span>
                              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/40 text-[11px] font-bold">{c.status}</span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300">{c.failureDescription}</p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400">{c.serviceCenter} • {formatVND(Number(c.totalCost || 0), lang)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Gói chính sách áp dụng" : "Applicable Policies"}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {lookup.policies.map((p) => (
                        <div key={p.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333]">
                          <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">{p.durationMonths} {lang === "vi" ? "tháng" : "mo"} • {(p.mileageLimit || 0).toLocaleString()} km</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "appointment" && (
          <form onSubmit={handleBookAppt} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl p-6 space-y-4 max-w-2xl">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Đăng ký lịch bảo dưỡng / kiểm tra pin" : "Schedule Maintenance"}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">VIN</span>
                <input required value={apptVin} onChange={(e) => setApptVin(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] font-mono text-slate-900 dark:text-white" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Trung tâm dịch vụ" : "Service Center"}</span>
                <select value={serviceCenter} onChange={(e) => setServiceCenter(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white">
                  <option value="SC-HANOI-01">SC-HANOI-01 (Hà Nội)</option>
                  <option value="SC-HCMC-01">SC-HCMC-01 (TP.HCM)</option>
                  <option value="SC-DANANG-01">SC-DANANG-01 (Đà Nẵng)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Thời gian mong muốn" : "Preferred Date/Time"}</span>
                <input type="datetime-local" required value={apptDate} onChange={(e) => setApptDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Số điện thoại liên hệ" : "Phone"}</span>
                <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="09xx..." className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{lang === "vi" ? "Mô tả tình trạng xe" : "Notes"}</span>
                <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={lang === "vi" ? "Bảo dưỡng định kỳ, kiểm tra hệ thống sạc..." : "Routine check..."} className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </label>
            </div>
            {apptSuccess && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> {apptSuccess}
              </p>
            )}
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold cursor-pointer">
              {lang === "vi" ? "Xác nhận đặt lịch" : "Book Appointment"}
            </button>
          </form>
        )}

        {tab === "preorder" && (
          <div className="space-y-4 max-w-2xl">
            <form onSubmit={handleLookupPreOrder} className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl p-6 space-y-3 text-xs">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Tra cứu & Thanh toán tiền cọc B2C" : "Pre-Order Lookup & Deposit"}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={poCode} onChange={(e) => setPoCode(e.target.value)} placeholder="Mã đơn (VD: PO-2028-0001)" className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] font-mono text-slate-900 dark:text-white" />
                <input type="email" required value={poEmail} onChange={(e) => setPoEmail(e.target.value)} placeholder="Email đăng ký" className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white font-bold cursor-pointer">
                {lang === "vi" ? "Tra cứu đơn" : "Find Order"}
              </button>
            </form>

            {poData && (
              <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333] rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-base text-slate-900 dark:text-white">{poData.preorderCode}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/40 font-bold">{poData.status}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{poData.fullName} • {poData.scooterModel} ({poData.color})</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">{formatVND(Number(poData.depositAmount || 2000000), lang)}</p>
                {poData.status !== "DEPOSIT_PAID" && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {(["VNPAY", "MOMO", "STRIPE"] as const).map((gw) => (
                      <button key={gw} type="button" onClick={() => void handlePayDeposit(gw)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer">
                        <CreditCard className="w-3.5 h-3.5" /> {lang === "vi" ? `Thanh toán ${gw}` : `Pay with ${gw}`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
