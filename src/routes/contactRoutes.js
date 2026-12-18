import { Router } from "express";
import {
  createInquiry,
  createInquirySchema,
  getInquiries,
} from "../controllers/contactController.js";
import { contactRateLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";

const router = Router();

router.post("/", contactRateLimiter, validate(createInquirySchema), createInquiry);
router.get("/", getInquiries);

export default router;
