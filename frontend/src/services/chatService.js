import { apiRequest } from "@/services/api";

function normalizeChat(chat) {
  return {
    id: chat.id,
    title: chat.title || "",
    created_at: chat.created_at,
    messages: Array.isArray(chat.messages) ? chat.messages : [],
  };
}

function buildSyntheticMessages(chatId, content, response) {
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
