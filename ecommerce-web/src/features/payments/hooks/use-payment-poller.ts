"use client";

import { useEffect, useState } from "react";
import type { PaymentOutDto } from "../types";
import { fetchPaymentStatus } from "../services/payment-service";

export function usePaymentPoller(
  paymentId: string | null | undefined,
  enabled: boolean,
  intervalMs = 3000
) {
  const [latest, setLatest] = useState<PaymentOutDto | null>(null);

  useEffect(() => {
    if (!paymentId || !enabled) return;
    let cancelled = false;

    const check = async () => {
      try {
        const res = await fetchPaymentStatus(paymentId);
        if (!cancelled) {
          setLatest(res);
        }
      } catch {
        // Ignore transient network errors while polling DB status
      }
    };

    void check();
    const timer = window.setInterval(check, intervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [paymentId, enabled, intervalMs]);

  return latest;
}
