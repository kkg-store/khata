"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { KeyRound } from "lucide-react";
import { signOutCurrentAction, verifyTwoFactorLoginAction } from "@/app/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function Verify2faForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const { update } = useSession();
  const [code, setCode] = useState("");
  const [isBackupCode, setIsBackupCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await verifyTwoFactorLoginAction({ code, isBackupCode });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      await update();
      router.push(res.data?.redirectTo || "/");
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-[var(--kkgs-primary)]/10 text-[var(--kkgs-primary)] flex items-center justify-center">
          <KeyRound className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{dict.twoFactorTitle}</h1>
          <p className="text-xs text-muted-foreground">{dict.brandFull}</p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">{dict.twoFactorSubtitle}</p>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="text"
          required
          value={code}
          onChange={(e) => setCode(e.target.value.trim())}
          maxLength={isBackupCode ? 9 : 6}
          className="w-full min-h-14 rounded-xl border border-border bg-background text-center text-2xl font-mono font-bold tracking-[0.25em] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)]"
          placeholder={isBackupCode ? "ABCD-1234" : "000000"}
        />

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60 transition"
        >
          {isPending ? "..." : dict.twoFactorVerifyBtn}
        </button>
      </form>

      <div className="flex items-center justify-between text-xs sm:text-sm pt-2">
        <button
          type="button"
          onClick={() => {
            setIsBackupCode((v) => !v);
            setCode("");
          }}
          className="text-[var(--kkgs-primary)] font-semibold hover:underline"
        >
          {isBackupCode ? dict.useAuthenticator : dict.useBackupCode}
        </button>

        <form action={signOutCurrentAction}>
          <button type="submit" className="text-muted-foreground hover:text-foreground underline">
            {dict.signOut}
          </button>
        </form>
      </div>
    </div>
  );
}
