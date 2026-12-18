import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";

/**
 * Verify JWT from Authorization: Bearer <token> header and load the admin user.
 */
export async function adminAuth(req, res, next) {
  if (!env.jwtSecret) {
    return res.status(503).json({
      success: false,
      message: "Admin authentication is not configured on the server.",
    });
  }

  const authHeader = req.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: authentication token is required.",
    });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id).lean();
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: account not found or inactive.",
      });
    }

    req.admin = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      avatar: user.avatar,
    };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: invalid or expired token.",
    });
  }
}

/**
 * Optional role guard middleware.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient permissions.",
      });
    }
    return next();
  };
}
