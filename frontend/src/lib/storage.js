const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const AUTH_CHANGE_EVENT = "das-auth-change";

function emitAuthChange() {
  // Este evento permite que distintos componentes reaccionen al login/logout
  // sin compartir estado global adicional.
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function saveSession({ access, refresh }) {
  // Se guardan los tokens por separado para poder renovar la sesion cuando caduque el access.
  if (typeof window === "undefined") return;

  if (access) {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
  }

  if (refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }

  emitAuthChange();
}

export function getAccessToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function clearSession() {
  // Se eliminan ambos tokens y se avisa a la interfaz para que actualice menus y rutas.
  if (typeof window === "undefined") return;

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  emitAuthChange();
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

export function onAuthChange(callback) {
  // Se escuchan tanto cambios internos como cambios entre pestañas del navegador.
  if (typeof window === "undefined") {
    return () => {};
  }

  const handler = () => callback();

  window.addEventListener(AUTH_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function saveToken(token) {
  // Compatibilidad con codigo que todavia usa nombres antiguos.
  saveSession({ access: token });
}

export function getToken() {
  return getAccessToken();
}

export function removeToken() {
  clearSession();
}
