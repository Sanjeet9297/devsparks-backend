import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { z } from "zod";
import Contact, { SERVICE_OPTIONS, STATUS_OPTIONS } from "../models/Contact.js";
import { env } from "../config/env.js";

export const loginAdminSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .transform((val) => val.toLowerCase()),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

export const updateInquirySchema = z
  .object({
    status: z
      .enum(STATUS_OPTIONS, {
        error: "Invalid status value",
      })
      .optional(),
    adminNotes: z
      .string()
      .trim()
      .max(2000, "Admin notes must be at most 2000 characters")
      .optional(),
  })
  .refine(
    (data) => data.status !== undefined || data.adminNotes !== undefined,
    { message: "Provide at least status or adminNotes to update." }
  );

const safeEqual = (a, b) => {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * POST /api/v1/admin/login
 */
export async function loginAdmin(req, res) {
  if (!env.adminEmail || !env.adminPassword || !env.jwtSecret) {
    return res.status(503).json({
      success: false,
      message: "Admin credentials or JWT secret are not configured on the server.",
    });
  }

  const { email, password } = req.body;
  const isEmailMatch = safeEqual(email, env.adminEmail);
  const isPasswordMatch = safeEqual(password, env.adminPassword);

  if (!isEmailMatch || !isPasswordMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const token = jwt.sign(
    { email: env.adminEmail, role: "admin" },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      token,
      admin: {
        email: env.adminEmail,
        role: "admin",
      },
    },
  });
}

/**
 * GET /api/v1/admin/me
 */
export function getAdminMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      admin: req.admin,
    },
  });
}

/**
 * GET /api/v1/admin/stats
 */
export async function getAdminStats(req, res) {
  const [statusAgg, serviceAgg, recentInquiries] = await Promise.all([
    Contact.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Contact.aggregate([
      { $group: { _id: "$service", count: { $sum: 1 } } },
    ]),
    Contact.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const byStatus = {
    new: 0,
    reviewed: 0,
    replied: 0,
    archived: 0,
  };

  let total = 0;
  for (const row of statusAgg) {
    if (row._id in byStatus) {
      byStatus[row._id] = row.count;
    }
    total += row.count;
  }

  const byService = {};
  for (const service of SERVICE_OPTIONS) {
    byService[service] = 0;
  }
  for (const row of serviceAgg) {
    if (row._id) {
      byService[row._id] = row.count;
    }
  }

  return res.status(200).json({
    success: true,
    data: {
      total,
      byStatus,
      byService,
      recentInquiries,
    },
  });
}

/**
 * GET /api/v1/admin/inquiries
 */
export async function listAdminInquiries(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 15));
  const skip = (page - 1) * limit;

  const filter = {};
  const { status, service, search, sort } = req.query;

  if (status && status !== "all" && STATUS_OPTIONS.includes(status)) {
    filter.status = status;
  }

  if (service && service !== "all" && SERVICE_OPTIONS.includes(service)) {
    filter.service = service;
  }

  if (typeof search === "string" && search.trim().length > 0) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ name: regex }, { email: regex }, { message: regex }];
  }

  const sortOrder = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

  const [inquiries, total] = await Promise.all([
    Contact.find(filter).sort(sortOrder).skip(skip).limit(limit).lean(),
    Contact.countDocuments(filter),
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

/**
 * GET /api/v1/admin/inquiries/:id
 */
export async function getAdminInquiryById(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  const inquiry = await Contact.findById(id).lean();
  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: "Inquiry not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: inquiry,
  });
}

/**
 * PATCH /api/v1/admin/inquiries/:id
 */
export async function updateAdminInquiry(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  const updates = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.adminNotes !== undefined) updates.adminNotes = req.body.adminNotes;

  const inquiry = await Contact.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).lean();

  if (!inquiry) {
    return res.status(404).json({
      success: false,
      message: "Inquiry not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Inquiry updated successfully.",
    data: inquiry,
  });
}

/**
 * DELETE /api/v1/admin/inquiries/:id
 */
export async function deleteAdminInquiry(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
  }

  const deleted = await Contact.findByIdAndDelete(id).lean();
  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: "Inquiry not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Inquiry deleted successfully.",
  });
}
