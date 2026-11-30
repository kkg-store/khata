"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  HelpCircle,
  Search,
  BookOpen,
  Video,
  Keyboard,
  Headphones,
  RotateCcw,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  Mail,
  Send,
  AlertCircle,
  FileQuestion,
  Sparkles,
  Zap,
} from "lucide-react";
import { submitSupportTicketAction } from "@/app/actions/help";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface HelpClientProps {
  lang: "en" | "ur";
  dict: Dictionary;
}

interface HelpArticle {
  id: string;
  category: "ledger" | "pos" | "reminders" | "staff" | "backup";
  titleEn: string;
  titleUr: string;
  contentEn: string;
  contentUr: string;
}

const ARTICLES: HelpArticle[] = [
  {
    id: "khata-math",
    category: "ledger",
    titleEn: "How does Khata balance calculation work? (Lena hai vs Dena hai)",
    titleUr: "کھاتہ کے حساب کتاب کا طریقہ کار (لینا ہے اور دینا ہے)",
    contentEn:
      "Every financial entry is tracked down to the exact paisa (1 PKR = 100 Paisa). When you give udhaar to a customer, their receivable balance increases ('لینا ہے'). When the customer pays cash, their balance decreases until cleared. Balances never drift because all totals are computed from a single audit-verified ledger ledger.",
    contentUr:
      "تمام مالیاتی ریکارڈز پیسے (Paisa) کی بنیاد پر محفوظ کیے جاتے ہیں۔ جب آپ کسی گاہک کو ادھار سامان دیتے ہیں تو 'لینا ہے' کا بیلنس بڑھ جاتا ہے۔ جب گاہک نقد رقم ادا کرتا ہے تو اتنی رقم کم ہو جاتی ہے۔ پورا نظام ایک تصدیق شدہ کھاتہ سے جڑا ہے تاکہ کوئی غلطی نہ ہو۔",
  },
  {
    id: "reminders-whatsapp",
    category: "reminders",
    titleEn: "How automated debt reminders work with quiet hours",
    titleUr: "خودکار یاددہانیوں اور رات کے خاموش اوقات کا نظام",
    contentEn:
      "Reminders are sent via WhatsApp Cloud and SMS following gentle, polite wording. Quiet hours pause all outbound notifications during night time and prayer windows so customers are never disturbed unethically.",
    contentUr:
      "گاہکوں کو شائستہ اور پروقار الفاظ میں یاد دہانی کے پیغامات بھیجے جاتے ہیں۔ رات کے اوقات اور نماز کے وقفوں میں تمام پیغامات خودکار طور پر رک جاتے ہیں تاکہ گاہک کی عزتِ نفس اور سکون متاثر نہ ہو۔",
  },
  {
    id: "pos-counter",
    category: "pos",
    titleEn: "Counter POS billing and barcode scanner speed tricks",
    titleUr: "کاؤنٹر پی او ایس تیز ترین بلنگ اور بارکوڈ اسکیننگ",
    contentEn:
      "Press F2 anywhere to jump straight to a new sale. Connect any standard USB or Bluetooth barcode scanner; barcode input will automatically look up the item and increment cart quantity without clicking.",
    contentUr:
      "ایپ میں کہیں بھی F2 دبا کر فوری نئے بل پر جائیں۔ عام یو ایس بی یا بلوٹوتھ بارکوڈ اسکینر کو اسکین کریں؛ سامان خودکار طور پر کارٹ میں شامل ہو جائے گا۔",
  },
  {
    id: "backup-recovery",
    category: "backup",
    titleEn: "Safeguarding your ledger with military-grade AES-256 backups",
    titleUr: "ملٹری گریڈ AES-256 خفیہ کاری کے ساتھ بیک اپ کا تحفظ",
    contentEn:
      "Manual backups download an encrypted .kkgs file protected with zero-knowledge private keys. Even if your phone or computer breaks, you can restore your entire store records in seconds.",
    contentUr:
      "آپ کا تمام مالی ریکارڈ ایک جدید انکرپٹڈ .kkgs فائل میں محفوظ ہوتا ہے۔ کمپیوٹر خراب ہونے یا موبائل گم ہونے کی صورت میں بھی آپ چند سیکنڈ میں پورا ڈیٹا بحال کر سکتے ہیں۔",
  },
  {
    id: "customer-portal",
    category: "ledger",
    titleEn: "Customer portal (/me): confirming and disputing entries",
    titleUr: "گاہک کا پورٹل (/me): اندراج کی تصدیق اور اعتراض کا طریقہ",
    contentEn:
      "Customers receive a digital receipt link with every transaction. They can view their personal ledger at /me, confirm entries with a single click, or flag questionable items for owner review.",
    contentUr:
      "گاہک اپنی پرچی میں دیے گئے لنک کے ذریعے /me پورٹل پر اپنا کھاتہ دیکھ سکتے ہیں۔ وہ 1-کلک سے اندراج کی تصدیق کر سکتے ہیں یا کسی غلطی پر فوری دکاندار کو مطلع کر سکتے ہیں۔",
  },
];

