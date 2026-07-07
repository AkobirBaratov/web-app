"use client";

import React, { useState, memo } from "react";
import { SendHorizontal } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = memo(function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input);
      setInput("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4 pb-12">
      <div className="relative flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Send a message..."
          className="w-full rounded-xl border border-gray-200 bg-white p-4 pr-12 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-emerald-500"
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="absolute right-2 rounded-lg p-2 text-emerald-600 transition-colors hover:bg-emerald-50 disabled:text-gray-300 dark:hover:bg-gray-700 dark:disabled:text-gray-600"
        >
          <SendHorizontal size={24} />
        </button>
      </div>
    </form>
  );
});

ChatInput.displayName = "ChatInput";
