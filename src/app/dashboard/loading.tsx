import React from "react";

export default function DashboardLoading() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Đang tải dữ liệu">
      <div className="h-20 rounded-2xl bg-slate-200/80 dark:bg-[#262626]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="h-28 rounded-2xl bg-slate-200/80 dark:bg-[#262626]" />
        <div className="h-28 rounded-2xl bg-slate-200/80 dark:bg-[#262626]" />
        <div className="h-28 rounded-2xl bg-slate-200/80 dark:bg-[#262626]" />
        <div className="h-28 rounded-2xl bg-slate-200/80 dark:bg-[#262626]" />
      </div>
      <div className="h-72 rounded-2xl bg-slate-200/80 dark:bg-[#262626]" />
    </div>
  );
}
