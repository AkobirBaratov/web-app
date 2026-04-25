"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";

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

  // Refs to track latest state for stable callbacks
  const chatsRef = useRef(chats);
  const activeChatIdRef = useRef(activeChatId);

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

  // Save chats to localStorage
  useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }
  }, [chats]);

  const activeChat = useMemo(() => chats.find((c) => c.id === activeChatId) || null, [chats, activeChatId]);

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = { role: "user", content };
    let currentChatId = activeChatIdRef.current;
    let nextChats: Chat[];

    if (!currentChatId) {
      const newChatId = Date.now().toString();
      currentChatId = newChatId;

      const newChat: Chat = {
        id: newChatId,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [userMessage],
      };

      nextChats = [newChat, ...chatsRef.current];
      setActiveChatId(newChatId);
    } else {
      nextChats = chatsRef.current.map(chat => {
        if (chat.id === currentChatId) {
          return {
            ...chat,
            title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
            messages: [...chat.messages, userMessage],
          };
        }
        return chat;
      });
    }

    // Update state and ref immediately
    setChats(nextChats);
    chatsRef.current = nextChats;
    setIsLoading(true);

    const messagesForFetch = nextChats.find(c => c.id === currentChatId)?.messages || [];

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesForFetch
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Add empty assistant message
      setChats(prev => prev.map(chat => {
        if (chat.id === currentChatId) {
          return { ...chat, messages: [...chat.messages, assistantMessage] };
        }
        return chat;
      }));

      const textDecoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);

        setChats(prev => prev.map(chat => {
          if (chat.id === currentChatId) {
            const newMessages = [...chat.messages];
            const lastMsg = newMessages[newMessages.length - 1];
            if (lastMsg && lastMsg.role === "assistant") {
              newMessages[newMessages.length - 1] = {
                ...lastMsg,
                content: lastMsg.content + text
              };
            }
            return { ...chat, messages: newMessages };
          }
          return chat;
        }));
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
    setActiveChatId,
  };
}
