import crypto from "node:crypto";
import { z } from "zod";
import Contact, { SERVICE_OPTIONS } from "../models/Contact.js";
import { env } from "../config/env.js";
import { sendInquiryNotification } from "../utils/sendEmail.js";

export const createInquirySchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .transform((val) => val.toLowerCase()),
  service: z.enum(SERVICE_OPTIONS, {
    error: "Please select a valid service option",
  }),
  message: z
    .string({ error: "Message is required" })
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be at most 2000 characters"),
});

const isValidAdminKey = (providedKey, expectedKey) => {
  if (!providedKey || !expectedKey) return false;
  const providedBuf = Buffer.from(providedKey);
  const expectedBuf = Buffer.from(expectedKey);
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
};

/**
 * POST /api/v1/contact
 * Create a new project inquiry and trigger a non-blocking email notification.
 */
export async function createInquiry(req, res) {
  const { name, email, service, message } = req.body;

  const inquiry = await Contact.create({
    name,
    email,
    service,
    message,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") || undefined,
  });

  // Non-blocking notification so email latency or SMTP errors never fail the request
  void sendInquiryNotification(inquiry);

  return res.status(201).json({
    success: true,
    message: "Thank you! Your inquiry has been received.",
    data: {
      id: inquiry._id,
      createdAt: inquiry.createdAt,
    },
  });
}

/**
 * GET /api/v1/contact
 * Return paginated inquiries sorted newest first. Protected by x-api-key header.
 */
export async function getInquiries(req, res) {
  if (!env.adminApiKey) {
    return res.status(503).json({
      success: false,
      message: "Admin API key is not configured on the server.",
    });
  }

  const providedKey = req.get("x-api-key");
  if (!isValidAdminKey(providedKey, env.adminApiKey)) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: invalid or missing x-api-key header.",
    });
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [inquiries, total] = await Promise.all([
    Contact.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Contact.countDocuments(),
  ]);

  return res.status(200).json({
    success: true,
    data: inquiries,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
}
