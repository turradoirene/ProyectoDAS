const TOKEN_KEY = "authToken";
const ACCESS_TOKEN_KEYS = ["access", "accessToken", "token", TOKEN_KEY];
const REFRESH_TOKEN_KEYS = ["refresh", "refreshToken"];

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readFirstAvailableKey(keys) {
  if (!canUseStorage()) {
    return null;
  }

  for (const key of keys) {
    const value = window.localStorage.getItem(key);
    if (value) {
      return value;
    }
  }

  return null;
}

export function saveToken(token) {
  if (!canUseStorage() || !token) {
    return;
  }

  window.localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return readFirstAvailableKey([TOKEN_KEY, "token", "access", "accessToken"]);
}

export function removeToken() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(TOKEN_KEY);
}

export function getAccessToken() {
  return readFirstAvailableKey(ACCESS_TOKEN_KEYS);
}

export function getRefreshToken() {
  return readFirstAvailableKey(REFRESH_TOKEN_KEYS);
}

export function setAuthTokens({ access, refresh }) {
  if (!canUseStorage()) {
    return;
  }

  if (access) {
    window.localStorage.setItem("access", access);
    window.localStorage.setItem(TOKEN_KEY, access);
  }

  if (refresh) {
    window.localStorage.setItem("refresh", refresh);
  }
}
