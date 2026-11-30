"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Smartphone,
  Shield,
  Clock,
  ArrowRight,
  Settings,
} from "lucide-react";
import type { CustomerNotificationsData } from "../types";
import { getCustomerString } from "../translations";
import { updateCustomerConsentSettingsAction } from "../server/actions";

interface CustomerNotificationsViewProps {
  data: CustomerNotificationsData;
  lang?: "en" | "ur";
}

export function CustomerNotificationsView({ data, lang = "en" }: CustomerNotificationsViewProps) {
  const isUrdu = lang === "ur";
  const [preferences, setPreferences] = useState(data.preferences);
  const [savedToast, setSavedToast] = useState(false);

  const handleToggle = async (key: keyof typeof preferences, value: any) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);

    try {
      await updateCustomerConsentSettingsAction({
        whatsappConsent: updated.whatsappEnabled,
        muteRemindersDays: updated.muteReminders ? 7 : 0,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } catch {
      // Ignored
    }
  };

  const actionNotifications = data.notifications.filter((n) => n.category === "ACTION");
  const paymentNotifications = data.notifications.filter((n) => n.category === "PAYMENT");
  const systemNotifications = data.notifications.filter((n) => n.category === "SYSTEM");

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-[var(--kkgs-pine)]" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            {getCustomerString("notificationsTitle", lang)}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          {getCustomerString("notificationsSubtitle", lang)}
        </p>
      </div>

      {/* Notifications List Grouped */}
      <div className="space-y-4">
        {/* Needs Action */}
        {actionNotifications.length > 0 && (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--danger)] flex items-center gap-2 pb-2 border-b border-[var(--line)]">
              <AlertTriangle className="h-4 w-4" />
              <span>{getCustomerString("categoryAction", lang)}</span>
            </h3>
            <div className="space-y-2.5">
              {actionNotifications.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs"
                >
                  <div>
                    <h4 className="font-bold text-sm text-[var(--text-strong)]">
                      {isUrdu ? n.titleUrdu : n.title}
                    </h4>
                    <p className="text-[var(--text-muted)] mt-0.5">
                      {isUrdu ? n.messageUrdu : n.message}
                    </p>
                    <span className="text-[10px] text-[var(--text-muted)] mt-1 block">{n.date}</span>
                  </div>
                  {n.actionUrl && (
                    <Link
                      href={n.actionUrl}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold self-start sm:self-auto shrink-0 shadow-xs"
                    >
                      <span>{isUrdu && n.actionLabelUrdu ? n.actionLabelUrdu : n.actionLabel || "Open"}</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payments */}
        {paymentNotifications.length > 0 && (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--success)] flex items-center gap-2 pb-2 border-b border-[var(--line)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{getCustomerString("categoryPayment", lang)}</span>
            </h3>
            <div className="space-y-2.5">
              {paymentNotifications.map((n) => (
                <div
                  key={n.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs"
                >
                  <div>
                    <h4 className="font-bold text-sm text-[var(--text-strong)]">
                      {isUrdu ? n.titleUrdu : n.title}
                    </h4>
                    <p className="text-[var(--text-muted)] mt-0.5">
                      {isUrdu ? n.messageUrdu : n.message}
                    </p>
                    <span className="text-[10px] text-[var(--text-muted)] mt-1 block">{n.date}</span>
                  </div>
                  {n.actionUrl && (
                    <Link
                      href={n.actionUrl}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--line)] hover:bg-[var(--muted-bg)] font-semibold text-[var(--text-strong)] self-start sm:self-auto shrink-0"
                    >
                      <span>{isUrdu && n.actionLabelUrdu ? n.actionLabelUrdu : n.actionLabel || "View"}</span>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* System Announcements */}
        {systemNotifications.length > 0 && (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--text-strong)] flex items-center gap-2 pb-2 border-b border-[var(--line)]">
              <Bell className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>{getCustomerString("categorySystem", lang)}</span>
            </h3>
            <div className="space-y-2.5">
              {systemNotifications.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs space-y-1"
                >
                  <div className="flex justify-between items-baseline">
                    <h4 className="font-bold text-sm text-[var(--text-strong)]">
                      {isUrdu ? n.titleUrdu : n.title}
                    </h4>
                    <span className="text-[10px] text-[var(--text-muted)]">{n.date}</span>
                  </div>
                  <p className="text-[var(--text-muted)]">{isUrdu ? n.messageUrdu : n.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Delivery Channels & Privacy Toggles */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)]">
            {getCustomerString("deliveryChannelsTitle", lang)}
          </h3>
          {savedToast && (
            <span className="text-xs font-semibold text-[var(--success)] flex items-center gap-1 animate-in fade-in">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="space-y-3 text-xs">
          {/* WhatsApp Channel */}
          <label className="flex items-center justify-between p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] cursor-pointer hover:border-[var(--line-strong)] transition">
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-[var(--success)]" />
              <div>
                <span className="font-semibold text-sm text-[var(--text-strong)] block">
                  {getCustomerString("whatsappChannel", lang)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Receive digital receipts and payment reminders on WhatsApp.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={preferences.whatsappEnabled}
              onChange={(e) => handleToggle("whatsappEnabled", e.target.checked)}
              className="h-4 w-4 rounded-md accent-[var(--kkgs-pine)]"
            />
          </label>

          {/* Email Channel */}
          <label className="flex items-center justify-between p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] cursor-pointer hover:border-[var(--line-strong)] transition">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <div>
                <span className="font-semibold text-sm text-[var(--text-strong)] block">
                  {getCustomerString("emailChannel", lang)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Receive statement PDFs and thermal receipts in your inbox.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={preferences.emailEnabled}
              onChange={(e) => handleToggle("emailEnabled", e.target.checked)}
              className="h-4 w-4 rounded-md accent-[var(--kkgs-pine)]"
            />
          </label>

          {/* Mute Reminders 7 Days */}
          <label className="flex items-center justify-between p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] cursor-pointer hover:border-[var(--line-strong)] transition">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-[var(--warning)]" />
              <div>
                <span className="font-semibold text-sm text-[var(--text-strong)] block">
                  {getCustomerString("muteRemindersLabel", lang)}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Temporarily pause reminder messages for 7 days.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={preferences.muteReminders}
              onChange={(e) => handleToggle("muteReminders", e.target.checked)}
              className="h-4 w-4 rounded-md accent-[var(--kkgs-pine)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
