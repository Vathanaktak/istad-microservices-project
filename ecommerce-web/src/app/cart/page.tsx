"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cart-store";
import { useAuth } from "@/features/auth";
import { formatMoney } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, login } = useAuth();
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <Card className="mx-auto max-w-lg space-y-5 p-10 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="text-xl font-bold text-slate-900">Your Cart Is Empty</h1>
        <p className="text-sm text-slate-500">
          Add products from the store to place an order and pay with Bakong KHQR or Stripe.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Browse Products
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-rose-600 hover:underline"
        >
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="divide-y divide-slate-100 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div>
                <Link
                  href={`/products/${item.productId}`}
                  className="text-base font-bold text-slate-900 hover:text-indigo-600"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-slate-500">{formatMoney(item.price, "USD")} each</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="px-3 py-1 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="px-3 py-1 text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>

                <span className="w-24 text-right text-sm font-bold text-slate-900">
                  {formatMoney(item.price * item.quantity, "USD")}
                </span>

                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </Card>

        <Card className="h-fit space-y-5 lg:col-span-4">
          <h2 className="text-lg font-bold text-slate-900">Cart Summary</h2>
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-600">Estimated Total</span>
            <span className="text-xl font-extrabold text-slate-900">
              {formatMoney(subtotal, "USD")}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Final order total is calculated authoritatively by Order Service from Product Service.
          </p>

          {isAuthenticated ? (
            <Button size="lg" className="w-full" onClick={() => router.push("/checkout")}>
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="lg" className="w-full" onClick={() => login("/checkout")}>
              Sign In with IAM to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}
