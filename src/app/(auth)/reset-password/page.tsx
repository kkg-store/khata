"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Check, Lock, Mail, ShieldAlert } from "lucide-react";
import { resetPasswordAction } from "@/app/actions/auth";
import { PixelSprite } from "@/components/art/PixelSprite";

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Password strength meter
  const getPasswordStrength = () => {
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) score++;
    if (/\d/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;
    return score;
  };
  const strengthScore = getPasswordStrength();
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (strengthScore < 2) {
      setError("Please choose a stronger password (minimum 8 characters with letters & numbers).");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await resetPasswordAction({ email, code, newPassword });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setIsSuccess(true);
      setMessage(res.message ?? "Password updated successfully.");
      setTimeout(() => router.push("/login"), 1400);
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
          <PixelSprite name="key" scale={2} label="Key" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-[var(--slate-900)]">
            Set New Password
          </h1>
          <p className="text-xs text-[var(--slate-500)]">
            Enter the 6-digit code sent to your email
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

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--slate-800)] block">
            6-Digit Reset Code
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 font-mono text-center text-lg tracking-widest text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
            placeholder="000000"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--slate-800)] block">
            New Password
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="Min 8 chars, letters + numbers"
            />
          </div>

          {/* Password Strength Meter */}
          {newPassword.length > 0 && (
            <div className="pt-1.5 space-y-1">
              <div className="flex gap-1.5 h-1">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`flex-1 rounded-full transition-colors ${
                      step <= strengthScore
                        ? strengthScore <= 2
                          ? "bg-[var(--rose-600)]"
                          : strengthScore === 3
                            ? "bg-[var(--amber-700)]"
                            : "bg-[var(--green-700)]"
                        : "bg-[var(--sky-200)]"
                    }`}
                  />
                ))}
              </div>
              <div className="text-[10px] text-[var(--slate-500)] flex justify-between">
                <span>Strength: {strengthLabels[Math.max(0, strengthScore - 1)]}</span>
                <span>Minimum 8 characters</span>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending || isSuccess}
          className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
        >
          {isPending ? (
            <span>Updating password...</span>
          ) : isSuccess ? (
            <span className="flex items-center gap-2 text-[var(--cream-50)] font-bold">
              <PixelSprite name="check" scale={2} label="Check" />
              <span>Password Updated!</span>
            </span>
          ) : (
            <span>Update Password</span>
          )}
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-center py-8 text-xs text-[var(--slate-500)]">Loading recovery form...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
