"use client";

import React from "react";
import { Package } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatMoney } from "@/lib/utils";
import type { OrderDto } from "../types";

export function OrderSummaryCard({ order }: { order: OrderDto }) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Package className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Order Summary</h3>
            <p className="font-mono text-xs text-slate-500">#{order.id.slice(0, 12)}</p>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="divide-y divide-slate-100">
        {(order.items || []).map((item, idx) => (
          <div key={`${item.productId}-${idx}`} className="flex items-center justify-between py-2.5 text-sm">
            <div>
              <p className="font-medium text-slate-800">{item.productName}</p>
              <p className="text-xs text-slate-500">
                Qty {item.quantity} × {formatMoney(item.price, order.currency)}
              </p>
            </div>
            <span className="font-semibold text-slate-900">
              {formatMoney(item.subTotal, order.currency)}
            </span>
          </div>
        ))}
      </div>

      {order.street && (
        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <p className="font-semibold text-slate-700">Delivery Address</p>
          <p>
            {order.street}, {order.city} {order.postalCode}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="text-sm font-semibold text-slate-600">Authoritative Total</span>
        <span className="text-xl font-extrabold text-indigo-600">
          {formatMoney(order.totalAmount, order.currency)}
        </span>
      </div>
    </Card>
  );
}
