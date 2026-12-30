"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LAST_ORDER_STORAGE_KEY } from "@/lib/constants";

export default function PaymentCancelledPage() {
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setLastOrderId(window.sessionStorage.getItem(LAST_ORDER_STORAGE_KEY));
    }
  }, []);

  return (
    <div className="py-12">
      <Card className="mx-auto max-w-lg space-y-5 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Payment Cancelled</h1>
        <p className="text-sm text-slate-600">
          Your order is still saved as <span className="font-semibold">PENDING</span>. You can choose another payment method or try again anytime.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {lastOrderId && (
            <Link
              href={`/payment/${lastOrderId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              Return to Payment Page
            </Link>
          )}
          <Link
            href="/orders"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            View My Orders
          </Link>
        </div>
      </Card>
    </div>
  );
}
