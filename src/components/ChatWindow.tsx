"use client";

import React, { useRef, useEffect } from "react";
import { ChatMessage } from "./ChatMessage";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatWindowProps {
  messages: Message[];
}

export const ChatWindow = React.memo(({ messages }: ChatWindowProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.length === 0 ? (
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-200 dark:text-gray-700">How can I help you today?</h1>
          </div>
        </div>
      ) : (
        <div className="flex flex-col">
          {messages.map((msg, i) => (
            <ChatMessage key={i === messages.length - 1 ? "streaming" : i} message={msg} />
          ))}
          <div ref={bottomRef} className="h-32" />
        </div>
      )}
    </div>
  );
}, (prev, next) => {
  if (prev.messages.length !== next.messages.length) return false;
  for (let i = 0; i < prev.messages.length; i++) {
    if (prev.messages[i] !== next.messages[i]) {
      // If only the last message changed, we might still want to re-render it,
      // but ChatMessage is already memoized.
      // However, ChatWindow's map will produce new ChatMessage elements.
      return false;
    }
  }
  return true;
});

ChatWindow.displayName = "ChatWindow";
