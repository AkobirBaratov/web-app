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
        // Defer state update to avoid hydration issues and ESLint warnings
        setTimeout(() => {
          setChats(parsed);
          chatsRef.current = parsed;
          if (parsed.length > 0) {
            setActiveChatId(parsed[0].id);
            activeChatIdRef.current = parsed[0].id;
          }
        }, 0);
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
  }, []);

  // Save chats to localStorage only when loading finishes to avoid excessive writes during streaming
  useEffect(() => {
    if (!isLoading && chats.length > 0) {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }
  }, [chats, isLoading]);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const handleSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
    activeChatIdRef.current = id;
  }, []);

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    const nextChats = [newChat, ...chatsRef.current];
    setChats(nextChats);
    chatsRef.current = nextChats;
    handleSetActiveChatId(newChat.id);
  }, [handleSetActiveChatId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatIdRef.current;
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
      chatsRef.current = currentChats;
      handleSetActiveChatId(currentChatId);
    }

    const userMessage: Message = { role: "user", content };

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
      setChats(prev => {
        const next = prev.map(chat => {
          if (chat.id === currentChatId) {
            return { ...chat, messages: [...chat.messages, assistantMessage] };
          }
          return chat;
        });
        chatsRef.current = next;
        return next;
      });

      const textDecoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);

        setChats(prev => {
          const next = prev.map(chat => {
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
          chatsRef.current = next;
          return next;
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [handleSetActiveChatId]);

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
