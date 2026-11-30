"use client";

import { useState } from "react";
import {
  Settings,
  User,
  Globe,
  Type,
  Activity,
  Lock,
  EyeOff,
  LogOut,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";
import type { CustomerSettingsData } from "../types";
import { getCustomerString } from "../translations";
import { updateUiPreferencesAction } from "@/app/actions/auth";
import {
  updateCustomerProfileAction,
  updateCustomerConsentSettingsAction,
  requestCustomerDataDeletionAction,
} from "../server/actions";

interface CustomerSettingsViewProps {
  data: CustomerSettingsData;
  lang?: "en" | "ur";
}

export function CustomerSettingsView({ data, lang = "en" }: CustomerSettingsViewProps) {
  const isUrdu = lang === "ur";
  const [currentLang, setCurrentLang] = useState<"en" | "ur">(lang);
  const [largeText, setLargeText] = useState(false);
  const [motionLevel, setMotionLevel] = useState<"full" | "reduced" | "off">("full");
  const [appLock, setAppLock] = useState(false);
  const [pinCode, setPinCode] = useState("");
  const [privacyMode, setPrivacyMode] = useState(false);

  // Profile Edit
  const [name, setName] = useState(data.customer?.name || data.user.name || "");
  const [urduName, setUrduName] = useState(data.customer?.urduName || "");
  const [phone, setPhone] = useState(data.customer?.phone || data.user.phone || "");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // Deletion Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteResult, setDeleteResult] = useState<string | null>(null);

  const handleLanguageChange = async (nextLang: "en" | "ur") => {
    setCurrentLang(nextLang);
    await updateUiPreferencesAction({ lang: nextLang });
    window.location.reload();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingProfile(true);
      await updateCustomerProfileAction({ name, urduName, phone });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch {
      // Ignored
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteReason.trim()) return;

    try {
      setIsDeleting(true);
      const res = await requestCustomerDataDeletionAction({ reason: deleteReason.trim() });
      setDeleteResult(res.message);
    } catch {
      // Ignored
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-[var(--kkgs-pine)]" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            {getCustomerString("settingsTitle", lang)}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          {getCustomerString("settingsSubtitle", lang)}
        </p>
      </div>

      {/* Profile Details Card */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <h3 className="font-display font-bold text-base text-[var(--text-strong)]">
              {getCustomerString("profileSection", lang)}
            </h3>
          </div>
          {data.customer?.khataNumber && (
            <span className="font-mono text-xs font-bold text-[var(--kkgs-pine)] bg-[var(--accent-soft)] px-2.5 py-1 rounded-xl">
              {getCustomerString("khataNumberLabel", lang)}: {data.customer.khataNumber}
            </span>
          )}
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              Full Name (English)
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              نام (اردو)
            </label>
            <input
              type="text"
              value={urduName}
              onChange={(e) => setUrduName(e.target.value)}
              placeholder="مثلاً محمد کامران"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)] font-urdu-ui"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              Mobile Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
              Verified Email
            </label>
            <input
              type="email"
              disabled
              value={data.user.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-muted)] cursor-not-allowed"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between pt-2">
            {profileSaved ? (
              <span className="text-xs text-[var(--success)] font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                Profile updated successfully
              </span>
            ) : <span />}

            <button
              type="submit"
              disabled={isSavingProfile}
              className="px-5 py-2 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs"
            >
              {isSavingProfile ? getCustomerString("loading", lang) : getCustomerString("save", lang)}
            </button>
          </div>
        </form>
      </div>

      {/* Language & Accessibility */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[var(--text-strong)] pb-3 border-b border-[var(--line)] flex items-center gap-2">
          <Globe className="h-4 w-4 text-[var(--kkgs-pine)]" />
          <span>{getCustomerString("languageSection", lang)}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <button
            type="button"
            onClick={() => handleLanguageChange("en")}
            className={`p-4 rounded-2xl border flex items-center justify-between transition ${
              currentLang === "en"
                ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold shadow-xs"
                : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-muted)] hover:text-[var(--text-strong)]"
            }`}
          >
            <span>{getCustomerString("englishLanguage", lang)}</span>
            {currentLang === "en" && <CheckCircle2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleLanguageChange("ur")}
            className={`p-4 rounded-2xl border flex items-center justify-between transition ${
              currentLang === "ur"
                ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold shadow-xs"
                : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-muted)] hover:text-[var(--text-strong)]"
            }`}
          >
            <span className="font-urdu-ui">{getCustomerString("urduLanguage", lang)}</span>
            {currentLang === "ur" && <CheckCircle2 className="h-4 w-4" />}
          </button>
        </div>

        {/* Display Toggles */}
        <div className="pt-2 space-y-3 text-xs">
          <label className="flex items-center justify-between p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] cursor-pointer">
            <div className="flex items-center gap-3">
              <Type className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <div>
                <span className="font-semibold text-sm text-[var(--text-strong)] block">
                  {getCustomerString("largeTextLabel", lang)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Increases typography scale for clearer reading on mobile.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={largeText}
              onChange={(e) => setLargeText(e.target.checked)}
              className="h-4 w-4 rounded-md accent-[var(--kkgs-pine)]"
            />
          </label>

          <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span className="font-semibold text-sm text-[var(--text-strong)]">
                {getCustomerString("motionSection", lang)}
              </span>
            </div>
            <div className="flex gap-2">
              {[
                { id: "full", label: getCustomerString("motionFull", lang) },
                { id: "reduced", label: getCustomerString("motionReduced", lang) },
                { id: "off", label: getCustomerString("motionOff", lang) },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMotionLevel(m.id as any)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    motionLevel === m.id
                      ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                      : "bg-[var(--card)] border-[var(--line)] text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Privacy & App Lock */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[var(--text-strong)] pb-3 border-b border-[var(--line)] flex items-center gap-2">
          <Lock className="h-4 w-4 text-[var(--kkgs-pine)]" />
          <span>Security & Privacy Controls</span>
        </h3>

        <div className="space-y-3 text-xs">
          <label className="flex items-center justify-between p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] cursor-pointer">
            <div className="flex items-center gap-3">
              <EyeOff className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <div>
                <span className="font-semibold text-sm text-[var(--text-strong)] block">
                  {getCustomerString("privacyModeLabel", lang)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Blurs balance figures until clicked when using in public places.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={privacyMode}
              onChange={(e) => setPrivacyMode(e.target.checked)}
              className="h-4 w-4 rounded-md accent-[var(--kkgs-pine)]"
            />
          </label>

          <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-sm text-[var(--text-strong)] block">
                  {getCustomerString("appLockSection", lang)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {getCustomerString("appLockEnabledLabel", lang)}
                </span>
              </div>
              <input
                type="checkbox"
                checked={appLock}
                onChange={(e) => setAppLock(e.target.checked)}
                className="h-4 w-4 rounded-md accent-[var(--kkgs-pine)]"
              />
            </div>
            {appLock && (
              <div className="pt-2">
                <input
                  type="password"
                  maxLength={4}
                  placeholder="Set 4-digit PIN"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                  className="w-36 px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm tracking-widest text-center font-bold"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Consent History & Statutory Data Notice */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[var(--text-strong)] pb-3 border-b border-[var(--line)] flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />
          <span>{getCustomerString("dataPrivacySection", lang)}</span>
        </h3>

        {/* Statutory Notice Callout */}
        <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] text-xs text-[var(--text-muted)] leading-relaxed space-y-1">
          <strong className="text-[var(--text-strong)] block">Statutory Financial Retention Notice:</strong>
          <p>{getCustomerString("dataRetentionNotice", lang)}</p>
        </div>

        {/* Consent History */}
        <div className="space-y-2 text-xs">
          <span className="font-semibold text-[var(--text-strong)] block">
            {getCustomerString("consentLogTitle", lang)}:
          </span>
          <div className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
            <span>{getCustomerString("consentWhatsappMsg", lang)}</span>
            <span className="text-[var(--success)] font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
            <span>{getCustomerString("consentSmsMsg", lang)}</span>
            <span className="text-[var(--success)] font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active
            </span>
          </div>
        </div>

        {/* Delete Data Request Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--danger)]/30 hover:bg-[var(--danger-bg)] text-[var(--danger)] text-xs font-semibold transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{getCustomerString("deleteDataRequest", lang)}</span>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2 text-[var(--danger)]">
                <AlertTriangle className="h-4 w-4" />
                <h3 className="font-bold text-sm text-[var(--text-strong)]">
                  {getCustomerString("deleteDataRequest", lang)}
                </h3>
              </div>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {deleteResult ? (
              <div className="space-y-3 py-2">
                <p className="text-[var(--text-strong)] leading-relaxed">{deleteResult}</p>
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-[var(--kkgs-pine)] text-white font-semibold"
                >
                  {getCustomerString("close", lang)}
                </button>
              </div>
            ) : (
              <form onSubmit={handleDeleteRequest} className="space-y-3">
                <p className="text-[var(--text-muted)] leading-relaxed">
                  {getCustomerString("dataRetentionNotice", lang)}
                </p>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                    Reason for deletion request:
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="e.g. Relocated to another city..."
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => setIsDeleteModalOpen(false)}
                    className="px-3 py-2 rounded-xl border border-[var(--line)] font-semibold"
                  >
                    {getCustomerString("cancel", lang)}
                  </button>
                  <button
                    type="submit"
                    disabled={isDeleting}
                    className="px-4 py-2 rounded-xl bg-[var(--danger)] text-white font-semibold"
                  >
                    {isDeleting ? getCustomerString("loading", lang) : "Submit Request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
