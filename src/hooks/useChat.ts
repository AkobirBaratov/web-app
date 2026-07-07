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

  // Refs for stable callbacks
  const chatsRef = useRef(chats);
  const activeChatIdRef = useRef(activeChatId);

  useEffect(() => {
    chatsRef.current = chats;
    activeChatIdRef.current = activeChatId;
  }, [chats, activeChatId]);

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

  // Save chats to localStorage - skip during streaming to save IO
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

  const handleSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    let currentChatId = activeChatIdRef.current;
    let nextChats = [...chatsRef.current];

    // Handle new chat creation if none active
    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
      };
      currentChatId = newChat.id;
      nextChats = [newChat, ...nextChats];
      setChats(nextChats);
      setActiveChatId(currentChatId);
    }

    const userMessage: Message = { role: "user", content };

    // Update with user message and potentially update title
    const updatedChats = nextChats.map((chat) => {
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
    setIsLoading(true);

    try {
      const chatForApi = updatedChats.find((c) => c.id === currentChatId);
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatForApi?.messages || [],
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      // Initialize assistant message
      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id === currentChatId) {
            return {
              ...chat,
              messages: [...chat.messages, { role: "assistant", content: "" }],
            };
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
                // Optimization: update message content without deep cloning everything if possible
                // but here we must return a new array to trigger React update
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
  }, []);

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
