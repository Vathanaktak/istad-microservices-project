import { z } from "zod";

export const checkoutAddressSchema = z.object({
  street: z.string().min(2, "Street address is required"),
  city: z.string().min(2, "City is required"),
  postalCode: z.string().min(2, "Postal code is required"),
});

export type CheckoutAddressValues = z.infer<typeof checkoutAddressSchema>;
