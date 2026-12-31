import mongoose from "mongoose";
import { z } from "zod";
import Contact, { SERVICE_OPTIONS, STATUS_OPTIONS } from "../models/Contact.js";
import { sendInquiryNotification } from "../utils/sendEmail.js";
import { logActivity } from "../utils/logActivity.js";

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please provide a valid email address").transform((v) => v.toLowerCase()),
  phone: z.string().trim().max(30).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  service: z.enum(SERVICE_OPTIONS, { error: "Please select a valid service option" }),
  budget: z.string().trim().max(80).optional().default(""),
  timeline: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const updateEnquirySchema = z
  .object({
    status: z.enum(STATUS_OPTIONS).optional(),
    adminNotes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => data.status !== undefined || data.adminNotes !== undefined, {
    message: "Provide status or adminNotes to update.",
  });

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function createPublicEnquiry(req, res) {
  const { name, email, phone, company, service, budget, timeline, message } = req.body;

  const enquiry = await Contact.create({
    name,
    email,
    phone: phone || "",
    company: company || "",
    service,
    budget: budget || "",
    timeline: timeline || "",
    message,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") || undefined,
  });

  void sendInquiryNotification(enquiry);
  void logActivity({
    action: `New enquiry received from ${name}`,
    actor: name,
    target: String(enquiry._id),
    tone: "orange",
  });

  return res.status(201).json({
    success: true,
    message: "Thank you! Your inquiry has been received.",
    data: { id: enquiry._id, createdAt: enquiry.createdAt },
  });
}

export async function listEnquiries(req, res) {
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
    filter.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
      { company: regex },
      { budget: regex },
      { message: regex },
    ];
  }

  const sortOrder = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

  const [enquiries, total] = await Promise.all([
    Contact.find(filter).sort(sortOrder).skip(skip).limit(limit).lean(),
    Contact.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    data: enquiries,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
}

export async function getEnquiryById(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid enquiry ID." });
  }
  const enquiry = await Contact.findById(id).lean();
  if (!enquiry) {
    return res.status(404).json({ success: false, message: "Enquiry not found." });
  }
  return res.status(200).json({ success: true, data: enquiry });
}

export async function updateEnquiry(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid enquiry ID." });
  }

  const updates = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.adminNotes !== undefined) updates.adminNotes = req.body.adminNotes;

  const enquiry = await Contact.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).lean();

  if (!enquiry) {
    return res.status(404).json({ success: false, message: "Enquiry not found." });
  }

  void logActivity({
    action: `Enquiry updated (${enquiry.status}): ${enquiry.name}`,
    actor: req.admin?.name || "Admin",
    target: String(enquiry._id),
    tone: "blue",
  });

  return res.status(200).json({
    success: true,
    message: "Enquiry updated successfully.",
    data: enquiry,
  });
}

export async function deleteEnquiry(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid enquiry ID." });
  }

  const deleted = await Contact.findByIdAndDelete(id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: "Enquiry not found." });
  }

  void logActivity({
    action: `Enquiry deleted: ${deleted.name}`,
    actor: req.admin?.name || "Admin",
    target: String(deleted._id),
    tone: "orange",
  });

  return res.status(200).json({
    success: true,
    message: "Enquiry deleted successfully.",
  });
}
