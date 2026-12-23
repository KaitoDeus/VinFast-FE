"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ScrollText, RefreshCw } from "lucide-react";
import { api } from "@/lib/api/client";
import { AuditLogDto } from "@/lib/api/types";
import { extractArray } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function AdminAuditLogsPage() {
  const { lang } = useLanguage();
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<unknown>("/audit/logs?page=0&size=50");
      setLogs(extractArray<AuditLogDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải nhật ký hệ thống.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadLogs(); }, 0);
    return () => clearTimeout(t);
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center"><ScrollText className="w-5 h-5" /></div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{lang === "vi" ? "Nhật ký Kiểm toán (Audit Logs)" : "System Audit Logs"}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{lang === "vi" ? "Theo dõi mọi thao tác thay đổi dữ liệu nhạy cảm trên hệ thống." : "Track all audited mutations across the platform."}</p>
          </div>
        </div>
        <button type="button" onClick={() => void loadLogs()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /> {lang === "vi" ? "Làm mới" : "Refresh"}</button>
      </div>

      {error && <ApiErrorBanner message={error} onRetry={() => void loadLogs()} />}

      {loading ? <LoadingSkeleton rows={6} /> : (
        <div className="bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead className="bg-slate-50 dark:bg-[#262626] border-b border-slate-200 dark:border-[#333333] text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Thời gian" : "Time"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tài khoản" : "User"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Hành động" : "Action"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Tài nguyên" : "Resource"}</th>
                <th className="py-3 px-4 font-semibold">{lang === "vi" ? "Chi tiết" : "Details"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">{l.createdAt?.replace("T", " ").slice(0, 19) || "—"}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{l.username}</td>
                  <td className="py-3 px-4 font-semibold text-sky-700 dark:text-[#38bdf8]">{l.action}</td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{l.resourceType} #{l.resourceId ?? "—"}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-md truncate">{l.details || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
