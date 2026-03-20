import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase() {
  // Sanitiza filtros para evitar injecoes no MongoDB.
  mongoose.set("sanitizeFilter", true);
  await mongoose.connect(env.mongoUri);
}
