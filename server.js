import http from "node:http";
import app from "./src/app.js";
import { connectDB, disconnectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";
import { seedAdmin } from "./src/utils/seedAdmin.js";

let server;

async function startServer() {
  try {
    await connectDB();
    await seedAdmin();

    server = http.createServer(app);
    server.listen(env.port, () => {
      console.log(
        `DevSparks API running in ${env.nodeEnv} mode on http://localhost:${env.port}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);

  const closeServer = () =>
    new Promise((resolve, reject) => {
      if (!server) return resolve();
      server.close((err) => (err ? reject(err) : resolve()));
    });

  try {
    await closeServer();
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error("Error during graceful shutdown:", error.message);
    process.exit(1);
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

startServer();
