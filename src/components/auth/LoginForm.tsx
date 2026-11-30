"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Eye, EyeOff, Loader2, Lock, Mail, ShieldAlert } from "lucide-react";
import { loginWithEmailAction } from "@/app/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function LoginForm({
  dict,
  fullName,
  googleEnabled,
}: {
  dict: Dictionary;
  fullName: string;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await loginWithEmailAction({ email, password, rememberDevice });
      if (!res.ok) {
        setIsSuccess(false);
        setError(res.error);
        setShakeKey((k) => k + 1);
        return;
      }
      setIsSuccess(true);
      setTimeout(() => {
        let dest = res.data?.redirectTo || "/";
        try {
          const params = new URLSearchParams(window.location.search);
          const callback = params.get("callbackUrl");
          if (
            callback &&
            !callback.includes("verify-otp") &&
            !callback.includes("verify-2fa") &&
            !callback.includes("verify") &&
            !callback.includes("login") &&
            !callback.includes("sign-in") &&
            !res.data?.redirectTo?.startsWith("/verify-")
          ) {
            dest = callback;
          }
        } catch {}
        if (dest === "/login" || dest === "/sign-in") {
          dest = "/";
        }
        router.push(dest);
      }, 400);
    });
  };

  return (
    <motion.div
      key={shakeKey}
      initial={{ opacity: 0, y: 12 }}
      animate={
        shakeKey > 0
          ? { opacity: 1, y: 0, x: [0, -10, 10, -8, 8, -4, 4, 0] }
          : { opacity: 1, y: 0 }
      }
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--slate-900)]">
          {dict.loginTitle}
        </h1>
        <p className="text-xs text-[var(--slate-500)] mt-1">
          {fullName} — {dict.loginSubtitle}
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
            transition={{ duration: 0.35 }}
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
            onClick={() => signIn("google", { callbackUrl: "/" })}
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
            {dict.emailLabel}
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[var(--slate-800)]">
              {dict.passwordLabel}
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline"
            >
              {dict.forgotPassword}
            </Link>
          </div>
          <div className="relative">
            <Lock className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-10 text-base sm:text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="min-h-[44px] min-w-[44px] absolute end-1 top-0 flex items-center justify-center text-[var(--slate-500)] hover:text-[var(--slate-900)]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[var(--slate-800)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--blue-600)] border-[var(--sky-200)]"
          />
          <span>{dict.rememberDevice}</span>
        </label>

        <button
          type="submit"
          disabled={isPending || isSuccess}
          className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[var(--cream-50)]" />
              <span>Authenticating...</span>
            </>
          ) : isSuccess ? (
            <>
              <Check className="h-4 w-4 text-[var(--green-700)]" />
              <span>Verified!</span>
            </>
          ) : (
            <span>{dict.signInBtn}</span>
          )}
        </button>
      </form>

      <p className="text-center text-xs text-[var(--slate-500)]">
        {dict.noAccount}{" "}
        <Link href="/signup" className="font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline">
          {dict.signUpBtn}
        </Link>
      </p>
    </motion.div>
  );
}
