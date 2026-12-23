"use client";

import React from "react";

export function LoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1f1f1f] p-5 space-y-3 animate-pulse">
      <div className="h-4 w-40 rounded-lg bg-slate-200 dark:bg-[#2a2a2a]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-10 w-full rounded-xl bg-slate-100 dark:bg-[#262626]"
        />
      ))}
    </div>
  );
}
