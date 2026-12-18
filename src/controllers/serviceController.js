import { z } from "zod";
import Service from "../models/Service.js";
import { createCrudHandlers } from "../utils/crudFactory.js";

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1000),
  icon: z.string().trim().max(40).optional().default("Globe"),
  status: z.enum(["active", "draft"]).optional().default("active"),
  order: z.number().int().min(0).optional().default(0),
});

export const serviceHandlers = createCrudHandlers({
  Model: Service,
  resourceName: "Service",
  titleField: "title",
  tone: "blue",
  defaultSort: { order: 1, createdAt: -1 },
});
