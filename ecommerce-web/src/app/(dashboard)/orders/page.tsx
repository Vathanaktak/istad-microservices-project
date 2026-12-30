"use client";

import Link from "next/link";
import { CreditCard, Package, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { useMyOrders } from "@/features/orders";
import { formatMoney } from "@/lib/utils";

export default function OrdersListPage() {
  const { orders, loading, error, reload } = useMyOrders();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500">Live order statuses from Spring Boot Order Service</p>
        </div>
        <Button variant="outline" size="sm" onClick={reload}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <Card className="h-48 animate-pulse" />
      ) : orders.length === 0 ? (
        <Card className="space-y-4 p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">You haven&apos;t placed any orders yet.</p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Start Shopping
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-mono text-sm font-bold text-slate-900 hover:text-indigo-600"
                  >
                    Order #{order.id}
                  </Link>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {order.items?.length ?? 0} item(s) • {order.street}, {order.city}
                </p>
                {order.transactionRef && (
                  <p className="font-mono text-[11px] text-emerald-700">
                    Tx Ref: {order.transactionRef}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-lg font-extrabold text-slate-900">
                  {formatMoney(order.totalAmount, order.currency)}
                </span>
                {order.status === "PENDING" ? (
                  <Link
                    href={`/payment/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Pay Now
                  </Link>
                ) : (
                  <Link
                    href={`/orders/${order.id}`}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View Receipt
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
