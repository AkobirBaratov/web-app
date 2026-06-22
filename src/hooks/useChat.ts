"use client";

import { useState, useEffect, useRef, useCallback } from "react";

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
  const chatsRef = useRef<Chat[]>(chats);

  // Sync ref with state for streaming logic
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

  // Save chats to localStorage - only when not loading to avoid heavy IO during streaming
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
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  }, []);

  const setActiveChatIdStable = useCallback((id: string | null) => {
    setActiveChatId(id);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatId;
    let localChats = [...chatsRef.current];

    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newChat.id;
      localChats = [newChat, ...localChats];
      setChats(localChats);
      setActiveChatId(currentChatId);
    }

    const userMessage: Message = { role: "user", content };

    // Update state with user message
    const chatsWithUserMsg = localChats.map((chat) => {
      if (chat.id === currentChatId) {
        return {
          ...chat,
          title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
          messages: [...chat.messages, userMessage],
        };
      }
      return chat;
    });

    setChats(chatsWithUserMsg);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatsWithUserMsg.find((c) => c.id === currentChatId)?.messages || [],
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Initialize assistant message
      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id === currentChatId) {
            return { ...chat, messages: [...chat.messages, assistantMessage] };
          }
          return chat;
        })
      );

      const textDecoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);

        setChats((prev) =>
          prev.map((chat) => {
            if (chat.id === currentChatId) {
              const messages = [...chat.messages];
              const lastIdx = messages.length - 1;
              const lastMsg = messages[lastIdx];

              if (lastMsg && lastMsg.role === "assistant") {
                // Optimize: only update the assistant message object that is actually changing
                messages[lastIdx] = {
                  ...lastMsg,
                  content: lastMsg.content + text,
                };
              }
              return { ...chat, messages };
            }
            return chat;
          })
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId]); // Only recreate when activeChatId changes

  return {
    chats,
    activeChat,
    activeChatId,
    isLoading,
    createNewChat,
    sendMessage,
    setActiveChatId: setActiveChatIdStable,
  };
}
