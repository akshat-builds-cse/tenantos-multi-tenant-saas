import { z } from "zod";
import { PROJECT_STATUSES } from "./model.js";

const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid ObjectId format");

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(2, "Project name must be at least 2 characters").max(120),
    description: z.string().trim().max(2000).optional().default(""),
    status: z.enum(PROJECT_STATUSES).optional().default("planned"),
    assignedTo: z.array(objectIdSchema).max(50).optional().default([])
  })
  .strict();

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(PROJECT_STATUSES).optional(),
    assignedTo: z.array(objectIdSchema).max(50).optional()
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update"
  });

export const projectIdParamSchema = z.object({ id: objectIdSchema }).strict();
