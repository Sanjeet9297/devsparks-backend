import { rateLimit } from "express-rate-limit";

/**
 * Rate limiter for public contact form submissions (max 5 per 15 minutes per IP).
 */
export const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many inquiry submissions from this IP. Please try again in 15 minutes.",
  },
});

/**
 * Rate limiter for admin login attempts (max 10 per 15 minutes per IP).
 */
export const adminLoginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again in 15 minutes.",
  },
});
