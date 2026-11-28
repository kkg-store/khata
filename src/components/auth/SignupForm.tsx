"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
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
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
      router.push("/verify-otp?mode=signup");
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">{dict.signupTitle}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {fullName} — {dict.signupSubtitle}
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {googleEnabled && (
        <>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/verify-otp?mode=signup" })}
            className="w-full min-h-12 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-sm flex items-center justify-center transition"
          >
            {dict.continueGoogle}
          </button>
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border" />
            <span className="mx-3 text-xs text-muted-foreground uppercase">or</span>
            <div className="flex-grow border-t border-border" />
          </div>
        </>
      )}

      <form onSubmit={onSubmit} className="space-y-3.5">
        <div>
          <label className="text-sm font-medium block mb-1">{dict.nameLabel}</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
            placeholder="Muhammad Ahmed"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">{dict.emailLabel}</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
            placeholder="name@example.com"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium block mb-1">{dict.phoneLabel}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
              placeholder="03001234567"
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
          </div>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">{dict.passwordLabel}</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
            placeholder="Min 8 chars, letters + numbers"
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-[var(--kkgs-primary)]"
          />
          <span>
            {dict.acceptTerms} (
            <Link href="/privacy" className="underline">
              {dict.privacyPolicy}
            </Link>
            {" / "}
            <Link href="/terms" className="underline">
              {dict.termsOfService}
            </Link>
            )
          </span>
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition"
        >
          {isPending ? "..." : dict.signUpBtn}
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {dict.hasAccount}{" "}
        <Link href="/login" className="font-semibold text-[var(--kkgs-primary)] hover:underline">
          {dict.signInBtn}
        </Link>
      </p>
    </div>
  );
}
