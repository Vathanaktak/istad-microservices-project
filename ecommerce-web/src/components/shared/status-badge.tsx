import React from "react";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  const upper = (status || "").toUpperCase();
  const styles: Record<string, string> = {
    PAID: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
    EXPIRED: "bg-slate-100 text-slate-700 ring-slate-500/20",
    FAILED: "bg-rose-50 text-rose-700 ring-rose-600/20",
    CANCELLED: "bg-rose-50 text-rose-700 ring-rose-600/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        styles[upper] || "bg-slate-100 text-slate-700 ring-slate-500/20"
      )}
    >
      {upper || "UNKNOWN"}
    </span>
  );
}
