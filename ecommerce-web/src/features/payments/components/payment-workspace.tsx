"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode, CreditCard, ShieldAlert, CheckCircle2, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderSummaryCard } from "@/features/orders/components/order-summary-card";
import { useOrderDetail } from "@/features/orders/hooks/use-orders";
import { startOAuthLogin } from "@/features/auth";
import { useAuthStore } from "@/stores/auth-store";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { PaymentMethod, StripeUiMode } from "@/types";
import type { PaymentCreatedDto } from "../types";
import { createPayment, simulateInvalidTokenRequest } from "../services/payment-service";
import { BakongKhqrPanel } from "./bakong-khqr-panel";
import { StripeElementsCheckout } from "./stripe-elements-checkout";
import { StripeFormCheckout } from "./stripe-form-checkout";
import { StripeEmbeddedCheckout } from "./stripe-embedded-checkout";
import { StripeHostedRedirect } from "./stripe-hosted-redirect";

const UI_MODES: Array<{ value: StripeUiMode; label: string; subtitle: string }> = [
  { value: "elements", label: "Elements (Custom)", subtitle: "PaymentElement • Final Page" },
  { value: "form", label: "Form", subtitle: "CheckoutForm inside page" },
  { value: "embedded_page", label: "Embedded Page", subtitle: "EmbeddedCheckout iframe" },
  { value: "hosted_page", label: "Hosted Redirect", subtitle: "Redirect to checkout.stripe.com" },
];

