"use client";

import { User, Mail, Phone, Award } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { CustomerProfile } from "../types";

export function ProfileCard({
  profile,
  loading,
}: {
  profile: CustomerProfile | null;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Card className="animate-pulse space-y-3">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-3 w-48 rounded bg-slate-100" />
      </Card>
    );
  }

  if (!profile) return null;

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {profile.givenName} {profile.familyName}
            </p>
            <p className="text-xs text-slate-500">@{profile.username}</p>
          </div>
        </div>
        {profile.customerSegment && (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            <Award className="h-3.5 w-3.5" />
            {profile.customerSegment}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:grid-cols-2">
        <div className="flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-slate-400" />
          <span>{profile.email}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-slate-400" />
          <span>{profile.phoneNumber}</span>
        </div>
      </div>
    </Card>
  );
}
