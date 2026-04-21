const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const AUTH_CHANGE_EVENT = "das-auth-change";

function emitAuthChange() {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function saveSession({ access, refresh }) {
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
  if (typeof window === "undefined") return;

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  emitAuthChange();
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

export function onAuthChange(callback) {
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
  saveSession({ access: token });
}

export function getToken() {
  return getAccessToken();
}

export function removeToken() {
  clearSession();
}
