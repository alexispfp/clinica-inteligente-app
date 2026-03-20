// Chave do localStorage para sessao.
const STORAGE_KEY = "clinica.auth";

// Recupera sessao salva (token + usuario).
export function getAuth() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : { token: "", user: null };
}

// Persiste sessao localmente.
export function saveAuth(auth) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

// Remove sessao do navegador.
export function clearAuth() {
  localStorage.removeItem(STORAGE_KEY);
}
