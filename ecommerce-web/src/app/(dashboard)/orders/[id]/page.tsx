"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, CreditCard, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { OrderSummaryCard, useOrderDetail } from "@/features/orders";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { order, loading, error, reload } = useOrderDetail(id);

  if (loading) {
    return <Card className="h-72 animate-pulse" />;
  }

  if (error || !order) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 text-center">
        <p className="text-sm text-rose-700">{error || "Order not found"}</p>
        <Button variant="outline" onClick={reload}>
          Retry
        </Button>
      </Card>
    );
  }

  const isPaid = order.status === "PAID" || order.status === "APPROVED";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>
        <Button variant="outline" size="sm" onClick={reload}>
          <RefreshCw className="h-4 w-4" />
          Refresh Status
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Order Status &amp; Receipt</h1>
              <p className="font-mono text-xs text-slate-500">Order ID: {order.id}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          {isPaid ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Payment Confirmed</span>
              </div>
              {order.paymentId && (
                <p className="text-xs text-emerald-700">
                  Payment ID: <span className="font-mono">{order.paymentId}</span>
                </p>
              )}
              {order.transactionRef && (
                <p className="text-xs text-emerald-700">
                  Transaction Reference: <span className="font-mono">{order.transactionRef}</span>
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-3">
              <p className="text-sm font-semibold text-amber-900">
                This order is awaiting payment.
              </p>
              <p className="text-xs text-amber-700">
                You can complete payment using Bakong KHQR or Stripe Checkout.
              </p>
              <Link
                href={`/payment/${order.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <CreditCard className="h-4 w-4" />
                Pay Order Now
              </Link>
            </div>
          )}
        </Card>

        <div className="lg:col-span-5">
          <OrderSummaryCard order={order} />
        </div>
      </div>
    </div>
  );
}
