import { Router } from "express";
import { adminAuth, requireRole } from "../middlewares/adminAuth.js";
import { validate } from "../middlewares/validate.js";
import { getDashboardOverview } from "../controllers/dashboardController.js";
import {
  deleteEnquiry,
  getEnquiryById,
  listEnquiries,
  updateEnquiry,
  updateEnquirySchema,
} from "../controllers/enquiryController.js";
import { serviceHandlers, serviceSchema } from "../controllers/serviceController.js";
import { projectHandlers, projectSchema } from "../controllers/projectController.js";
import { blogHandlers, blogSchema } from "../controllers/blogController.js";
import { testimonialHandlers, testimonialSchema } from "../controllers/testimonialController.js";
import {
  createUser,
  createUserSchema,
  deleteUser,
  listUsers,
  updateUser,
  updateUserSchema,
} from "../controllers/userController.js";
import {
  getSettings,
  listActivityLogs,
  updateSettings,
  updateSettingsSchema,
} from "../controllers/settingsController.js";

const router = Router();

router.use(adminAuth);

// Dashboard overview
router.get("/dashboard", getDashboardOverview);

// Enquiries
router.get("/enquiries", listEnquiries);
router.get("/enquiries/:id", getEnquiryById);
router.patch("/enquiries/:id", validate(updateEnquirySchema), updateEnquiry);
router.delete("/enquiries/:id", deleteEnquiry);

// Services CRUD
router.get("/services", serviceHandlers.list);
router.post("/services", validate(serviceSchema), serviceHandlers.create);
router.patch("/services/:id", validate(serviceSchema.partial()), serviceHandlers.update);
router.delete("/services/:id", serviceHandlers.remove);

// Projects CRUD
router.get("/projects", projectHandlers.list);
router.post("/projects", validate(projectSchema), projectHandlers.create);
router.patch("/projects/:id", validate(projectSchema.partial()), projectHandlers.update);
router.delete("/projects/:id", projectHandlers.remove);

// Blogs CRUD
router.get("/blogs", blogHandlers.list);
router.post("/blogs", validate(blogSchema), blogHandlers.create);
router.patch("/blogs/:id", validate(blogSchema.partial()), blogHandlers.update);
router.delete("/blogs/:id", blogHandlers.remove);

// Testimonials CRUD
router.get("/testimonials", testimonialHandlers.list);
router.post("/testimonials", validate(testimonialSchema), testimonialHandlers.create);
router.patch("/testimonials/:id", validate(testimonialSchema.partial()), testimonialHandlers.update);
router.delete("/testimonials/:id", testimonialHandlers.remove);

// Users & Roles
router.get("/users", listUsers);
router.post("/users", requireRole("super_admin", "admin"), validate(createUserSchema), createUser);
router.patch("/users/:id", requireRole("super_admin", "admin"), validate(updateUserSchema), updateUser);
router.delete("/users/:id", requireRole("super_admin"), deleteUser);

// Activity & Settings
router.get("/activity", listActivityLogs);
router.get("/settings", getSettings);
router.patch("/settings", validate(updateSettingsSchema), updateSettings);

export default router;
