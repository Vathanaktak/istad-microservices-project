export type CurrencyCode = "USD" | "KHR";

export type OrderStatus = "PENDING" | "PAID" | "APPROVED" | "CANCELLING" | "CANCELLED";

export type PaymentMethod = "BAKONG" | "STRIPE";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export type StripeUiMode = "elements" | "form" | "embedded_page" | "hosted_page";

export interface ApiErrorPayload {
  detail?: string;
  message?: string;
  status?: number;
}
