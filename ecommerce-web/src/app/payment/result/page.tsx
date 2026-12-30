"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { fetchOrderById, type OrderDto } from "@/features/orders";
import { fetchPaymentStatus, type PaymentOutDto } from "@/features/payments";
import { LAST_ORDER_STORAGE_KEY, LAST_PAYMENT_STORAGE_KEY } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentOutDto | null>(null);
  const [order, setOrder] = useState<OrderDto | null>(null);

  useEffect(() => {
    const qPayment = searchParams.get("payment_id");
    const qOrder = searchParams.get("order_id");
    const sPayment = typeof window !== "undefined" ? window.sessionStorage.getItem(LAST_PAYMENT_STORAGE_KEY) : null;
    const sOrder = typeof window !== "undefined" ? window.sessionStorage.getItem(LAST_ORDER_STORAGE_KEY) : null;
    setPaymentId(qPayment || sPayment);
    setOrderId(qOrder || sOrder);
  }, [searchParams]);

  useEffect(() => {
    if (!paymentId && !orderId) return;
    let cancelled = false;

    const poll = async () => {
      try {
        if (paymentId) {
          const p = await fetchPaymentStatus(paymentId);
          if (!cancelled) {
            setPayment(p);
            if (!orderId && p.order_id) setOrderId(p.order_id);
          }
        }
        const targetOrder = orderId || payment?.order_id;
        if (targetOrder) {
          const o = await fetchOrderById(targetOrder);
          if (!cancelled) setOrder(o);
        }
      } catch {
        // Keep polling while webhook or background checker finishes
      }
    };

    void poll();
    const timer = window.setInterval(() => {
      if (payment?.status === "PAID" && order?.status === "PAID") return;
      void poll();
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [paymentId, orderId, payment?.order_id, payment?.status, order?.status]);

  const isPaid = payment?.status === "PAID" || order?.status === "PAID";
  const isFailedOrExpired = payment?.status === "FAILED" || payment?.status === "EXPIRED";
  const resolvedOrderId = order?.id || payment?.order_id || orderId;

  return (
    <Card className="mx-auto max-w-xl space-y-6 p-8 text-center">
      {isPaid ? (
        <>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">Payment Confirmed!</h1>
            <p className="text-sm text-slate-500">
              Verified by backend webhook / Bakong MD5 check and synced with Order Service.
            </p>
          </div>
        </>
      ) : isFailedOrExpired ? (
        <>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <XCircle className="h-9 w-9" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Payment {payment?.status}
            </h1>
            <p className="text-sm text-slate-500">
              {payment?.failure_reason || "The payment did not complete. You can safely retry."}
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <Clock className="h-9 w-9 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">Verifying Payment...</h1>
            <p className="text-sm text-slate-500">
              Waiting for signed Stripe webhook or Bakong transaction verification (returning to this URL alone never marks an order paid).
            </p>
          </div>
        </>
      )}

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs space-y-2">
        {resolvedOrderId && (
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Order ID</span>
            <span className="font-mono font-semibold text-slate-900">{resolvedOrderId}</span>
          </div>
        )}
        {order && (
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Order Status</span>
            <StatusBadge status={order.status} />
          </div>
        )}
        {payment && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Payment Status</span>
              <StatusBadge status={payment.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Amount</span>
              <span className="font-bold text-slate-900">
                {formatMoney(payment.amount, payment.currency)} ({payment.method})
              </span>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {resolvedOrderId && !isPaid && (
          <Link
            href={`/payment/${resolvedOrderId}`}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <RotateCcw className="h-4 w-4" />
            Try Payment Again
          </Link>
        )}
        {resolvedOrderId && (
          <Link
            href={`/orders/${resolvedOrderId}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            View Order Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </Card>
  );
}

export default function PaymentResultPage() {
  return (
    <div className="py-10">
      <Suspense fallback={<Card className="mx-auto h-64 max-w-xl animate-pulse" />}>
        <PaymentResultContent />
      </Suspense>
    </div>
  );
}
