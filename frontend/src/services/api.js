import { getAuth } from "./auth";

// Base URL do backend (Vite env ou fallback local).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Wrapper para fetch com JSON e token JWT.
export async function apiFetch(path, options = {}) {
  const auth = getAuth();
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");

  if (auth.token) {
    headers.set("Authorization", `Bearer ${auth.token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Erro na requisicao.");
  }

  return data;
}
