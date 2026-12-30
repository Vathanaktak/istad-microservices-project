"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LoginForm } from "@/features/auth";

function LoginContent() {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/";
  return <LoginForm returnTo={returnTo} />;
}

export default function LoginPage() {
  return (
    <div className="py-12">
      <Suspense fallback={<div className="mx-auto h-72 max-w-md animate-pulse rounded-2xl bg-white" />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}
