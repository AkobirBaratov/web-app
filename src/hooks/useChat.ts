"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface Message {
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

  // Refs for stable handler access
  const chatsRef = useRef<Chat[]>([]);
  const activeChatIdRef = useRef<string | null>(null);

  // Sync refs with state
  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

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

  // Save chats to localStorage - Optimized: only save when not loading (e.g. after stream finishes)
  // or on initial load. This avoids expensive I/O during message streaming.
  useEffect(() => {
    if (chats.length > 0 && !isLoading) {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }
  }, [chats, isLoading]);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    const nextChats = [newChat, ...chatsRef.current];
    setChats(nextChats);
    chatsRef.current = nextChats;
    setActiveChatId(newChat.id);
  }, []);

  const handleSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatIdRef.current;
    let currentChats = [...chatsRef.current];

    const userMessage: Message = { role: "user", content };

    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newChat.id;
      currentChats = [newChat, ...currentChats];
      setChats(currentChats);
      chatsRef.current = currentChats;
      setActiveChatId(currentChatId);
    }

    // Update local state with user message
    const updatedChats = currentChats.map((chat) => {
      if (chat.id === currentChatId) {
        return {
          ...chat,
          title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
          messages: [...chat.messages, userMessage],
        };
      }
      return chat;
    });
    setChats(updatedChats);
    chatsRef.current = updatedChats;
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

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Add empty assistant message
      const withAssistantChats = chatsRef.current.map(chat => {
        if (chat.id === currentChatId) {
          return { ...chat, messages: [...chat.messages, assistantMessage] };
        }
        return chat;
      });
      setChats(withAssistantChats);
      chatsRef.current = withAssistantChats;

      const textDecoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);

        // Fully immutable update to ensure React.memo detects changes
        const nextChats = chatsRef.current.map(chat => {
          if (chat.id === currentChatId) {
            const lastMessageIndex = chat.messages.length - 1;
            const updatedMessages = chat.messages.map((m, i) =>
              i === lastMessageIndex && m.role === "assistant"
                ? { ...m, content: m.content + text }
                : m
            );
            return {
              ...chat,
              messages: updatedMessages
            };
          }
          return chat;
        });

        setChats(nextChats);
        chatsRef.current = nextChats;
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    chats,
    activeChat,
    activeChatId,
    isLoading,
    createNewChat,
    sendMessage,
    setActiveChatId: handleSetActiveChatId,
  };
}
