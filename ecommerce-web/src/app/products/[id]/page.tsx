"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingCart, Sparkles, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useProductDetail } from "@/features/products";
import { useCartStore } from "@/stores/cart-store";
import { formatMoney } from "@/lib/utils";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { product, loading, error } = useProductDetail(id);
  const addItem = useCartStore((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (loading) {
    return <Card className="h-80 animate-pulse" />;
  }

  if (error || !product) {
    return (
      <Card className="mx-auto max-w-lg space-y-4 text-center">
        <p className="text-sm font-medium text-rose-700">{error || "Product not found"}</p>
        <Link href="/" className="text-sm font-semibold text-indigo-600 hover:underline">
          Back to store
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <Card className="grid grid-cols-1 gap-8 p-8 md:grid-cols-2">
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50">
          <Sparkles className="h-16 w-16 text-indigo-500" />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.quantity > 0 ? `${product.quantity} units available` : "Out of Stock"}
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900">{product.name}</h1>
            <p className="font-mono text-xs text-slate-400">Product ID: {product.id}</p>
            <p className="text-3xl font-extrabold text-indigo-600">
              {formatMoney(product.price, "USD")}
            </p>
            <p className="text-sm text-slate-600">
              Verified product from Spring Boot Product Service. Final order totals are verified via gRPC by Order Service before payment creation.
            </p>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">Quantity:</span>
              <div className="inline-flex items-center rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  -
                </button>
                <span className="px-4 text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.quantity || 99, q + 1))}
                  className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                disabled={product.quantity <= 0}
                onClick={() => {
                  addItem(
                    { productId: product.id, name: product.name, price: product.price },
                    qty
                  );
                  setAdded(true);
                  window.setTimeout(() => setAdded(false), 1200);
                }}
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                {added ? "Added to Cart" : "Add to Cart"}
              </Button>
              <Button
                size="lg"
                variant="secondary"
                disabled={product.quantity <= 0}
                onClick={() => {
                  addItem(
                    { productId: product.id, name: product.name, price: product.price },
                    qty
                  );
                  router.push("/checkout");
                }}
              >
                Buy Now
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
