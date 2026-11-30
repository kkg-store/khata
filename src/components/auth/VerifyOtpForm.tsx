"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ShieldAlert, ShieldCheck } from "lucide-react";
import { sendOtpAction, signOutCurrentAction, verifyOtpAction } from "@/app/actions/auth";
import { PixelSprite } from "@/components/art/PixelSprite";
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
  const { update } = useSession();

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [khataNumber, setKhataNumber] = useState(initialKhataNumber);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [cooldown, setCooldown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);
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
    setIsSending(true);
    startTransition(async () => {
      const res = await sendOtpAction({ purpose, email });
      setIsSending(false);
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
        <div className="h-11 w-11 rounded-2xl bg-[var(--green-100)] text-[var(--green-700)] flex items-center justify-center border border-[var(--green-700)]/20 shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-[var(--slate-900)]">
            {dict.otpTitle}
          </h1>
          <p className="text-xs text-[var(--slate-500)]">{maskedEmail}</p>
        </div>
      </div>

      <p className="text-xs text-[var(--slate-800)] leading-relaxed">
        {dict.otpSubtitle}
      </p>

      {/* Envelope sprite flying state on sending/resending */}
      <AnimatePresence>
        {isSending && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-[var(--sky-100)] border border-[var(--sky-200)] text-xs text-[var(--blue-800)]"
          >
            <motion.div
              animate={{ y: [-3, 3, -3], x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
            >
              <PixelSprite name="envelope" scale={2} label="Sending email" />
            </motion.div>
            <span>Sending verification code to {maskedEmail}...</span>
          </motion.div>
        )}
      </AnimatePresence>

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

        {info && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[var(--green-100)] border border-[var(--green-700)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--green-700)] flex items-start gap-2.5"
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
        {/* 6 Digit Input Boxes with Wave Animation on verify */}
        <div>
          <label className="text-xs font-semibold text-[var(--slate-800)] block mb-2.5">
            6-Digit Verification Code
          </label>
          <div className="grid grid-cols-6 gap-2 sm:gap-2.5" onPaste={handlePaste}>
            {digits.map((digit, index) => {
              const isFilled = Boolean(digit);
              return (
                <motion.div
                  key={index}
                  animate={
                    isPending
                      ? { y: [0, -8, 0] }
                      : error
                        ? { x: [-5, 5, -3, 3, 0] }
                        : isFilled
                          ? { scale: [1, 1.08, 1] }
                          : {}
                  }
                  transition={
                    isPending
                      ? { repeat: Infinity, duration: 0.6, delay: index * 0.08, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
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
                        ? "border-[var(--green-700)] bg-[var(--green-100)] text-[var(--green-700)]"
                        : error
                          ? "border-[var(--rose-600)] bg-[var(--rose-100)] text-[var(--rose-600)]"
                          : isFilled
                            ? "border-[var(--blue-600)] bg-[var(--cream-50)] text-[var(--slate-900)] shadow-sm"
                            : "border-[var(--sky-200)] bg-[var(--cream-50)] text-[var(--slate-900)] focus:ring-[var(--blue-600)]"
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Optional Khata Number */}
        <div>
          <label className="text-xs font-semibold text-[var(--slate-800)] block mb-1">
            {dict.khataNumberLabel}
          </label>
          <input
            type="text"
            value={khataNumber}
            onChange={(e) => setKhataNumber(e.target.value.toUpperCase())}
            className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs font-mono text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)]"
            placeholder={dict.khataNumberPlaceholder}
          />
        </div>

        {/* Remember Device Checkbox */}
        <label className="flex items-center gap-2.5 text-xs text-[var(--slate-800)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--blue-600)] border-[var(--sky-200)]"
          />
          <span>{dict.rememberDevice}</span>
        </label>

        {/* Submit Button with Pixel Check on success */}
        <button
          type="submit"
          disabled={isPending || isSuccess || digits.join("").length !== 6}
          className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
        >
          {isPending ? (
            <span>Verifying code...</span>
          ) : isSuccess ? (
            <span className="flex items-center gap-2 text-[var(--cream-50)] font-bold">
              <PixelSprite name="check" scale={2} label="Verified check" />
              <span>Verified!</span>
            </span>
          ) : (
            <span>{dict.otpVerifyBtn}</span>
          )}
        </button>
      </form>

      {/* Resend & Cooldown Ring */}
      <div className="flex items-center justify-between pt-2 text-xs border-t border-[var(--sky-200)]">
        <button
          type="button"
          onClick={onResend}
          disabled={isPending || cooldown > 0}
          className="min-h-[44px] inline-flex items-center gap-2 font-semibold text-[var(--blue-600)] disabled:text-[var(--slate-500)] hover:underline"
        >
          {cooldown > 0 && (
            <div className="relative w-4 h-4">
              <svg className="w-4 h-4 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[var(--sky-200)]"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[var(--blue-600)]"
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
            className="min-h-[44px] px-2 text-[var(--slate-500)] hover:text-[var(--slate-900)] underline flex items-center"
          >
            Sign out
          </button>
        </form>
      </div>
    </motion.div>
  );
}
