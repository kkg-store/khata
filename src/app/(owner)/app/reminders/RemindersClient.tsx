"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  Bell,
  MessageCircle,
  Clock,
  Plus,
  CheckCircle2,
  Moon,
  X,
  Play,
  Pause,
  AlertTriangle,
  RotateCcw,
  Sliders,
  Send,
  Eye,
  FileEdit,
  ShieldCheck,
  Check,
  Copy,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { PixelSprite } from "@/components/art/PixelSprite";
import {
  togglePauseAllAction,
  skipPartyReminderAction,
  updateReminderRuleAction,
  createInstallmentPlanAction,
  recordInstallmentPaymentAction,
  createChequeAction,
  updateChequeStatusAction,
} from "@/app/actions/reminders";
import { PaymentMethod } from "@/generated/prisma/enums";

export interface ReminderQueueItem {
  partyId: string;
  khataNumber: string;
  name: string;
  urduName: string | null;
  phone: string | null;
  balanceFormatted: string;
  balancePaisa: string;
  daysOverdue: number;
  stage: string;
  messageText: string;
  whatsappUrl: string | null;
  isPaused: boolean;
  pauseUntil: string | null;
  scheduledBucket: "TODAY" | "TOMORROW";
}

export interface ReminderHistoryItem {
  id: string;
  partyId: string;
  recipientName: string;
  recipientPhone: string;
  channel: string;
  stage: string;
  amountFormatted: string;
  status: string;
  sentAt: string | null;
  scheduledFor: string;
  skipReason: string | null;
  createdAt: string;
}

export interface ReminderRuleItem {
  id?: string;
  code: string;
  name: string;
  stage: string;
  offsetDays: number;
  isEnabled: boolean;
}

export interface RemindersDashboardData {
  queue: ReminderQueueItem[];
  history: ReminderHistoryItem[];
  rules: ReminderRuleItem[];
  templates: any[];
  channelConfig: {
    globalShopEnabled: boolean;
    dryRunMode: boolean;
    readyToSendQueueEnabled: boolean;
    minGapHours: number;
    maxPerCustomerPerWeek: number;
  };
  activeInstallmentPlans: Array<{
    id: string;
    partyName: string;
    partyKhata: string;
    partyPhone: string | null;
    totalFormatted: string;
    remainingFormatted: string;
    installmentCount: number;
    paidInstallments: number;
    installments: Array<{
      id: string;
      sequenceNumber: number;
      dueDate: string;
      amountFormatted: string;
      status: string;
    }>;
  }>;
  pendingCheques: Array<{
    id: string;
    partyName: string;
    partyKhata: string;
    chequeNumber: string;
    bankName: string;
    amountFormatted: string;
    clearanceDate: string;
    daysUntilClearance: number;
    isApproaching: boolean;
  }>;
}

interface RemindersClientProps {
  data: RemindersDashboardData;
  parties: Array<{ id: string; name: string; khataNumber: string }>;
  wallets: Array<{ id: string; name: string; type: string }>;
  lang: string;
}

