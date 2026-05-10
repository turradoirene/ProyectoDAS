import { clearSession, getAccessToken, getRefreshToken, saveSession } from "../lib/storage";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(
  /\/$/,
  "",
);

// Se reutiliza la misma promesa de refresco para evitar lanzar varias
// peticiones simultaneas cuando varias llamadas reciben un 401 a la vez.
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
  // Unifica la construccion de URLs para no repetir barras ni logica de base URL.
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseResponse(response) {
  // El backend puede devolver JSON, texto plano o respuestas vacias.
  // Esta funcion normaliza esos tres casos antes de que los consuma la app.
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
  // Se intenta convertir la respuesta del backend a un mensaje legible
  // para mostrarlo directamente en formularios y pantallas.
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
  // Convierte errores del backend en un objeto campo -> mensaje para
  // rellenar facilmente los mensajes de validacion del frontend.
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
    // Si no hay refresh token, la sesion ya no se puede recuperar.
    clearSession();
    return null;
  }

  if (!refreshRequest) {
    // Solo la primera peticion inicia el refresco; las demas esperan su resultado.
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
          // Si el refresco falla, se limpia la sesion para forzar un nuevo login.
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
  // Esta funcion centraliza todas las llamadas HTTP de la aplicacion:
  // prepara cabeceras, adjunta JWT y gestiona reintentos tras expirar el access token.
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
    // Si el token de acceso ha caducado, se intenta refrescar una vez
    // y se repite la peticion original con el nuevo token.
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
    // Se lanza un error enriquecido para que cada pantalla decida
    // si mostrar mensaje global, errores de campo o redireccionar.
    throw new ApiError(
      extractErrorMessage(data, "No se ha podido completar la operación."),
      response.status,
      data,
    );
  }

  return data;
}
