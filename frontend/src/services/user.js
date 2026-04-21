import { apiRequest } from "./api";

export function getProfile() {
  return apiRequest("/api/users/profile/", { auth: true });
}

export function updateProfile(payload) {
  return apiRequest("/api/users/profile/", {
    method: "PUT",
    body: payload,
    auth: true,
  });
}

export function changePassword(payload) {
  return apiRequest("/api/users/profile/password/", {
    method: "PUT",
    body: payload,
    auth: true,
  });
}
