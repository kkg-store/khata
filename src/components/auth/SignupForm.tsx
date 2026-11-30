"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ArrowLeft, ArrowRight, Store, User, Mail, Lock, Phone, ShieldAlert } from "lucide-react";
import { sendOtpAction, signupWithEmailAction, verifyOtpAction } from "@/app/actions/auth";
import { Stepper } from "@/components/ui/Stepper";
import { PixelSprite } from "@/components/art/PixelSprite";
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
  const [currentStep, setCurrentStep] = useState(0); // 0: Account, 1: Verify, 2: Details
  const [direction, setDirection] = useState(1);

  // Step 0: Account details
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Step 1: Verification
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [cooldown, setCooldown] = useState(60);
  const [isOtpSuccess, setIsOtpSuccess] = useState(false);

  // Step 2: Final profile / store details
  const [phone, setPhone] = useState("");
  const [khataNumber, setKhataNumber] = useState("");
  const [accountType, setAccountType] = useState<"CUSTOMER" | "OWNER">("CUSTOMER");

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // 60-second cooldown timer for resend
  useEffect(() => {
    if (currentStep !== 1 || cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown, currentStep]);

  // Autofocus first OTP input on step 1
  useEffect(() => {
    if (currentStep === 1) {
      setTimeout(() => otpInputRefs.current[0]?.focus(), 150);
    }
  }, [currentStep]);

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

  // Step 0 -> Step 1: Submit Account details and issue OTP
  const onAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      setError("You must accept the Terms of Service and Privacy Policy to continue.");
      return;
    }
    if (strengthScore < 2) {
      setError("Please choose a stronger password (minimum 8 characters with letters & numbers).");
      return;
    }
    setError(null);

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
        setError(res.error);
        return;
      }

      setDirection(1);
      setCurrentStep(1);
      setCooldown(60);
    });
  };

  // Step 1: Handle OTP Inputs
  const handleOtpChange = (index: number, val: string) => {
    const cleaned = val.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }

    const char = cleaned.slice(-1);
    const next = [...otpDigits];
    next[index] = char;
    setOtpDigits(next);

    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    } else {
      const fullCode = next.join("");
      if (fullCode.length === 6) {
        onVerifyOtpSubmit(fullCode);
      }
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const next = [...otpDigits];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);

    if (pasted.length === 6) {
      otpInputRefs.current[5]?.focus();
      onVerifyOtpSubmit(pasted);
    } else {
      otpInputRefs.current[pasted.length]?.focus();
    }
  };

  const onVerifyOtpSubmit = (codeToVerify?: string) => {
    const code = codeToVerify || otpDigits.join("");
    if (code.length !== 6) return;

    setError(null);
    startTransition(async () => {
      const res = await verifyOtpAction({
        code,
        purpose: "SIGNUP_VERIFY",
        khataNumber,
        rememberDevice: true,
      });

      if (!res.ok) {
        setError(res.error);
        setOtpDigits(["", "", "", "", "", ""]);
        otpInputRefs.current[0]?.focus();
        return;
      }

      setIsOtpSuccess(true);
      setTimeout(() => {
        setDirection(1);
        setCurrentStep(2);
      }, 500);
    });
  };

  const onResendOtp = () => {
    setError(null);
    setInfo(null);
    startTransition(async () => {
      const res = await sendOtpAction({ purpose: "SIGNUP_VERIFY", email });
      if (!res.ok) {
        setError(res.error);
        if (res.retryAfterSeconds) setCooldown(res.retryAfterSeconds);
        return;
      }
      setCooldown(res.data?.cooldownSeconds ?? 60);
      setInfo("A fresh 6-digit verification code has been dispatched to your inbox.");
    });
  };

  // Step 2: Final Details Submission
  const onDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      if (accountType === "OWNER") {
        router.push("/welcome");
      } else {
        router.push("/customer");
      }
    });
  };

  const maskedEmail = email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => `${a}***${c}`);

  const stepsList = [
    { title: "Account" },
    { title: "Verify" },
    { title: "Details" },
  ];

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

      {/* 3-Step Animated Stepper */}
      <div className="py-1">
        <Stepper steps={stepsList} currentStep={currentStep} />
      </div>

      {/* Global Error Banner */}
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

      <AnimatePresence mode="wait" initial={false}>
        {/* STEP 0: ACCOUNT INFORMATION */}
        {currentStep === 0 && (
          <motion.div
            key="step-0"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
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

            <form onSubmit={onAccountSubmit} className="space-y-4">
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
                      <span>Min 8 chars, numbers & symbols</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Unchecked consent checkbox for Terms and Privacy */}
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
                disabled={isPending}
                className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
              >
                <span>{isPending ? "Creating account..." : "Continue: Verify Email"}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </form>

            <p className="text-center text-xs text-[var(--slate-500)] pt-2">
              {dict.hasAccount}{" "}
              <Link href="/login" className="font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline">
                {dict.signInBtn}
              </Link>
            </p>
          </motion.div>
        )}

        {/* STEP 1: VERIFY OTP */}
        {currentStep === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-5"
          >
            {/* Flying Envelope Art */}
            <div className="flex items-center gap-3 p-3 rounded-2xl border border-[var(--sky-200)] bg-[var(--sky-100)] text-xs text-[var(--blue-800)]">
              <motion.div
                animate={{ y: [-2, 2, -2], x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              >
                <PixelSprite name="envelope" scale={2} label="Email envelope" />
              </motion.div>
              <div>
                <div className="font-bold">Verification code sent</div>
                <div className="text-[var(--slate-500)]">{maskedEmail}</div>
              </div>
            </div>

            {/* 6 Digit Input Boxes */}
            <div>
              <label className="text-xs font-semibold text-[var(--slate-800)] block mb-2.5">
                Enter 6-Digit Code
              </label>
              <div className="grid grid-cols-6 gap-2 sm:gap-2.5" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, index) => {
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
                          otpInputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        disabled={isPending || isOtpSuccess}
                        className={`w-full h-12 rounded-xl text-center font-mono text-xl font-bold border transition focus:outline-none focus:ring-2 ${
                          isOtpSuccess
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

            <button
              type="button"
              onClick={() => onVerifyOtpSubmit()}
              disabled={isPending || isOtpSuccess || otpDigits.join("").length !== 6}
              className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
            >
              {isPending ? (
                <span>Verifying code...</span>
              ) : isOtpSuccess ? (
                <span className="flex items-center gap-2 text-[var(--cream-50)] font-bold">
                  <PixelSprite name="check" scale={2} label="Verified" />
                  <span>Verified!</span>
                </span>
              ) : (
                <span>Verify & Continue</span>
              )}
            </button>

            {/* Resend & Back controls */}
            <div className="flex items-center justify-between pt-2 text-xs border-t border-[var(--sky-200)]">
              <button
                type="button"
                onClick={onResendOtp}
                disabled={isPending || cooldown > 0}
                className="inline-flex items-center gap-2 font-semibold text-[var(--blue-600)] disabled:text-[var(--slate-500)] hover:underline"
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
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDirection(-1);
                  setCurrentStep(0);
                }}
                className="text-[var(--slate-500)] hover:text-[var(--slate-900)] inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                <span>Change Email</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: PROFILE & SHOP DETAILS */}
        {currentStep === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[var(--slate-900)]">
                Choose Account Type
              </h2>
              <p className="text-xs text-[var(--slate-500)]">
                Select how you will be using KKGS Khata
              </p>
            </div>

            {/* Account Type Selector */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setAccountType("CUSTOMER")}
                className={`p-3.5 rounded-2xl border text-start transition ${
                  accountType === "CUSTOMER"
                    ? "border-[var(--blue-600)] bg-[var(--sky-100)] text-[var(--blue-800)] ring-1 ring-[var(--blue-600)]"
                    : "border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--cream-100)] text-[var(--slate-800)]"
                }`}
              >
                <div className="font-bold text-xs">Customer Khata</div>
                <div className="text-[11px] text-[var(--slate-500)] mt-0.5">
                  View personal ledger & pay store dues
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAccountType("OWNER")}
                className={`p-3.5 rounded-2xl border text-start transition ${
                  accountType === "OWNER"
                    ? "border-[var(--blue-600)] bg-[var(--sky-100)] text-[var(--blue-800)] ring-1 ring-[var(--blue-600)]"
                    : "border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--cream-100)] text-[var(--slate-800)]"
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5" />
                  <span>Store Owner</span>
                </div>
                <div className="text-[11px] text-[var(--slate-500)] mt-0.5">
                  Manage store, counter POS & udhaar
                </div>
              </button>
            </div>

            <form onSubmit={onDetailsSubmit} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--slate-800)] block">
                  Mobile Phone Number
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

              {accountType === "CUSTOMER" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--slate-800)] block">
                    Khata Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={khataNumber}
                    onChange={(e) => setKhataNumber(e.target.value.toUpperCase())}
                    className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs font-mono text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                    placeholder="e.g. KKGS-104"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
              >
                <span>{isPending ? "Setting up..." : "Complete Setup & Launch"}</span>
                <Check className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
