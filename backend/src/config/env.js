import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mantem variaveis do Docker/SO como prioridade maxima.
// Carrega .env local e depois o .env da raiz como fallback.
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

// Normaliza variaveis usadas pelo backend.
export const env = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/clinica_inteligente",
  jwtSecret: process.env.JWT_SECRET || "dev-secret",
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || "",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173"
};
