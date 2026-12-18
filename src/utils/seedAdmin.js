import crypto from "node:crypto";
import User from "../models/User.js";
import SiteSettings from "../models/SiteSettings.js";
import { env } from "../config/env.js";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, expectedHex] = String(storedHash || "").split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

/**
 * Seed default Super Admin and SiteSettings if none exist.
 */
export async function seedAdmin() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const email = env.adminEmail || "admin@devsparks.in";
    const password = env.adminPassword || "devsparks-admin-change-me";
    await User.create({
      name: "Sanjeet Kumar",
      email,
      passwordHash: hashPassword(password),
      role: "super_admin",
      title: "Super Admin",
    });
    console.log(`[Seed] Default Super Admin created (${email})`);
  }

  const settingsCount = await SiteSettings.countDocuments();
  if (settingsCount === 0) {
    await SiteSettings.create({});
    console.log("[Seed] Default SiteSettings initialized");
  }
}
