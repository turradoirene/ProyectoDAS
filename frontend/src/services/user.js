import { apiRequest } from "./api";

export function getProfile() {
  // Recupera los datos basicos del usuario autenticado.
  return apiRequest("/api/users/profile/", { auth: true });
}

export function updateProfile(payload) {
  // Actualiza solo los campos editables del perfil actual.
  return apiRequest("/api/users/profile/", {
    method: "PUT",
    body: payload,
    auth: true,
  });
}

export function changePassword(payload) {
  // Se usa un endpoint separado porque cambiar contraseña implica validaciones distintas.
  return apiRequest("/api/users/profile/password/", {
    method: "PUT",
    body: payload,
    auth: true,
  });
}
