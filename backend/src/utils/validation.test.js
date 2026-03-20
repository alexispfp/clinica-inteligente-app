import test from "node:test";
import assert from "node:assert/strict";
import { assertSafePayload, getCep, getEmail, getObjectIdLike, getPositiveInteger } from "./validation.js";

// Evita operadores perigosos em payload.
test("rejects dangerous mongo-like operators in payload", () => {
  assert.throws(
    () => assertSafePayload({ email: { $ne: null } }),
    /Payload inválido/
  );
});

// Normaliza e-mail e CEP.
test("normalizes valid email and cep", () => {
  assert.equal(getEmail("  PACIENTE@Email.com "), "paciente@email.com");
  assert.equal(getCep("01001-000"), "01001000");
});

// Valida objectId e inteiros positivos.
test("validates object id and positive integers", () => {
  assert.equal(getObjectIdLike("507f1f77bcf86cd799439011", "Paciente"), "507f1f77bcf86cd799439011");
  assert.equal(getPositiveInteger(60, "Duração", { fallback: 60, min: 30 }), 60);
});
