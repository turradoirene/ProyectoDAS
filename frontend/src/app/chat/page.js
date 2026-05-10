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

// PAGINA: Chat (`/chat`).
// VISUALMENTE: es la zona principal de conversacion. A la izquierda aparece
// un sidebar con la lista de chats y botones para crear/borrar, y a la derecha
// una ventana con el historial del chat activo y el input para enviar mensajes.
const INITIAL_ERROR_STATE = {
  chats: "",
  messages: "",
  send: "",
  create: "",
  delete: "",
};

export default function ChatPage() {
  const router = useRouter();

  // ESTADO PRINCIPAL DE LA PANTALLA:
  // - `chats`: lista del sidebar.
  // - `selectedChatId`: id del chat abierto ahora mismo.
  // - `messages`: mensajes que se ven en la ventana derecha.
  // - los booleanos controlan distintos estados de carga/accion.
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [deletingChatId, setDeletingChatId] = useState(null);
  const [errors, setErrors] = useState(INITIAL_ERROR_STATE);

  // Estas refs guardan la "ultima version" de ciertos datos para poder leerlos
  // dentro de callbacks asincronos sin depender del valor cerrado por React.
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
    // Centraliza como se escriben errores parciales (`send`, `delete`, `messages`, etc.).
    setErrors((current) => ({ ...current, [key]: message }));
  };

  const clearError = (key) => {
    // Permite limpiar solo una parte del objeto de errores, sin resetear el resto.
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const loadChatDetail = async (chatId) => {
    // Carga el historial de un chat concreto y actualiza la copia almacenada en sidebar.
    // Esto afecta sobre todo a la columna derecha, donde se pintan los mensajes.
    setLoadingMessages(true);
    clearError("messages");

    try {
      const chat = await getChatDetail(chatId);

      if (selectedChatIdRef.current !== chatId) {
        // Si el usuario cambio de chat mientras llegaba la respuesta, se descarta ese resultado.
        return;
      }

      // Se actualiza tanto la lista visible de mensajes como la informacion almacenada
      // del chat dentro de `chats`, para que sidebar y ventana sigan sincronizados.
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

    // Primero se marca visualmente como seleccionado en el sidebar...
    selectedChatIdRef.current = chatId;
    setSelectedChatId(chatId);
    // ...y luego se cargan sus mensajes reales desde backend.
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
      // Esta es la "entrada" real a la pantalla: llena el sidebar y decide
      // que conversacion debe abrirse al entrar.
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
        // Esto mantiene estable la UI si el usuario vuelve a la pagina o si la lista ha cambiado.
        selectedChatIdRef.current = nextSelectedChatId;
        setSelectedChatId(nextSelectedChatId);

        if (!nextSelectedChatId) {
          // Caso vacio: el usuario todavia no tiene chats creados.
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
      // Evita actualizar estado si el componente se desmonta con peticiones aun activas.
      cancelled = true;
    };
  }, [router]);

  const handleCreateChat = async () => {
    // Crear un chat lo inserta al principio y lo deja listo para empezar a escribir.
    setCreatingChat(true);
    clearError("create");

    try {
      const newChat = await createChat();

      // El chat nuevo aparece el primero en el sidebar y pasa a ser el chat activo.
      setChats((currentChats) => [newChat, ...currentChats]);
      selectedChatIdRef.current = newChat.id;
      setSelectedChatId(newChat.id);

      // Se vacian los mensajes porque un chat recien creado aun no tiene historial.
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

      // Se recalcula la lista local sin el chat borrado para reflejar el cambio al instante.
      const updatedChats = chatsRef.current.filter((chat) => chat.id !== chatId);
      setChats(updatedChats);

      if (selectedChatIdRef.current === chatId) {
        const nextSelectedChatId = updatedChats[0]?.id ?? null;
        selectedChatIdRef.current = nextSelectedChatId;
        setSelectedChatId(nextSelectedChatId);

        if (nextSelectedChatId) {
          await loadChatDetail(nextSelectedChatId);
        } else {
          // Si no quedan chats, la ventana derecha pasa a estado vacio.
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

    // Antes de que responda el backend, se pinta provisionalmente el mensaje del usuario
    // para que la interfaz se sienta inmediata.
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
                // Asi el sidebar nunca se queda mostrando un chat "anonimo" tras el primer envio.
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
    // ESTRUCTURA VISUAL:
    // `shell` crea una vista de dos columnas:
    // - izquierda: lista y gestion de chats
    // - derecha: conversacion activa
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
