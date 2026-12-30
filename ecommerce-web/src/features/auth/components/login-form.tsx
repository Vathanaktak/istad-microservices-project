"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, LogIn, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { startOAuthLogin } from "../services/auth-service";
import { OAUTH_CONFIG } from "@/lib/constants";

export function LoginForm({ returnTo = "/" }: { returnTo?: string }) {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    await startOAuthLogin(returnTo);
  };

  return (
    <Card className="mx-auto w-full max-w-md space-y-6 p-8">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Sign in to ISTAD Shop</h1>
        <p className="text-sm text-slate-500">
          Single Sign-On powered by ISTAD IAM Service (OAuth 2.1 + PKCE)
        </p>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs text-indigo-900 space-y-1">
        <div className="flex items-center gap-1.5 font-semibold">
          <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
          Security Details
        </div>
        <p>Issuer: <span className="font-mono">{OAUTH_CONFIG.issuer}</span></p>
        <p>Client ID: <span className="font-mono">{OAUTH_CONFIG.clientId}</span></p>
      </div>

      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={loading}
        onClick={handleLogin}
      >
        <LogIn className="h-4 w-4" />
        {loading ? "Redirecting to IAM..." : "Continue with ISTAD IAM"}
      </Button>

      <p className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-500">
          Create an IAM account
        </Link>
      </p>
    </Card>
  );
}
