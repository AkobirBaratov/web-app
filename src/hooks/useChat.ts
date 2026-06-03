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

  // Use refs for stable handlers without stale closures during streaming
  const chatsRef = useRef<Chat[]>([]);
  const activeChatIdRef = useRef<string | null>(null);

  // Sync refs with state - we keep the sync inside the functional update to ensure
  // that the ref always points to the atomic next state, which is critical for
  // reliable async flow in sendMessage.
  const updateChats = useCallback((next: Chat[] | ((prev: Chat[]) => Chat[])) => {
    setChats((prev) => {
      const updated = typeof next === "function" ? next(prev) : next;
      chatsRef.current = updated;
      return updated;
    });
  }, []);

  const handleSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
    activeChatIdRef.current = id;
  }, []);

  // Load chats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chat-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        updateChats(parsed);
        if (parsed.length > 0) {
          handleSetActiveChatId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
  }, [updateChats, handleSetActiveChatId]);

  // Save chats to localStorage - only when loading finishes to reduce disk I/O during streaming
  useEffect(() => {
    if (!isLoading && chats.length > 0) {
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
    updateChats((prev) => [newChat, ...prev]);
    handleSetActiveChatId(newChat.id);
  }, [updateChats, handleSetActiveChatId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatIdRef.current;
    const userMessage: Message = { role: "user", content };
    let initialMessages: Message[] = [];

    if (!currentChatId) {
      const newChatId = Date.now().toString();
      const newChat: Chat = {
        id: newChatId,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [userMessage],
      };
      currentChatId = newChatId;
      initialMessages = [userMessage];
      updateChats((prev) => [newChat, ...prev]);
      handleSetActiveChatId(newChatId);
    } else {
      updateChats((prev) => prev.map((chat) => {
        if (chat.id === currentChatId) {
          const updatedMessages = [...chat.messages, userMessage];
          initialMessages = updatedMessages;
          return {
            ...chat,
            title: chat.messages.length === 0 ? content.slice(0, 30) : chat.title,
            messages: updatedMessages,
          };
        }
        return chat;
      }));
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: initialMessages
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Add empty assistant message
      updateChats(prev => prev.map(chat => {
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

        updateChats(prev => prev.map(chat => {
          if (chat.id === currentChatId) {
            const newMessages = [...chat.messages];
            const lastMsg = newMessages[newMessages.length - 1];
            if (lastMsg && lastMsg.role === "assistant") {
              // Ensure we create a new object for the message to trigger React.memo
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
  }, [updateChats, handleSetActiveChatId]);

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
