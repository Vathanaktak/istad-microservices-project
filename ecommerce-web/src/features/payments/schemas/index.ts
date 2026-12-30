import { z } from "zod";

export const createPaymentSchema = z.object({
  order_id: z.string().min(1),
  method: z.enum(["BAKONG", "STRIPE"]),
  ui_mode: z.enum(["elements", "form", "embedded_page", "hosted_page"]).default("elements"),
});
