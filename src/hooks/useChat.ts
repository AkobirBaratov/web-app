"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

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
  const [activeChatId, setActiveChatIdState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Refs to maintain stable values for useCallback dependencies
  const chatsRef = useRef(chats);
  const activeChatIdRef = useRef(activeChatId);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  const setActiveChatId = useCallback((id: string | null) => {
    setActiveChatIdState(id);
  }, []);

  // Load chats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chat-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setChats(parsed);
        if (parsed.length > 0) {
          setActiveChatIdState(parsed[0].id);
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

  const activeChat = useMemo(() =>
    chats.find((c) => c.id === activeChatId) || null,
  [chats, activeChatId]);

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatIdState(newChat.id);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatIdRef.current;

    if (!currentChatId) {
      const newId = Date.now().toString();
      const newChat: Chat = {
        id: newId,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newId;
      setChats(prev => [newChat, ...prev]);
      setActiveChatIdState(newId);
    }

    const userMessage: Message = { role: "user", content };

    // Update local state with user message
    setChats(prev => prev.map((chat) => {
      if (chat.id === currentChatId) {
        return {
          ...chat,
          title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
          messages: [...chat.messages, userMessage],
        };
      }
      return chat;
    }));

    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...(chatsRef.current.find(c => c.id === currentChatId)?.messages || []), userMessage]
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

        setChats(prev => {
           const newChats = prev.map(chat => {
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
          });
          return newChats;
        });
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
