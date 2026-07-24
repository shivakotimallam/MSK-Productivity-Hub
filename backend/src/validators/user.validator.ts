import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().min(3, "Name should contain at least 3 characters").optional(),
  email: z.string().email().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});
