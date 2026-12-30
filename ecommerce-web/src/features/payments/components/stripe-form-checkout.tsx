"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import type { StripeCheckoutFormConfirmEvent } from "@stripe/stripe-js";
import {
  CheckoutFormProvider,
  CheckoutForm,
  useCheckoutForm,
} from "@stripe/react-stripe-js/checkout";
import { AlertCircle } from "lucide-react";
import { env } from "@/config/env";
import type { PaymentCreatedDto } from "../types";

function InnerStripeForm({ payment }: { payment: PaymentCreatedDto }) {
  const router = useRouter();
  const state = useCheckoutForm();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = async (event: StripeCheckoutFormConfirmEvent) => {
    if (state.type !== "success") return;
    setErrorMessage(null);
    const returnUrl = `${env.appUrl}/payment/result?payment_id=${encodeURIComponent(
      payment.id
    )}&order_id=${encodeURIComponent(payment.order_id)}`;

    const res = await state.checkout.confirm({
      formConfirmEvent: event,
      returnUrl,
      redirect: "if_required",
    });

    if (res.type === "error") {
      setErrorMessage(res.error.message || "Payment failed");
    } else {
      router.push(
        `/payment/result?payment_id=${encodeURIComponent(payment.id)}&order_id=${encodeURIComponent(
          payment.order_id
        )}`
      );
    }
  };

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <CheckoutForm onConfirm={handleConfirm} />
      </div>
    </div>
  );
}

export function StripeFormCheckout({ payment }: { payment: PaymentCreatedDto }) {
  const stripePromise = useMemo(
    () => (payment.publishable_key ? loadStripe(payment.publishable_key) : null),
    [payment.publishable_key]
  );

  if (!payment.publishable_key || !payment.client_secret) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        Stripe session credentials missing. Check STRIPE_SECRET_KEY / STRIPE_PUBLISHABLE_KEY in .env.
      </div>
    );
  }

  return (
    <CheckoutFormProvider
      key={payment.client_secret}
      stripe={stripePromise}
      options={{
        clientSecret: payment.client_secret,
        appearance: {
          theme: "stripe",
          variables: {
            colorPrimary: "#4f46e5",
            borderRadius: "12px",
          },
        },
      }}
    >
      <InnerStripeForm payment={payment} />
    </CheckoutFormProvider>
  );
}
