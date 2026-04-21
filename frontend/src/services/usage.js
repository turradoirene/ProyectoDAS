import { apiRequest } from "./api";

export function getUsage() {
  return apiRequest("/api/usage/", { auth: true });
}
