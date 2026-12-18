import { z } from "zod";
import Project from "../models/Project.js";
import { createCrudHandlers } from "../utils/crudFactory.js";

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(2000),
  tags: z.array(z.string().trim()).optional().default([]),
  status: z.enum(["live", "draft"]).optional().default("live"),
  thumbnailUrl: z.string().trim().optional().default(""),
  liveUrl: z.string().trim().optional().default(""),
});

export const projectHandlers = createCrudHandlers({
  Model: Project,
  resourceName: "Project",
  titleField: "title",
  tone: "blue",
});
