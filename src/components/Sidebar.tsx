"use client";

import React from "react";
import { Plus, MessageSquare, Settings, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatHistory {
  id: string;
  title: string;
}

interface SidebarProps {
  history: ChatHistory[];
  activeChatId?: string;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
}

export const Sidebar = React.memo(function Sidebar({ history, activeChatId, onNewChat, onSelectChat }: SidebarProps) {
  return (
    <div className="flex h-full w-64 flex-col bg-gray-900 text-white">
      <div className="p-4">
        <button
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-lg border border-gray-700 p-3 text-sm transition-colors hover:bg-gray-800"
        >
          <Plus size={18} />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        <div className="space-y-1">
          {history.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-gray-800",
                activeChatId === chat.id ? "bg-gray-800" : "text-gray-400"
              )}
            >
              <MessageSquare size={16} />
              <span className="truncate">{chat.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-800 p-4 space-y-2">
        <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
          <Settings size={18} />
          Settings
        </button>
        <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
          <User size={18} />
          Account
        </button>
      </div>
    </div>
  );
}, (prev, next) => {
  // Custom comparison to prevent re-renders when only message content changes (streaming)
  if (prev.activeChatId !== next.activeChatId) return false;
  if (prev.onNewChat !== next.onNewChat) return false;
  if (prev.onSelectChat !== next.onSelectChat) return false;
  if (prev.history.length !== next.history.length) return false;

  // Check if any title or ID in the history has changed
  for (let i = 0; i < prev.history.length; i++) {
    if (prev.history[i].id !== next.history[i].id || prev.history[i].title !== next.history[i].title) {
      return false;
    }
  }

  return true;
});
Sidebar.displayName = 'Sidebar';
