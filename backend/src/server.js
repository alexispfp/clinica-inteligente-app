import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

// Inicializa conexao com o banco e sobe o servidor HTTP.
async function startServer() {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      console.log(`Backend running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

startServer();
