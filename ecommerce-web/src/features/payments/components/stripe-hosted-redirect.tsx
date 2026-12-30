"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import type { PaymentCreatedDto } from "../types";

export function StripeHostedRedirect({ payment }: { payment: PaymentCreatedDto }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center space-y-4">
      <p className="text-sm font-semibold text-slate-900">
        Stripe Hosted Checkout Page (ui_mode: <span className="font-mono">hosted_page</span>)
      </p>
      <p className="text-xs text-slate-600">
        Redirects to Stripe&apos;s hosted checkout domain to pay{" "}
        <span className="font-bold">{formatMoney(payment.amount, payment.currency)}</span> and returns
        to ISTAD Shop afterward.
      </p>
      {payment.checkout_url ? (
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            if (payment.checkout_url) window.location.assign(payment.checkout_url);
          }}
        >
          <ExternalLink className="h-4 w-4" />
          Continue to Stripe Hosted Page
        </Button>
      ) : (
        <p className="text-xs text-rose-600">No checkout_url returned from Stripe session.</p>
      )}
    </div>
  );
}
