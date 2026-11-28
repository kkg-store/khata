"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShieldCheck } from "lucide-react";
import {
  sendOtpAction,
  signOutCurrentAction,
  verifyOtpAction,
} from "@/app/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function VerifyOtpForm({
  dict,
  email,
  purpose,
  initialKhataNumber = "",
}: {
  dict: Dictionary;
  email: string;
  purpose: "SIGNUP_VERIFY" | "NEW_DEVICE_LOGIN";
  initialKhataNumber?: string;
}) {
  const router = useRouter();
  const { update } = useSession();
  const [code, setCode] = useState("");
  const [khataNumber, setKhataNumber] = useState(initialKhataNumber);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [cooldown, setCooldown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await verifyOtpAction({
        code,
        purpose,
        khataNumber,
        rememberDevice,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      await update();
      router.push(res.data?.redirectTo || "/");
      router.refresh();
    });
  };

  const onResend = () => {
    setError(null);
    setInfo(null);
    startTransition(async () => {
      const res = await sendOtpAction({ purpose, email });
      if (!res.ok) {
        setError(res.error);
        if (res.retryAfterSeconds) setCooldown(res.retryAfterSeconds);
        return;
      }
      setCooldown(res.data?.cooldownSeconds ?? 60);
      setInfo("A fresh 6-digit verification code has been sent.");
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-[var(--kkgs-primary)]/10 text-[var(--kkgs-primary)] flex items-center justify-center">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{dict.otpTitle}</h1>
          <p className="text-xs text-muted-foreground">{email}</p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">{dict.otpSubtitle}</p>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      {info && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
          {info}
        </div>
      )}

      <form onSubmit={onVerify} className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1">6-Digit Email OTP</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full min-h-14 rounded-xl border border-border bg-background text-center text-2xl font-mono font-bold tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
            placeholder="000000"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">{dict.khataNumberLabel}</label>
          <input
            type="text"
            value={khataNumber}
            onChange={(e) => setKhataNumber(e.target.value.toUpperCase())}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
            placeholder={dict.khataNumberPlaceholder}
          />
          <p className="text-xs text-muted-foreground mt-1">
            If Kamran Karyana General Store assigned you a Khata Number, enter it here to pre-fill
            your ledger link request.
          </p>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--kkgs-primary)]"
          />
          <span>{dict.rememberDevice}</span>
        </label>

        <button
          type="submit"
          disabled={isPending || code.length !== 6}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition"
        >
          {isPending ? "..." : dict.otpVerifyBtn}
        </button>
      </form>

      <div className="flex items-center justify-between pt-2 text-sm">
        <button
          type="button"
          onClick={onResend}
          disabled={isPending || cooldown > 0}
          className="font-semibold text-[var(--kkgs-primary)] disabled:text-muted-foreground hover:underline"
        >
          {cooldown > 0 ? `${dict.otpCooldownPrefix} ${cooldown}s` : dict.otpResendBtn}
        </button>

        <form action={signOutCurrentAction}>
          <button type="submit" className="text-muted-foreground hover:text-foreground underline">
            {dict.signOut}
          </button>
        </form>
      </div>
    </div>
  );
}
