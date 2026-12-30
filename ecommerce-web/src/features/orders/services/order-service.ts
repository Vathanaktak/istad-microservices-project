import { orderApi } from "@/lib/axios";
import { LAST_ORDER_STORAGE_KEY } from "@/lib/constants";
import type { CreateOrderPayload, OrderDto } from "../types";

export async function createOrder(payload: CreateOrderPayload): Promise<OrderDto> {
  const { data } = await orderApi.post<OrderDto>("/api/orders", payload);
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, data.id);
  }
  return data;
}

export async function fetchOrderById(orderId: string): Promise<OrderDto> {
  const { data } = await orderApi.get<OrderDto>(`/api/orders/${orderId}`);
  return data;
}

export async function fetchMyOrders(): Promise<OrderDto[]> {
  const { data } = await orderApi.get<OrderDto[]>("/api/orders");
  return data;
}
