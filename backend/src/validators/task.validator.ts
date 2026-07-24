import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  recurrence: z.enum(["NONE", "DAILY", "WEEKLY", "CUSTOM"]).default("NONE"),
  recurrenceDays: z.string().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  status: z.enum(["PENDING", "COMPLETED"]).optional(),
  recurrence: z.enum(["NONE", "DAILY", "WEEKLY", "CUSTOM"]).optional(),
  recurrenceDays: z.string().optional(),
});
