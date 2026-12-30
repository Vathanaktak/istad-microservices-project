"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth";

export default function ProtectedDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { hydrated, isAuthenticated, login } = useAuth();

  if (!hydrated) {
    return (
      <div className="py-12">
        <Card className="mx-auto h-48 max-w-md animate-pulse" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="py-14">
        <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Authentication Required</h1>
          <p className="text-sm text-slate-500">
            Please sign in with ISTAD IAM Service to access checkout, orders, and payments.
          </p>
          <Button size="lg" className="w-full" onClick={() => login(pathname)}>
            Sign In with ISTAD IAM
          </Button>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
