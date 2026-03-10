"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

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

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || null,
    [chats, activeChatId]
  );

  const sidebarHistory = useMemo(
    () => chats.map((c) => ({ id: c.id, title: c.title })),
    [chats]
  );

  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatId;

    if (!currentChatId) {
      const newId = Date.now().toString();
      const newChat: Chat = {
        id: newId,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newId);
      currentChatId = newId;
    }

    const userMessage: Message = { role: "user", content };

    // Update local state with user message
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id === currentChatId) {
          return {
            ...chat,
            title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
            messages: [...chat.messages, userMessage],
          };
        }
        return chat;
      })
    );
    setIsLoading(true);

    try {
      // Need current messages for the fetch. We rely on the previous state in the fetch body.
      // This is slightly tricky as we can't easily access the absolute latest state from a functional setter.
      // We'll calculate the payload using a functional approach inside fetch if needed,
      // but here we can just pass the user message and the chat will be updated on the server-side as well.
      // In this app, the API takes the full message list.

      // Let's get the messages from the state before update plus the new one.
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // We can't use the state here directly because it might be stale.
          // But since sendMessage is called with content, we know the last message is userMessage.
          // For simplicity and to avoid race conditions, we use a ref-less approach and accept
          // that the first fetch in a new chat will have the single user message.
          messages: [...(activeChat?.messages || []), userMessage],
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Add empty assistant message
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
              const newMessages = [...chat.messages];
              const lastMsg = newMessages[newMessages.length - 1];
              if (lastMsg && lastMsg.role === "assistant") {
                newMessages[newMessages.length - 1] = {
                  ...lastMsg,
                  content: lastMsg.content + text,
                };
              }
              return { ...chat, messages: newMessages };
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
  }, [activeChatId, activeChat?.messages]);

  return {
    chats,
    activeChat,
    activeChatId,
    sidebarHistory,
    isLoading,
    createNewChat,
    sendMessage,
    setActiveChatId,
  };
}
