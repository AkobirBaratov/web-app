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

  // Use a ref for chats to avoid re-creating sendMessage on every token update
  const chatsRef = useRef(chats);
  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  const activeChatIdRef = useRef(activeChatId);
  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Load chats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chat-history");
    if (saved) {
      try {
        setChats(JSON.parse(saved));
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

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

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

    let currentChatId = activeChatIdRef.current;

    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30),
        messages: [],
      };
      currentChatId = newChat.id;
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(currentChatId);
    }

    const userMessage: Message = { role: "user", content };

    setChats(prev => prev.map(chat =>
      chat.id === currentChatId
        ? {
            ...chat,
            title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
            messages: [...chat.messages, userMessage]
          }
        : chat
    ));
    setIsLoading(true);

    try {
      // Use ref to get latest messages for API without being a dependency
      const currentChat = chatsRef.current.find(c => c.id === currentChatId);
      const messages = [...(currentChat?.messages || []), userMessage];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      setChats(prev => prev.map(chat =>
        chat.id === currentChatId
          ? { ...chat, messages: [...chat.messages, { role: "assistant", content: "" }] }
          : chat
      ));

      const textDecoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);
        setChats(prev => prev.map(chat => {
          if (chat.id === currentChatId) {
            const newMessages = [...chat.messages];
            const lastMsg = newMessages[newMessages.length - 1];
            if (lastMsg?.role === "assistant") {
              newMessages[newMessages.length - 1] = { ...lastMsg, content: lastMsg.content + text };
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
