"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Laptop, LogOut, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import {
  changePasswordAction,
  confirmTotpSetupAction,
  disableTotpAction,
  logoutAllDevicesAction,
  revokeSingleSessionAction,
  revokeTrustedDeviceAction,
  startTotpSetupAction,
} from "@/app/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SessionItem {
  id: string;
  deviceLabel: string | null;
  ipAddress: string | null;
  lastActiveAt: string;
  isCurrent: boolean;
}

interface TrustedDeviceItem {
  id: string;
  deviceLabel: string;
  ipAddress: string | null;
  expiresAt: string;
}

interface LoginAlertItem {
  id: string;
  deviceLabel: string;
  ipAddress: string | null;
  createdAt: string;
}

export function SecuritySettingsClient({
  dict,
  canUseTotp,
  totpEnabled,
  hasPassword,
  sessions,
  trustedDevices,
  loginAlerts,
}: {
  dict: Dictionary;
  canUseTotp: boolean;
  totpEnabled: boolean;
  hasPassword: boolean;
  sessions: SessionItem[];
  trustedDevices: TrustedDeviceItem[];
  loginAlerts: LoginAlertItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // TOTP enrollment state
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [manualSecret, setManualSecret] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  const onChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await changePasswordAction({
        currentPassword: hasPassword ? currentPassword : "oauth-initial-set",
        newPassword,
        revokeOtherSessions: true,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setFeedback({ type: "ok", text: res.message ?? "Password updated." });
      router.refresh();
    });
  };

  const onStart2fa = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await startTotpSetupAction();
      if (!res.ok || !res.data) {
        setFeedback({ type: "err", text: res.ok ? "Failed" : res.error });
        return;
      }
      setQrDataUrl(res.data.qrDataUrl);
      setManualSecret(res.data.secret);
    });
  };

  const onConfirm2fa = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await confirmTotpSetupAction(totpCode);
      if (!res.ok || !res.data) {
        setFeedback({ type: "err", text: res.ok ? "Failed" : res.error });
        return;
      }
      setBackupCodes(res.data.backupCodes);
      setQrDataUrl(null);
      setTotpCode("");
      setFeedback({ type: "ok", text: "2FA enabled. Save your backup codes safely!" });
      router.refresh();
    });
  };

  const onDisable2fa = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await disableTotpAction(disableCode);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDisableCode("");
      setBackupCodes(null);
      setFeedback({ type: "ok", text: res.message ?? "2FA disabled." });
      router.refresh();
    });
  };

  const onLogoutAll = () => {
    startTransition(async () => {
      await logoutAllDevicesAction();
      router.push("/login");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{dict.securityTitle}</h1>
          <p className="text-sm text-muted-foreground">
            Manage passwords, two-factor authentication, trusted devices, and active sessions.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogoutAll}
          disabled={isPending}
          className="min-h-11 px-4 rounded-xl bg-red-600 text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-red-700 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>{dict.logoutAll}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "ok"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
              : "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Change Password */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold">
          <KeyRound className="h-5 w-5 text-[var(--kkgs-primary)]" />
          <h2>{dict.changePassword}</h2>
        </div>
        <form onSubmit={onChangePassword} className="grid sm:grid-cols-2 gap-3">
          {hasPassword && (
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm"
            />
          )}
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars, letters + numbers)"
            className="min-h-11 rounded-xl border border-border bg-background px-3.5 text-sm"
          />
          <button
            type="submit"
            disabled={isPending}
            className="sm:col-span-2 min-h-11 rounded-xl bg-[var(--kkgs-primary)] text-white text-sm font-semibold hover:opacity-95 transition"
          >
            Update Password & Sign Out Other Devices
          </button>
        </form>
      </section>

      {/* Owner/Admin TOTP 2FA */}
      {canUseTotp && (
        <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-5 w-5 text-[var(--kkgs-primary)]" />
              <h2>{dict.totpSection}</h2>
            </div>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                totpEnabled
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {totpEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>

          {!totpEnabled && !qrDataUrl && (
            <button
              type="button"
              onClick={onStart2fa}
              disabled={isPending}
              className="min-h-11 px-4 rounded-xl bg-[var(--kkgs-primary)] text-white text-sm font-semibold"
            >
              {dict.enable2fa}
            </button>
          )}

          {qrDataUrl && (
            <div className="space-y-4 border-t border-border pt-4">
              <p className="text-sm text-muted-foreground">
                Scan this QR code in Google Authenticator / Authy, or enter key:{" "}
                <code className="px-2 py-0.5 rounded bg-muted font-mono text-xs">{manualSecret}</code>
              </p>
              <img src={qrDataUrl} alt="2FA QR Code" className="h-44 w-44 rounded-xl border border-border bg-white p-2" />
              <form onSubmit={onConfirm2fa} className="flex flex-wrap gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  className="min-h-11 w-48 rounded-xl border border-border bg-background px-3.5 font-mono text-center tracking-widest"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-11 px-5 rounded-xl bg-[var(--kkgs-primary)] text-white text-sm font-semibold"
                >
                  Confirm & Generate Backup Codes
                </button>
              </form>
            </div>
          )}

          {backupCodes && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
              <div className="text-sm font-bold text-amber-800 dark:text-amber-300">
                Save these single-use backup codes (shown once):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs">
                {backupCodes.map((c) => (
                  <div key={c} className="rounded bg-background border border-border px-2 py-1 text-center">
                    {c}
                  </div>
                ))}
              </div>
            </div>
          )}

          {totpEnabled && (
            <form onSubmit={onDisable2fa} className="flex flex-wrap items-center gap-3 pt-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Current 6-digit code"
                className="min-h-11 w-48 rounded-xl border border-border bg-background px-3.5 font-mono text-center"
              />
              <button
                type="submit"
                disabled={isPending}
                className="min-h-11 px-4 rounded-xl border border-red-500/40 text-red-600 text-sm font-semibold hover:bg-red-500/10"
              >
                {dict.disable2fa}
              </button>
            </form>
          )}
        </section>
      )}

      {/* Active Sessions */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold">
          <Laptop className="h-5 w-5 text-[var(--kkgs-primary)]" />
          <h2>{dict.activeSessions}</h2>
        </div>
        <div className="divide-y divide-border">
          {sessions.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">
                  {s.deviceLabel || "Browser Session"}{" "}
                  {s.isCurrent && (
                    <span className="ms-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                      Current
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  IP: {s.ipAddress || "Unknown"} • Active: {s.lastActiveAt}
                </div>
              </div>
              {!s.isCurrent && (
                <button
                  type="button"
                  onClick={() =>
                    startTransition(async () => {
                      await revokeSingleSessionAction(s.id);
                      router.refresh();
                    })
                  }
                  className="min-h-10 px-3 rounded-lg border border-border text-xs font-medium hover:bg-muted inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Revoke</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Trusted Devices */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold">
          <Smartphone className="h-5 w-5 text-[var(--kkgs-primary)]" />
          <h2>{dict.trustedDevices}</h2>
        </div>
        {trustedDevices.length === 0 ? (
          <p className="text-sm text-muted-foreground">No trusted devices remembered.</p>
        ) : (
          <div className="divide-y divide-border">
            {trustedDevices.map((d) => (
              <div key={d.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">{d.deviceLabel}</div>
                  <div className="text-xs text-muted-foreground">
                    IP: {d.ipAddress || "Unknown"} • Expires: {d.expiresAt}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(async () => {
                      await revokeTrustedDeviceAction(d.id);
                      router.refresh();
                    })
                  }
                  className="min-h-10 px-3 rounded-lg border border-border text-xs font-medium hover:bg-muted"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Login Alerts */}
      {loginAlerts.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-semibold">Recent New-Device Alerts</h2>
          <div className="space-y-2 text-xs text-muted-foreground">
            {loginAlerts.map((a) => (
              <div key={a.id} className="flex items-center justify-between border-b border-border/60 pb-2">
                <span>
                  {a.deviceLabel} ({a.ipAddress || "Unknown"})
                </span>
                <span>{a.createdAt}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
