"use client";

import { use } from "react";
import { PaymentWorkspace } from "@/features/payments";

export default function OrderPaymentPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  return <PaymentWorkspace orderId={orderId} />;
}
