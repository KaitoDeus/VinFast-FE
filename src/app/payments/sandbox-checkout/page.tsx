"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldAlert, CheckCircle2, XCircle, ArrowLeft, CreditCard } from "lucide-react";
import { api } from "@/lib/api/client";
import { formatVND } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";

interface SandboxTxn {
  id: number;
  txnRef: string;
  gateway: string;
  targetType: string;
  targetId: number;
  targetCode: string;
  amount: number;
  currency: string;
  status: string;
  gatewayTxnId?: string;
  sandboxMode: boolean;
  signatureValid?: boolean;
  paidAt?: string;
}

function SandboxCheckoutContent() {
  const { lang } = useLanguage();
  const params = useSearchParams();
  const txnRef = params.get("txnRef") || "";

  const [txn, setTxn] = useState<SandboxTxn | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTxn = useCallback(async () => {
    if (!txnRef) {
      setError(lang === "vi" ? "Thiếu mã giao dịch txnRef." : "Missing txnRef parameter.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<SandboxTxn>(`/payments/sandbox/${encodeURIComponent(txnRef)}`, { skipAuth: true });
      setTxn(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải giao dịch sandbox.");
    } finally {
      setLoading(false);
    }
  }, [txnRef, lang]);

  useEffect(() => {
    const t = setTimeout(() => { void loadTxn(); }, 0);
    return () => clearTimeout(t);
  }, [loadTxn]);

  const handleConfirm = async (outcome: "SUCCEEDED" | "FAILED" | "CANCELLED") => {
    setSubmitting(true);
    setError(null);
    try {
      const updated = await api.post<SandboxTxn>(
        "/payments/sandbox/confirm",
        { txnRef, outcome },
        { skipAuth: true }
      );
      setTxn(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xác nhận giao dịch thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] dark:bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1f1f1f] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="rounded-2xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
          <p>
            {lang === "vi"
              ? "Chế độ Sandbox cục bộ (chưa cấu hình Merchant Key thật cho VNPay / MoMo / Stripe). Xác nhận ở đây sẽ ký HMAC-SHA512 nội bộ và cập nhật trạng thái thật trong PostgreSQL."
              : "Local Sandbox Mode (no live merchant keys configured). Actions below execute an HMAC-SHA512 verified settlement inside PostgreSQL."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {lang === "vi" ? "Thanh toán Trực tuyến (Sandbox)" : "Online Payment Checkout (Sandbox)"}
            </h1>
            <p className="text-xs font-mono text-slate-600 dark:text-slate-400">{txnRef || "—"}</p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-700/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">Đang tải giao dịch...</p>
        ) : txn ? (
          <div className="space-y-5">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#262626] border border-slate-200 dark:border-[#333333] p-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Cổng thanh toán" : "Gateway"}</span>
                <span className="font-bold text-slate-900 dark:text-white">{txn.gateway}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Đối tượng" : "Target"}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{txn.targetType} · {txn.targetCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Số tiền" : "Amount"}</span>
                <span className="text-lg font-black text-emerald-700 dark:text-emerald-400">{formatVND(Number(txn.amount), lang)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-[#333333]">
                <span className="text-slate-600 dark:text-slate-400">{lang === "vi" ? "Trạng thái" : "Status"}</span>
                <span className="font-bold text-sky-700 dark:text-[#38bdf8]">{txn.status}</span>
              </div>
              {txn.signatureValid !== undefined && txn.signatureValid !== null && (
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">HMAC-SHA512</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{txn.signatureValid ? "VALID" : "INVALID"}</span>
                </div>
              )}
            </div>

            {txn.status === "PENDING" ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleConfirm("SUCCEEDED")}
                  className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {lang === "vi" ? "Xác nhận thanh toán thành công" : "Simulate Payment Success"}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirm("FAILED")}
                    className="py-2.5 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <XCircle className="w-4 h-4" /> {lang === "vi" ? "Giả lập thất bại" : "Fail"}
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirm("CANCELLED")}
                    className="py-2.5 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {lang === "vi" ? "Hủy giao dịch" : "Cancel"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Link
                  href={txn.targetType === "PREORDER" ? "/dashboard/preorders" : "/dashboard/financials/payments"}
                  className="flex-1 py-2.5 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold text-center"
                >
                  {lang === "vi" ? "Quay lại quản lý" : "Back to Dashboard"}
                </Link>
                <Link
                  href="/portal"
                  className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-[#3a3a3a] text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Portal
                </Link>
              </div>
            )}
          </div>
        ) : null}

        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> {lang === "vi" ? "Về trang chủ" : "Back to Home"}
        </Link>
      </div>
    </div>
  );
}

export default function SandboxCheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f6f9] dark:bg-[#121212]" />}>
      <SandboxCheckoutContent />
    </Suspense>
  );
}
