"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, Mail } from "lucide-react";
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
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await loginWithEmailAction({ email, password, rememberDevice });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(res.data?.redirectTo || "/");
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">{dict.loginTitle}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {fullName} — {dict.loginSubtitle}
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
            onClick={() => signIn("google", { callbackUrl: "/" })}
            className="w-full min-h-12 rounded-xl border border-border bg-background hover:bg-muted font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <span>{dict.continueGoogle}</span>
          </button>
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border" />
            <span className="mx-3 text-xs text-muted-foreground uppercase">or</span>
            <div className="flex-grow border-t border-border" />
          </div>
        </>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium block">{dict.emailLabel}</label>
          <div className="relative">
            <Mail className="h-4 w-4 text-muted-foreground absolute start-3.5 top-3.5" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-11 rounded-xl border border-border bg-background ps-10 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{dict.passwordLabel}</label>
            <Link href="/forgot-password" className="text-xs text-[var(--kkgs-primary)] hover:underline">
              {dict.forgotPassword}
            </Link>
          </div>
          <div className="relative">
            <Lock className="h-4 w-4 text-muted-foreground absolute start-3.5 top-3.5" />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-11 rounded-xl border border-border bg-background ps-10 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
              placeholder="••••••••"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--kkgs-primary)]"
          />
          <span>{dict.rememberDevice}</span>
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition"
        >
          {isPending ? "..." : dict.signInBtn}
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {dict.noAccount}{" "}
        <Link href="/signup" className="font-semibold text-[var(--kkgs-primary)] hover:underline">
          {dict.signUpBtn}
        </Link>
      </p>
    </div>
  );
}
