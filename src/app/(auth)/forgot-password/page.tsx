"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { requestPasswordResetAction } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const res = await requestPasswordResetAction({ email });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMessage(res.message ?? "Reset code sent.");
      setTimeout(() => {
        router.push(`/reset-password?email=${encodeURIComponent(email)}`);
      }, 900);
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Reset Password</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enter your email to receive a 6-digit reset verification code.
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

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1">Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
            placeholder="name@example.com"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition"
        >
          {isPending ? "..." : "Send 6-Digit Reset Code"}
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
