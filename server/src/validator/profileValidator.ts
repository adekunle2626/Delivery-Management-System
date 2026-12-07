import { z } from "zod";

export const createProfileSchema = z.object({
  vehicle: z.string().trim().min(1, "Vehicle name is required"),
  plateNumber: z.string().trim().min(1, "Plate number is required"),
});

export const updateProfileSchema = z
  .object({
    vehicle: z.string().trim().min(1).optional(),
    plateNumber: z.string().trim().min(1).optional(),
  })
  .strict();
