import { z } from "zod";
import Blog from "../models/Blog.js";
import { createCrudHandlers } from "../utils/crudFactory.js";

export const blogSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(200).transform((v) => v.toLowerCase().replace(/\s+/g, "-")),
  category: z.string().trim().max(60).optional().default("Engineering"),
  summary: z.string().trim().min(5).max(500),
  content: z.string().trim().min(10),
  status: z.enum(["published", "draft"]).optional().default("published"),
  authorName: z.string().trim().max(100).optional().default("DevSparks Team"),
});

export const blogHandlers = createCrudHandlers({
  Model: Blog,
  resourceName: "Blog",
  titleField: "title",
  tone: "green",
});
