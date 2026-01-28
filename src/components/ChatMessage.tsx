"use client";

import React, { memo } from "react";
import ReactMarkdown from "react-markdown";
import { User, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// Memoizing ChatMessage prevents redundant re-renders of the entire message history
// when a new message or chunk is added during streaming. This significantly reduces
// CPU usage and DOM operations, especially as the conversation history grows.
export const ChatMessage = memo(function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("group w-full py-8", isUser ? "bg-transparent" : "bg-gray-50 dark:bg-gray-800/50")}>
      <div className="mx-auto flex max-w-3xl gap-4 px-4">
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-md border shadow-sm",
            isUser ? "bg-white text-gray-600" : "bg-emerald-600 text-white"
          )}
        >
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>
        <div className="flex-1 space-y-2 overflow-hidden px-1">
          <div className="prose prose-slate dark:prose-invert max-w-none break-words">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
});
