"use client";

import React, { useState, useTransition } from "react";
import {
  Settings,
  Store,
  Printer,
  BellRing,
  Globe,
  Bell,
  CreditCard,
  Layers,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Building,
  Phone,
  MapPin,
  Clock,
  FileText,
  Shield,
  Smartphone,
} from "lucide-react";
import {
  saveAllSettingsAction,
  type AllSettingsPayload,
} from "@/app/actions/shop";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/Badge";
import { useUiPreferences } from "@/components/providers/UiPreferenceContext";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SettingsClientProps {
  initialSettings: AllSettingsPayload;
  isOwner: boolean;
  lang: "en" | "ur";
  dict: Dictionary;
}

export function SettingsClient({
  initialSettings,
  isOwner,
  lang,
  dict,
}: SettingsClientProps) {
  const isUrdu = lang === "ur";
  const [activeTab, setActiveTab] = useState<string>("shop");
  const [form, setForm] = useState<AllSettingsPayload>(initialSettings);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const { motionSetting, setMotionSetting, showDecorativeArt, setShowDecorativeArt } = useUiPreferences();

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        const res = await saveAllSettingsAction(form);
        if (res.success) {
          showToast(
            "success",
            dict.settings?.saveToast || (isUrdu ? "ترتیبات کامیابی سے محفوظ ہو گئیں" : "Settings saved successfully")
          );
        }
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to save settings");
      }
    });
  };

  const handleDiscard = () => {
    setForm(initialSettings);
    showToast("success", dict.settings?.discardChanges || (isUrdu ? "تبدیلیاں مسترد کر دی گئیں" : "Changes discarded"));
  };

  const tabsList = [
    { id: "shop", label: dict.settings?.tabShop || (isUrdu ? "دکان کی معلومات" : "Shop Details") },
    { id: "receipts", label: dict.settings?.tabReceipts || (isUrdu ? "رسید کی ترتیبات" : "Receipt Setup") },
    { id: "reminders", label: dict.settings?.tabReminders || (isUrdu ? "یاد دہانی ترتیبات" : "Reminders") },
    { id: "language", label: dict.settings?.tabLanguage || (isUrdu ? "زبان اور اسکرین" : "Language & Display") },
    { id: "notifications", label: dict.settings?.tabNotifications || (isUrdu ? "اطلاعات" : "Notifications") },
    { id: "payments", label: dict.settings?.tabPayments || (isUrdu ? "ادائیگی کے طریقے" : "Payment Methods") },
    { id: "integrations", label: dict.settings?.tabIntegrations || (isUrdu ? "منسلک سروسز" : "Integrations") },
  ];

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--kkgs-pine)] rounded-xl">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                {dict.settings?.title || (isUrdu ? "دکان اور ایپ کی ترتیبات" : "Shop and App Settings")}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "دکان کا نام، پتا، رسید پرنٹنگ، یاددہانیاں، ادائیگی کے اکاؤنٹس اور ڈسپلے ترتیبات"
                  : "Store profile, thermal receipts, debt reminders, language, display density, and payment details."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isOwner ? "success" : "default"}>
            {isOwner ? (isUrdu ? "دکان کا مالک (Owner)" : "Owner Access") : (isUrdu ? "منیجر (Manager)" : "Manager Access")}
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

      {/* Tabs */}
      <Tabs tabs={tabsList} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: SHOP DETAILS */}
      {activeTab === "shop" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Store className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabShop || (isUrdu ? "دکان کی معلومات" : "Shop Profile")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "رسیدوں، رپورٹس اور کسٹمر پورٹل پر دکھایا جانے والا دکان کا نام اور پتہ"
                : "Primary identity information printed on receipts and shown to customers."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.shopName || (isUrdu ? "دکان کا مختصر نام" : "Shop Short Name")}
              </label>
              <Input
                value={form.shop.name}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, name: e.target.value } })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "مکمل کاروباری نام" : "Full Business Name"}
              </label>
              <Input
                value={form.shop.fullName}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, fullName: e.target.value } })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.shopPhone || (isUrdu ? "رابطہ فون نمبر" : "Contact Phone Number")}
              </label>
              <Input
                value={form.shop.phone}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, phone: e.target.value } })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.taxNumber || (isUrdu ? "ٹیکس / این ٹی این نمبر (اختیاری)" : "Tax / NTN (Optional)")}
              </label>
              <Input
                value={form.shop.taxNumber}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, taxNumber: e.target.value } })}
                placeholder="1234567-8"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.shopAddress || (isUrdu ? "دکان کا پتہ" : "Store Physical Address")}
              </label>
              <Input
                value={form.shop.address}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, address: e.target.value } })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.businessHours || (isUrdu ? "دکان کے اوقات" : "Operating Hours")}
              </label>
              <Input
                value={form.shop.businessHours}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, businessHours: e.target.value } })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "شعار / ٹیگ لائن" : "Tagline / Motto"}
              </label>
              <Input
                value={form.shop.tagline}
                onChange={(e) => setForm({ ...form, shop: { ...form.shop, tagline: e.target.value } })}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RECEIPT SETUP */}
      {activeTab === "receipts" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Printer className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabReceipts || (isUrdu ? "رسید کی ترتیبات" : "Receipt Setup")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "تھرمل پرنٹر کے سائز اور رسید کے نچلے حصے میں پیغامات کا انتخاب"
                : "Thermal printer paper size, footer text, and QR code verification settings."}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "تھرمل پیپر چوڑائی" : "Thermal Paper Width"}
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, receipts: { ...form.receipts, thermalPaperWidthMm: 58 } })}
                  className={`p-3 rounded-xl border text-center font-bold text-xs transition ${
                    form.receipts.thermalPaperWidthMm === 58
                      ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                      : "bg-white border-[var(--line)] text-[var(--kkgs-slate)]"
                  }`}
                >
                  58 mm (Standard POS)
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, receipts: { ...form.receipts, thermalPaperWidthMm: 80 } })}
                  className={`p-3 rounded-xl border text-center font-bold text-xs transition ${
                    form.receipts.thermalPaperWidthMm === 80
                      ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                      : "bg-white border-[var(--line)] text-[var(--kkgs-slate)]"
                  }`}
                >
                  80 mm (Wide POS)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "رسید کا اختتامی جملہ (اردو)" : "Urdu Footer Greeting"}
              </label>
              <Input
                value={form.receipts.thermalFooterUrdu}
                onChange={(e) =>
                  setForm({
                    ...form,
                    receipts: { ...form.receipts, thermalFooterUrdu: e.target.value },
                  })
                }
              />
            </div>

            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                    {isUrdu ? "رسید پر تصدیقی کیو آر کوڈ دکھائیں" : "Show verification QR code on receipt"}
                  </div>
                  <div className="text-[11px] text-[var(--kkgs-slate)]">
                    {isUrdu ? "گاہک کیمرہ سے رسید کی اصل حیثیت چیک کر سکے" : "Allows instant scan verification"}
                  </div>
                </div>
                <Switch
                  checked={form.receipts.showReceiptQr}
                  onChange={(e) =>
                    setForm({ ...form, receipts: { ...form.receipts, showReceiptQr: e.target.checked } })
                  }
                  aria-label="Toggle receipt QR"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                <div>
                  <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                    {isUrdu ? "رسید پر رابطہ نمبر دکھائیں" : "Show store phone on receipt"}
                  </div>
                  <div className="text-[11px] text-[var(--kkgs-slate)]">
                    {isUrdu ? "پرچی پر فون نمبر پرنٹ ہوگا" : "Prints contact number on thermal slips"}
                  </div>
                </div>
                <Switch
                  checked={form.receipts.showShopContact}
                  onChange={(e) =>
                    setForm({ ...form, receipts: { ...form.receipts, showShopContact: e.target.checked } })
                  }
                  aria-label="Toggle store phone on receipt"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REMINDERS POLICY */}
      {activeTab === "reminders" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <BellRing className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabReminders || (isUrdu ? "یاد دہانی ترتیبات" : "Reminders Policy")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "شائستہ یاد دہانیوں کے اوقات، خاموش اوقات اور نماز کے وقفے"
                : "Respectful reminder automation: quiet hours, prayer windows, and credit due defaults."}
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                    {isUrdu ? "خاموش اوقات (Quiet Hours) فعال کریں" : "Enable Quiet Hours"}
                  </div>
                  <div className="text-[11px] text-[var(--kkgs-slate)]">
                    {isUrdu ? "رات کے اوقات میں کوئی میسج خودکار طور پر نہیں بھیجا جائے گا" : "Pauses debt reminders overnight"}
                  </div>
                </div>
                <Switch
                  checked={form.reminders.quietHoursEnabled}
                  onChange={(e) =>
                    setForm({ ...form, reminders: { ...form.reminders, quietHoursEnabled: e.target.checked } })
                  }
                  aria-label="Toggle quiet hours"
                />
              </div>

              {form.reminders.quietHoursEnabled && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--line)]">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                      {isUrdu ? "شروع کا وقت" : "Quiet Hours Start"}
                    </label>
                    <Input
                      type="time"
                      value={form.reminders.quietHoursStart}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          reminders: { ...form.reminders, quietHoursStart: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                      {isUrdu ? "اختتام کا وقت" : "Quiet Hours End"}
                    </label>
                    <Input
                      type="time"
                      value={form.reminders.quietHoursEnd}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          reminders: { ...form.reminders, quietHoursEnd: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                  {isUrdu ? "نماز کے اوقات میں میسجز روکیں" : "Pause during prayer times"}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {isUrdu ? "ظہر، عصر اور مغرب کے 30 منٹ دوران پیغامات ارسال نہیں ہوں گے" : "Suppresses reminder delivery during prayer"}
                </div>
              </div>
              <Switch
                checked={form.reminders.pausePrayer}
                onChange={(e) =>
                  setForm({ ...form, reminders: { ...form.reminders, pausePrayer: e.target.checked } })
                }
                aria-label="Pause during prayer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "پہلے سے طے شدہ ادھار کی مدت (دن)" : "Default Due Days for Credit"}
              </label>
              <Input
                type="number"
                value={form.reminders.defaultDueDays.toString()}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reminders: { ...form.reminders, defaultDueDays: parseInt(e.target.value || "15", 10) },
                  })
                }
                className="max-w-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LANGUAGE & DISPLAY */}
      {activeTab === "language" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Globe className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabLanguage || (isUrdu ? "زبان اور اسکرین" : "Language and Display")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "اردو یا انگریزی زبان، اینیمیشنز کی رفتار اور پکسل آرٹ کی نمائش"
                : "Interface language, motion intensity, pixel art display, and layout density."}
            </p>
          </div>

          <div className="space-y-4">
            {/* Motion Setting */}
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.motionLevel || (isUrdu ? "حرکت اور اینیمیشنز (Motion)" : "Motion Level")}
              </label>
              <div className="grid grid-cols-3 gap-3 max-w-md">
                {(["full", "reduced", "off"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMotionSetting(m);
                      setForm({ ...form, language: { ...form.language, motionLevel: m } });
                    }}
                    className={`p-3 rounded-xl border text-center font-bold text-xs transition ${
                      motionSetting === m
                        ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                        : "bg-white border-[var(--line)] text-[var(--kkgs-slate)]"
                    }`}
                  >
                    {m === "full"
                      ? dict.settings?.motionFull || (isUrdu ? "مکمل" : "Full")
                      : m === "reduced"
                      ? dict.settings?.motionReduced || (isUrdu ? "محدود" : "Reduced")
                      : dict.settings?.motionOff || (isUrdu ? "بند" : "Off")}
                  </button>
                ))}
              </div>
            </div>

            {/* Decorative Art Toggle */}
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                  {dict.settings?.decorativeArt || (isUrdu ? "پکسل آرٹ ڈسپلے (Show decorative pixel art)" : "Show decorative pixel art")}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {isUrdu ? "خالی اسکرینوں اور کامیابی کے لمحات پر اصل پکسل عکاسی" : "Original pixel illustrations across empty states and receipts"}
                </div>
              </div>
              <Switch
                checked={showDecorativeArt}
                onChange={(e) => {
                  setShowDecorativeArt(e.target.checked);
                  setForm({ ...form, language: { ...form.language, decorativeArt: e.target.checked } });
                }}
                aria-label="Toggle decorative pixel art"
              />
            </div>

            {/* Density */}
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {dict.settings?.density || (isUrdu ? "اسکرین کا پھیلاؤ (Display Density)" : "Display Density")}
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, language: { ...form.language, density: "comfortable" } })}
                  className={`p-3 rounded-xl border text-center font-bold text-xs transition ${
                    form.language.density === "comfortable"
                      ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                      : "bg-white border-[var(--line)] text-[var(--kkgs-slate)]"
                  }`}
                >
                  {isUrdu ? "کشادہ (Comfortable)" : "Comfortable"}
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, language: { ...form.language, density: "compact" } })}
                  className={`p-3 rounded-xl border text-center font-bold text-xs transition ${
                    form.language.density === "compact"
                      ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)]"
                      : "bg-white border-[var(--line)] text-[var(--kkgs-slate)]"
                  }`}
                >
                  {isUrdu ? "گنجان (Compact)" : "Compact"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: NOTIFICATIONS */}
      {activeTab === "notifications" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Bell className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabNotifications || (isUrdu ? "اطلاعات (Notifications)" : "Notification Alerts")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "روزانہ بندش کی رپورٹ، کم اسٹاک الرٹس اور آن لائن آرڈرز کے نوٹیفکیشنز"
                : "Store events delivered via in-app alerts and daily closing emails."}
            </p>
          </div>

          <div className="divide-y divide-[var(--line)]">
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                  {isUrdu ? "روزانہ اختتامی ای میل (Daily Closing Summary)" : "Daily Closing Summary Email"}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {isUrdu ? "دن بھر کی کل ریکوری اور بکری کی خلاصہ ای میل" : "End-of-day recovery, cash in hand, and sales audit"}
                </div>
              </div>
              <Switch
                checked={form.notifications.dailyClosingEmail}
                onChange={(e) =>
                  setForm({ ...form, notifications: { ...form.notifications, dailyClosingEmail: e.target.checked } })
                }
                aria-label="Toggle daily closing email"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                  {isUrdu ? "نئے آن لائن آرڈر کی اطلاع" : "New Order Alerts"}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {isUrdu ? "گاہک کے آرڈر دیتے ہی فوری آواز اور اسکرین پر پاپ اپ" : "Sound and banner alerts on counter POS"}
                </div>
              </div>
              <Switch
                checked={form.notifications.newOrderAlert}
                onChange={(e) =>
                  setForm({ ...form, notifications: { ...form.notifications, newOrderAlert: e.target.checked } })
                }
                aria-label="Toggle new order alerts"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                  {isUrdu ? "کم اسٹاک کا انتباہ (Low Stock Alert)" : "Low Stock Warnings"}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {isUrdu ? "جب کسی چیز کی مقدار حد سے کم ہو جائے" : "Alerts when item inventory falls below reorder point"}
                </div>
              </div>
              <Switch
                checked={form.notifications.lowStockAlert}
                onChange={(e) =>
                  setForm({ ...form, notifications: { ...form.notifications, lowStockAlert: e.target.checked } })
                }
                aria-label="Toggle low stock alerts"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-[var(--kkgs-pine)]">
                  {isUrdu ? "واٹس ایپ رسیدیں خودکار ارسال کریں" : "WhatsApp Receipt Automation"}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {isUrdu ? "ادائیگی پر گاہک کے نمبر پر خودکار رسید لنک" : "Dispatches secure receipt link upon settlement"}
                </div>
              </div>
              <Switch
                checked={form.notifications.whatsappReceipts}
                onChange={(e) =>
                  setForm({ ...form, notifications: { ...form.notifications, whatsappReceipts: e.target.checked } })
                }
                aria-label="Toggle WhatsApp receipts"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: PAYMENTS (TEXT ONLY - NO LOGOS) */}
      {activeTab === "payments" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabPayments || (isUrdu ? "ادائیگی کے طریقے (Customer Payment Accounts)" : "Customer Payment Accounts")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "گاہک کو پورٹل یا رسید پر دکھائے جانے والے ایزی پیسہ، جاز کیش اور بینک اکاؤنٹس (صرف ٹیکسٹ نام)"
                : "Receiving payment account details shown to customers. Clean text only, no third-party branding."}
            </p>
          </div>

          <div className="space-y-4">
            {/* Easypaisa */}
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
              <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                Easypaisa (ایزی پیسہ اکاؤنٹ)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "اکاؤنٹ کا نام / ٹائٹل" : "Account Title"}
                  </label>
                  <Input
                    value={form.payments.easypaisaTitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payments: { ...form.payments, easypaisaTitle: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {dict.settings?.easypaisaNumber || (isUrdu ? "ایزی پیسہ نمبر" : "Account Number")}
                  </label>
                  <Input
                    value={form.payments.easypaisaNumber}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payments: { ...form.payments, easypaisaNumber: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* JazzCash */}
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
              <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                JazzCash (جاز کیش اکاؤنٹ)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "اکاؤنٹ کا نام / ٹائٹل" : "Account Title"}
                  </label>
                  <Input
                    value={form.payments.jazzcashTitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payments: { ...form.payments, jazzcashTitle: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {dict.settings?.jazzcashNumber || (isUrdu ? "جاز کیش نمبر" : "Account Number")}
                  </label>
                  <Input
                    value={form.payments.jazzcashNumber}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payments: { ...form.payments, jazzcashNumber: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Bank Transfer */}
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
              <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                {dict.settings?.bankAccount || (isUrdu ? "بینک اکاؤنٹ کی تفصیلات" : "Bank Transfer Details")}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "بینک کا نام" : "Bank Name"}
                  </label>
                  <Input
                    value={form.payments.bankName}
                    onChange={(e) =>
                      setForm({ ...form, payments: { ...form.payments, bankName: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "اکاؤنٹ ٹائٹل" : "Account Title"}
                  </label>
                  <Input
                    value={form.payments.bankTitle}
                    onChange={(e) =>
                      setForm({ ...form, payments: { ...form.payments, bankTitle: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    IBAN (24 Digits)
                  </label>
                  <Input
                    value={form.payments.bankIban}
                    onChange={(e) =>
                      setForm({ ...form, payments: { ...form.payments, bankIban: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "برانچ کوڈ و نام" : "Branch Code / City"}
                  </label>
                  <Input
                    value={form.payments.bankBranch}
                    onChange={(e) =>
                      setForm({ ...form, payments: { ...form.payments, bankBranch: e.target.value } })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: INTEGRATIONS */}
      {activeTab === "integrations" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Layers className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.settings?.tabIntegrations || (isUrdu ? "منسلک سروسز اور ہارڈویئر" : "Connected Services & Hardware")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "گوگل ڈرائیو سنک، واٹس ایپ کلاؤڈ اور تھرمل رسید پرنٹر کی صورتحال"
                : "Active hardware protocols and cloud synchronization status."}
            </p>
          </div>

          <div className="divide-y divide-[var(--line)]">
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                  Google Drive (بیک اپ کلاؤڈ)
                </div>
                <div className="text-xs text-[var(--kkgs-slate)]">
                  {form.integrations.googleDriveConnected
                    ? isUrdu
                      ? `منسلک ہے • آخری سنک: ${form.integrations.googleDriveLastSync}`
                      : `Connected • Last sync: ${form.integrations.googleDriveLastSync}`
                    : isUrdu
                    ? "منسلک نہیں ہے"
                    : "Not connected"}
                </div>
              </div>
              <Badge variant={form.integrations.googleDriveConnected ? "success" : "default"}>
                {form.integrations.googleDriveConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                  WhatsApp Cloud Gateway (پیغامات)
                </div>
                <div className="text-xs text-[var(--kkgs-slate)]">
                  {isUrdu ? "رسیدوں اور خودکار یاد دہانیوں کے لیے سروس آن لائن ہے" : "Ready for debt reminders and instant digital receipts"}
                </div>
              </div>
              <Badge variant="success">Online</Badge>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                  ESC/POS Thermal Printer Driver
                </div>
                <div className="text-xs text-[var(--kkgs-slate)]">
                  {form.integrations.printerType}
                </div>
              </div>
              <Badge variant="default">ESC/POS USB/BT</Badge>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER SAVE BAR */}
      <div className="sticky bottom-4 z-20 p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-[var(--line)] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-[var(--kkgs-slate)] text-center sm:text-start">
          {isUrdu
            ? "تبدیلیاں نافذ کرنے کے لیے 'تبدیلیاں محفوظ کریں' بٹن دبائیں"
            : "Click 'Save changes' to commit your updated shop settings."}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button
            variant="secondary"
            onClick={handleDiscard}
            disabled={isPending}
            className="flex-1 sm:flex-none min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4 me-1.5" />
            <span>{dict.settings?.discardChanges || (isUrdu ? "تبدیلیاں مسترد کریں" : "Discard")}</span>
          </Button>

          <Button
            variant="primary"
            onClick={handleSave}
            disabled={isPending}
            className="flex-1 sm:flex-none min-h-[44px]"
          >
            <Save className="h-4 w-4 me-1.5" />
            <span>{isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (isUrdu ? "تبدیلیاں محفوظ کریں" : "Save changes")}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
