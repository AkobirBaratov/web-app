"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatWindow } from "@/components/ChatWindow";
import { ChatInput } from "@/components/ChatInput";
import { useChat } from "@/hooks/useChat";
import { Menu, X } from "lucide-react";

export default function Home() {
  const {
    chats,
    activeChat,
    activeChatId,
    isLoading,
    createNewChat,
    sendMessage,
    setActiveChatId,
  } = useChat();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const handleNewChat = useCallback(() => {
    createNewChat();
    closeSidebar();
  }, [createNewChat, closeSidebar]);

  const handleSelectChat = useCallback((id: string) => {
    setActiveChatId(id);
    closeSidebar();
  }, [setActiveChatId, closeSidebar]);

  // Stabilize sidebar history prop to prevent Sidebar re-renders during message streaming
  // We only want the sidebar to re-render if the number of chats or their titles change.
  const sidebarHistory = useMemo(() => {
    return chats.map((c) => ({ id: c.id, title: c.title }));
    // Using a derived string key as a dependency to satisfy React Compiler / ESLint
    // while ensuring stability during message content updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chats.map(c => `${c.id}:${c.title}`).join(",")]);

  return (
    <div className="flex h-screen w-full bg-white dark:bg-gray-900 transition-colors">
      {/* Mobile Sidebar Toggle */}
      <button
        onClick={toggleSidebar}
        className="fixed left-4 top-4 z-50 rounded-md border border-gray-200 bg-white p-2 shadow-sm md:hidden dark:border-gray-700 dark:bg-gray-800 dark:text-white"
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
          history={sidebarHistory}
          activeChatId={activeChatId || undefined}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
        />
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      {/* Main Content */}
      <main className="flex flex-1 flex-col relative">
        <ChatWindow messages={activeChat?.messages || []} />
        <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-transparent pt-10 dark:from-gray-900 dark:via-gray-900">
          <ChatInput onSend={sendMessage} disabled={isLoading} />
        </div>
      </main>
    </div>
  );
}
