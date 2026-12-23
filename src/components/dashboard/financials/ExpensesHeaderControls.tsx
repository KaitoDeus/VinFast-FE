"use client";

import React from "react";
import { Search, Download, Calendar, ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

interface ExpensesHeaderControlsProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: string;
  onStatusFilterChange: (st: string) => void;
  onDownloadClick: () => void;
}

export function ExpensesHeaderControls({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onDownloadClick,
}: ExpensesHeaderControlsProps) {
  const { lang, t } = useLanguage();

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
        {lang === "vi" ? "Giao dịch chi phí gần đây" : "Recent Transactions"}
      </h3>

      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        {/* Search Input */}
        <div className="relative flex-1 sm:w-[240px]">
          <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t("financials.searchExpense")}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-[#2a2a2a] border border-slate-300 dark:border-[#3a3a3a] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#38bdf8]"
          />
        </div>

        {/* Status Dropdown */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="pl-3.5 pr-8 py-2.5 text-xs font-extrabold rounded-xl border border-slate-300 dark:border-[#3a3a3a] bg-slate-100 dark:bg-[#2a2a2a] text-slate-900 dark:text-white outline-none appearance-none cursor-pointer shadow-2xs"
          >
            <option value="">{t("common.status")}: {t("common.all")}</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Date Selector Dropdown Pill */}
        <div
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#3a3a3a] bg-slate-100 dark:bg-[#2a2a2a] text-slate-900 dark:text-white text-xs font-extrabold shadow-2xs cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8]" />
          <span>1 - 20 August 2028</span>
          <ChevronDown className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8]" />
        </div>

        {/* Download Red CTA Button */}
        <button
          onClick={onDownloadClick}
          className="inline-flex items-center gap-1.5 bg-[#be123c] hover:bg-[#9f1239] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{lang === "vi" ? "Tải xuống" : "Download"}</span>
        </button>
      </div>
    </div>
  );
}
