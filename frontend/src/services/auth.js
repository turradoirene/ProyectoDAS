import { getAccessToken, getRefreshToken, setAuthTokens } from "@/lib/storage";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function buildUrl(path) {
  const normalizedBaseUrl = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBaseUrl}${normalizedPath}`;
}

async function parseJsonSafely(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function getErrorMessage(payload, fallbackMessage) {
  if (!payload) {
    return fallbackMessage;
  }

  if (typeof payload === "string") {
    return payload;
  }

  if (payload.detail) {
    return payload.detail;
  }

  if (payload.error) {
    return payload.error;
  }

  const firstEntry = Object.entries(payload)[0];
  if (!firstEntry) {
    return fallbackMessage;
  }

  const [, value] = firstEntry;
  return Array.isArray(value) ? value.join(" ") : String(value);
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();

  if (!refresh) {
    return null;
  }

  const response = await fetch(buildUrl("/api/auth/refresh/"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh }),
  });

  const payload = await parseJsonSafely(response);
  if (!response.ok || !payload?.access) {
    return null;
  }

  setAuthTokens({
    access: payload.access,
    refresh: payload.refresh ?? refresh,
  });

  return payload.access;
}

export async function apiRequest(path, options = {}) {
  const { headers, retryOnUnauthorized = true, ...restOptions } = options;
  const token = getAccessToken();

  if (!token) {
    throw new Error("No se ha encontrado una sesión activa. Inicia sesión de nuevo.");
  }

  const requestHeaders = new Headers(headers || {});
  if (!requestHeaders.has("Content-Type") && restOptions.body) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(buildUrl(path), {
    ...restOptions,
    headers: requestHeaders,
  });

  if (response.status === 401 && retryOnUnauthorized) {
    const newAccessToken = await refreshAccessToken();

    if (newAccessToken) {
      requestHeaders.set("Authorization", `Bearer ${newAccessToken}`);
      response = await fetch(buildUrl(path), {
        ...restOptions,
        headers: requestHeaders,
      });
    }
  }

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(getErrorMessage(payload, "La petición ha fallado."));
  }

  return payload;
}

export { API_BASE_URL };
