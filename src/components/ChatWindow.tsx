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

/**
 * ChatWindow component displaying the list of messages.
 * Wrapped in React.memo to prevent re-renders unless the messages array changes.
 * During streaming, only the ChatWindow and the active ChatMessage should update.
 */
export const ChatWindow = React.memo(function ChatWindow({ messages }: ChatWindowProps) {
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
            <ChatMessage key={i} message={msg} />
          ))}
          <div ref={bottomRef} className="h-32" />
        </div>
      )}
    </div>
  );
});

ChatWindow.displayName = "ChatWindow";
