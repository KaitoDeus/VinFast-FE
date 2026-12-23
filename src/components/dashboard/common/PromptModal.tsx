"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageSquareText, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface PromptModalProps {
  open: boolean;
  title: string;
  description?: string;
  label: string;
  placeholder?: string;
  initialValue?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  requiredMessage?: string;
  multiline?: boolean;
  loading?: boolean;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}

export function PromptModal({
  open,
  title,
  description,
  label,
  placeholder = "",
  initialValue = "",
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  destructive = false,
  requiredMessage = "Vui lòng nhập nội dung bắt buộc.",
  multiline = false,
  loading = false,
  onSubmit,
  onCancel,
}: PromptModalProps) {
  const [value, setValue] = useState(initialValue);
  const [validationError, setValidationError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLFormElement>(null);
  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      setValue(initialValue);
      setValidationError(null);
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, initialValue, onCancel]);

  if (!open) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setValidationError(requiredMessage);
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleFormSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#3a3a3a] bg-white dark:bg-[#1f1f1f] shadow-2xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                destructive
                  ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400"
                  : "bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8]"
              }`}
            >
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
              {description && (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {description}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="p-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#2a2a2a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
            {label}
          </label>
          {multiline ? (
            <textarea
              autoFocus
              rows={3}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={placeholder}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#38bdf8]"
            />
          ) : (
            <input
              autoFocus
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={placeholder}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#38bdf8]"
            />
          )}
          {validationError && (
            <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-400">
              {validationError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#2a2a2a] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#333333] cursor-pointer disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-60 ${
              destructive
                ? "bg-[#be123c] hover:bg-[#9f1239]"
                : "bg-[#1464f4] hover:bg-[#0f52cc]"
            }`}
          >
            {loading ? "..." : confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
