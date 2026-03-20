import { httpError } from "./httpError.js";

// Detecta chaves potencialmente perigosas ($ e .) em payloads.
function hasDangerousKeys(value) {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (Array.isArray(value)) {
    return value.some(hasDangerousKeys);
  }

  return Object.entries(value).some(([key, nestedValue]) => {
    if (key.includes("$") || key.includes(".")) {
      return true;
    }

    return hasDangerousKeys(nestedValue);
  });
}

// Rejeita payloads com operadores proibidos do MongoDB.
export function assertSafePayload(payload) {
  if (hasDangerousKeys(payload)) {
    throw httpError(400, "Payload inválido.");
  }
}

// Valida strings com tamanho maximo e obrigatoriedade.
export function getString(value, fieldName, { required = true, max = 120 } = {}) {
  if (value == null || value === "") {
    if (!required) {
      return "";
    }

    throw httpError(400, `${fieldName} é obrigatório.`);
  }

  if (typeof value !== "string") {
    throw httpError(400, `${fieldName} inválido.`);
  }

  const normalized = value.trim();
  if (!normalized && required) {
    throw httpError(400, `${fieldName} é obrigatório.`);
  }

  if (normalized.length > max) {
    throw httpError(400, `${fieldName} excede o tamanho permitido.`);
  }

  return normalized;
}

// Normaliza e valida e-mail.
export function getEmail(value) {
  const email = getString(value, "E-mail", { max: 160 }).toLowerCase();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!isValid) {
    throw httpError(400, "E-mail inválido.");
  }

  return email;
}

// Valida senha com tamanho minimo.
export function getPassword(value) {
  const password = getString(value, "Senha", { max: 120 });
  if (password.length < 6) {
    throw httpError(400, "A senha deve ter pelo menos 6 caracteres.");
  }

  return password;
}

// Garante role valido.
export function getRole(value) {
  if (value === "secretary" || value === "doctor") {
    return value;
  }

  return "patient";
}

// Valida inteiros positivos com limites.
export function getPositiveInteger(value, fieldName, { min = 1, max = 480, fallback } = {}) {
  const numericValue = value == null || value === "" ? fallback : Number(value);

  if (!Number.isInteger(numericValue) || numericValue < min || numericValue > max) {
    throw httpError(400, `${fieldName} inválido.`);
  }

  return numericValue;
}

// Valida e normaliza CEP.
export function getCep(value) {
  const cep = getString(value, "CEP", { max: 9 }).replace(/\D/g, "");
  if (cep.length !== 8) {
    throw httpError(400, "CEP inválido.");
  }

  return cep;
}

// Valida string no formato de ObjectId.
export function getObjectIdLike(value, fieldName, { required = true } = {}) {
  if ((value == null || value === "") && !required) {
    return "";
  }

  const id = getString(value, fieldName, { required, max: 40 });
  if (!/^[a-f0-9]{24}$/i.test(id)) {
    throw httpError(400, `${fieldName} inválido.`);
  }

  return id;
}

// Valida data no formato ISO (YYYY-MM-DD).
export function getIsoDate(value, fieldName = "Data") {
  const dateValue = getString(value, fieldName, { max: 10 });

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    throw httpError(400, `${fieldName} inválida.`);
  }

  const parsedDate = new Date(`${dateValue}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    throw httpError(400, `${fieldName} inválida.`);
  }

  return dateValue;
}
