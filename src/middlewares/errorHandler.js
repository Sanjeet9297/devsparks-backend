import { ZodError } from "zod";
import { env } from "../config/env.js";

/**
 * Fallback middleware for unmatched routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Global Express 5 error-handling middleware.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Zod validation errors
  if (err instanceof ZodError || err.name === "ZodError") {
    const errors = (err.issues || []).map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : "body",
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0]?.message || "Validation failed",
      errors,
    });
  }

  // Mongoose schema validation errors
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0]?.message || "Database validation failed",
      errors,
    });
  }

  // Mongoose invalid ObjectId / cast errors
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${err.path}`,
    });
  }

  // Malformed JSON payload
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  // CORS origin rejection
  if (err.message?.startsWith("CORS:")) {
    return res.status(403).json({
      success: false,
      message: err.message,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode >= 500 && env.isProduction
      ? "Internal server error"
      : err.message || "Internal server error";

  if (statusCode >= 500) {
    console.error("Unhandled server error:", err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