const VIDEO_TUTORIALS = [
  {
    id: "v1",
    titleEn: "1. Quick Customer Khata Setup & First Entry",
    titleUr: "1. نیا گاہک شامل کرنا اور پہلا ادھار اندراج",
    duration: "2:45",
  },
  {
    id: "v2",
    titleEn: "2. Counter POS Sale & Instant WhatsApp Receipt",
    titleUr: "2. کاؤنٹر سیل اور فوری واٹس ایپ رسید بھیجنا",
    duration: "3:10",
  },
  {
    id: "v3",
    titleEn: "3. Downloading Encrypted Backup & Google Drive Sync",
    titleUr: "3. محفوظ بیک اپ فائل اور گوگل ڈرائیو سنک",
    duration: "2:15",
  },
  {
    id: "v4",
    titleEn: "4. Staff Roles, Daily Attendance & Payroll",
    titleUr: "4. عملے کے اختیارات، روزانہ حاضری اور تنخواہیں",
    duration: "4:00",
  },
];

const KEYBOARD_SHORTCUTS = [
  { key: "F2", actionEn: "New POS Counter Sale", actionUr: "نیا کاؤنٹر بل" },
  { key: "F4", actionEn: "Search Customer Khata", actionUr: "گاہک کا کھاتہ تلاش کریں" },
  { key: "Ctrl + K", actionEn: "Open Command Palette", actionUr: "کمانڈ پیلیٹ کھولیں" },
  { key: "Ctrl + B", actionEn: "Jump to Backup Center", actionUr: "بیک اپ مرکز پر جائیں" },
  { key: "Esc", actionEn: "Close Open Dialog / Drawer", actionUr: "کھلی ونڈو بند کریں" },
];

