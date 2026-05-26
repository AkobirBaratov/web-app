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

  // Stable references for use in callbacks to avoid dependency cycles and re-renders
  const chatsRef = useRef<Chat[]>([]);
  const activeChatIdRef = useRef<string | null>(null);

  // Load chats from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("chat-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Chat[];
        setChats(parsed);
        chatsRef.current = parsed;
        if (parsed.length > 0) {
          const firstId = parsed[0].id;
          setActiveChatId(firstId);
          activeChatIdRef.current = firstId;
        }
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
  }, []);

  // Persist to localStorage when chats or loading state changes
  useEffect(() => {
    if (chats.length > 0 && !isLoading) {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }
  }, [chats, isLoading]);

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
    setChats((prev) => {
      const next = [newChat, ...prev];
      chatsRef.current = next;
      return next;
    });
    handleSetActiveChatId(newChat.id);
  }, [handleSetActiveChatId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatIdRef.current;

    // Create new chat if none is active
    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newChat.id;
      setChats((prev) => {
        const next = [newChat, ...prev];
        chatsRef.current = next;
        return next;
      });
      handleSetActiveChatId(currentChatId);
    }

    const userMessage: Message = { role: "user", content };

    // Update state with user message and get the NEXT chats array for the API call
    let nextChatsForApi: Chat[] = [];
    setChats((prev) => {
      const next = prev.map((chat) => {
        if (chat.id === currentChatId) {
          return {
            ...chat,
            title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
            messages: [...chat.messages, userMessage],
          };
        }
        return chat;
      });
      chatsRef.current = next;
      nextChatsForApi = next;
      return next;
    });

    setIsLoading(true);

    try {
      // Find the messages for the current chat from the CALCULATED next state
      // to avoid stale data from refs before they are fully updated by React's batching.
      const targetChat = nextChatsForApi.find(c => c.id === currentChatId);
      const messagesToSend = targetChat?.messages || [];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesToSend
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Add empty assistant message
      setChats((prev) => {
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

        setChats((prev) => {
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

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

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
