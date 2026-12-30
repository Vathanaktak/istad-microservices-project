import type { CurrencyCode, PaymentMethod, PaymentStatus, StripeUiMode } from "@/types";

export interface CreatePaymentPayload {
  order_id: string;
  method: PaymentMethod;
  ui_mode?: StripeUiMode;
}

export interface PaymentOutDto {
  id: string;
  order_id: string;
  amount: string | number;
  currency: CurrencyCode;
  method: PaymentMethod;
  status: PaymentStatus;
  transaction_ref: string | null;
  failure_reason: string | null;
  needs_refund: boolean;
  expires_at: string;
  paid_at: string | null;
}

export interface PaymentCreatedDto extends PaymentOutDto {
  ui_mode?: StripeUiMode | null;
  client_secret?: string | null;
  publishable_key?: string | null;
  checkout_url?: string | null;
  qr_url?: string | null;
  md5?: string | null;
}
