"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPasswordAction } from "@/app/actions/auth";

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await resetPasswordAction({ email, code, newPassword });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMessage(res.message ?? "Password updated.");
      setTimeout(() => router.push("/login"), 1200);
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Set New Password</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enter the 6-digit code sent to your email and choose a strong password.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
          {message}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-3.5">
        <div>
          <label className="text-sm font-medium block mb-1">Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">6-Digit OTP Code</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 font-mono text-lg tracking-widest"
            placeholder="000000"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">New Password</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm"
            placeholder="Min 8 chars, letters + numbers"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition"
        >
          {isPending ? "..." : "Update Password"}
        </button>
      </form>

      <div className="text-center text-sm">
        <Link href="/login" className="text-[var(--kkgs-primary)] font-semibold hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
