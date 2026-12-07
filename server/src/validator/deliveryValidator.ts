import z from "zod";

export const createDeliverySchema = z
  .object({
    item: z.string().trim().min(1, "Item is required"),
    description: z.string().trim().optional(),
    specialInstructions: z.string().trim().optional(),
    senderPhone: z
      .string()
      .trim()
      .regex(/^\d{11}$/, "Enter a valid 11-digit phone number"),
    recipientPhone: z
      .string()
      .trim()
      .regex(/^\d{11}$/, "Enter a valid 11-digit phone number"),
    recipientName: z.string().trim().min(1, "Recipient name is required"),
    pickupAddress: z.string().trim().min(1, "Pick-up addressis required"),
    deliveryAddress: z.string().trim().min(1, "Delivery addressis required"),
  })
  .strict();