export function HelpClient({ lang, dict }: HelpClientProps) {
  const router = useRouter();
  const isUrdu = lang === "ur";

  const [search, setSearch] = useState("");
  const [expandedArticle, setExpandedArticle] = useState<string | null>("khata-math");

  // Modals
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  // Support form state
  const [isPending, startTransition] = useTransition();
  const [supportForm, setSupportForm] = useState({
    subject: "",
    message: "",
    phone: "",
    urgency: "NORMAL" as const,
  });
  const [ticketResult, setTicketResult] = useState<string | null>(null);

  const filteredArticles = ARTICLES.filter((a) => {
    const q = search.toLowerCase();
    return (
      a.titleEn.toLowerCase().includes(q) ||
      a.titleUr.includes(q) ||
      a.contentEn.toLowerCase().includes(q) ||
      a.contentUr.includes(q)
    );
  });

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportForm.subject || !supportForm.message) return;

    startTransition(async () => {
      try {
        const res = await submitSupportTicketAction(supportForm);
        if (res.success) {
          setTicketResult(res.message);
          setSupportForm({ subject: "", message: "", phone: "", urgency: "NORMAL" });
        }
      } catch (err: unknown) {
        alert((err as Error).message || "Failed to submit ticket");
      }
    });
  };

  const handleReplayTour = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("kkgs_tour_completed");
    }
    router.push("/app?tour=replay");
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--kkgs-pine)] rounded-xl">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                {dict.help?.title || (isUrdu ? "مدد اور رہنمائی کا مرکز" : "Help & Support Center")}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "کھاتہ چلانے کی رہنمائی، وضاحتی ویڈیوز، کی بورڈ شارٹ کٹس اور براہِ راست سپورٹ"
                  : "Comprehensive system guides, video walkthroughs, keyboard shortcuts, and 24/7 hotline."}
              </p>
            </div>
          </div>
        </div>

        {/* Global Help Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setIsShortcutsOpen(true)}
            className="flex items-center gap-1.5 min-h-[44px]"
          >
            <Keyboard className="h-4 w-4" />
            <span>{dict.help?.keyboardShortcuts || (isUrdu ? "کی بورڈ شارٹ کٹس" : "Shortcuts")}</span>
          </Button>

          <Button
            variant="secondary"
            onClick={handleReplayTour}
            className="flex items-center gap-1.5 min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{dict.help?.replayTour || (isUrdu ? "ایپ کا تعارف دیکھیں" : "Replay tour")}</span>
          </Button>

          <Button
            variant="primary"
            onClick={() => {
              setTicketResult(null);
              setIsSupportOpen(true);
            }}
            className="flex items-center gap-1.5 min-h-[44px]"
          >
            <Headphones className="h-4 w-4" />
            <span>{dict.help?.contactSupport || (isUrdu ? "سپورٹ سے رابطہ کریں" : "Contact support")}</span>
          </Button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative max-w-2xl mx-auto">
        <div className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-[var(--kkgs-slate)]">
          <Search className="h-5 w-5" />
        </div>
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={dict.help?.searchGuides || (isUrdu ? "رہنمائی اور مضامین تلاش کریں..." : "Search guides, articles, and troubleshooting...")}
          className="ps-10 min-h-[48px] text-sm rounded-2xl shadow-xs border-[var(--line-strong)]"
        />
      </div>

      {/* GETTING STARTED MILESTONES (MASTER 10.19) */}
      <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-[var(--kkgs-pine)]" />
          <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
            {dict.help?.gettingStarted || (isUrdu ? "بنیادی رہنمائی — 5 لازمی اقدامات" : "Getting Started Checklist")}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[
            { step: "1", titleEn: "Shop Profile", titleUr: "دکان کی سیٹنگز", href: "/app/settings" },
            { step: "2", titleEn: "Add Customer", titleUr: "پہلا گاہک شامل کریں", href: "/app/khata" },
            { step: "3", titleEn: "Counter Sale", titleUr: "پہلی کاؤنٹر سیل", href: "/app/pos" },
            { step: "4", titleEn: "Send Receipt", titleUr: "رسید ارسال کریں", href: "/app/transactions" },
            { step: "5", titleEn: "Encrypted Backup", titleUr: "محفوظ بیک اپ لیں", href: "/app/backup" },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => router.push(item.href)}
              className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)] text-start hover:border-[var(--kkgs-pine)] transition space-y-1.5"
            >
              <div className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--kkgs-pine)] flex items-center justify-center font-bold text-xs">
                {item.step}
              </div>
              <div className="font-bold text-xs text-[var(--kkgs-pine)]">
                {isUrdu ? item.titleUr : item.titleEn}
              </div>
              <div className="text-[10px] text-[var(--kkgs-slate)] flex items-center gap-1">
                <span>{isUrdu ? "صفحہ کھولیں" : "Open page"}</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* TWO COLUMNS: ARTICLES & VIDEO TUTORIALS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ARTICLES ACCORDION (2 COLUMNS SPAN) */}
        <div className="lg:col-span-2 bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
                {dict.help?.faqTitle || (isUrdu ? "اکثر پوچھے جانے والے سوالات و رہنمائی" : "Help Articles & Knowledge Base")}
              </h3>
            </div>
            <span className="text-xs font-mono text-[var(--kkgs-slate)]">
              {filteredArticles.length} {isUrdu ? "مضامین" : "articles"}
            </span>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {filteredArticles.map((article) => {
              const isOpen = expandedArticle === article.id;
              return (
                <div key={article.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedArticle(isOpen ? null : article.id)}
                    className="w-full text-start flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[var(--kkgs-pine)] hover:text-emerald-700 transition"
                  >
                    <span>{isUrdu ? article.titleUr : article.titleEn}</span>
                    {isOpen ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
                  </button>

                  {isOpen && (
                    <div className="mt-2.5 text-xs text-[var(--kkgs-slate)] leading-relaxed space-y-2 pe-4">
                      <p>{isUrdu ? article.contentUr : article.contentEn}</p>
                      {/* Show opposite language preview in small text */}
                      <p className="text-[11px] opacity-75 italic border-s-2 border-[var(--line)] ps-2.5">
                        {isUrdu ? article.contentEn : article.contentUr}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* VIDEO TUTORIALS (1 COLUMN SPAN) */}
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h3 className="font-bold text-base text-[var(--kkgs-pine)]">
              {dict.help?.videoGuides || (isUrdu ? "مختصر وضاحتی ویڈیوز" : "Video Guides")}
            </h3>
          </div>

          <div className="space-y-3">
            {VIDEO_TUTORIALS.map((video) => (
              <div
                key={video.id}
                className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-1.5 hover:border-[var(--kkgs-pine)] transition cursor-pointer"
                onClick={() => alert(isUrdu ? "ویڈیو ٹیوٹوریل جلد دستیاب ہوگا" : "Video tutorial player opening...")}
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-xs text-[var(--kkgs-pine)]">
                    {isUrdu ? video.titleUr : video.titleEn}
                  </div>
                  <Badge variant="default" className="text-[10px] py-0 px-1.5 font-mono">
                    {video.duration}
                  </Badge>
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)] flex items-center gap-1">
                  <Video className="h-3 w-3 text-emerald-600" />
                  <span>{isUrdu ? "ویڈیو دیکھیں" : "Watch walkthrough"}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Helpline Card */}
          <div className="p-4 bg-[var(--accent-soft)] rounded-xl border border-[var(--kkgs-pine)]/20 text-xs space-y-2 text-[var(--kkgs-pine)]">
            <div className="font-bold flex items-center gap-1.5">
              <Phone className="h-4 w-4" />
              <span>{isUrdu ? "دکاندار ہیلپ لائن (Hotline):" : "Shopkeeper Helpline:"}</span>
            </div>
            <div className="font-mono font-bold text-sm">+92-300-0000000</div>
            <div className="text-[11px] opacity-85">
              {isUrdu ? "پیر تا ہفتہ: صبح 9 تا رات 9 بجے" : "Mon - Sat: 09:00 AM - 09:00 PM PKT"}
            </div>
          </div>
        </div>
      </div>

      {/* KEYBOARD SHORTCUTS MODAL */}
      <Dialog open={isShortcutsOpen} onOpenChange={setIsShortcutsOpen} className="max-w-md">
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.help?.keyboardShortcuts || (isUrdu ? "کی بورڈ شارٹ کٹس (Keyboard Shortcuts)" : "Keyboard Shortcuts")}</span>
            </DialogTitle>
          </DialogHeader>

          <div className="divide-y divide-[var(--line)]">
            {KEYBOARD_SHORTCUTS.map((item) => (
              <div key={item.key} className="py-2.5 flex items-center justify-between">
                <span className="text-xs text-[var(--kkgs-pine)] font-semibold">
                  {isUrdu ? item.actionUr : item.actionEn}
                </span>
                <kbd className="px-2.5 py-1 text-xs font-mono font-bold bg-[var(--paper)] border border-[var(--line-strong)] rounded-lg text-[var(--kkgs-pine)] shadow-2xs">
                  {item.key}
                </kbd>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={() => setIsShortcutsOpen(false)}>
              {isUrdu ? "ٹھیک ہے" : "Got it"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* CONTACT SUPPORT MODAL */}
      <Dialog open={isSupportOpen} onOpenChange={setIsSupportOpen} className="max-w-lg">
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Headphones className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.help?.contactSupport || (isUrdu ? "سپورٹ ٹیم سے رابطہ کریں" : "Contact Support Team")}</span>
            </DialogTitle>
          </DialogHeader>

          {ticketResult ? (
            <div className="p-4 bg-[var(--accent-soft)] rounded-xl border border-[var(--kkgs-pine)]/20 text-xs space-y-2 text-[var(--kkgs-pine)] text-center">
              <CheckCircle2 className="h-8 w-8 text-[var(--kkgs-pine)] mx-auto" />
              <div className="font-bold text-sm">{ticketResult}</div>
              <Button variant="primary" onClick={() => setIsSupportOpen(false)} className="mt-2">
                {isUrdu ? "بند کریں" : "Close"}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "موضوع (Subject)" : "Subject"}
                </label>
                <Input
                  required
                  value={supportForm.subject}
                  onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                  placeholder={isUrdu ? "مثلاً پرنٹر کنکشن یا بیک اپ میں مسئلہ" : "e.g. Question about thermal printer"}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "پیغام یا تفصیل" : "Message / Problem Description"}
                </label>
                <textarea
                  required
                  rows={4}
                  value={supportForm.message}
                  onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                  placeholder={isUrdu ? "مسئلے کی تفصیل درج کریں..." : "Describe the issue you are experiencing..."}
                  className="w-full p-3 text-xs rounded-xl border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "رابطہ فون نمبر" : "Contact Phone"}
                  </label>
                  <Input
                    value={supportForm.phone}
                    onChange={(e) => setSupportForm({ ...supportForm, phone: e.target.value })}
                    placeholder="0300-1234567"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                    {isUrdu ? "اہمیت (Urgency)" : "Urgency"}
                  </label>
                  <select
                    value={supportForm.urgency}
                    onChange={(e) => setSupportForm({ ...supportForm, urgency: e.target.value as any })}
                    className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)]"
                  >
                    <option value="LOW">{isUrdu ? "عام (Low)" : "Low"}</option>
                    <option value="NORMAL">{isUrdu ? "معمول (Normal)" : "Normal"}</option>
                    <option value="HIGH">{isUrdu ? "اہم (High)" : "High"}</option>
                    <option value="CRITICAL">{isUrdu ? "فوری توجہ (Critical)" : "Critical"}</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setIsSupportOpen(false)}>
                  {isUrdu ? "منسوخ" : "Cancel"}
                </Button>
                <Button type="submit" variant="primary" disabled={isPending}>
                  {isPending ? (isUrdu ? "ارسال ہو رہا ہے..." : "Submitting...") : (isUrdu ? "درخواست بھیجیں" : "Send ticket")}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Dialog>
    </div>
  );
}
