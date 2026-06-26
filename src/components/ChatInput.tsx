"use client";

import React, { useState, useRef, useEffect } from "react";
import { SendHorizontal } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

/**
 * ChatInput component for sending messages.
 * Wrapped in React.memo to avoid re-renders during AI response streaming,
 * as the input state is independent of the chat history updates.
 */
export const ChatInput = React.memo(function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 md:py-8">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center rounded-xl border border-gray-200 bg-white p-2 shadow-sm focus-within:ring-1 focus-within:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Send a message..."
          className="max-h-60 w-full resize-none bg-transparent px-3 py-2 text-sm focus:outline-none dark:text-white"
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={!input.trim() || disabled}
          className="rounded-lg bg-emerald-600 p-2 text-white transition-opacity disabled:opacity-20 hover:bg-emerald-700"
        >
          <SendHorizontal size={18} />
        </button>
      </form>
      <p className="mt-2 text-center text-xs text-gray-500">
        AI can make mistakes. Check important info.
      </p>
    </div>
  );
});

ChatInput.displayName = "ChatInput";
