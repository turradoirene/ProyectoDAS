import { clearSession, saveSession } from "../lib/storage";
import { apiRequest } from "./api";

export function registerUser(payload) {
  // El registro solo delega en la API; el guardado de sesion ocurre en login.
  return apiRequest("/api/users/register/", {
    method: "POST",
    body: payload,
  });
}

export async function loginUser(payload) {
  // Tras autenticar, se persisten ambos tokens para que el resto de vistas
  // pueda acceder a endpoints protegidos y refrescar la sesion si hace falta.
  const session = await apiRequest("/api/auth/login/", {
    method: "POST",
    body: payload,
  });

  saveSession({
    access: session.access,
    refresh: session.refresh,
  });

  return session;
}

export function logoutUser() {
  // El cierre de sesion se reduce a limpiar almacenamiento local y notificar el cambio.
  clearSession();
}
