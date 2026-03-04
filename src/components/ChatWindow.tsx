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
}, (prev, next) => {
  // Custom comparison to prevent ChatWindow re-rendering all messages
  // if only the LAST message's content is changing (typical streaming)
  if (prev.messages.length !== next.messages.length) return false;

  // Check all messages EXCEPT the last one for equality
  for (let i = 0; i < prev.messages.length - 1; i++) {
    if (prev.messages[i] !== next.messages[i]) return false;
  }

  // If we reach here, either all messages are identical OR ONLY the last one changed
  // We still want to re-render the ChatWindow to update the last ChatMessage,
  // but React.memo on ChatMessage will handle the individual message optimization.
  // Wait, if we return true here, ChatWindow won't re-render,
  // and the last ChatMessage won't get its updated props.
  // So we only return true if the LAST message is also identical.

  return prev.messages[prev.messages.length - 1] === next.messages[next.messages.length - 1];
});
ChatWindow.displayName = 'ChatWindow';
