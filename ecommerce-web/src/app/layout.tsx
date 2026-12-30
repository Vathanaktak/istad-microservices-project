import type { Metadata } from "next";
import "./globals.css";
import { AppHydrator } from "@/components/shared/app-hydrator";
import { Navbar } from "@/components/layouts/navbar";

export const metadata: Metadata = {
  title: "ISTAD Shop — Bakong KHQR & Stripe E-Commerce",
  description: "ISTAD Microservices E-Commerce Platform with IAM SSO, Bakong KHQR, and Stripe Checkout",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <AppHydrator>
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
        </AppHydrator>
      </body>
    </html>
  );
}
