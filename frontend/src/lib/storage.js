const ACCESS_TOKEN_KEYS = ["access", "accessToken", "token", "authToken"];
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
  }

  if (refresh) {
    window.localStorage.setItem("refresh", refresh);
  }
}
