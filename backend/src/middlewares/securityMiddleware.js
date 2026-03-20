import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { assertSafePayload } from "../utils/validation.js";

// Cabecalhos de seguranca HTTP.
export const securityHeaders = helmet({
  crossOriginResourcePolicy: false
});

// Rate limit basico por IP.
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Muitas requisicoes. Tente novamente em alguns minutos."
  }
});

// Bloqueia payloads com chaves perigosas ($ ou .).
export function payloadGuard(req, res, next) {
  try {
    assertSafePayload(req.body);
    assertSafePayload(req.query);
    assertSafePayload(req.params);
    next();
  } catch (error) {
    next(error);
  }
}
