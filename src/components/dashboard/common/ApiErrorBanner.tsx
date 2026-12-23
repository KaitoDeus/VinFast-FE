"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ApiErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ApiErrorBanner({
  message,
  onRetry,
  retryLabel = "Thử lại",
}: ApiErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-300 dark:border-rose-700/50 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 text-xs font-medium text-rose-800 dark:text-rose-200">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}
