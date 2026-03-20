import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "./app.js";

// Garante que a rota de healthcheck exista.
test("app registers api health route", () => {
  const routes = app._router.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods)
    }));

  assert.deepEqual(
    routes.some((route) => route.path === "/api/health" && route.methods.includes("get")),
    true
  );
});

// Garante que a previsao exige autenticacao.
test("weather integration route requires authentication", async () => {
  const response = await request(app).get("/api/integrations/weather?city=Sao%20Paulo&date=2026-03-20");

  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Token não informado.");
});
