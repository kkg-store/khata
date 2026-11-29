"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Mail, ShieldAlert, User, Lock, Phone } from "lucide-react";
import { signupWithEmailAction } from "@/app/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function SignupForm({
  dict,
  fullName,
  googleEnabled,
}: {
  dict: Dictionary;
  fullName: string;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [khataNumber, setKhataNumber] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Password strength meter
  const getPasswordStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const strengthScore = getPasswordStrength();
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      setError("You must accept the Terms of Service and Privacy Policy to continue.");
      return;
    }
    setError(null);
    setIsSending(true);

    startTransition(async () => {
      const res = await signupWithEmailAction({
        name,
        email,
        phone,
        khataNumber,
        password,
        acceptTerms,
      });

      if (!res.ok) {
        setIsSending(false);
        setError(res.error);
        return;
      }

      setTimeout(() => {
        router.push("/verify-otp?mode=signup");
        router.refresh();
      }, 800);
    });
  };

  if (isSending) {
    const maskedEmail = email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => `${a}***${c}`);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="py-8 space-y-6 text-center"
      >
        <div className="relative mx-auto w-16 h-16 rounded-2xl bg-[var(--sky-100)] border border-[var(--sky-200)] flex items-center justify-center">
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          >
            <Mail className="h-8 w-8 text-[var(--blue-600)]" />
          </motion.div>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-serif text-lg font-bold text-[var(--slate-900)]">
            Sending Verification Code...
          </h2>
          <p className="text-xs text-[var(--slate-500)]">
            Dispatching secure OTP code to {maskedEmail}
          </p>
        </div>

        <div className="w-48 mx-auto h-1 rounded-full bg-[var(--sky-200)] overflow-hidden">
          <motion.div
            className="h-full bg-[var(--blue-600)]"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--slate-900)]">
          {dict.signupTitle}
        </h1>
        <p className="text-xs text-[var(--slate-500)] mt-1">
          {fullName} — {dict.signupSubtitle}
        </p>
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
      </AnimatePresence>

      {googleEnabled && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/verify-otp?mode=signup" })}
            className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-100)] font-semibold text-xs text-[var(--slate-900)] flex items-center justify-center gap-2.5 shadow-sm transition active:scale-[0.98]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{dict.continueGoogle}</span>
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[var(--sky-200)]" />
            <span className="mx-3 text-[10px] uppercase font-mono tracking-widest text-[var(--slate-500)]">
              or
            </span>
            <div className="flex-grow border-t border-[var(--sky-200)]" />
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--slate-800)] block">
            {dict.nameLabel}
          </label>
          <div className="relative">
            <User className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="Muhammad Ahmed"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--slate-800)] block">
            {dict.emailLabel}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--slate-800)] block">
              {dict.phoneLabel}
            </label>
            <div className="relative">
              <Phone className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm font-mono text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                placeholder="03001234567"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--slate-800)] block">
              {dict.khataNumberLabel}
            </label>
            <input
              type="text"
              value={khataNumber}
              onChange={(e) => setKhataNumber(e.target.value.toUpperCase())}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs font-mono text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder={dict.khataNumberPlaceholder}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[var(--slate-800)] block">
            {dict.passwordLabel}
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="Min 8 chars, mixed case & numbers"
            />
          </div>

          {/* Password Strength Meter */}
          {password.length > 0 && (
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

        {/* Legal Consent Checkbox */}
        <label className="flex items-start gap-2.5 text-xs text-[var(--slate-800)] cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--blue-600)] border-[var(--sky-200)] mt-0.5"
          />
          <span className="leading-tight">
            I agree to the{" "}
            <Link href="/terms" className="underline font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)]">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)]">
              Privacy Policy
            </Link>
            . I understand KKGS Khata is a ledger record-keeping system.
          </span>
        </label>

        <button
          type="submit"
          disabled={isPending || isSending}
          className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
        >
          <span>{dict.signUpBtn}</span>
        </button>
      </form>

      <p className="text-center text-xs text-[var(--slate-500)]">
        {dict.hasAccount}{" "}
        <Link href="/login" className="font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline">
          {dict.signInBtn}
        </Link>
      </p>
    </motion.div>
  );
}
