import { z } from "zod";
import SiteSettings from "../models/SiteSettings.js";
import ActivityLog from "../models/ActivityLog.js";
import { logActivity } from "../utils/logActivity.js";

export const updateSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().max(160).optional(),
  contactEmail: z.string().trim().email().optional(),
  instagram: z.string().trim().max(250).optional(),
  maintenanceMode: z.boolean().optional(),
});

export async function getSettings(req, res) {
  let settings = await SiteSettings.findOne().lean();
  if (!settings) {
    settings = await SiteSettings.create({});
  }
  return res.status(200).json({ success: true, data: settings });
}

export async function updateSettings(req, res) {
  let settings = await SiteSettings.findOne();
  if (!settings) {
    settings = new SiteSettings();
  }

  Object.assign(settings, req.body);
  await settings.save();

  void logActivity({
    action: "Website settings updated",
    actor: req.admin?.name || "Admin",
    tone: "purple",
  });

  return res.status(200).json({
    success: true,
    message: "Settings updated successfully.",
    data: settings,
  });
}

export async function listActivityLogs(req, res) {
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  return res.status(200).json({ success: true, data: logs });
}
