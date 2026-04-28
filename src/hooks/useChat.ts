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

  // Refs to keep track of latest state for stable callbacks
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
        chatsRef.current = parsed;
        if (parsed.length > 0) {
          setActiveChatId(parsed[0].id);
          activeChatIdRef.current = parsed[0].id;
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
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    const nextChats = [newChat, ...chatsRef.current];
    setChats(nextChats);
    chatsRef.current = nextChats;
    setActiveChatId(newChat.id);
    activeChatIdRef.current = newChat.id;
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = { role: "user", content };
    let currentChatId = activeChatIdRef.current;
    let nextChats: Chat[];

    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [userMessage],
      };
      currentChatId = newChat.id;
      nextChats = [newChat, ...chatsRef.current];
      setActiveChatId(currentChatId);
      activeChatIdRef.current = currentChatId;
    } else {
      nextChats = chatsRef.current.map((chat) => {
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

    setChats(nextChats);
    chatsRef.current = nextChats;
    setIsLoading(true);

    try {
      const chatToUpdate = nextChats.find(c => c.id === currentChatId);
      const messagesToSend = chatToUpdate?.messages || [];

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
      const chatsWithAssistant = chatsRef.current.map((chat) => {
        if (chat.id === currentChatId) {
          return { ...chat, messages: [...chat.messages, assistantMessage] };
        }
        return chat;
      });
      setChats(chatsWithAssistant);
      chatsRef.current = chatsWithAssistant;

      const textDecoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = textDecoder.decode(value);

        const updatedStreamingChats = chatsRef.current.map((chat) => {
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
        });
        setChats(updatedStreamingChats);
        chatsRef.current = updatedStreamingChats;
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
