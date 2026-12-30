import type { CurrencyCode, OrderStatus } from "@/types";

export interface OrderItemDto {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subTotal: number;
}

export interface OrderDto {
  id: string;
  trackingId?: string;
  customerUsername: string;
  totalAmount: number;
  currency: CurrencyCode;
  status: OrderStatus;
  orderStatus?: OrderStatus;
  street?: string | null;
  city?: string | null;
  postalCode?: string | null;
  paymentId?: string | null;
  transactionRef?: string | null;
  createdAt?: string | null;
  paidAt?: string | null;
  items: OrderItemDto[];
}

export interface CreateOrderPayload {
  currency: CurrencyCode;
  street: string;
  city: string;
  postalCode: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}
