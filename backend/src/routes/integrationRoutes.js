import { Router } from "express";
import { lookupCep, lookupWeather } from "../controllers/integrationController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

// Rotas de integracao com serviços externos.
const router = Router();

router.get("/cep/:cep", authMiddleware, lookupCep);
router.get("/weather", authMiddleware, lookupWeather);

export default router;
