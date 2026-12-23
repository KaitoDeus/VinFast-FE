"use client";

import React, { useState } from "react";
import { Smile, Paperclip, Send } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

interface ChatInputBarProps {
  onSendMessage: (text: string) => void;
}

export function ChatInputBar({ onSendMessage }: ChatInputBarProps) {
  const { t } = useLanguage();
  const [inputText, setInputText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
  };

  return (
    <div className="p-4 bg-white dark:bg-[#1f1f1f] border-t border-slate-200 dark:border-[#333333]">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-100 dark:bg-[#2a2a2a] border border-slate-300 dark:border-[#3a3a3a] rounded-2xl px-4 py-2 flex items-center gap-3"
      >
        {/* Emoji Button */}
        <button
          type="button"
          className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white transition-colors cursor-pointer"
          title="Add Emoji"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* Input Field */}
        <input
          type="text"
          placeholder={t("messages.typePlaceholder")}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 py-2 text-xs bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 font-normal"
        />

        {/* Attachment Button */}
        <button
          type="button"
          className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-900 dark:text-white transition-colors cursor-pointer"
          title="Attach File"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Red Send Button */}
        <button
          type="submit"
          className="w-9 h-9 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white flex items-center justify-center shadow-md transition-all active:scale-95 shrink-0 cursor-pointer"
          title={t("messages.send")}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
