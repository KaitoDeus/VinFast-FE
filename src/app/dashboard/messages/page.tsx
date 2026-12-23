"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Send, Search, RefreshCw, MessageCircle, Wifi, WifiOff } from "lucide-react";
import { api } from "@/lib/api/client";
import { publishStomp, subscribeTopic } from "@/lib/api/stomp";
import { ChatMessageDto, ChatThreadDto } from "@/lib/api/types";
import { extractArray, safeAvatar } from "@/lib/format";
import { useLanguage } from "@/components/language-provider";
import { ApiErrorBanner } from "@/components/dashboard/common/ApiErrorBanner";
import { LoadingSkeleton } from "@/components/dashboard/common/LoadingSkeleton";

export default function MessagesPage() {
  const { lang } = useLanguage();
  const [threads, setThreads] = useState<ChatThreadDto[]>([]);
  const [selected, setSelected] = useState<ChatThreadDto | null>(null);
  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadThreads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ChatThreadDto[]>("/messages/threads");
      const list = extractArray<ChatThreadDto>(res);
      setThreads(list);
      setSelected((prev) => list.find((t) => t.id === prev?.id) || list[0] || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách hội thoại.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async (thread: ChatThreadDto | null) => {
    if (!thread) {
      setMessages([]);
      return;
    }
    try {
      const res = await api.get<ChatMessageDto[]>(
        `/messages/history?conversationId=${thread.id}&contactId=${thread.contactId}`
      );
      setMessages(extractArray<ChatMessageDto>(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải lịch sử tin nhắn.");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void loadThreads(); }, 0);
    const unsub = subscribeTopic("/user/queue/messages", (frame) => {
      setWsConnected(true);
      try {
        const incoming = JSON.parse(frame.body) as ChatMessageDto;
        setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
      } catch {
        // ignore invalid frame
      }
    });
    return () => {
      clearTimeout(t);
      unsub();
    };
  }, [loadThreads]);

  useEffect(() => {
    const t = setTimeout(() => { void loadHistory(selected); }, 0);
    return () => clearTimeout(t);
  }, [selected, loadHistory]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selected) return;
    setDraft("");

    // Try STOMP first; fall back to REST API so delivery is guaranteed
    const sentViaWs = publishStomp("/app/chat.sendMessage", {
      conversationId: selected.id,
      recipientId: selected.contactId,
      content: text,
    });
    if (sentViaWs) {
      setWsConnected(true);
    }

    try {
      const saved = await api.post<ChatMessageDto>("/messages/send", {
        conversationId: selected.id,
        recipientId: selected.contactId,
        content: text,
      });
      if (saved) {
        setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, { ...saved, isOwn: true }]));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gửi tin nhắn thất bại.");
    }
  };

  const filtered = threads.filter((t) =>
    !search.trim() || t.contactName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full h-[calc(100vh-116px)] min-h-[540px] flex flex-col gap-3">
      {error && <ApiErrorBanner message={error} onRetry={() => void loadThreads()} />}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Sidebar */}
          <div className="lg:col-span-4 min-h-0 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl flex flex-col overflow-hidden">
            <div className="p-3.5 border-b border-slate-200 dark:border-[#333333] space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#1464f4]" /> {lang === "vi" ? "Tin nhắn" : "Messages"}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 inline-flex items-center gap-1">
                    {wsConnected ? <Wifi className="w-3.5 h-3.5 text-emerald-600" /> : <WifiOff className="w-3.5 h-3.5" />}
                    {wsConnected ? "Live" : "REST"}
                  </span>
                  <button type="button" onClick={() => void loadThreads()} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#2a2a2a] cursor-pointer text-slate-700 dark:text-slate-300">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === "vi" ? "Tìm cuộc trò chuyện..." : "Search conversations..."} className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white" />
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-[#2a2a2a]">
              {filtered.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-600 dark:text-slate-400">
                  {lang === "vi" ? "Chưa có cuộc trò chuyện nào." : "No conversations yet."}
                </p>
              ) : (
                filtered.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelected(t)}
                    className={`w-full text-left p-3.5 flex items-center gap-3 cursor-pointer transition-colors ${
                      selected?.id === t.id
                        ? "bg-sky-50 dark:bg-sky-950/30"
                        : "hover:bg-slate-50 dark:hover:bg-[#262626]"
                    }`}
                  >
                    <Image src={safeAvatar(t.avatarUrl, t.contactName)} alt={t.contactName} width={40} height={40} unoptimized className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-[#333333]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{t.contactName}</span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">{t.lastMessageTime || ""}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">{t.lastMessage || t.contactRole || ""}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Pane */}
          <div className="lg:col-span-8 min-h-0 bg-white dark:bg-[#1f1f1f] border border-slate-200 dark:border-[#333333] rounded-2xl flex flex-col overflow-hidden">
            {selected ? (
              <>
                <div className="p-4 border-b border-slate-200 dark:border-[#333333] flex items-center gap-3">
                  <Image src={safeAvatar(selected.avatarUrl, selected.contactName)} alt={selected.contactName} width={36} height={36} unoptimized className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-[#333333]" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selected.contactName}</h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{selected.contactRole || selected.contactEmail || (lang === "vi" ? "Trực tuyến" : "Online")}</p>
                  </div>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-xs text-slate-600 dark:text-slate-400 py-8">
                      {lang === "vi" ? "Bắt đầu cuộc trò chuyện ngay." : "Start the conversation."}
                    </p>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className={`flex flex-col ${m.isOwn ? "items-end" : "items-start"}`}>
                        <div
                          className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs sm:text-[13px] font-medium leading-relaxed ${
                            m.isOwn
                              ? "bg-[#1464f4] text-white rounded-tr-xs"
                              : "bg-slate-100 text-slate-900 border border-slate-200 dark:bg-[#2a2a2a] dark:text-slate-100 dark:border-[#3a3a3a] rounded-tl-xs"
                          }`}
                        >
                          {m.content}
                        </div>
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 px-1">{m.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSend} className="p-3.5 border-t border-slate-200 dark:border-[#333333] flex items-center gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={lang === "vi" ? "Nhập nội dung tin nhắn..." : "Type a message..."}
                    className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#3a3a3a] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#1464f4]"
                  />
                  <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#be123c] hover:bg-[#9f1239] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Send className="w-4 h-4" /> {lang === "vi" ? "Gửi" : "Send"}
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-10 text-xs text-slate-600 dark:text-slate-400">
                {lang === "vi" ? "Chọn một hội thoại để bắt đầu nhắn tin." : "Select a conversation."}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
