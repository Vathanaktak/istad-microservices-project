import { paymentApi } from "@/lib/axios";
import { LAST_ORDER_STORAGE_KEY, LAST_PAYMENT_STORAGE_KEY } from "@/lib/constants";
import type { CreatePaymentPayload, PaymentCreatedDto, PaymentOutDto } from "../types";

export async function createPayment(payload: CreatePaymentPayload): Promise<PaymentCreatedDto> {
  const { data } = await paymentApi.post<PaymentCreatedDto>("/api/payments", payload);
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(LAST_PAYMENT_STORAGE_KEY, data.id);
    window.sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, data.order_id);
  }
  return data;
}

export async function fetchPaymentStatus(paymentId: string): Promise<PaymentOutDto> {
  const { data } = await paymentApi.get<PaymentOutDto>(`/api/payments/${paymentId}`);
  return data;
}

export async function fetchPaymentQrObjectUrl(paymentId: string): Promise<string> {
  const response = await paymentApi.get<Blob>(`/api/payments/${paymentId}/qr`, {
    responseType: "blob",
  });
  return URL.createObjectURL(response.data);
}

export async function simulateInvalidTokenRequest(orderId: string): Promise<{
  status: number;
  detail: string;
}> {
  try {
    await paymentApi.post(
      "/api/payments",
      { order_id: orderId, method: "BAKONG" },
      { headers: { Authorization: "Bearer invalid.tampered.jwt.token" } }
    );
    return { status: 200, detail: "Unexpected 200 OK" };
  } catch (err) {
    const anyErr = err as { response?: { status?: number; data?: { detail?: string } }; message?: string };
    return {
      status: anyErr.response?.status ?? 500,
      detail: anyErr.response?.data?.detail ?? anyErr.message ?? "Unauthorized",
    };
  }
}
