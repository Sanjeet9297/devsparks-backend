import mongoose from "mongoose";
import { z } from "zod";
import User, { USER_ROLES } from "../models/User.js";
import { hashPassword } from "../utils/seedAdmin.js";
import { logActivity } from "../utils/logActivity.js";

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(USER_ROLES).optional().default("editor"),
  title: z.string().trim().max(80).optional().default("Team Member"),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  title: z.string().trim().max(80).optional(),
  isActive: z.boolean().optional(),
});

export async function listUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return res.status(200).json({ success: true, data: users });
}

export async function createUser(req, res) {
  const { name, email, password, role, title } = req.body;
  const existing = await User.findOne({ email }).lean();
  if (existing) {
    return res.status(409).json({ success: false, message: "A user with this email already exists." });
  }

  const user = await User.create({
    name,
    email,
    passwordHash: hashPassword(password),
    role,
    title,
  });

  void logActivity({
    action: `Team member added: ${user.name}`,
    actor: req.admin?.name || "Admin",
    target: String(user._id),
    tone: "purple",
  });

  return res.status(201).json({
    success: true,
    message: "User created successfully.",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
}

export async function updateUser(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid user ID." });
  }

  const user = await User.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  }).lean();

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  void logActivity({
    action: `User updated: ${user.name}`,
    actor: req.admin?.name || "Admin",
    target: String(user._id),
    tone: "blue",
  });

  return res.status(200).json({
    success: true,
    message: "User updated successfully.",
    data: user,
  });
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid user ID." });
  }
  if (id === req.admin?.id) {
    return res.status(400).json({ success: false, message: "You cannot delete your own account." });
  }

  const deleted = await User.findByIdAndDelete(id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  void logActivity({
    action: `User removed: ${deleted.name}`,
    actor: req.admin?.name || "Admin",
    target: String(deleted._id),
    tone: "orange",
  });

  return res.status(200).json({ success: true, message: "User deleted successfully." });
}
