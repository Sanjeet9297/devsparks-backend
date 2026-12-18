import { Router } from "express";
import {
  changePassword,
  changePasswordSchema,
  getMe,
  login,
  loginSchema,
  updateProfile,
  updateProfileSchema,
} from "../controllers/authController.js";
import { adminAuth } from "../middlewares/adminAuth.js";
import { adminLoginRateLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";

const router = Router();

router.post("/login", adminLoginRateLimiter, validate(loginSchema), login);

router.use(adminAuth);
router.get("/me", getMe);
router.patch("/profile", validate(updateProfileSchema), updateProfile);
router.patch("/password", validate(changePasswordSchema), changePassword);

export default router;
