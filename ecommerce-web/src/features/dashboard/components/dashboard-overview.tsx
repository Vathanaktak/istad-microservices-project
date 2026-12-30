"use client";

import Link from "next/link";
import { CheckCircle2, Clock, Package, DollarSign, ArrowRight, CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ProfileCard } from "@/features/user/components/profile-card";
import { formatMoney } from "@/lib/utils";
import { useDashboard } from "../hooks/use-dashboard";

export function DashboardOverview() {
  const { summary, loading, error } = useDashboard();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Dashboard</h1>
          <p className="text-sm text-slate-500">
            Connected to IAM Service, Customer Service, Order Service &amp; FastAPI Payment Service
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
        >
          Browse Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <ProfileCard profile={summary?.profile ?? null} loading={loading} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Orders</p>
            <p className="text-2xl font-bold text-slate-900">{summary?.totalOrders ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Paid Orders</p>
            <p className="text-2xl font-bold text-slate-900">{summary?.paidOrders ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Awaiting Payment</p>
            <p className="text-2xl font-bold text-slate-900">{summary?.pendingOrders ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Paid (USD)</p>
            <p className="text-2xl font-bold text-slate-900">
              {formatMoney(summary?.totalSpentUsd ?? 0, "USD")}
            </p>
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
          <Link href="/orders" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            View all
          </Link>
        </div>

        {!summary?.orders.length ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No orders placed yet. Add products to your cart and check out!
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {summary.orders.slice(0, 6).map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="space-y-0.5">
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-mono text-sm font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    #{order.id.slice(0, 8)}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {order.items?.length ?? 0} item(s) • {order.city || "Phnom Penh"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900">
                    {formatMoney(order.totalAmount, order.currency)}
                  </span>
                  <StatusBadge status={order.status} />
                  {order.status === "PENDING" ? (
                    <Link
                      href={`/payment/${order.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      Pay Now
                    </Link>
                  ) : (
                    <Link
                      href={`/orders/${order.id}`}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Details
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
