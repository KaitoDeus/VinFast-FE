import React from "react";
import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1f1f1f] p-8 text-center space-y-5 shadow-sm">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
          <FileQuestion className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-[#38bdf8]">
            404
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Không tìm thấy trang
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1464f4] hover:bg-[#0f52cc] text-white text-xs font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Quay về Tổng quan
        </Link>
      </div>
    </div>
  );
}
