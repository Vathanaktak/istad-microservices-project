"use client";

import React, { useEffect, useState } from "react";
import { QrCode, RefreshCw, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks/use-countdown";
import { extractErrorMessage, formatMoney } from "@/lib/utils";
import type { PaymentCreatedDto, PaymentOutDto } from "../types";
import { fetchPaymentQrObjectUrl } from "../services/payment-service";
import { usePaymentPoller } from "../hooks/use-payment-poller";

export function BakongKhqrPanel({
  payment,
  onRegenerate,
  onPaid,
  regenerating,
}: {
  payment: PaymentCreatedDto;
  onRegenerate: () => void;
  onPaid: (paid: PaymentOutDto) => void;
  regenerating?: boolean;
}) {
  const [qrObjectUrl, setQrObjectUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const polled = usePaymentPoller(payment.id, payment.status === "PENDING", 3000);
  const currentStatus = polled?.status ?? payment.status;
  const { formatted, isExpired } = useCountdown(payment.expires_at);
  const expiredState = currentStatus === "EXPIRED" || (currentStatus === "PENDING" && isExpired);

  useEffect(() => {
    if (polled?.status === "PAID") {
      onPaid(polled);
    }
  }, [polled, onPaid]);

  useEffect(() => {
    let urlToRevoke: string | null = null;
    let cancelled = false;

    if (payment.status !== "PENDING") {
      setQrObjectUrl(null);
      return;
    }

    setQrError(null);
    fetchPaymentQrObjectUrl(payment.id)
      .then((objectUrl) => {
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        urlToRevoke = objectUrl;
        setQrObjectUrl(objectUrl);
      })
      .catch((err) => {
        if (!cancelled) setQrError(extractErrorMessage(err, "Failed to load KHQR image"));
      });

    return () => {
      cancelled = true;
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
    };
  }, [payment.id, payment.status]);

  if (currentStatus === "PAID") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="text-lg font-bold text-emerald-900">Bakong KHQR Paid!</h3>
        <p className="text-xs text-emerald-700">
          Transaction Ref: <span className="font-mono">{polled?.transaction_ref || payment.transaction_ref}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Bakong KHQR Card Header */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-rose-600 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            <span className="text-sm font-bold tracking-wide">BAKONG KHQR</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5" />
            <span>{expiredState ? "Expired" : formatted}</span>
          </div>
        </div>

        <div className="p-6 text-center space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              ISTAD Shop • Dynamic EMVCo QR
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {formatMoney(payment.amount, payment.currency)}
            </p>
          </div>

          {expiredState ? (
            <div className="mx-auto flex max-w-xs flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
              <AlertTriangle className="h-10 w-10 text-amber-600" />
              <p className="text-sm font-semibold text-amber-900">This KHQR has expired</p>
              <p className="text-xs text-amber-700">
                Generate a fresh dynamic QR code to complete your payment safely.
              </p>
              <Button size="sm" onClick={onRegenerate} disabled={regenerating}>
                <RefreshCw className={`h-4 w-4 ${regenerating ? "animate-spin" : ""}`} />
                {regenerating ? "Generating..." : "Generate New KHQR"}
              </Button>
            </div>
          ) : qrError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 space-y-2">
              <p>{qrError}</p>
              <Button size="sm" variant="outline" onClick={onRegenerate}>
                Retry QR
              </Button>
            </div>
          ) : qrObjectUrl ? (
            <div className="mx-auto inline-block rounded-2xl border-2 border-slate-100 bg-white p-3 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrObjectUrl}
                alt="Bakong KHQR Code"
                className="h-60 w-60 object-contain"
              />
            </div>
          ) : (
            <div className="mx-auto flex h-60 w-60 animate-pulse items-center justify-center rounded-2xl bg-slate-100 text-xs text-slate-400">
              Loading KHQR...
            </div>
          )}

          <div className="space-y-1 text-xs text-slate-500">
            <p>Scan with Bakong, ABA Mobile, ACLEDA, Wing, or any KHQR banking app.</p>
            {payment.md5 && (
              <p className="font-mono text-[11px] text-slate-400">MD5: {payment.md5}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
          Watching payment status automatically (database-polled, 0 quota cost)
        </span>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={regenerating}
          className="font-semibold text-indigo-600 hover:text-indigo-500"
        >
          New QR
        </button>
      </div>
    </div>
  );
}
