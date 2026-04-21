"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatWindow from "@/components/chat/ChatWindow";
import { clearSession, isAuthenticated } from "@/lib/storage";
import {
  createChat,
  deleteChat,
  getChatDetail,
  getChats,
  sendMessage,
} from "@/services/chatService";
import styles from "./chat.module.css";

const INITIAL_ERROR_STATE = {
  chats: "",
  messages: "",
  send: "",
  create: "",
  delete: "",
};

export default function ChatPage() {
  const router = useRouter();
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [deletingChatId, setDeletingChatId] = useState(null);
  const [errors, setErrors] = useState(INITIAL_ERROR_STATE);
  const selectedChatIdRef = useRef(null);
  const chatsRef = useRef([]);

  useEffect(() => {
    selectedChatIdRef.current = selectedChatId;
  }, [selectedChatId]);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  const setError = (key, message) => {
    setErrors((current) => ({ ...current, [key]: message }));
  };

  const clearError = (key) => {
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const loadChatDetail = async (chatId) => {
    setLoadingMessages(true);
    clearError("messages");

    try {
      const chat = await getChatDetail(chatId);

      if (selectedChatIdRef.current !== chatId) {
        return;
      }

      setMessages(chat.messages ?? []);
      setChats((currentChats) =>
        currentChats.map((currentChat) =>
          currentChat.id === chat.id ? { ...currentChat, ...chat } : currentChat,
        ),
      );
    } catch (error) {
      if (selectedChatIdRef.current !== chatId) {
        return;
      }

      if (error?.status === 401) {
        clearSession();
        router.replace("/login");
        return;
      }

      setMessages([]);
      setError("messages", error.message || "No se pudo cargar este chat.");
    } finally {
      if (selectedChatIdRef.current === chatId) {
        setLoadingMessages(false);
      }
    }
  };

  const handleSelectChat = async (chatId) => {
    if (chatId === selectedChatIdRef.current) {
      return;
    }

    selectedChatIdRef.current = chatId;
    setSelectedChatId(chatId);
    await loadChatDetail(chatId);
  };

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    let cancelled = false;

    const loadInitialChats = async () => {
      setLoadingChats(true);
      clearError("chats");

      try {
        const chatList = await getChats();

        if (cancelled) {
          return;
        }

        setChats(chatList);

        const nextSelectedChatId = chatList.some(
          (chat) => chat.id === selectedChatIdRef.current,
        )
          ? selectedChatIdRef.current
          : (chatList[0]?.id ?? null);

        selectedChatIdRef.current = nextSelectedChatId;
        setSelectedChatId(nextSelectedChatId);

        if (!nextSelectedChatId) {
          setMessages([]);
          clearError("messages");
          return;
        }

        setLoadingMessages(true);
        clearError("messages");

        try {
          const chat = await getChatDetail(nextSelectedChatId);

          if (cancelled || selectedChatIdRef.current !== nextSelectedChatId) {
            return;
          }

          setMessages(chat.messages ?? []);
          setChats((currentChats) =>
            currentChats.map((currentChat) =>
              currentChat.id === chat.id ? { ...currentChat, ...chat } : currentChat,
            ),
          );
        } catch (error) {
          if (!cancelled && error?.status === 401) {
            clearSession();
            router.replace("/login");
            return;
          }

          if (!cancelled && selectedChatIdRef.current === nextSelectedChatId) {
            setMessages([]);
            setError("messages", error.message || "No se pudo cargar este chat.");
          }
        } finally {
          if (!cancelled && selectedChatIdRef.current === nextSelectedChatId) {
            setLoadingMessages(false);
          }
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (error?.status === 401) {
          clearSession();
          router.replace("/login");
          return;
        }

        setError("chats", error.message || "No se pudieron cargar tus chats.");
        setChats([]);
        selectedChatIdRef.current = null;
        setSelectedChatId(null);
        setMessages([]);
      } finally {
        if (!cancelled) {
          setLoadingChats(false);
        }
      }
    };

    void loadInitialChats();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleCreateChat = async () => {
    setCreatingChat(true);
    clearError("create");

    try {
      const newChat = await createChat();
      setChats((currentChats) => [newChat, ...currentChats]);
      selectedChatIdRef.current = newChat.id;
      setSelectedChatId(newChat.id);
      setMessages([]);
      clearError("messages");
    } catch (error) {
      if (error?.status === 401) {
        clearSession();
        router.replace("/login");
        return;
      }

      setError("create", error.message || "No se pudo crear un chat nuevo.");
    } finally {
      setCreatingChat(false);
    }
  };

  const handleDeleteChat = async (chatId) => {
    setDeletingChatId(chatId);
    clearError("delete");
    clearError("messages");

    try {
      await deleteChat(chatId);

      const updatedChats = chatsRef.current.filter((chat) => chat.id !== chatId);
      setChats(updatedChats);

      if (selectedChatIdRef.current === chatId) {
        const nextSelectedChatId = updatedChats[0]?.id ?? null;
        selectedChatIdRef.current = nextSelectedChatId;
        setSelectedChatId(nextSelectedChatId);

        if (nextSelectedChatId) {
          await loadChatDetail(nextSelectedChatId);
        } else {
          setMessages([]);
        }
      }
    } catch (error) {
      if (error?.status === 401) {
        clearSession();
        router.replace("/login");
        return;
      }

      setError("delete", error.message || "No se pudo borrar el chat.");
    } finally {
      setDeletingChatId(null);
    }
  };

  const handleSendMessage = async (content) => {
    const trimmedContent = content.trim();
    const activeChatId = selectedChatIdRef.current;

    if (!trimmedContent || !activeChatId || sendingMessage) {
      return;
    }

    const tempId = `temp-${Date.now()}`;
    const optimisticMessage = {
      id: tempId,
      role: "user",
      content: trimmedContent,
      created_at: new Date().toISOString(),
    };

    setSendingMessage(true);
    clearError("send");
    clearError("messages");
    setMessages((currentMessages) => [...currentMessages, optimisticMessage]);

    try {
      const result = await sendMessage(activeChatId, trimmedContent);

      if (selectedChatIdRef.current === activeChatId) {
        setMessages((currentMessages) => {
          const withoutOptimistic = currentMessages.filter(
            (message) => message.id !== tempId,
          );
          return [...withoutOptimistic, result.userMessage, result.assistantMessage].filter(
            Boolean,
          );
        });
      }

      setChats((currentChats) =>
        currentChats.map((chat) =>
          chat.id === activeChatId
            ? {
                ...chat,
                title: chat.title || trimmedContent.slice(0, 48),
                messages: [...(chat.messages ?? []), result.userMessage, result.assistantMessage]
                  .filter(Boolean),
              }
            : chat,
        ),
      );

      return true;
    } catch (error) {
      if (error?.status === 401) {
        clearSession();
        router.replace("/login");
        return false;
      }

      if (selectedChatIdRef.current === activeChatId) {
        setMessages((currentMessages) =>
          currentMessages.filter((message) => message.id !== tempId),
        );
      }
      setError("send", error.message || "No se pudo enviar el mensaje.");
      return false;
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <ChatSidebar
          chats={chats}
          selectedChatId={selectedChatId}
          loading={loadingChats}
          onSelectChat={handleSelectChat}
          onCreateChat={handleCreateChat}
          onDeleteChat={handleDeleteChat}
          createError={errors.create}
          deleteError={errors.delete}
          loadError={errors.chats}
          creatingChat={creatingChat}
          deletingChatId={deletingChatId}
        />

        <ChatWindow
          activeChat={chats.find((chat) => chat.id === selectedChatId) ?? null}
          messages={messages}
          loadingMessages={loadingMessages}
          sendingMessage={sendingMessage}
          error={errors.messages || errors.send}
          hasChats={chats.length > 0}
          onSendMessage={handleSendMessage}
        />
      </div>
    </main>
  );
}
