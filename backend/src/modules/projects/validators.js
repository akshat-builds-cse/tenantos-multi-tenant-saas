import { z } from "zod";
import { PROJECT_STATUSES, PROJECT_PRIORITIES } from "./model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ObjectId format");

const dueDateSchema = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"), z.literal(""), z.null()])
  .optional()
  .transform((val) => (val ? new Date(`${val}T00:00:00.000Z`) : null));

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(2, "Project name must be at least 2 characters").max(120),
    description: z.string().trim().max(2000).optional().default(""),
    status: z.enum(PROJECT_STATUSES).optional().default("planned"),
    priority: z.enum(PROJECT_PRIORITIES).optional().default("medium"),
    dueDate: dueDateSchema,
    tags: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
    assignedTo: z.array(objectIdSchema).optional().default([]),
  })
  .strict();

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(PROJECT_STATUSES).optional(),
    priority: z.enum(PROJECT_PRIORITIES).optional(),
    dueDate: dueDateSchema,
    tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
    assignedTo: z.array(objectIdSchema).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const projectIdParamSchema = z.object({ id: objectIdSchema }).strict();
