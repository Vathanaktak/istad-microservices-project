"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { exchangeAuthorizationCode, startOAuthLogin } from "@/features/auth";
import { useAuthStore } from "@/stores/auth-store";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setTokens = useAuthStore((s) => s.setTokens);
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const oauthError = searchParams.get("error");
    if (oauthError) {
      setError(searchParams.get("error_description") || oauthError);
      return;
    }

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    if (!code) {
      setError("Missing authorization code from IAM Service.");
      return;
    }

    exchangeAuthorizationCode(code, state)
      .then(({ tokens, returnTo }) => {
        setTokens(tokens.access_token, tokens.id_token ?? null);
        router.replace(returnTo || "/");
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to complete OAuth sign-in");
      });
  }, [router, searchParams, setTokens]);

  if (error) {
    return (
      <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
        <h1 className="text-lg font-bold text-slate-900">Sign-In Failed</h1>
        <p className="text-xs text-slate-600">{error}</p>
        <Button onClick={() => startOAuthLogin("/")}>Try Signing In Again</Button>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      <p className="text-sm font-medium text-slate-700">Verifying authorization code with IAM Service...</p>
    </Card>
  );
}

export default function OAuthCallbackPage() {
  return (
    <div className="py-16">
      <Suspense fallback={<div className="mx-auto h-40 max-w-md animate-pulse rounded-2xl bg-white" />}>
        <CallbackHandler />
      </Suspense>
    </div>
  );
}