export function RemindersClient({ data, parties, wallets, lang }: RemindersClientProps) {
  const isUrdu = lang === "ur";
  const [activeTab, setActiveTab] = useState<"QUEUE" | "HISTORY" | "RULES" | "TEMPLATES" | "INSTALLMENTS" | "CHEQUES">("QUEUE");
  const [queueSubtab, setQueueSubtab] = useState<"TODAY" | "TOMORROW" | "ALL">("TODAY");
  const [isPausedAll, setIsPausedAll] = useState(!data.channelConfig.globalShopEnabled);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Template Stage Editor State
  const [selectedStage, setSelectedStage] = useState<"STAGE_1" | "STAGE_2" | "STAGE_3" | "STAGE_4">("STAGE_1");
  const [templateLang, setTemplateLang] = useState<"UR" | "ROMAN" | "EN">("UR");
  const [templatesState, setTemplatesState] = useState<Record<string, Record<string, string>>>({
    STAGE_1: {
      UR: "محترم {customerName} صاحب، السلام علیکم۔ KKGS کھاتہ کی طرف سے یاد دہانی کہ آپ کے بقایا جات {amountDue} روپے واجب الادا ہیں۔ مہربانی فرما کر جلد ادائیگی فرمائیں۔ شکریہ۔ رابطہ: {shopPhone}",
      ROMAN: "Mohtaram {customerName} sahib, KKGS Khata ki taraf se yaad-dehani k aap k baqaya {amountDue} ada hone hain. Baraye meherbani jald ada فرمائیں. Shukriya. {shopPhone}",
      EN: "Dear {customerName}, this is a gentle reminder that your balance of {amountDue} is due at {shopName}. Please arrange payment soon. Thank you.",
    },
    STAGE_2: {
      UR: "محترم {customerName}، آپ کے ادھار کھاتے کی میعاد گزر چکی ہے۔ کل واجب الادا رقم {amountDue} روپے ہے۔ برائے کرم آج ہی دکان پر آ کر یا آن لائن کلیئر فرمائیں۔ شکریہ۔",
      ROMAN: "Mohtaram {customerName}, aap k udhaar ki muddat guzar chuki hai. Kul raqam {amountDue} hai. Baraye meherbani aaj hi clear farmayein. Shukriya.",
      EN: "Dear {customerName}, your store account has an overdue balance of {amountDue}. Please settle this balance at your earliest convenience.",
    },
    STAGE_3: {
      UR: "محترم {customerName}، آپ کا بقایا ادھار {amountDue} کافی عرصے سے واجب الادا ہے۔ برائے مہربانی فوری طور پر رابطہ کر کے ادائیگی یقینی بنائیں۔ تاخیر سے نیا ادھار بند ہو سکتا ہے۔",
      ROMAN: "Mohtaram {customerName}, aap ka baqaya {amountDue} kafi arsay se pending hai. Baraye mehrbani foran ada farmayein warna mazeed udhaar band ho sakta hai.",
      EN: "Urgent Reminder: Your overdue balance of {amountDue} requires immediate settlement. Kindly visit {shopName} or transfer today to avoid account hold.",
    },
    STAGE_4: {
      UR: "حتمی نوٹس: محترم {customerName}، واجب الادا رقم {amountDue} کی عدم ادائیگی پر آپ کا کھاتہ بلاک کر دیا گیا ہے۔ قانونی و تادیبی کارروائی سے بچنے کیلئے فوری رابطہ کریں۔",
      ROMAN: "Final Notice: Mohtaram {customerName}, {amountDue} ada na hone par aap ka khata block kar dya gya hai. Foran rabta karein.",
      EN: "Final Notice: Your balance of {amountDue} is severely overdue. Your credit facility is suspended. Contact {shopPhone} immediately.",
    },
  });

  // Edit Message Modal
  const [editingItem, setEditingItem] = useState<ReminderQueueItem | null>(null);
  const [editedText, setEditedText] = useState("");

  // Installment Modal State
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planPartyId, setPlanPartyId] = useState(parties[0]?.id ?? "");
  const [planAmountPkr, setPlanAmountPkr] = useState("");
  const [planDownPaymentPkr, setPlanDownPaymentPkr] = useState("");
  const [planCount, setPlanCount] = useState(3);
  const [planStartDate, setPlanStartDate] = useState(new Date().toISOString().slice(0, 10));

  // Cheque Modal State
  const [showChequeModal, setShowChequeModal] = useState(false);
  const [chequePartyId, setChequePartyId] = useState(parties[0]?.id ?? "");
  const [chequeNum, setChequeNum] = useState("");
  const [chequeBank, setChequeBank] = useState("");
  const [chequeAmountPkr, setChequeAmountPkr] = useState("");
  const [chequeClearDate, setChequeClearDate] = useState(new Date().toISOString().slice(0, 10));

  // Rules State
  const [rules, setRules] = useState<ReminderRuleItem[]>(data.rules);

  const filteredQueue = data.queue.filter((item) => {
    if (queueSubtab === "TODAY") return item.scheduledBucket === "TODAY";
    if (queueSubtab === "TOMORROW") return item.scheduledBucket === "TOMORROW";
    return true;
  });

  const handleTogglePauseAll = () => {
    startTransition(async () => {
      const next = !isPausedAll;
      await togglePauseAllAction(next);
      setIsPausedAll(next);
      setFeedbackMsg(
        next
          ? (isUrdu ? "تمام خودکار یاد دہانیاں روک دی گئی ہیں۔" : "All automated reminders paused.")
          : (isUrdu ? "خودکار یاد دہانیاں بحال کر دی گئی ہیں۔" : "Automated reminders resumed.")
      );
      setTimeout(() => setFeedbackMsg(null), 3000);
    });
  };

  const handleSkip = (partyId: string) => {
    startTransition(async () => {
      await skipPartyReminderAction(partyId, 7);
      setFeedbackMsg(isUrdu ? "کسٹمر کو 7 دن کیلئے چھوڑ دیا گیا۔" : "Reminder skipped for 7 days.");
      setTimeout(() => setFeedbackMsg(null), 3000);
    });
  };

  const handleToggleRule = (code: string, current: boolean) => {
    startTransition(async () => {
      await updateReminderRuleAction(code, !current);
      setRules((prev) =>
        prev.map((r) => (r.code === code ? { ...r, isEnabled: !current } : r))
      );
      setFeedbackMsg(isUrdu ? "قاعدہ تبدیل کر دیا گیا۔" : "Rule status updated.");
      setTimeout(() => setFeedbackMsg(null), 3000);
    });
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planPartyId || !planAmountPkr) return;
    startTransition(async () => {
      try {
        await createInstallmentPlanAction({
          partyId: planPartyId,
          totalAmountPkr: planAmountPkr,
          downPaymentPkr: planDownPaymentPkr || undefined,
          installmentCount: planCount,
          startDate: planStartDate,
        });
        setShowPlanModal(false);
        setPlanAmountPkr("");
        setFeedbackMsg(isUrdu ? "نیا قسط پلان کامیابی سے بن گیا۔" : "Installment plan created.");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setFeedbackMsg(err instanceof Error ? err.message : "Error creating plan");
      }
    });
  };

  const handleCreateCheque = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chequePartyId || !chequeNum || !chequeAmountPkr) return;
    startTransition(async () => {
      try {
        await createChequeAction({
          partyId: chequePartyId,
          chequeNumber: chequeNum,
          bankName: chequeBank,
          amountPkr: chequeAmountPkr,
          clearanceDate: chequeClearDate,
        });
        setShowChequeModal(false);
        setChequeNum("");
        setChequeBank("");
        setChequeAmountPkr("");
        setFeedbackMsg(isUrdu ? "چیک کامیابی سے درج ہو گیا۔" : "Cheque recorded.");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setFeedbackMsg(err instanceof Error ? err.message : "Error creating cheque");
      }
    });
  };

  // Live preview message
  const previewText = templatesState[selectedStage][templateLang]
    .replace("{customerName}", isUrdu ? "محمد احمد" : "Muhammad Ahmed")
    .replace("{amountDue}", "4,500")
    .replace("{dueDate}", "25 Nov 2026")
    .replace("{shopName}", "KKGS Store")
    .replace("{shopPhone}", "0300-1234567");

  return (
    <div className="space-y-4 max-w-7xl mx-auto p-4 sm:p-6" dir={isUrdu ? "rtl" : "ltr"}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-display text-[var(--kkgs-pine)]">
              {isUrdu ? "یاد دہانی اور ریکوری انجن" : "Reminders & Recovery Engine"}
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-slate)] font-mono">
              {data.queue.length} {isUrdu ? "واجب الادا" : "due"}
            </span>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "1-ٹیپ واٹس ایپ تقاضا، خودکار مراحل 1 تا 4، اقساط پلان اور اوقات نماز تحفظ"
              : "WhatsApp 1-tap reminders, 4-stage escalation, installments, and prayer time protection."}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Pause All Toggle */}
          <Button
            variant={isPausedAll ? "ghost" : "secondary"}
            size="sm"
            onClick={handleTogglePauseAll}
            disabled={isPending}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            {isPausedAll ? <Play className="h-3.5 w-3.5 text-[var(--success)]" /> : <Pause className="h-3.5 w-3.5 text-[var(--danger)]" />}
            <span>{isPausedAll ? (isUrdu ? "تمام بحال کریں" : "Resume All") : (isUrdu ? "تمام روکیں (Pause All)" : "Pause All")}</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowPlanModal(true)}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isUrdu ? "نیا قسط پلان" : "New Installment"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowChequeModal(true)}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isUrdu ? "چیک درج کریں" : "Record Cheque"}</span>
          </Button>
        </div>
      </div>

      {/* Dry Run Banner when Automation is off */}
      {(isPausedAll || data.channelConfig.dryRunMode) && (
        <div className="p-3 bg-[var(--warning-bg)] border border-[var(--warning)] text-[var(--warning)] rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {isUrdu
                ? "خشک پیش نظارہ موڈ (Dry-run Mode): آٹومیشن بند ہے۔ آپ دیکھ سکتے ہیں کہ کل کس کس کو یاد دہانی بھیجی جائے گی۔"
                : "Dry-run active: Automation is off. Showing preview of who would be reminded tomorrow."}
            </span>
          </div>
        </div>
      )}

      {/* Global Alerts */}
      {feedbackMsg && (
        <div className="p-3 bg-[var(--success-bg)] border border-[var(--success)] text-[var(--success)] rounded-lg text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{feedbackMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            aria-label="بند کریں (Dismiss)"
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("QUEUE")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "QUEUE"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <Bell className="h-3.5 w-3.5" />
          <span>{isUrdu ? "یاد دہانی قطار (Queue)" : "Queue"}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
            {data.queue.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("HISTORY")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "HISTORY"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{isUrdu ? "ریکارڈ و ریکوری (History)" : "History"}</span>
        </button>

        <button
          onClick={() => setActiveTab("RULES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "RULES"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>{isUrdu ? "قواعد و اوقات (Rules)" : "Rules"}</span>
        </button>

        <button
          onClick={() => setActiveTab("TEMPLATES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "TEMPLATES"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <FileEdit className="h-3.5 w-3.5" />
          <span>{isUrdu ? "پیغامات ٹیمپلیٹس (Templates)" : "Templates"}</span>
        </button>

        <button
          onClick={() => setActiveTab("INSTALLMENTS")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "INSTALLMENTS"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <span>{isUrdu ? "اقساط پلانز" : "Installments"}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
            {data.activeInstallmentPlans.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("CHEQUES")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeTab === "CHEQUES"
              ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
              : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
          }`}
        >
          <span>{isUrdu ? "چیک ٹریکنگ" : "Cheques"}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
            {data.pendingCheques.length}
          </span>
        </button>
      </div>

      {/* TAB 1: Queue */}
      {activeTab === "QUEUE" && (
        <div className="space-y-3">
          {/* Subtab Today / Tomorrow / All */}
          <div className="flex items-center justify-between bg-[var(--paper)] p-2 rounded-xl border border-[var(--line)]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQueueSubtab("TODAY")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  queueSubtab === "TODAY"
                    ? "bg-white text-[var(--kkgs-pine)] shadow-xs border border-[var(--line)]"
                    : "text-[var(--kkgs-slate)]"
                }`}
              >
                {isUrdu ? "آج کی تقاضا لسٹ" : "Today"}
              </button>
              <button
                onClick={() => setQueueSubtab("TOMORROW")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  queueSubtab === "TOMORROW"
                    ? "bg-white text-[var(--kkgs-pine)] shadow-xs border border-[var(--line)]"
                    : "text-[var(--kkgs-slate)]"
                }`}
              >
                {isUrdu ? "کل کا پیش نظارہ (Tomorrow)" : "Tomorrow"}
              </button>
              <button
                onClick={() => setQueueSubtab("ALL")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  queueSubtab === "ALL"
                    ? "bg-white text-[var(--kkgs-pine)] shadow-xs border border-[var(--line)]"
                    : "text-[var(--kkgs-slate)]"
                }`}
              >
                {isUrdu ? "تمام فہرست" : "All"}
              </button>
            </div>
            <span className="text-xs text-[var(--kkgs-slate)]">
              {filteredQueue.length} {isUrdu ? "گاہک تیار ہیں" : "customers"}
            </span>
          </div>

          {/* Queue Items List */}
          {filteredQueue.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-xl border border-[var(--line)]">
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="p-3 bg-[var(--paper)] rounded-full">
                  <PixelSprite name="bell" scale={3} />
                </div>
                <p className="font-bold text-sm text-[var(--kkgs-pine)]">
                  {isUrdu ? "کوئی یاد دہانی شیڈول نہیں ہے" : "No reminders scheduled"}
                </p>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  {isUrdu ? "ماشاءاللہ، تمام ادھار وقت پر ادا ہو رہے ہیں۔" : "All accounts are currently up to date."}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredQueue.map((item) => (
                <div
                  key={item.partyId}
                  className="bg-white p-4 rounded-xl border border-[var(--line)] space-y-3 shadow-xs hover:border-[var(--kkgs-pine)] transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--kkgs-slate)]">
                          #{item.khataNumber}
                        </span>
                        <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                          {isUrdu && item.urduName ? item.urduName : item.name}
                        </h3>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            item.stage === "FINAL"
                              ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                              : item.stage === "FIRM"
                              ? "bg-[var(--warning-bg)] text-[var(--warning)]"
                              : "bg-[var(--paper)] text-[var(--kkgs-pine)]"
                          }`}
                        >
                          {item.daysOverdue} {isUrdu ? "دن پرانا" : "days overdue"}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-[var(--kkgs-slate)] mt-0.5" dir="ltr">
                        {item.phone || "No phone"}
                      </p>
                    </div>

                    <div className="text-end">
                      <p className="text-[11px] text-[var(--kkgs-slate)]">{isUrdu ? "کل بقایا" : "Balance"}</p>
                      <p className="text-sm font-bold font-mono text-[var(--danger)]">
                        {item.balanceFormatted}
                      </p>
                    </div>
                  </div>

                  {/* Message Preview */}
                  <div className="p-2.5 bg-[var(--paper)] rounded-lg text-xs text-[var(--kkgs-slate)] italic line-clamp-2">
                    &ldquo;{item.messageText}&rdquo;
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingItem(item);
                          setEditedText(item.messageText);
                        }}
                        className="h-7 text-xs px-2"
                      >
                        <FileEdit className="h-3 w-3" />
                        <span>{isUrdu ? "تبدیل کریں" : "Edit"}</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleSkip(item.partyId)}
                        disabled={isPending}
                        className="h-7 text-xs px-2 text-[var(--kkgs-slate)]"
                      >
                        <span>{isUrdu ? "چھوڑ دیں (Skip)" : "Skip"}</span>
                      </Button>
                    </div>

                    {item.whatsappUrl ? (
                      <a
                        href={item.whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#25D366] text-white rounded-lg text-xs font-bold hover:bg-[#20ba5a] transition"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{isUrdu ? "ابھی بھیجیں" : "Send Now"}</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-[var(--kkgs-stone)]">
                        {isUrdu ? "فون نمبر درکار ہے" : "No phone number"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: History & Recovery */}
      {activeTab === "HISTORY" && (
        <div className="bg-white rounded-xl border border-[var(--line)] overflow-hidden shadow-xs">
          <div className="p-3 border-b border-[var(--line)] bg-[var(--paper)] flex items-center justify-between">
            <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
              {isUrdu ? "ارسال شدہ یاد دہانیوں کی تاریخ (Reminder Delivery History)" : "Reminder History & Recovery"}
            </h3>
            <span className="text-xs text-[var(--kkgs-slate)]">
              {data.history.length} {isUrdu ? "ریکارڈز" : "records"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[var(--paper)] border-b border-[var(--line)] text-[var(--kkgs-slate)] font-semibold">
                  <th className="p-3 text-start">{isUrdu ? "تاریخ و وقت" : "Sent At"}</th>
                  <th className="p-3 text-start">{isUrdu ? "گاہک" : "Recipient"}</th>
                  <th className="p-3 text-start">{isUrdu ? "چینل" : "Channel"}</th>
                  <th className="p-3 text-start">{isUrdu ? "مرحلہ" : "Stage"}</th>
                  <th className="p-3 text-end">{isUrdu ? "رقم" : "Amount"}</th>
                  <th className="p-3 text-start">{isUrdu ? "سٹیٹس" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {data.history.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-[var(--kkgs-slate)]">
                      {isUrdu ? "ابھی تک کوئی یاد دہانی ارسال نہیں ہوئی۔" : "No sent reminder logs yet."}
                    </td>
                  </tr>
                ) : (
                  data.history.map((h) => (
                    <tr key={h.id} className="hover:bg-[var(--paper)]/50">
                      <td className="p-3 text-[var(--kkgs-slate)] whitespace-nowrap">
                        {new Date(h.createdAt).toLocaleDateString("en-PK", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="p-3 font-medium text-[var(--kkgs-pine)]">
                        {h.recipientName} ({h.recipientPhone})
                      </td>
                      <td className="p-3 text-[var(--kkgs-slate)]">{h.channel}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-[var(--paper)] text-[10px] font-semibold">
                          {h.stage}
                        </span>
                      </td>
                      <td className="p-3 text-end font-bold font-mono">{h.amountFormatted}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            h.status === "SENT"
                              ? "bg-[var(--success-bg)] text-[var(--success)]"
                              : "bg-[var(--warning-bg)] text-[var(--warning)]"
                          }`}
                        >
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Rules & Quiet Hours */}
      {activeTab === "RULES" && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-4">
            <div>
              <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                {isUrdu ? "یاد دہانی کے خودکار مراحل و قواعد" : "Escalation Triggers & Rules"}
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "کس دن کون سا مرحلہ شروع ہو، خودکار طور پر آن یا آف کریں"
                  : "Configure automated reminder schedules and overdue escalation rules."}
              </p>
            </div>

            <div className="divide-y divide-[var(--line)]">
              {rules.map((rule) => (
                <div key={rule.code} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-[var(--kkgs-pine)]">{rule.name}</h4>
                    <p className="text-[11px] text-[var(--kkgs-slate)]">
                      {isUrdu
                        ? `میعاد کے ${rule.offsetDays} دن بعد • مرحلہ: ${rule.stage}`
                        : `Triggered ${rule.offsetDays} days overdue • Stage: ${rule.stage}`}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-[var(--kkgs-slate)]">
                      {rule.isEnabled ? (isUrdu ? "فعال" : "Enabled") : (isUrdu ? "بند" : "Disabled")}
                    </span>
                    <input
                      type="checkbox"
                      checked={rule.isEnabled}
                      onChange={() => handleToggleRule(rule.code, rule.isEnabled)}
                      className="rounded"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Quiet Hours & Prayer Protection */}
          <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-3">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                {isUrdu ? "اوقاتِ نماز اور خاموش اوقات (Quiet Hours & Prayer Times)" : "Quiet Hours Protection"}
              </h3>
            </div>
            <p className="text-xs text-[var(--kkgs-slate)]">
              {isUrdu
                ? "رات 10 بجے سے صبح 8 بجے تک اور اذان و نماز کے دوران کوئی خودکار نوٹیفکیشن یا پیغام ارسال نہیں ہوگا۔"
                : "Messages are strictly muted between 22:00 and 08:00, and during local prayer windows."}
            </p>
            <div className="flex items-center gap-3 text-xs pt-1">
              <span className="px-2.5 py-1 rounded-full bg-[var(--paper)] text-[var(--kkgs-pine)] font-semibold flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" />
                {isUrdu ? "نماز تحفظ فعال ہے" : "Prayer Windows Guard: ACTIVE"}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[var(--paper)] text-[var(--kkgs-pine)] font-semibold">
                {isUrdu ? "خاموش اوقات: 10:00 PM - 08:00 AM" : "Quiet Hours: 22:00 - 08:00"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Templates Editor with Live Preview */}
      {activeTab === "TEMPLATES" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Editor Form */}
          <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-4">
            <div>
              <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                {isUrdu ? "مرحلہ وار پیغام ایڈیٹر" : "4-Stage Template Editor"}
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "شائستہ، باقاعدہ، تاکیدی اور حتمی نوٹس کے پیغامات اردو اور انگریزی میں تیار کریں"
                  : "Customize text for all four escalation stages with dynamic tags."}
              </p>
            </div>

            {/* Stage Selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(["STAGE_1", "STAGE_2", "STAGE_3", "STAGE_4"] as const).map((stage, idx) => (
                <button
                  key={stage}
                  onClick={() => setSelectedStage(stage)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    selectedStage === stage
                      ? "bg-[var(--kkgs-pine)] text-white"
                      : "bg-[var(--paper)] text-[var(--kkgs-slate)] hover:bg-[var(--paper)]/80"
                  }`}
                >
                  {isUrdu
                    ? `مرحلہ ${idx + 1} (${idx === 0 ? "شائستہ" : idx === 1 ? "معمول" : idx === 2 ? "تاکیدی" : "حتمی"})`
                    : `Stage ${idx + 1} (${idx === 0 ? "Polite" : idx === 1 ? "Standard" : idx === 2 ? "Firm" : "Final"})`}
                </button>
              ))}
            </div>

            {/* Language Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--kkgs-pine)]">
                {isUrdu ? "زبان:" : "Language:"}
              </span>
              {(["UR", "ROMAN", "EN"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setTemplateLang(l)}
                  className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                    templateLang === l
                      ? "bg-[var(--kkgs-pine)] text-white"
                      : "bg-[var(--paper)] text-[var(--kkgs-slate)]"
                  }`}
                >
                  {l === "UR" ? "اردو" : l === "ROMAN" ? "Roman Urdu" : "English"}
                </button>
              ))}
            </div>

            {/* Variable Chips */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-[var(--kkgs-slate)] block">
                {isUrdu ? "کلک کر کے متغیر شامل کریں:" : "Insert variable tag:"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {["{customerName}", "{amountDue}", "{dueDate}", "{shopName}", "{shopPhone}"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const cur = templatesState[selectedStage][templateLang];
                      setTemplatesState({
                        ...templatesState,
                        [selectedStage]: {
                          ...templatesState[selectedStage],
                          [templateLang]: cur + " " + tag,
                        },
                      });
                    }}
                    className="px-2 py-0.5 rounded bg-[var(--paper)] border border-[var(--line)] text-[11px] font-mono hover:bg-white text-[var(--kkgs-pine)]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <textarea
              rows={5}
              value={templatesState[selectedStage][templateLang]}
              onChange={(e) =>
                setTemplatesState({
                  ...templatesState,
                  [selectedStage]: {
                    ...templatesState[selectedStage],
                    [templateLang]: e.target.value,
                  },
                })
              }
              className="w-full p-2.5 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs outline-none focus:border-[var(--kkgs-pine)]"
            />

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setFeedbackMsg(isUrdu ? "ٹیمپلیٹ محفوظ ہو گیا۔" : "Template saved successfully.");
                setTimeout(() => setFeedbackMsg(null), 3000);
              }}
              className="w-full"
            >
              {isUrdu ? "ٹیمپلیٹ محفوظ کریں" : "Save Template"}
            </Button>
          </div>

          {/* Live Phone Preview */}
          <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
                <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                  {isUrdu ? "لائیو واٹس ایپ پریویو" : "Live WhatsApp Preview"}
                </span>
                <span className="text-[10px] text-[var(--kkgs-slate)]">
                  {selectedStage} • {templateLang}
                </span>
              </div>

              {/* Chat Bubble Mockup */}
              <div className="mt-4 p-3 bg-white rounded-2xl rounded-tr-none border border-[var(--line)] shadow-xs space-y-2">
                <div className="flex items-center gap-2 border-b border-[var(--line)] pb-2">
                  <div className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center font-bold text-xs">
                    K
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[var(--kkgs-pine)]">KKGS Store</h4>
                    <p className="text-[10px] text-[var(--kkgs-slate)]">Official Khata</p>
                  </div>
                </div>

                <p className="text-xs text-[var(--kkgs-pine)] leading-relaxed whitespace-pre-wrap">
                  {previewText}
                </p>

                <div className="text-end text-[10px] text-[var(--kkgs-stone)]">
                  12:45 PM • Delivered
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const url = `https://wa.me/?text=${encodeURIComponent(previewText)}`;
                  window.open(url, "_blank");
                }}
                className="w-full text-xs flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isUrdu ? "مجھے ٹیسٹ میسج بھیجیں" : "Send Test to Me"}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Active Installment Plans */}
      {activeTab === "INSTALLMENTS" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
              {isUrdu ? "جاری اقساط پلانز" : "Active Installment Plans"}
            </h3>
            <Button size="sm" variant="primary" onClick={() => setShowPlanModal(true)}>
              <Plus className="h-3 w-3" />
              <span>{isUrdu ? "نیا قسط پلان بنائیں" : "New Plan"}</span>
            </Button>
          </div>

          {data.activeInstallmentPlans.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-xl border border-[var(--line)] text-xs text-[var(--kkgs-slate)]">
              {isUrdu ? "کوئی فعال قسط پلان موجود نہیں ہے۔" : "No active installment plans."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.activeInstallmentPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white p-4 rounded-xl border border-[var(--line)] space-y-3 shadow-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm text-[var(--kkgs-pine)]">
                        {plan.partyName}
                      </h4>
                      <p className="text-xs font-mono text-[var(--kkgs-slate)]">
                        #{plan.partyKhata} {plan.partyPhone ? `• ${plan.partyPhone}` : ""}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-[11px] text-[var(--kkgs-slate)]">باقی رقم</p>
                      <p className="text-sm font-bold font-mono text-[var(--danger)]">
                        {plan.remainingFormatted}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs p-2 bg-[var(--paper)] rounded-lg">
                    <span>
                      {plan.paidInstallments} از {plan.installmentCount} اقساط مکمل
                    </span>
                    <span className="font-bold text-[var(--kkgs-pine)]">
                      کل رقم: {plan.totalFormatted}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {plan.installments.map((inst) => (
                      <div
                        key={inst.id}
                        className="flex justify-between items-center text-xs p-1.5 rounded border border-[var(--line)]"
                      >
                        <span className="font-mono">قسط #{inst.sequenceNumber} ({inst.dueDate})</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold font-mono">{inst.amountFormatted}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                              inst.status === "PAID"
                                ? "bg-[var(--success-bg)] text-[var(--success)]"
                                : "bg-[var(--paper)] text-[var(--warning)]"
                            }`}
                          >
                            {inst.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: Pending Cheques */}
      {activeTab === "CHEQUES" && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
              {isUrdu ? "زیر التواء بینک چیکس (Pending Cheques)" : "Pending Cheques"}
            </h3>
            <Button size="sm" variant="primary" onClick={() => setShowChequeModal(true)}>
              <Plus className="h-3 w-3" />
              <span>{isUrdu ? "نیا چیک درج کریں" : "Record Cheque"}</span>
            </Button>
          </div>

          {data.pendingCheques.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-xl border border-[var(--line)] text-xs text-[var(--kkgs-slate)]">
              {isUrdu ? "کوئی زیر التواء چیک نہیں ہے۔" : "No pending cheques."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.pendingCheques.map((c) => (
                <div
                  key={c.id}
                  className="bg-white p-4 rounded-xl border border-[var(--line)] space-y-3 shadow-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm text-[var(--kkgs-pine)]">{c.partyName}</h4>
                      <p className="text-xs text-[var(--kkgs-slate)] font-mono">
                        {c.bankName} • #{c.chequeNumber}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-[11px] text-[var(--kkgs-slate)]">چیک رقم</p>
                      <p className="text-sm font-bold font-mono text-[var(--kkgs-pine)]">
                        {c.amountFormatted}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs p-2 bg-[var(--paper)] rounded-lg">
                    <span>کلیئرنس تاریخ: {c.clearanceDate}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        c.isApproaching
                          ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                          : "bg-[var(--paper)] text-[var(--kkgs-slate)]"
                      }`}
                    >
                      {c.daysUntilClearance} دن باقی
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal: Create Installment Plan */}
      <Dialog open={showPlanModal} onOpenChange={setShowPlanModal}>
        <DialogHeader>
          <DialogTitle>{isUrdu ? "نیا قسط پلان (Installment Plan)" : "New Installment Plan"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleCreatePlan} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">گاہک منتخب کریں</label>
            <select
              value={planPartyId}
              onChange={(e) => setPlanPartyId(e.target.value)}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
            >
              {parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (#{p.khataNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-semibold block mb-1">کل رقم (PKR)</label>
              <Input
                type="number"
                required
                value={planAmountPkr}
                onChange={(e) => setPlanAmountPkr(e.target.value)}
                placeholder="10000"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">پیشگی ادائیگی (Down payment)</label>
              <Input
                type="number"
                value={planDownPaymentPkr}
                onChange={(e) => setPlanDownPaymentPkr(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-semibold block mb-1">اقساط کی تعداد</label>
              <Input
                type="number"
                min={2}
                max={24}
                value={planCount}
                onChange={(e) => setPlanCount(parseInt(e.target.value) || 3)}
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">شروعاتی تاریخ</label>
              <Input
                type="date"
                value={planStartDate}
                onChange={(e) => setPlanStartDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowPlanModal(false)}>
              منسوخ
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isPending}>
              پلان محفوظ کریں
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal: Record Cheque */}
      <Dialog open={showChequeModal} onOpenChange={setShowChequeModal}>
        <DialogHeader>
          <DialogTitle>{isUrdu ? "چیک کا اندراج (Record Cheque)" : "Record Bank Cheque"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleCreateCheque} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">گاہک منتخب کریں</label>
            <select
              value={chequePartyId}
              onChange={(e) => setChequePartyId(e.target.value)}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
            >
              {parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (#{p.khataNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-semibold block mb-1">چیک نمبر</label>
              <Input
                type="text"
                required
                value={chequeNum}
                onChange={(e) => setChequeNum(e.target.value)}
                placeholder="CHQ-987654"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">بینک کا نام</label>
              <Input
                type="text"
                required
                value={chequeBank}
                onChange={(e) => setChequeBank(e.target.value)}
                placeholder="HBL / Meezan / Alfalah"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-semibold block mb-1">رقم (PKR)</label>
              <Input
                type="number"
                required
                value={chequeAmountPkr}
                onChange={(e) => setChequeAmountPkr(e.target.value)}
                placeholder="25000"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">کلیئرنس تاریخ</label>
              <Input
                type="date"
                value={chequeClearDate}
                onChange={(e) => setChequeClearDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowChequeModal(false)}>
              منسوخ
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isPending}>
              چیک محفوظ کریں
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
