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

  // Use ref to keep chats stable for useCallback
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

  // Save chats to localStorage
  useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }
  }, [chats]);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const createNewChat = useCallback(() => {
    const newId = Date.now().toString();
    const newChat: Chat = {
      id: newId,
      title: "New Chat",
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newId);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let targetChatId = activeChatId;
    let localChats = [...chatsRef.current];
    const userMessage: Message = { role: "user", content };

    if (!targetChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      targetChatId = newChat.id;
      localChats = [newChat, ...localChats];
      setActiveChatId(targetChatId);
    }

    let finalMessages: Message[] = [];
    const updatedChats = localChats.map((chat) => {
      if (chat.id === targetChatId) {
        finalMessages = [...chat.messages, userMessage];
        return {
          ...chat,
          title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
          messages: finalMessages,
        };
      }
      return chat;
    });

    setChats(updatedChats);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: finalMessages }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Add empty assistant message
      setChats(prev => prev.map(chat => {
        if (chat.id === targetChatId) {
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
          if (chat.id === targetChatId) {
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
  }, [activeChatId]); // Only depends on activeChatId, chats is accessed via ref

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
