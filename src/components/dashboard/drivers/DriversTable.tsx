"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpDown } from "lucide-react";
import { DriverModel } from "@/domain/models";
import { useLanguage } from "@/components/language-provider";

interface DriversTableProps {
  drivers: DriverModel[];
  selectedDriverId: string;
  onSelectDriver: (driver: DriverModel) => void;
}

export function DriversTable({
  drivers,
  selectedDriverId,
  onSelectDriver,
}: DriversTableProps) {
  const { lang, t } = useLanguage();

  if (drivers.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1f1f1f] p-12 rounded-2xl border border-slate-200 dark:border-[#333333] text-center space-y-2">
        <p className="text-sm font-bold text-slate-900 dark:text-white">No drivers found</p>
        <p className="text-xs text-slate-600 dark:text-slate-400">Try adjusting your search query or filter.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1f1f1f] rounded-2xl border border-slate-200 dark:border-[#333333] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[700px]">
          <thead>
            <tr
              className="border-b border-slate-200 dark:border-[#333333] bg-slate-50 dark:bg-[#262626] text-slate-900 dark:text-white font-black uppercase tracking-wider text-[11px]"
            >
              <th className="py-3.5 px-4 pl-6">
                <div className="flex items-center gap-1.5 cursor-pointer">
                  <span>{t("bookings.driver")}</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8]" />
                </div>
              </th>
              <th className="py-3.5 px-4">
                <div className="flex items-center gap-1.5 cursor-pointer">
                  <span>Email</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8]" />
                </div>
              </th>
              <th className="py-3.5 px-4">
                <div className="flex items-center gap-1.5 cursor-pointer">
                  <span>{lang === "vi" ? "Số điện thoại" : "Phone No."}</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8]" />
                </div>
              </th>
              <th className="py-3.5 px-4">
                <div className="flex items-center gap-1.5 cursor-pointer">
                  <span>{lang === "vi" ? "Giờ làm việc" : "Work Hours"}</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-700 dark:text-[#38bdf8]" />
                </div>
              </th>
              <th className="py-3.5 px-4 text-center">{t("common.status")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#2a2a2a] font-medium text-slate-700 dark:text-slate-200">
            {drivers.map((driver) => {
              const isSelected = driver.id === selectedDriverId;

              return (
                <tr
                  key={driver.id}
                  onClick={() => onSelectDriver(driver)}
                  className={`hover:bg-slate-50 dark:hover:bg-[#262626] transition-colors cursor-pointer ${
                    isSelected ? "bg-slate-50 dark:bg-[#262626]/80 ring-1 ring-[#38bdf8]/40" : ""
                  }`}
                >
                  <td className="py-3.5 px-4 pl-6 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden relative border border-slate-300 dark:border-[#3a3a3a]">
                        <Image
                          src={driver.avatar}
                          alt={driver.name}
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-tight">{driver.name}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">{driver.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                    {driver.email}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                    {driver.phone}
                  </td>
                  <td className="py-3.5 px-4 text-slate-900 dark:text-white font-bold whitespace-nowrap">
                    {driver.workHours} {lang === "vi" ? "Giờ" : "Hours"}
                  </td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        driver.status === "On Duty"
                          ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40"
                          : driver.status === "Sick Leave"
                          ? "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40"
                          : "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40"
                      }`}
                    >
                      {driver.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