export function PaymentWorkspace({ orderId }: { orderId: string }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const { order, loading: orderLoading, error: orderError, reload: reloadOrder } = useOrderDetail(orderId);

  const [method, setMethod] = useState<PaymentMethod>("STRIPE");
  const [uiMode, setUiMode] = useState<StripeUiMode>("elements");
  const [payment, setPayment] = useState<PaymentCreatedDto | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [authTestResult, setAuthTestResult] = useState<{ status: number; detail: string } | null>(null);

  const initPayment = useCallback(
    async (selectedMethod: PaymentMethod, selectedUiMode: StripeUiMode) => {
      if (!order || order.status !== "PENDING") return;
      setPaymentLoading(true);
      setPaymentError(null);
      try {
        const created = await createPayment({
          order_id: order.id,
          method: selectedMethod,
          ui_mode: selectedMethod === "STRIPE" ? selectedUiMode : "elements",
        });
        setPayment(created);
      } catch (err) {
        setPayment(null);
        setPaymentError(extractErrorMessage(err, "Failed to initialize payment"));
      } finally {
        setPaymentLoading(false);
      }
    },
    [order]
  );

  useEffect(() => {
    if (order && order.status === "PENDING") {
      void initPayment(method, uiMode);
    }
  }, [order, method, uiMode, initPayment]);

  if (orderLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="h-96 animate-pulse lg:col-span-7" />
        <Card className="h-80 animate-pulse lg:col-span-5" />
      </div>
    );
  }

  if (orderError || !order) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 text-center">
        <p className="text-sm font-medium text-rose-700">{orderError || "Order not found"}</p>
        <Button variant="outline" onClick={reloadOrder}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </Card>
    );
  }

  if (order.status === "PAID" || order.status === "APPROVED") {
    return (
      <Card className="mx-auto max-w-xl space-y-5 p-8 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="text-2xl font-bold text-slate-900">Order Already Paid</h1>
        <p className="text-sm text-slate-600">
          Order <span className="font-mono font-semibold">#{order.id.slice(0, 8)}</span> is confirmed as{" "}
          <span className="font-bold text-emerald-700">{order.status}</span>. Duplicate payment is prevented.
        </p>
        <Button onClick={() => router.push(`/orders/${order.id}`)}>View Paid Order</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Secure Checkout &amp; Payment</h1>
        <p className="text-sm text-slate-500">
          Choose Bakong KHQR or Stripe. Amount is verified directly between Payment Service and Order Service.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Payment Method Selector & Active Gateway */}
        <div className="space-y-5 lg:col-span-7">
          <Card className="space-y-6">
            {/* Gateway Tabs */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod("STRIPE")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition",
                  method === "STRIPE"
                    ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20"
                    : "border-slate-200 hover:bg-slate-50"
                )}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Stripe Payment</p>
                  <p className="text-xs text-slate-500">Cards, Wallets &amp; 3DS</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMethod("BAKONG")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition",
                  method === "BAKONG"
                    ? "border-rose-600 bg-rose-50/60 ring-2 ring-rose-600/20"
                    : "border-slate-200 hover:bg-slate-50"
                )}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
                  <QrCode className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Bakong KHQR</p>
                  <p className="text-xs text-slate-500">Dynamic Cambodian QR</p>
                </div>
              </button>
            </div>

            {/* Stripe UI Mode Switcher */}
            {method === "STRIPE" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Stripe UI Mode (API 2026-03-25.dahlia)
                  </span>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                    ui_mode: {uiMode}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {UI_MODES.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setUiMode(m.value)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-left transition",
                        uiMode === m.value
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      <p className="text-xs font-bold">{m.label}</p>
                      <p
                        className={cn(
                          "truncate text-[10px]",
                          uiMode === m.value ? "text-indigo-100" : "text-slate-400"
                        )}
                      >
                        {m.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Payment Error State */}
            {paymentError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 space-y-2">
                <p className="font-semibold">Could not create payment session:</p>
                <p>{paymentError}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => initPayment(method, uiMode)}>
                    Try Again
                  </Button>
                  {paymentError.toLowerCase().includes("token") && (
                    <Button
                      size="sm"
                      onClick={() => {
                        clearAuth();
                        void startOAuthLogin(`/payment/${order.id}`);
                      }}
                    >
                      Sign In Again with IAM
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Active Gateway Body */}
            {paymentLoading ? (
              <div className="space-y-3 py-8 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
                <p className="text-xs text-slate-500">Initializing secure payment session...</p>
              </div>
            ) : payment ? (
              method === "BAKONG" ? (
                <BakongKhqrPanel
                  payment={payment}
                  regenerating={paymentLoading}
                  onRegenerate={() => initPayment("BAKONG", uiMode)}
                  onPaid={() => {
                    router.push(
                      `/payment/result?payment_id=${encodeURIComponent(
                        payment.id
                      )}&order_id=${encodeURIComponent(order.id)}`
                    );
                  }}
                />
              ) : uiMode === "elements" ? (
                <StripeElementsCheckout payment={payment} defaultEmail={user?.email} />
              ) : uiMode === "form" ? (
                <StripeFormCheckout payment={payment} />
              ) : uiMode === "embedded_page" ? (
                <StripeEmbeddedCheckout payment={payment} />
              ) : (
                <StripeHostedRedirect payment={payment} />
              )
            ) : null}

            {/* Stripe Test Cards Helper */}
            {method === "STRIPE" && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1.5">
                <p className="font-semibold text-slate-800">Stripe Test Mode Cards (any future expiry &amp; CVC):</p>
                <div className="grid grid-cols-1 gap-1 font-mono text-[11px] sm:grid-cols-3">
                  <div>
                    <span className="text-emerald-700 font-semibold">Success:</span> 4242 4242 4242 4242
                  </div>
                  <div>
                    <span className="text-rose-700 font-semibold">Declined:</span> 4000 0000 0000 0002
                  </div>
                  <div>
                    <span className="text-amber-700 font-semibold">3DS Auth:</span> 4000 0000 0000 3155
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Demo Security Verification: Invalid JWT -> 401 */}
          <Card className="space-y-3 border-dashed border-slate-300 bg-slate-50/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <ShieldAlert className="h-4 w-4 text-indigo-600" />
                <span>JWT Security Demo (Test Invalid Bearer Token → HTTP 401)</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const res = await simulateInvalidTokenRequest(order.id);
                  setAuthTestResult(res);
                }}
              >
                Send Tampered JWT
              </Button>
            </div>
            {authTestResult && (
              <p className="rounded-lg bg-white px-3 py-2 font-mono text-xs text-rose-700 border border-rose-200">
                HTTP {authTestResult.status} — {JSON.stringify({ detail: authTestResult.detail })}
              </p>
            )}
          </Card>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <OrderSummaryCard order={order} />
        </div>
      </div>
    </div>
  );
}
