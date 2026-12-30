import { z } from "zod";

export const placeOrderSchema = z.object({
  street: z.string().min(2, "Street is required"),
  city: z.string().min(2, "City is required"),
  postalCode: z.string().min(2, "Postal code is required"),
  currency: z.enum(["USD", "KHR"]).default("USD"),
});

export type PlaceOrderFormValues = z.infer<typeof placeOrderSchema>;
