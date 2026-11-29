"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import { sendOtpAction, signOutCurrentAction, verifyOtpAction } from "@/app/actions/auth";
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

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [khataNumber, setKhataNumber] = useState(initialKhataNumber);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [cooldown, setCooldown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  // 60-second cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Autofocus first box on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleDigitChange = (index: number, val: string) => {
    const cleaned = val.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Single digit input
    const char = cleaned.slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);

    // Auto-advance
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    } else {
      // 6th digit entered -> trigger auto-verify
      const fullCode = next.join("");
      if (fullCode.length === 6) {
        submitVerification(fullCode);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const next = [...digits];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);

    if (pasted.length === 6) {
      inputRefs.current[5]?.focus();
      submitVerification(pasted);
    } else {
      inputRefs.current[pasted.length]?.focus();
    }
  };

  const submitVerification = (codeToVerify?: string) => {
    const code = codeToVerify || digits.join("");
    if (code.length !== 6) return;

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
        setDigits(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
        return;
      }

      setIsSuccess(true);
      await update();
      setTimeout(() => {
        window.location.href = res.data?.redirectTo || "/";
      }, 600);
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
      setInfo("A fresh 6-digit verification code has been dispatched to your inbox.");
    });
  };

  const maskedEmail = email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => `${a}***${c}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-[var(--olive-100)] text-[var(--olive-700)] flex items-center justify-center border border-[var(--olive-700)]/20 shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-[var(--ink-900)]">
            {dict.otpTitle}
          </h1>
          <p className="text-xs text-[var(--ink-500)]">{maskedEmail}</p>
        </div>
      </div>

      <p className="text-xs text-[var(--ink-700)] leading-relaxed">
        {dict.otpSubtitle}
      </p>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, -2, 2, 0] }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl bg-[var(--clay-100)] border border-[var(--clay-600)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--clay-600)] flex items-start gap-2.5"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        {info && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[var(--olive-100)] border border-[var(--olive-700)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--olive-700)] flex items-start gap-2.5"
          >
            <Check className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitVerification();
        }}
        className="space-y-5"
      >
        {/* 6 Digit Input Boxes */}
        <div>
          <label className="text-xs font-semibold text-[var(--ink-700)] block mb-2.5">
            6-Digit Verification Code
          </label>
          <div className="grid grid-cols-6 gap-2 sm:gap-2.5" onPaste={handlePaste}>
            {digits.map((digit, index) => {
              const isFilled = Boolean(digit);
              return (
                <motion.div
                  key={index}
                  animate={
                    error
                      ? { x: [-4, 4, -3, 3, 0] }
                      : isFilled
                        ? { scale: [1, 1.08, 1] }
                        : {}
                  }
                  transition={{ duration: 0.2 }}
                >
                  <input
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={isPending || isSuccess}
                    className={`w-full h-12 sm:h-14 rounded-xl text-center font-mono text-xl sm:text-2xl font-bold border transition focus:outline-none focus:ring-2 ${
                      isSuccess
                        ? "border-[var(--olive-700)] bg-[var(--olive-100)] text-[var(--olive-700)]"
                        : error
                          ? "border-[var(--clay-600)] bg-[var(--clay-100)] text-[var(--clay-600)]"
                          : isFilled
                            ? "border-[var(--ink-900)] bg-[var(--cream-50)] text-[var(--ink-900)] shadow-sm"
                            : "border-[var(--cream-300)] bg-[var(--cream-50)] text-[var(--ink-900)] focus:ring-[var(--ink-900)]"
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Optional Khata Number */}
        <div>
          <label className="text-xs font-semibold text-[var(--ink-700)] block mb-1">
            {dict.khataNumberLabel}
          </label>
          <input
            type="text"
            value={khataNumber}
            onChange={(e) => setKhataNumber(e.target.value.toUpperCase())}
            className="w-full min-h-11 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-50)] px-3 text-xs font-mono text-[var(--ink-900)] focus:outline-none focus:ring-2 focus:ring-[var(--ink-900)]"
            placeholder={dict.khataNumberPlaceholder}
          />
        </div>

        {/* Remember Device Checkbox */}
        <label className="flex items-center gap-2.5 text-xs text-[var(--ink-700)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--ink-900)] border-[var(--cream-300)]"
          />
          <span>{dict.rememberDevice}</span>
        </label>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending || isSuccess || digits.join("").length !== 6}
          className="w-full min-h-11 rounded-xl bg-[var(--ink-900)] text-[var(--cream-50)] font-semibold text-xs tracking-wide flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 transition shadow-sm active:scale-[0.98]"
        >
          {isPending ? (
            <span>Verifying code...</span>
          ) : isSuccess ? (
            <>
              <Check className="h-4 w-4 text-[var(--olive-700)]" />
              <span>Device Verified!</span>
            </>
          ) : (
            <span>{dict.otpVerifyBtn}</span>
          )}
        </button>
      </form>

      {/* Resend & Cooldown Ring */}
      <div className="flex items-center justify-between pt-2 text-xs border-t border-[var(--cream-300)]">
        <button
          type="button"
          onClick={onResend}
          disabled={isPending || cooldown > 0}
          className="inline-flex items-center gap-2 font-semibold text-[var(--ink-900)] disabled:text-[var(--ink-500)] hover:underline"
        >
          {cooldown > 0 && (
            <div className="relative w-4 h-4">
              <svg className="w-4 h-4 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[var(--cream-300)]"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[var(--ink-900)]"
                  strokeDasharray={`${(cooldown / 60) * 100}, 100`}
                  strokeWidth="4"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
            </div>
          )}
          <span>
            {cooldown > 0 ? `${dict.otpCooldownPrefix} ${cooldown}s` : dict.otpResendBtn}
          </span>
        </button>

        <form action={signOutCurrentAction}>
          <button
            type="submit"
            className="text-[var(--ink-500)] hover:text-[var(--ink-900)] underline"
          >
            Sign out
          </button>
        </form>
      </div>
    </motion.div>
  );
}
