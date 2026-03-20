import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { apiRateLimiter, payloadGuard, securityHeaders } from "./middlewares/securityMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";

// Express app configurado com seguranca, rotas e build do frontend.
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");

// Middlewares globais (seguranca, CORS, rate limit e payload guard).
app.use(securityHeaders);
app.use(
  cors({
    origin: env.frontendUrl,
    methods: ["GET", "POST", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(apiRateLimiter);
app.use(express.json({ limit: "200kb" }));
app.use(payloadGuard);

// Healthcheck simples para monitoramento.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Rotas de dominio.
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/integrations", integrationRoutes);

// Em producao, o backend serve o build do frontend.
if (process.env.NODE_ENV === "production") {
  app.use(express.static(frontendDistPath));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
}

app.use(errorMiddleware);

export default app;
