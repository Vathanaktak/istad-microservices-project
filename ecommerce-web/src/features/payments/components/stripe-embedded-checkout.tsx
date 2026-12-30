"use client";

import React, { useMemo } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import type { PaymentCreatedDto } from "../types";

export function StripeEmbeddedCheckout({ payment }: { payment: PaymentCreatedDto }) {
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
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2">
      <EmbeddedCheckoutProvider
        key={payment.client_secret}
        stripe={stripePromise}
        options={{ clientSecret: payment.client_secret }}
      >
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
