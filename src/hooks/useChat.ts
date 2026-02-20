"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface Message {
  id: string;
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
  const chatsRef = useRef<Chat[]>(chats);

  // Keep ref in sync with state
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

  // Save chats to localStorage (debounced)
  useEffect(() => {
    if (chats.length === 0) return;

    const timeoutId = setTimeout(() => {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [chats]);

  // Final save on unmount or page exit
  useEffect(() => {
    const saveToLocalStorage = () => {
      if (chatsRef.current.length > 0) {
        localStorage.setItem("chat-history", JSON.stringify(chatsRef.current));
      }
    };

    window.addEventListener("beforeunload", saveToLocalStorage);

    return () => {
      window.removeEventListener("beforeunload", saveToLocalStorage);
      saveToLocalStorage();
    };
  }, []);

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

    let currentChatId = activeChatId;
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
      setActiveChatId(currentChatId);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
    };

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

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "",
      };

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

        setChats(prev => prev.map(chat => {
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
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId]);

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
