import Link from "next/link";
import { ShieldCheck, QrCode, CreditCard, ArrowRight } from "lucide-react";
import { ProductGrid } from "@/features/products";

export default function HomePage() {
  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 px-8 py-12 text-white shadow-lg sm:px-12">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-200">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            ISTAD Microservices E-Commerce Platform
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Shop &amp; Pay Seamlessly with Bakong KHQR &amp; Stripe
          </h1>
          <p className="text-sm leading-relaxed text-indigo-200 sm:text-base">
            End-to-end integration across IAM OAuth 2.1 SSO, Product Service (gRPC), Customer Service, Order Service, and FastAPI Payment Service.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-indigo-50"
            >
              View Cart
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-3 text-xs text-indigo-200">
              <span className="inline-flex items-center gap-1">
                <QrCode className="h-4 w-4 text-rose-400" /> Dynamic KHQR
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <CreditCard className="h-4 w-4 text-indigo-300" /> Stripe Elements
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Available Products</h2>
            <p className="text-xs text-slate-500">Loaded live from Spring Boot Product Service</p>
          </div>
        </div>
        <ProductGrid />
      </section>
    </div>
  );
}
