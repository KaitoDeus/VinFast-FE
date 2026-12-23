"use client";

import React, { useEffect, useRef, useState } from "react";
import { Keyboard, X } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface ShortcutsModalProps {
  buttonClassName?: string;
}

export function ShortcutsModal({ buttonClassName = "" }: ShortcutsModalProps) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape" && open) {
        setOpen(false);
        return;
      }
      if (!isEditable && (e.key === "?" || (e.shiftKey && e.key === "/"))) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const shortcuts = [
    {
      keys: "Ctrl + K",
      vi: "Mở tìm kiếm nhanh toàn hệ thống",
      en: "Open global quick search",
    },
    {
      keys: "?",
      vi: "Mở / đóng bảng phím tắt này",
      en: "Toggle this shortcuts dialog",
    },
    {
      keys: "Esc",
      vi: "Đóng hộp thoại hoặc menu đang mở",
      en: "Close active dialog or menu",
    },
    {
      keys: "Tab / Shift + Tab",
      vi: "Di chuyển tiêu điểm trong hộp thoại",
      en: "Move focus inside modal dialogs",
    },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={lang === "vi" ? "Phím tắt bàn phím" : "Keyboard shortcuts"}
        title={lang === "vi" ? "Phím tắt (?)" : "Shortcuts (?)"}
        className={`hidden sm:flex p-2.5 rounded-xl border transition-colors cursor-pointer items-center justify-center shrink-0 ${buttonClassName}`}
      >
        <Keyboard className="w-4 h-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={lang === "vi" ? "Phím tắt bàn phím" : "Keyboard Shortcuts"}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#3a3a3a] bg-white dark:bg-[#1f1f1f] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-[#38bdf8] flex items-center justify-center">
                  <Keyboard className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === "vi" ? "Phím tắt bàn phím" : "Keyboard Shortcuts"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#2a2a2a] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#2e2e2e]">
              {shortcuts.map((s) => (
                <div key={s.keys} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <span className="text-slate-700 dark:text-slate-300">
                    {lang === "vi" ? s.vi : s.en}
                  </span>
                  <kbd className="px-2 py-1 rounded-lg border border-slate-200 dark:border-[#3a3a3a] bg-slate-50 dark:bg-[#262626] font-mono text-[11px] font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {s.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
