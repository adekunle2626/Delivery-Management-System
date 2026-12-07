import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Name is required"),
  lastName: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(["customer", "driver"]).default("customer"),
  phone: z
    .string()
    .trim()
    .regex(/^\d{11}$/, "Enter a valid 11-digit phone number"),
  password: z.string().trim().min(1, "Password is required"),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().trim().min(1, "Password is required"),
});