"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import {
  CheckoutElementsProvider,
  PaymentElement,
  useCheckoutElements,
} from "@stripe/react-stripe-js/checkout";
import { Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { env } from "@/config/env";
import { formatMoney } from "@/lib/utils";
import type { PaymentCreatedDto } from "../types";

function ElementsInnerForm({
  payment,
  defaultEmail,
}: {
  payment: PaymentCreatedDto;
  defaultEmail?: string;
}) {
  const router = useRouter();
  const checkoutState = useCheckoutElements();
  const [email, setEmail] = useState(defaultEmail || "customer@istad.edu.kh");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkoutState.type !== "success") return;
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const returnUrl = `${env.appUrl}/payment/result?payment_id=${encodeURIComponent(
        payment.id
      )}&order_id=${encodeURIComponent(payment.order_id)}`;

      const result = await checkoutState.checkout.confirm({
        email: email.trim() || undefined,
        returnUrl,
        redirect: "if_required",
      });

      if (result.type === "error") {
        setErrorMessage(result.error.message || "Payment was declined. Please try another card.");
      } else {
        router.push(
          `/payment/result?payment_id=${encodeURIComponent(payment.id)}&order_id=${encodeURIComponent(
            payment.order_id
          )}`
        );
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Payment confirmation failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (checkoutState.type === "loading") {
    return (
      <div className="space-y-4 py-6">
        <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-36 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (checkoutState.type === "error") {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        Stripe Elements failed to load: {checkoutState.error.message}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        id="stripe-receipt-email"
        type="email"
        label="Receipt Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
        <PaymentElement options={{ layout: "tabs" }} />
      </div>

      {errorMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={submitting || !checkoutState.checkout.canConfirm}
      >
        <Lock className="h-4 w-4" />
        {submitting
          ? "Confirming Payment..."
          : `Pay ${formatMoney(payment.amount, payment.currency)}`}
      </Button>
    </form>
  );
}

export function StripeElementsCheckout({
  payment,
  defaultEmail,
}: {
  payment: PaymentCreatedDto;
  defaultEmail?: string;
}) {
  const stripePromise = useMemo(
    () => (payment.publishable_key ? loadStripe(payment.publishable_key) : null),
    [payment.publishable_key]
  );

  if (!payment.publishable_key || !payment.client_secret) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        Stripe publishable_key or client_secret is missing. Ensure STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY are set in payment-service-fastapi/.env.
      </div>
    );
  }

  return (
    <CheckoutElementsProvider
      key={payment.client_secret}
      stripe={stripePromise}
      options={{
        clientSecret: payment.client_secret,
        elementsOptions: {
          appearance: {
            theme: "stripe",
            variables: {
              colorPrimary: "#4f46e5",
              colorBackground: "#ffffff",
              colorText: "#0f172a",
              colorDanger: "#e11d48",
              fontFamily: "Inter, system-ui, sans-serif",
              borderRadius: "12px",
            },
          },
        },
      }}
    >
      <ElementsInnerForm payment={payment} defaultEmail={defaultEmail} />
    </CheckoutElementsProvider>
  );
}
