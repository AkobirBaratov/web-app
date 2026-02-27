"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
}

export function useChat() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarVersion, setSidebarVersion] = useState(0);

  // Use a ref to access the latest chats without triggering re-renders of stable callbacks
  const chatsRef = useRef<Chat[]>(chats);
  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  // Load chats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chat-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setChats(parsed);
        if (parsed.length > 0) {
          setActiveChatId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
  }, []);

  // Save chats to localStorage - Debounced to 1000ms to reduce I/O during streaming
  useEffect(() => {
    if (chats.length === 0) return;

    const timer = setTimeout(() => {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }, 1000);

    return () => clearTimeout(timer);
  }, [chats]);

  // Force save on unmount or page hide
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (chatsRef.current.length > 0) {
        localStorage.setItem("chat-history", JSON.stringify(chatsRef.current));
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      handleBeforeUnload();
    };
  }, []);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setSidebarVersion(v => v + 1);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatId;
    let currentChats = [...chatsRef.current];

    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newChat.id;
      currentChats = [newChat, ...currentChats];
      setChats(currentChats);
      setActiveChatId(currentChatId);
    }

    const userMessage: Message = { id: crypto.randomUUID(), role: "user", content };

    // Update local state with user message
    let titleChanged = false;
    const updatedChats = currentChats.map((chat) => {
      if (chat.id === currentChatId) {
        const newTitle = chat.messages.length === 0 ? content.slice(0, 30) : chat.title;
        if (newTitle !== chat.title) titleChanged = true;
        return {
          ...chat,
          title: newTitle,
          messages: [...chat.messages, userMessage],
        };
      }
      return chat;
    });
    setChats(updatedChats);
    if (titleChanged) setSidebarVersion(v => v + 1);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedChats.find(c => c.id === currentChatId)?.messages || []
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessageId = crypto.randomUUID();
      const assistantMessage: Message = { id: assistantMessageId, role: "assistant", content: "" };

      // Add empty assistant message
      setChats(prev => prev.map(chat => {
        if (chat.id === (currentChatId as string)) {
          return { ...chat, messages: [...chat.messages, assistantMessage] };
        }
        return chat;
      }));

      const textDecoder = new TextDecoder();
      let accumulatedContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);
        accumulatedContent += text;

        setChats(prev => prev.map(chat => {
          if (chat.id === (currentChatId as string)) {
            return {
              ...chat,
              messages: chat.messages.map(m =>
                m.id === assistantMessageId
                  ? { ...m, content: accumulatedContent }
                  : m
              )
            };
          }
          return chat;
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId]);

  const sidebarHistory = useMemo(() => {
    return chats.map((c) => ({ id: c.id, title: c.title }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidebarVersion, chats.length]);

  return {
    chats,
    activeChat,
    activeChatId,
    isLoading,
    sidebarHistory,
    createNewChat,
    sendMessage,
    setActiveChatId,
  };
}
