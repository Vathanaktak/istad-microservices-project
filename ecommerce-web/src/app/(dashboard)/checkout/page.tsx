"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileCard, useCustomerProfile } from "@/features/user";
import { createOrder, placeOrderSchema } from "@/features/orders";
import { useCartStore } from "@/stores/cart-store";
import { extractErrorMessage, formatMoney } from "@/lib/utils";
import type { CurrencyCode } from "@/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useCustomerProfile();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [street, setStreet] = useState("St 562, Boeung Kak 1, Toul Kork");
  const [city, setCity] = useState("Phnom Penh");
  const [postalCode, setPostalCode] = useState("12151");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const estimatedTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">No Items to Check Out</h1>
        <p className="text-sm text-slate-500">Add items to your cart before placing an order.</p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Back to Store
        </Link>
      </Card>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = placeOrderSchema.safeParse({ street, city, postalCode, currency });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please fill in your delivery address");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        currency: parsed.data.currency,
        street: parsed.data.street,
        city: parsed.data.city,
        postalCode: parsed.data.postalCode,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      clearCart();
      router.push(`/payment/${order.id}`);
    } catch (err) {
      setError(extractErrorMessage(err, "Could not place order on Order Service"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500">
          Customer profile loaded from Customer Service • Order total calculated by Order Service
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <ProfileCard profile={profile} loading={profileLoading} />

          <Card className="space-y-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Delivery &amp; Currency</h2>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <Input
                id="street"
                label="Street Address"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="city"
                  label="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
                <Input
                  id="postalCode"
                  label="Postal Code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">Order Currency</label>
                <div className="grid grid-cols-2 gap-3">
                  {(["USD", "KHR"] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrency(curr)}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                        currency === curr
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {curr === "USD" ? "USD ($) — Bakong & Stripe" : "KHR (៛) — Bakong KHQR"}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? "Placing Order..." : "Place Order & Continue to Payment"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </Card>
        </div>

        <Card className="h-fit space-y-4 lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Items ({items.length})</h2>
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty {item.quantity}</p>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatMoney(item.price * item.quantity, "USD")}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="text-sm font-semibold text-slate-600">Estimated Total</span>
            <span className="text-xl font-extrabold text-indigo-600">
              {formatMoney(estimatedTotal, "USD")}
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
