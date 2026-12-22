import { z } from "zod";
import SiteSettings from "../models/SiteSettings.js";
import ActivityLog from "../models/ActivityLog.js";
import { logActivity } from "../utils/logActivity.js";

export const updateSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().max(160).optional(),
  contactEmail: z.string().trim().email().optional(),
  contactPhone: z.string().trim().max(40).optional(),
  contactLocation: z.string().trim().max(120).optional(),
  instagram: z.string().trim().max(250).optional(),
  linkedinUrl: z.string().trim().max(250).optional(),
  githubUrl: z.string().trim().max(250).optional(),
  maintenanceMode: z.boolean().optional(),

  heroTitle: z.string().trim().max(160).optional(),
  heroHighlight: z.string().trim().max(120).optional(),
  heroSubtitle: z.string().trim().max(500).optional(),
  heroImageUrl: z.string().trim().optional(),
  heroPrimaryCta: z.string().trim().max(60).optional(),
  heroSecondaryCta: z.string().trim().max(60).optional(),

  stats: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(30),
        label: z.string().trim().min(1).max(60),
      })
    )
    .max(6)
    .optional(),

  aboutTitle: z.string().trim().max(140).optional(),
  aboutSubtitle: z.string().trim().max(400).optional(),
  aboutStory: z.string().trim().max(2000).optional(),
  aboutImageUrl: z.string().trim().optional(),
  missionText: z.string().trim().max(600).optional(),
  visionText: z.string().trim().max(600).optional(),

  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(2).max(240),
        answer: z.string().trim().min(2).max(1500),
      })
    )
    .max(20)
    .optional(),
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
    action: "Website content & settings updated",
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
