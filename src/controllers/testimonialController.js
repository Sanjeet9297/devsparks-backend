import { z } from "zod";
import Testimonial from "../models/Testimonial.js";
import { createCrudHandlers } from "../utils/crudFactory.js";

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  company: z.string().trim().max(120).optional().default(""),
  quote: z.string().trim().min(5).max(1000),
  rating: z.number().int().min(1).max(5).optional().default(5),
  status: z.enum(["published", "hidden"]).optional().default("published"),
});

export const testimonialHandlers = createCrudHandlers({
  Model: Testimonial,
  resourceName: "Testimonial",
  titleField: "clientName",
  tone: "purple",
});
