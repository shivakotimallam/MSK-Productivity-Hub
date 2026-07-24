import { z } from "zod";

export const createHabitSchema = z.object({
  title: z.string().min(1, "Title is required"),
});

export const updateHabitSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  streak: z.number().int().min(0).optional(),
});

export const createHabitLogSchema = z.object({
  date: z.string(),
  completed: z.boolean().default(false),
});
