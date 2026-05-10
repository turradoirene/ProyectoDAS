"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import ChatSidebar from "@/components/ChatSidebar";
import ChatWindow from "@/components/ChatWindow";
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
    // La ref permite consultar el chat seleccionado dentro de callbacks asincronos
    // sin depender de cierres antiguos de React.
    selectedChatIdRef.current = selectedChatId;
  }, [selectedChatId]);

  useEffect(() => {
    // Se guarda tambien la lista actual para poder usarla tras awaits prolongados.
    chatsRef.current = chats;
  }, [chats]);

  const setError = (key, message) => {
    setErrors((current) => ({ ...current, [key]: message }));
  };

  const clearError = (key) => {
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const loadChatDetail = async (chatId) => {
    // Carga el historial de un chat concreto y actualiza la copia almacenada en sidebar.
    setLoadingMessages(true);
    clearError("messages");

    try {
      const chat = await getChatDetail(chatId);

      if (selectedChatIdRef.current !== chatId) {
        // Si el usuario cambio de chat mientras llegaba la respuesta, se descarta ese resultado.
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
        // Cualquier endpoint protegido puede obligar a expulsar al usuario si la sesion ya no vale.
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
    // Evita recargar un chat que ya esta abierto.
    if (chatId === selectedChatIdRef.current) {
      return;
    }

    selectedChatIdRef.current = chatId;
    setSelectedChatId(chatId);
    await loadChatDetail(chatId);
  };

  useEffect(() => {
    // Carga inicial: lista de chats y, si existe alguno, detalle del primero o del previamente seleccionado.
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

        // Si el chat seleccionado ya no existe, se cae al primero disponible.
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
    // Crear un chat lo inserta al principio y lo deja listo para empezar a escribir.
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
    // Si se borra el chat activo, se selecciona automaticamente el siguiente disponible.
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

    // Se bloquean envios vacios, sin chat activo o mientras ya se esta esperando otra respuesta.
    if (!trimmedContent || !activeChatId || sendingMessage) {
      return;
    }

    // Mensaje temporal para que el usuario vea su envio antes de recibir confirmacion del backend.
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
        // Se sustituye el mensaje optimista por los mensajes definitivos ya normalizados.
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
                // Si el chat nace sin titulo, se usa el primer mensaje como resumen automatico.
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
        // Si falla el envio, se revierte el mensaje optimista para no dejar informacion falsa en pantalla.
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
      {/* La pagina se divide en sidebar de navegacion y ventana principal de conversacion. */}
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
