import { apiRequest } from "./api";

export function getUsage() {
  // Obtiene el contador de mensajes consumidos y el limite disponible para el usuario.
  return apiRequest("/api/usage/", { auth: true });
}
