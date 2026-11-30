"use client";

import React, { useState, useTransition } from "react";
import {
  ShieldCheck,
  KeyRound,
  Smartphone,
  Laptop,
  LogOut,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  QrCode,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
  Bell,
} from "lucide-react";
import {
  changePasswordAction,
  startTotpSetupAction,
  confirmTotpSetupAction,
  disableTotpAction,
  revokeSingleSessionAction,
  logoutAllDevicesAction,
} from "@/app/actions/auth";
import {
  updateSecurityPreferencesAction,
  type SecurityOverviewData,
} from "@/app/actions/security";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SecurityClientProps {
  initialOverview: SecurityOverviewData;
  lang: "en" | "ur";
  dict: Dictionary;
}

export function SecurityClient({ initialOverview, lang, dict }: SecurityClientProps) {
  const isUrdu = lang === "ur";
  const [overview, setOverview] = useState<SecurityOverviewData>(initialOverview);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 2FA state
  const [is2faModalOpen, setIs2faModalOpen] = useState(false);
  const [totpQrDataUrl, setTotpQrDataUrl] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [isDisable2faOpen, setIsDisable2faOpen] = useState(false);
  const [disableTotpCode, setDisableTotpCode] = useState("");

  // PIN state
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinCode, setPinCode] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  // Change Password Submit
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("error", isUrdu ? "نئے پاس ورڈ کی تصدیق مماثل نہیں ہے" : "New passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      showToast("error", isUrdu ? "پاس ورڈ کم از کم 8 حروف پر مشتمل ہونا چاہیے" : "Password must be at least 8 characters");
      return;
    }

    startTransition(async () => {
      const res = await changePasswordAction({
        currentPassword: overview.hasPassword ? currentPassword : "initial-oauth-setup",
        newPassword,
        revokeOtherSessions: true,
      });

      if (!res.ok) {
        showToast("error", res.error || "Failed to update password");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOverview((prev) => ({ ...prev, hasPassword: true }));
      showToast("success", isUrdu ? "پاس ورڈ کامیابی سے تبدیل ہو گیا" : "Password updated successfully");
    });
  };

  // Start 2FA Setup
  const handleStart2fa = () => {
    startTransition(async () => {
      const res = await startTotpSetupAction();
      if (!res.ok || !res.data) {
        showToast("error", res.ok ? "Setup failed" : res.error);
        return;
      }
      setTotpQrDataUrl(res.data.qrDataUrl);
      setTotpSecret(res.data.secret);
      setIs2faModalOpen(true);
    });
  };

  // Confirm 2FA Setup
  const handleConfirm2fa = (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode.length !== 6) return;

    startTransition(async () => {
      const res = await confirmTotpSetupAction(totpCode);
      if (!res.ok) {
        showToast("error", res.error || "Invalid verification code");
        return;
      }

      setBackupCodes(res.data?.backupCodes || []);
      setOverview((prev) => ({ ...prev, totpEnabled: true }));
      setTotpCode("");
      showToast("success", isUrdu ? "دو مرحلہ وار تصدیق فعال ہو گئی" : "Two-factor authentication enabled");
    });
  };

  // Disable 2FA
  const handleDisable2fa = (e: React.FormEvent) => {
    e.preventDefault();
    if (disableTotpCode.length !== 6) return;

    startTransition(async () => {
      const res = await disableTotpAction(disableTotpCode);
      if (!res.ok) {
        showToast("error", res.error || "Failed to disable 2FA");
        return;
      }

      setIsDisable2faOpen(false);
      setDisableTotpCode("");
      setOverview((prev) => ({ ...prev, totpEnabled: false }));
      showToast("success", isUrdu ? "دو مرحلہ وار تصدیق غیر فعال ہو گئی" : "Two-factor authentication disabled");
    });
  };

  // Revoke Single Session
  const handleRevokeSession = (sessionId: string) => {
    startTransition(async () => {
      const res = await revokeSingleSessionAction(sessionId);
      if (res.ok) {
        setOverview((prev) => ({
          ...prev,
          sessions: prev.sessions.filter((s) => s.id !== sessionId),
        }));
        showToast("success", isUrdu ? "ڈیوائس کی رسائی منسوخ کر دی گئی" : "Device session revoked");
      } else {
        showToast("error", res.error || "Failed to revoke session");
      }
    });
  };

  // Log Out All Devices
  const handleLogoutAllDevices = () => {
    if (!confirm(isUrdu ? "کیا آپ واقعی تمام ڈیوائسز سے لاگ آؤٹ کرنا چاہتے ہیں؟" : "Log out from all other active devices?")) {
      return;
    }

    startTransition(async () => {
      const res = await logoutAllDevicesAction();
      if (res.ok) {
        setOverview((prev) => ({
          ...prev,
          sessions: prev.sessions.filter((s) => s.isCurrent),
        }));
        showToast("success", isUrdu ? "تمام دیگر ڈیوائسز سے لاگ آؤٹ کر دیا گیا" : "Logged out from all other devices");
      } else {
        showToast("error", res.error || "Failed to log out all devices");
      }
    });
  };

  // Toggle Privacy Mode
  const handleTogglePrivacyMode = (val: boolean) => {
    startTransition(async () => {
      const res = await updateSecurityPreferencesAction({ privacyMode: val });
      if (res.success) {
        setOverview((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, privacyMode: val },
        }));
        showToast(
          "success",
          val
            ? isUrdu ? "پرائیویسی موڈ فعال: کاؤنٹر پر بیلنس دھندلا دکھایا جائے گا" : "Privacy mode enabled: balances blurred on counter"
            : isUrdu ? "پرائیویسی موڈ بند کر دیا گیا" : "Privacy mode disabled"
        );
      }
    });
  };

  // Toggle Login Alerts
  const handleToggleLoginAlerts = (val: boolean) => {
    startTransition(async () => {
      const res = await updateSecurityPreferencesAction({ loginAlertsEnabled: val });
      if (res.success) {
        setOverview((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, loginAlertsEnabled: val },
        }));
        showToast(
          "success",
          val
            ? isUrdu ? "نئے لاگ اِن کی ای میل الرٹ فعال ہو گئی" : "New login alert emails enabled"
            : isUrdu ? "لاگ اِن الرٹس بند کر دی گئیں" : "Login alerts disabled"
        );
      }
    });
  };

  // Save 4-Digit PIN
  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode.length !== 4 || pinCode !== pinConfirm) {
      showToast("error", isUrdu ? "4 ہندسوں کا پن کوڈ مماثل نہیں ہے" : "4-digit PINs do not match");
      return;
    }

    startTransition(async () => {
      const res = await updateSecurityPreferencesAction({ newAppLockPin: pinCode });
      if (res.success) {
        setIsPinModalOpen(false);
        setPinCode("");
        setPinConfirm("");
        setOverview((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, hasAppLockPin: true },
        }));
        showToast("success", isUrdu ? "ایپ لاک پن کوڈ کامیابی سے محفوظ ہو گیا" : "App lock PIN updated successfully");
      } else {
        showToast("error", res.message || "Failed to save PIN");
      }
    });
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--kkgs-pine)] rounded-xl">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                {dict.security?.title || (isUrdu ? "حفاظت اور سیکیورٹی" : "Security & Account Protection")}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "پاس ورڈ، دو مرحلہ وار تصدیق (2FA)، فعال سیشنز اور 4 ہندسوں کا کاؤنٹر لاک پن"
                  : "Password protection, TOTP two-factor authentication, active devices, and counter lock PIN."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={overview.totpEnabled ? "success" : "warning"}>
            {overview.totpEnabled ? "2FA Enabled" : "2FA Recommended"}
          </Badge>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          role="alert"
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 transition-all ${
            feedback.type === "success"
              ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-[var(--kkgs-pine)]/20"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--kkgs-pine)]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* GRID OF SECTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SECTION 1: ACCOUNT PASSWORD */}
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[var(--kkgs-pine)]" />
                <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
                  {dict.security?.passwordSection || (isUrdu ? "اکاؤنٹ کا پاس ورڈ" : "Account Password")}
                </h3>
              </div>
              <Badge variant={overview.hasPassword ? "default" : "warning"}>
                {overview.hasPassword ? (isUrdu ? "پاس ورڈ سیٹ ہے" : "Password Set") : (isUrdu ? "ابھی سیٹ کریں" : "Set Password")}
              </Badge>
            </div>

            <p className="text-xs text-[var(--kkgs-slate)] leading-relaxed mb-4">
              {isUrdu
                ? "اپنے اکاؤنٹ کی حفاظت کے لیے ایک مضبوط اور انوکھا پاس ورڈ استعمال کریں (کم از کم 8 حروف)۔"
                : "Ensure your account is protected with a secure password containing at least 8 characters."}
            </p>

            <form onSubmit={handleChangePassword} className="space-y-3">
              {overview.hasPassword && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "موجودہ پاس ورڈ" : "Current Password"}
                  </label>
                  <Input
                    required
                    type={showPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "نیا پاس ورڈ" : "New Password"}
                </label>
                <Input
                  required
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "نئے پاس ورڈ کی تصدیق" : "Confirm New Password"}
                </label>
                <Input
                  required
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] flex items-center gap-1 min-h-[36px]"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showPassword ? (isUrdu ? "پاس ورڈ چھپائیں" : "Hide") : (isUrdu ? "پاس ورڈ دکھائیں" : "Show")}</span>
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={isPending}
                className="w-full min-h-[44px] mt-2"
              >
                {isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (dict.security?.changePassword || (isUrdu ? "پاس ورڈ تبدیل کریں" : "Change password"))}
              </Button>
            </form>
          </div>
        </div>

        {/* SECTION 2: TWO-FACTOR AUTH (2FA) */}
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[var(--kkgs-pine)]" />
                <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
                  {dict.security?.twoFactorSection || (isUrdu ? "دو مرحلہ وار تصدیق (2FA)" : "Two-Factor Authentication (2FA)")}
                </h3>
              </div>
              <Badge variant={overview.totpEnabled ? "success" : "default"}>
                {overview.totpEnabled ? "Active" : "Disabled"}
              </Badge>
            </div>

            <p className="text-xs text-[var(--kkgs-slate)] leading-relaxed mb-4">
              {isUrdu
                ? "گوگل اتھینٹیکیٹر (Google Authenticator) کا استعمال کرتے ہوئے لاگ اِن کو مزید محفوظ بنائیں۔"
                : "Adds an extra layer of protection by requiring a 6-digit TOTP code generated on your authenticator app."}
            </p>

            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--kkgs-pine)]">
                <Lock className="h-4 w-4" />
                <span>
                  {overview.totpEnabled
                    ? isUrdu ? "2FA آپ کے اکاؤنٹ پر فعال ہے" : "Two-factor authenticator is active"
                    : isUrdu ? "2FA ابھی تک غیر فعال ہے" : "Two-factor authentication is disabled"}
                </span>
              </div>
              <p className="text-[11px] text-[var(--kkgs-slate)]">
                {overview.totpEnabled
                  ? isUrdu
                    ? "کسی بھی نئے کمپیوٹر یا موبائل پر لاگ ان کرتے وقت 6 ہندسوں کا کوڈ ضروری ہوگا۔"
                    : "New device logins require your 6-digit code or emergency backup codes."
                  : isUrdu
                  ? "ہم آپ کے اسٹور اور مالی کھاتوں کی حفاظت کے لیے 2FA فوری آن کرنے کی پرزور سفارش کرتے ہیں۔"
                  : "We strongly recommend turning 2FA on to protect ledger data from unauthorized logins."}
              </p>
            </div>
          </div>

          <div>
            {overview.totpEnabled ? (
              <Button
                variant="destructive"
                onClick={() => setIsDisable2faOpen(true)}
                disabled={isPending}
                className="w-full min-h-[44px]"
              >
                {dict.security?.disable2fa || (isUrdu ? "2FA بند کریں" : "Disable 2FA")}
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleStart2fa}
                disabled={isPending}
                className="w-full min-h-[44px] flex items-center justify-center gap-2"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{dict.security?.enable2fa || (isUrdu ? "2FA فعال کریں" : "Set up two-factor")}</span>
              </Button>
            )}
          </div>
        </div>

        {/* SECTION 3: APP LOCK PIN & PRIVACY MODE */}
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-[var(--kkgs-pine)]" />
                <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
                  {dict.security?.appLockPin || (isUrdu ? "ایپ لاک پن و پرائیویسی" : "App Lock PIN & Privacy")}
                </h3>
              </div>
              <Badge variant={overview.preferences.hasAppLockPin ? "success" : "default"}>
                {overview.preferences.hasAppLockPin ? (isUrdu ? "پن فعال ہے" : "PIN Active") : (isUrdu ? "غیر محفوظ" : "Not Set")}
              </Badge>
            </div>

            <p className="text-xs text-[var(--kkgs-slate)] leading-relaxed mb-4">
              {isUrdu
                ? "کاؤنٹر پر فوری اسکرین لاک اور کھاتہ بیلنس چھپانے کے کنٹرولز۔"
                : "Counter protection settings: quick 4-digit lockout and counter balance privacy."}
            </p>

            <div className="divide-y divide-[var(--line)]">
              {/* Privacy Mode */}
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                    {dict.security?.privacyMode || (isUrdu ? "پرائیویسی موڈ (کاؤنٹر پر رقوم چھپائیں)" : "Privacy Mode (Blur Balances)")}
                  </div>
                  <div className="text-[11px] text-[var(--kkgs-slate)]">
                    {isUrdu ? "کاؤنٹر پر کھڑے گاہکوں سے بیلنس اور نفع چھپاتا ہے" : "Blurs receivable numbers so waiting customers cannot see totals"}
                  </div>
                </div>
                <Switch
                  checked={overview.preferences.privacyMode}
                  onChange={(e) => handleTogglePrivacyMode(e.target.checked)}
                  aria-label="Toggle privacy mode"
                />
              </div>

              {/* Login Alerts */}
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                    {dict.security?.loginAlerts || (isUrdu ? "نئے لاگ اِن کی ای میل الرٹ" : "New Device Login Alerts")}
                  </div>
                  <div className="text-[11px] text-[var(--kkgs-slate)]">
                    {isUrdu ? "نئے آئی پی یا ڈیوائس سے سائن ان پر فوری اطلاع" : "Instant email notification upon unrecognized sign-in"}
                  </div>
                </div>
                <Switch
                  checked={overview.preferences.loginAlertsEnabled}
                  onChange={(e) => handleToggleLoginAlerts(e.target.checked)}
                  aria-label="Toggle login alerts"
                />
              </div>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={() => setIsPinModalOpen(true)}
            className="w-full min-h-[44px]"
          >
            {overview.preferences.hasAppLockPin
              ? isUrdu ? "4 ہندسوں کا پن کوڈ تبدیل کریں" : "Change 4-digit PIN"
              : isUrdu ? "نیا 4 ہندسوں کا پن کوڈ بنائیں" : "Set 4-digit PIN"}
          </Button>
        </div>

        {/* SECTION 4: ACTIVE SESSIONS & DEVICES */}
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Laptop className="h-5 w-5 text-[var(--kkgs-pine)]" />
                <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
                  {dict.security?.sessionsSection || (isUrdu ? "فعال سیشنز اور ڈیوائسز" : "Active Sessions & Devices")}
                </h3>
              </div>
              <span className="text-xs font-mono text-[var(--kkgs-slate)]">
                {overview.sessions.length} {isUrdu ? "ڈیوائسز" : "devices"}
              </span>
            </div>

            <p className="text-xs text-[var(--kkgs-slate)] leading-relaxed mb-3">
              {isUrdu
                ? "اس اکاؤنٹ میں لاگ ان تمام فعال موبائل، ٹیبلٹ اور کمپیوٹرز کی فہرست۔"
                : "Active authenticated devices with IP addresses and last activity timestamps."}
            </p>

            <div className="divide-y divide-[var(--line)] max-h-56 overflow-y-auto">
              {overview.sessions.map((session) => (
                <div key={session.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Laptop className="h-4 w-4 text-[var(--kkgs-slate)] shrink-0" />
                    <div>
                      <div className="font-bold text-xs text-[var(--kkgs-pine)] flex items-center gap-1.5">
                        <span>{session.deviceLabel}</span>
                        {session.isCurrent && (
                          <Badge variant="success" className="text-[10px] py-0 px-1.5">
                            {isUrdu ? "یہ ڈیوائس" : "Current"}
                          </Badge>
                        )}
                      </div>
                      <div className="text-[10px] text-[var(--kkgs-slate)] font-mono">
                        {session.ipAddress || "Local IP"} • {new Date(session.lastActiveAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="text-xs text-red-600 hover:underline min-h-[36px] px-2"
                    >
                      {dict.security?.revokeDevice || (isUrdu ? "منسوخ" : "Revoke")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button
            variant="destructive"
            onClick={handleLogoutAllDevices}
            disabled={isPending || overview.sessions.length <= 1}
            className="w-full min-h-[44px] flex items-center justify-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span>{dict.security?.logoutAll || (isUrdu ? "تمام ڈیوائسز سے لاگ آؤٹ کریں" : "Sign out everywhere")}</span>
          </Button>
        </div>
      </div>

      {/* 2FA SETUP MODAL */}
      <Dialog open={is2faModalOpen} onOpenChange={setIs2faModalOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {dict.security?.enable2fa || (isUrdu ? "دو مرحلہ وار تصدیق کا اندراج" : "Set Up Two-Factor Authentication")}
            </DialogTitle>
          </DialogHeader>

          <p className="text-xs text-[var(--kkgs-slate)] leading-relaxed">
            {isUrdu
              ? "اپنے موبائل میں Google Authenticator کھولیں اور اس کیو آر کوڈ کو اسکین کریں:"
              : "Scan this QR code with Google Authenticator or 1Password on your mobile device:"}
          </p>

          {totpQrDataUrl && (
            <div className="flex flex-col items-center justify-center p-4 bg-[var(--paper)] rounded-2xl border border-[var(--line)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={totpQrDataUrl} alt="2FA QR Code" className="w-48 h-48 rounded-xl shadow-xs" />
              {totpSecret && (
                <div className="mt-3 text-center">
                  <div className="text-[10px] text-[var(--kkgs-slate)] uppercase tracking-wider">
                    {isUrdu ? "دستی خفیہ کوڈ:" : "Manual Setup Key:"}
                  </div>
                  <div className="font-mono text-xs font-bold text-[var(--kkgs-pine)] mt-0.5 select-all">
                    {totpSecret}
                  </div>
                </div>
              )}
            </div>
          )}

          {backupCodes && backupCodes.length > 0 ? (
            <div className="p-4 bg-[var(--accent-soft)] rounded-xl border border-[var(--kkgs-pine)]/20 space-y-2">
              <div className="font-bold text-xs text-[var(--kkgs-pine)] flex items-center gap-1.5">
                <Check className="h-4 w-4" />
                <span>{isUrdu ? "بیک اپ کوڈز محفوظ کریں:" : "Save your emergency recovery codes:"}</span>
              </div>
              <div className="grid grid-cols-2 gap-1 font-mono text-xs text-[var(--kkgs-pine)] bg-white p-2 rounded-lg border border-[var(--line)]">
                {backupCodes.map((code, idx) => (
                  <div key={idx}>{code}</div>
                ))}
              </div>
              <Button
                variant="primary"
                onClick={() => setIs2faModalOpen(false)}
                className="w-full mt-2"
              >
                {isUrdu ? "مکمل ہو گیا" : "Done"}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleConfirm2fa} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "موبائل ایپ سے 6 ہندسوں کا کوڈ درج کریں:" : "Enter 6-digit code from authenticator app:"}
                </label>
                <Input
                  required
                  type="text"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="text-center font-mono text-lg tracking-widest"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setIs2faModalOpen(false)}>
                  {isUrdu ? "منسوخ" : "Cancel"}
                </Button>
                <Button type="submit" variant="primary" disabled={isPending || totpCode.length !== 6}>
                  {isPending ? (isUrdu ? "تصدیق ہو رہی ہے..." : "Verifying...") : (isUrdu ? "فعال کریں" : "Verify & Enable")}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Dialog>

      {/* DISABLE 2FA MODAL */}
      <Dialog open={isDisable2faOpen} onOpenChange={setIsDisable2faOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-red-700">
              {dict.security?.disable2fa || (isUrdu ? "دو مرحلہ وار تصدیق بند کریں" : "Disable Two-Factor Authentication")}
            </DialogTitle>
          </DialogHeader>

          <p className="text-xs text-[var(--kkgs-slate)]">
            {isUrdu
              ? "تصدیق کے لیے اپنی اتھینٹیکیٹر ایپ سے موجودہ 6 ہندسوں کا کوڈ درج کریں:"
              : "Enter your current 6-digit authenticator code to confirm turning off 2FA:"}
          </p>

          <form onSubmit={handleDisable2fa} className="space-y-3">
            <Input
              required
              type="text"
              maxLength={6}
              value={disableTotpCode}
              onChange={(e) => setDisableTotpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="text-center font-mono text-lg tracking-widest"
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setIsDisable2faOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="destructive" disabled={isPending || disableTotpCode.length !== 6}>
                {isPending ? (isUrdu ? "کارروائی جاری ہے..." : "Processing...") : (isUrdu ? "2FA بند کریں" : "Confirm Disable")}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>

      {/* 4-DIGIT PIN MODAL */}
      <Dialog open={isPinModalOpen} onOpenChange={setIsPinModalOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isUrdu ? "کاؤنٹر ایپ لاک پن کوڈ (4-Digit PIN)" : "Set Counter Lock PIN"}
            </DialogTitle>
          </DialogHeader>

          <p className="text-xs text-[var(--kkgs-slate)]">
            {isUrdu
              ? "کاؤنٹر پر کام کے دوران فوری لاک یا حساس رپورٹس دیکھنے کے لیے 4 ہندسوں کا کوڈ مقرر کریں:"
              : "Enter a 4-digit numeric PIN for quick lock/unlock at the counter POS:"}
          </p>

          <form onSubmit={handleSavePin} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "نیا 4 ہندسوں کا پن" : "4-Digit PIN"}
              </label>
              <Input
                required
                type="password"
                maxLength={4}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="text-center font-mono text-lg tracking-widest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "پن کوڈ کی تصدیق" : "Confirm 4-Digit PIN"}
              </label>
              <Input
                required
                type="password"
                maxLength={4}
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="text-center font-mono text-lg tracking-widest"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setIsPinModalOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary" disabled={isPending || pinCode.length !== 4}>
                {isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (isUrdu ? "پن محفوظ کریں" : "Save PIN")}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>
    </div>
  );
}
