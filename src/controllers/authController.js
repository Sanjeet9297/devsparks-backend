import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { hashPassword, verifyPassword } from "../utils/seedAdmin.js";
import { logActivity } from "../utils/logActivity.js";

export const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address").transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  title: z.string().trim().max(80).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export async function login(req, res) {
  if (!env.jwtSecret) {
    return res.status(503).json({
      success: false,
      message: "JWT_SECRET is not configured on the server.",
    });
  }

  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const token = jwt.sign(
    { id: String(user._id), email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  void logActivity({
    action: `Admin login: ${user.name}`,
    actor: user.name,
    tone: "blue",
  });

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
        avatar: user.avatar,
      },
    },
  });
}

export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: { user: req.admin },
  });
}

export async function updateProfile(req, res) {
  const user = await User.findByIdAndUpdate(
    req.admin.id,
    { name: req.body.name, title: req.body.title },
    { new: true, runValidators: true }
  ).lean();

  return res.status(200).json({
    success: true,
    message: "Profile updated.",
    data: {
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
        avatar: user.avatar,
      },
    },
  });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.admin.id).select("+passwordHash");
  if (!user || !verifyPassword(req.body.currentPassword, user.passwordHash)) {
    return res.status(400).json({
      success: false,
      message: "Current password is incorrect.",
    });
  }

  user.passwordHash = hashPassword(req.body.newPassword);
  await user.save();

  void logActivity({
    action: "Password updated",
    actor: user.name,
    tone: "purple",
  });

  return res.status(200).json({
    success: true,
    message: "Password updated successfully.",
  });
}
