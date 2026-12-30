"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingCart, Check, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCartStore } from "@/stores/cart-store";
import { formatMoney } from "@/lib/utils";
import { useProducts } from "../hooks/use-products";

export function ProductGrid() {
  const { products, loading, error, reload } = useProducts();
  const addItem = useCartStore((s) => s.addItem);
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleAdd = (p: { id: string; name: string; price: number }) => {
    addItem({ productId: p.id, name: p.name, price: p.price }, 1);
    setAddedId(p.id);
    window.setTimeout(() => setAddedId((cur) => (cur === p.id ? null : cur)), 1200);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Card key={n} className="h-64 animate-pulse space-y-4">
            <div className="h-28 rounded-xl bg-slate-100" />
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-1/3 rounded bg-slate-100" />
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="space-y-4 border-rose-200 bg-rose-50/60 text-center">
        <p className="text-sm font-medium text-rose-700">{error}</p>
        <div>
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw className="h-4 w-4" />
            Retry Product Service
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const isAdded = addedId === product.id;
        const isMicroTest = product.price <= 1;
        return (
          <Card
            key={product.id}
            className="flex flex-col justify-between transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="space-y-4">
              <Link
                href={`/products/${product.id}`}
                className="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 p-6"
              >
                <div className="text-center">
                  <Sparkles className="mx-auto h-8 w-8 text-indigo-500" />
                  {isMicroTest && (
                    <span className="mt-2 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Live KHQR Test Friendly
                    </span>
                  )}
                </div>
              </Link>

              <div className="space-y-1">
                <Link
                  href={`/products/${product.id}`}
                  className="line-clamp-1 text-base font-bold text-slate-900 hover:text-indigo-600"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-slate-500">
                  {product.quantity > 0 ? `${product.quantity} in stock` : "Out of stock"}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-lg font-extrabold text-slate-900">
                {formatMoney(product.price, "USD")}
              </span>
              <div className="flex items-center gap-2">
                <Link
                  href={`/products/${product.id}`}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Details
                </Link>
                <Button
                  size="sm"
                  disabled={product.quantity <= 0}
                  onClick={() => handleAdd(product)}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Added
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
