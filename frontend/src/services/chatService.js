import { apiRequest } from "@/services/api";

function normalizeChat(chat) {
  // Se homogeniza el formato de cada chat para que la UI no dependa
  // de campos opcionales ni de respuestas incompletas del backend.
  return {
    id: chat.id,
    title: chat.title || "",
    created_at: chat.created_at,
    messages: Array.isArray(chat.messages) ? chat.messages : [],
  };
}

function buildSyntheticMessages(chatId, content, response) {
  // El backend solo devuelve el texto de la respuesta, asi que el frontend
  // reconstruye ambos mensajes para mantener la conversacion visible al instante.
  const now = new Date().toISOString();

  return {
    userMessage: {
      id: `user-${chatId}-${Date.now()}`,
      role: "user",
      content,
      created_at: now,
    },
    assistantMessage: {
      id: `assistant-${chatId}-${Date.now() + 1}`,
      role: "assistant",
      content: response,
      created_at: now,
    },
  };
}

export async function getChats() {
  // La lista inicial del sidebar siempre se devuelve en un formato estable.
  const payload = await apiRequest("/api/chats/", { auth: true });
  return Array.isArray(payload) ? payload.map(normalizeChat) : [];
}

export async function getChatDetail(chatId) {
  const payload = await apiRequest(`/api/chats/${chatId}/`, { auth: true });
  return normalizeChat(payload);
}

export async function createChat(title = "") {
  const payload = await apiRequest("/api/chats/", {
    method: "POST",
    body: { title },
    auth: true,
  });

  return normalizeChat(payload);
}

export async function deleteChat(chatId) {
  await apiRequest(`/api/chats/${chatId}/`, {
    method: "DELETE",
    auth: true,
  });
}

export async function sendMessage(chatId, content) {
  // Esta funcion encapsula el envio al endpoint y adapta la respuesta
  // al modelo de datos que espera la ventana de chat.
  const payload = await apiRequest(`/api/chats/${chatId}/messages/`, {
    method: "POST",
    body: { content },
    auth: true,
  });

  const syntheticMessages = buildSyntheticMessages(chatId, content, payload?.response || "");
  return {
    ...syntheticMessages,
    response: payload?.response || "",
  };
}
