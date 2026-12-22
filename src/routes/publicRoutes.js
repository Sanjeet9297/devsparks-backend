import { Router } from "express";
import { contactRateLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import {
  createEnquirySchema,
  createPublicEnquiry,
} from "../controllers/enquiryController.js";
import Service from "../models/Service.js";
import Project from "../models/Project.js";
import Blog from "../models/Blog.js";
import Testimonial from "../models/Testimonial.js";
import SiteSettings from "../models/SiteSettings.js";

const router = Router();

router.post("/contact", contactRateLimiter, validate(createEnquirySchema), createPublicEnquiry);

router.get("/public/services", async (req, res) => {
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  const data = await Service.find({ status: "active" }).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, data });
});

router.get("/public/projects", async (req, res) => {
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  const data = await Project.find({ status: "live" }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
});

router.get("/public/blogs", async (req, res) => {
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  const data = await Blog.find({ status: "published" }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
});

router.get("/public/testimonials", async (req, res) => {
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  const data = await Testimonial.find({ status: "published" }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
});

router.get("/public/settings", async (req, res) => {
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  let data = await SiteSettings.findOne().lean();
  if (!data) {
    data = await SiteSettings.create({});
  }
  res.json({ success: true, data });
});

export default router;
