"use client";

import React from "react";
import Image from "next/image";
import { CheckCheck } from "lucide-react";
import { ConversationThread } from "@/types";

interface ChatMessagesListProps {
  thread: ConversationThread;
}

export function ChatMessagesList({ thread }: ChatMessagesListProps) {
  return (
    <div className="flex-1 min-h-0 p-4 sm:p-6 space-y-5 overflow-y-auto bg-white dark:bg-[#1f1f1f]">
      {/* Date Divider Pill */}
      <div className="flex items-center justify-center my-1">
        <span className="px-4 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#333333]">
          Today
        </span>
      </div>

      {/* Messages Timeline */}
      {thread.messages.map((msg) => {
        const isClient = msg.sender === "client";

        return (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 sm:gap-3 ${isClient ? "justify-start" : "justify-end"}`}
          >
            {isClient && (
              <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-[#333333] mt-0.5">
                <Image
                  src={thread.avatar}
                  alt={thread.clientName}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </div>
            )}

            <div
              className={`space-y-1.5 max-w-[85%] sm:max-w-[70%] ${
                isClient ? "items-start" : "items-end flex flex-col"
              }`}
            >
              {msg.imageUrl && (
                <div className="relative w-48 sm:w-56 h-32 sm:h-36 rounded-2xl overflow-hidden border border-slate-200 dark:border-[#333333] shadow-xs my-1">
                  <Image
                    src={msg.imageUrl}
                    alt="Uploaded attachment"
                    fill
                    sizes="224px"
                    className="object-cover"
                  />
                </div>
              )}

              {msg.text && (
                <div
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-[13px] font-medium leading-relaxed shadow-2xs ${
                    isClient
                      ? "bg-slate-100 text-slate-900 border border-slate-200 dark:bg-[#2a2a2a] dark:text-slate-100 dark:border-[#3a3a3a] rounded-tl-xs"
                      : "bg-[#1464f4] text-white dark:bg-[#1464f4] dark:text-white rounded-tr-xs"
                  }`}
                >
                  <p>{msg.text}</p>
                </div>
              )}

              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 px-1">
                <span>{msg.timestamp}</span>
                {!isClient && (
                  <CheckCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
