"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { extractErrorMessage } from "@/lib/utils";
import { registerSchema, type RegisterFormValues } from "../schemas";
import { registerIamUser, startOAuthLogin } from "../services/auth-service";

export function RegisterForm() {
  const [form, setForm] = useState<RegisterFormValues>({
    username: "",
    email: "",
    givenName: "",
    familyName: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormValues, string>>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof RegisterFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegisterFormValues;
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await registerIamUser(parsed.data);
      setCreated(true);
    } catch (err) {
      setApiError(extractErrorMessage(err, "Registration failed"));
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <Card className="mx-auto w-full max-w-md space-y-5 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Account Created!</h2>
        <p className="text-sm text-slate-600">
          Your IAM account <span className="font-semibold">{form.username}</span> is ready. Sign in via OAuth 2.1 to start shopping.
        </p>
        <Button className="w-full" onClick={() => startOAuthLogin("/")}>
          Sign In with IAM
        </Button>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-md space-y-5 p-8">
      <div className="space-y-1 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
          <UserPlus className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
        <p className="text-sm text-slate-500">Registers directly on ISTAD IAM Service</p>
      </div>

      {apiError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="givenName"
            label="First Name"
            placeholder="Dara"
            value={form.givenName}
            error={errors.givenName}
            onChange={(e) => setForm({ ...form, givenName: e.target.value })}
          />
          <Input
            id="familyName"
            label="Last Name"
            placeholder="Sok"
            value={form.familyName}
            error={errors.familyName}
            onChange={(e) => setForm({ ...form, familyName: e.target.value })}
          />
        </div>
        <Input
          id="username"
          label="Username"
          placeholder="dara.sok"
          value={form.username}
          error={errors.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="dara@istad.edu.kh"
          value={form.email}
          error={errors.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Input
          id="password"
          type="password"
          label="Password"
          placeholder="At least 8 characters"
          value={form.password}
          error={errors.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? "Creating Account..." : "Register"}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
