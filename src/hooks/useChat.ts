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

  // Refs to maintain stable callback references while accessing latest state
  const chatsRef = useRef(chats);
  const activeChatIdRef = useRef(activeChatId);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Load chats from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("chat-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Use setTimeout to avoid 'set-state-in-effect' warning during hydration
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

  // Save chats to localStorage when loading finishes
  useEffect(() => {
    if (!isLoading && chats.length > 0) {
      localStorage.setItem("chat-history", JSON.stringify(chats));
    }
  }, [chats, isLoading]);

  // Derived state remains reactive to state changes
  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  // Stable ID setter
  const handleSetActiveChatId = useCallback((id: string | null) => {
    setActiveChatId(id);
    activeChatIdRef.current = id;
  }, []);

  // Stable new chat creator
  const createNewChat = useCallback(() => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
    };
    setChats(prev => {
      const next = [newChat, ...prev];
      chatsRef.current = next;
      return next;
    });
    handleSetActiveChatId(newChat.id);
  }, [handleSetActiveChatId]);

  // Stable message sender using refs to avoid dependencies on chats state
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = { role: "user", content };
    let currentChatId = activeChatIdRef.current;

    // Handle new chat initialization if none active
    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [userMessage],
      };
      currentChatId = newChat.id;
      setChats(prev => {
        const next = [newChat, ...prev];
        chatsRef.current = next;
        return next;
      });
      handleSetActiveChatId(currentChatId);
    } else {
      // Add user message to existing chat
      setChats(prev => {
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
        return next;
      });
    }

    setIsLoading(true);

    try {
      // Access the newly updated chat messages via ref for the API call
      const currentChat = chatsRef.current.find(c => c.id === currentChatId);
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: currentChat?.messages || []
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const assistantMessage: Message = { role: "assistant", content: "" };

      // Initialize assistant response in state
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

      // Stream the response tokens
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
      console.error("Chat error:", error);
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
