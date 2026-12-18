import { Router } from "express";
import mongoose from "mongoose";
import contactRoutes from "./contactRoutes.js";

const router = Router();

const MONGO_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

router.get("/health", (req, res) => {
  const readyState = mongoose.connection.readyState;
  const isConnected = readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    status: isConnected ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    database: {
      connected: isConnected,
      state: MONGO_STATES[readyState] || "unknown",
    },
  });
});

router.use("/contact", contactRoutes);

export default router;
