"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Check, Mail, ShieldAlert } from "lucide-react";
import { requestPasswordResetAction } from "@/app/actions/auth";
import { PixelSprite } from "@/components/art/PixelSprite";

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
      setMessage(
        res.message ??
          "If an account exists for that email, a 6-digit reset code has been sent."
      );
      setTimeout(() => {
        router.push(`/reset-password?email=${encodeURIComponent(email)}`);
      }, 1200);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-[var(--sky-100)] text-[var(--blue-700)] flex items-center justify-center border border-[var(--sky-200)] shadow-sm">
          <PixelSprite name="key" scale={2} label="Security key" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-[var(--slate-900)]">
            Reset Password
          </h1>
          <p className="text-xs text-[var(--slate-500)]">
            Enter your email to receive a secure recovery code
          </p>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, -2, 2, 0] }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl bg-[var(--rose-100)] border border-[var(--rose-600)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--rose-600)] flex items-start gap-2.5"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        {message && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[var(--green-100)] border border-[var(--green-700)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--green-700)] flex items-start gap-2.5"
          >
            <Check className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--slate-800)] block">
            Email address
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
        >
          <span>{isPending ? "Sending code..." : "Send 6-Digit Reset Code"}</span>
        </button>
      </form>

      <div className="text-center text-xs text-[var(--slate-500)] pt-2 border-t border-[var(--sky-200)]">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </motion.div>
  );
}
