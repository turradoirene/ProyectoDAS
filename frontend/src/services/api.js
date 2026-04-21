import { clearSession, getAccessToken, getRefreshToken, saveSession } from "../lib/storage";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(
  /\/$/,
  "",
);

let refreshRequest = null;

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseResponse(response) {
  const rawText = await response.text();

  if (!rawText) {
    return null;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return rawText;
  }
}

function stringifyFieldValue(value) {
  if (Array.isArray(value)) {
    return value.join(" ");
  }

  return String(value);
}

function prettifyFieldName(field) {
  return field.charAt(0).toUpperCase() + field.slice(1).replaceAll("_", " ");
}

function extractErrorMessage(data, fallbackMessage) {
  if (!data) {
    return fallbackMessage;
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (data.non_field_errors) {
    return stringifyFieldValue(data.non_field_errors);
  }

  const [firstField, firstValue] = Object.entries(data)[0] || [];

  if (!firstField) {
    return fallbackMessage;
  }

  return `${prettifyFieldName(firstField)}: ${stringifyFieldValue(firstValue)}`;
}

export function getFieldErrors(error) {
  if (!(error instanceof ApiError) || !error.data || typeof error.data !== "object") {
    return {};
  }

  return Object.fromEntries(
    Object.entries(error.data).map(([field, value]) => [field, stringifyFieldValue(value)]),
  );
}

export function getErrorMessage(error, fallbackMessage) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return fallbackMessage;
}

export async function refreshSession() {
  const refresh = getRefreshToken();

  if (!refresh) {
    clearSession();
    return null;
  }

  if (!refreshRequest) {
    refreshRequest = (async () => {
      try {
        const response = await fetch(buildUrl("/api/auth/refresh/"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh }),
        });
        const data = await parseResponse(response);

        if (!response.ok || !data?.access) {
          clearSession();
          return null;
        }

        saveSession({
          access: data.access,
          refresh: data.refresh || refresh,
        });

        return data.access;
      } catch {
        clearSession();
        return null;
      }
    })().finally(() => {
      refreshRequest = null;
    });
  }

  return refreshRequest;
}

export async function apiRequest(
  path,
  { method = "GET", body, headers = {}, auth = false, retryOnUnauthorized = true } = {},
) {
  const requestHeaders = new Headers(headers);
  const requestBody = body === undefined ? undefined : JSON.stringify(body);

  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const accessToken = getAccessToken();

    if (accessToken) {
      requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  let response = await fetch(buildUrl(path), {
    method,
    headers: requestHeaders,
    body: requestBody,
    cache: "no-store",
  });

  if (auth && response.status === 401 && retryOnUnauthorized) {
    const refreshedAccessToken = await refreshSession();

    if (refreshedAccessToken) {
      requestHeaders.set("Authorization", `Bearer ${refreshedAccessToken}`);
      response = await fetch(buildUrl(path), {
        method,
        headers: requestHeaders,
        body: requestBody,
        cache: "no-store",
      });
    }
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(data, "No se ha podido completar la operación."),
      response.status,
      data,
    );
  }

  return data;
}
