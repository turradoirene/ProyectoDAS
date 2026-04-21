import { clearSession, saveSession } from "../lib/storage";
import { apiRequest } from "./api";

export function registerUser(payload) {
  return apiRequest("/api/users/register/", {
    method: "POST",
    body: payload,
  });
}

export async function loginUser(payload) {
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
  clearSession();
}
