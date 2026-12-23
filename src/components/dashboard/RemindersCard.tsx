"use client";

import React from "react";
import { Plus, AlertCircle } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

export function RemindersCard() {
  const { t } = useLanguage();

  const reminders = [
    {
      title: t("overview.reminder1"),
      date: "2028-08-10",
    },
    {
      title: t("overview.reminder2"),
      date: "2028-08-12",
    },
    {
      title: t("overview.reminder3"),
      date: "2028-08-15",
    },
  ];

  return (
    <div className="bg-white dark:bg-[#1f1f1f] p-6 rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm space-y-4 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">{t("overview.reminders")}</h3>
        <button
          onClick={() => alert("Add reminder dialog")}
          className="p-1.5 rounded-xl bg-sky-50 dark:bg-[#2a2a2a] text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-[#3a3a3a] hover:bg-sky-100 dark:hover:bg-[#333333] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-[#333333]">
        {reminders.map((item, index) => (
          <div
            key={index}
            className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5"
          >
            <div className="w-9 h-9 rounded-full bg-rose-50 dark:bg-[#2a2a2a] text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4 stroke-[2.25]" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">{item.title}</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 dark:text-slate-400 font-medium">{item.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
