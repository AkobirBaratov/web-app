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
  const chatsRef = useRef<Chat[]>([]);

  // Keep chatsRef in sync with chats state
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

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || null,
    [chats, activeChatId]
  );

  const historyDeps = JSON.stringify(chats.map((c) => ({ id: c.id, title: c.title })));
  const sidebarHistory = useMemo(
    () => chats.map((c) => ({ id: c.id, title: c.title })),
    // Only re-memoize if the stringified ids/titles change
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [historyDeps]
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
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newChat.id;
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(currentChatId);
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
      // Use chatsRef to get current messages for API call
      // or find in previous updated state if we're careful.
      // Simplest is to find in the state we just set, but since it's async
      // we can't reliably read 'chats' here unless we use functional updates or refs.
      const currentMessages = [
        ...(chatsRef.current.find((c) => c.id === currentChatId)?.messages || []),
        userMessage,
      ];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: currentMessages,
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
  }, [activeChatId]);

  const memoizedSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
  }, []);

  return {
    chats,
    sidebarHistory,
    activeChat,
    activeChatId,
    isLoading,
    createNewChat,
    sendMessage,
    setActiveChatId: memoizedSetActiveChatId,
  };
}
