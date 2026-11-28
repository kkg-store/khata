"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Bell,
  MessageCircle,
  Clock,
  Plus,
  CheckCircle2,
  Moon,
  X,
} from "lucide-react";
import {
  snoozeReminderAction,
  createInstallmentPlanAction,
  recordInstallmentPaymentAction,
  createChequeAction,
  updateChequeStatusAction,
} from "@/app/actions/reminders";
import { PaymentMethod } from "@/generated/prisma/enums";

export function RemindersClient({
  data,
  parties,
  wallets,
}: {
  data: {
    queue: Array<{
      partyId: string;
      khataNumber: string;
      name: string;
      urduName: string | null;
      phone: string | null;
      balanceFormatted: string;
      daysOverdue: number;
      stage: string;
      messageText: string;
      whatsappUrl: string | null;
    }>;
    totalOverdueCount: number;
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
    channelConfig: {
      globalShopEnabled: boolean;
      readyToSendQueueEnabled: boolean;
    };
  };
  parties: Array<{ id: string; name: string; khataNumber: string }>;
  wallets: Array<{ id: string; name: string; type: string }>;
}) {
  const [activeTab, setActiveTab] = useState<"QUEUE" | "INSTALLMENTS" | "CHEQUES" | "SETTINGS">("QUEUE");
  const [isPending, startTransition] = useTransition();

  // Installment Modal
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planPartyId, setPlanPartyId] = useState(parties[0]?.id ?? "");
  const [planAmountPkr, setPlanAmountPkr] = useState("");
  const [planDownPaymentPkr, setPlanDownPaymentPkr] = useState("");
  const [planCount, setPlanCount] = useState(3);
  const [planStartDate, setPlanStartDate] = useState(new Date().toISOString().slice(0, 10));

  // Record Installment Payment Modal
  const [payInstallmentId, setPayInstallmentId] = useState<string | null>(null);
  const [installmentPayAmount, setInstallmentPayAmount] = useState("");
  const [installmentPayMethod, setInstallmentPayMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [installmentPayWallet, setInstallmentPayWallet] = useState(wallets[0]?.id ?? "");

  // Cheque Modal
  const [showChequeModal, setShowChequeModal] = useState(false);
  const [chequePartyId, setChequePartyId] = useState(parties[0]?.id ?? "");
  const [chequeNum, setChequeNum] = useState("");
  const [chequeBank, setChequeBank] = useState("");
  const [chequeAmountPkr, setChequeAmountPkr] = useState("");
  const [chequeClearDate, setChequeClearDate] = useState("");

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Snooze
  const handleSnooze = (partyId: string) => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await snoozeReminderAction({ partyId, days: 7 });
        setFeedbackMsg("یاد دہانی 7 دن کے لیے موخر (Snooze) کر دی گئی ہے۔");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "موخر کرنے میں خرابی");
      }
    });
  };

  // Submit Installment Plan
  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planPartyId || !planAmountPkr) return;
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await createInstallmentPlanAction({
          partyId: planPartyId,
          totalAmountPkr: planAmountPkr,
          downPaymentPkr: planDownPaymentPkr || undefined,
          installmentCount: planCount,
          startDate: planStartDate,
        });
        setFeedbackMsg("قسط وار پلان کامیابی سے تشکیل دے دیا گیا ہے۔");
        setShowPlanModal(false);
        setPlanAmountPkr("");
        setPlanDownPaymentPkr("");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "پلان بنانے میں خرابی");
      }
    });
  };

  // Pay Installment
  const handlePayInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInstallmentId || !installmentPayAmount) return;
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await recordInstallmentPaymentAction({
          installmentId: payInstallmentId,
          amountPkr: installmentPayAmount,
          paymentMethod: installmentPayMethod,
          walletAccountId: installmentPayWallet || undefined,
        });
        setFeedbackMsg("قسط کی ادائیگی کامیابی سے ریکارڈ ہو گئی۔");
        setPayInstallmentId(null);
        setInstallmentPayAmount("");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "قسط کی ادائیگی میں خرابی");
      }
    });
  };

  // Create Cheque
  const handleCreateCheque = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chequePartyId || !chequeNum || !chequeAmountPkr) return;
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await createChequeAction({
          partyId: chequePartyId,
          chequeNumber: chequeNum,
          bankName: chequeBank,
          amountPkr: chequeAmountPkr,
          clearanceDate: chequeClearDate,
        });
        setFeedbackMsg("چیک ریکارڈ کامیابی سے درج ہو گیا۔");
        setShowChequeModal(false);
        setChequeNum("");
        setChequeBank("");
        setChequeAmountPkr("");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "چیک کے اندراج میں خرابی");
      }
    });
  };

  // Clear or Bounce Cheque
  const handleUpdateCheque = (chequeId: string, status: "CLEARED" | "BOUNCED") => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await updateChequeStatusAction({
          chequeId,
          status,
          walletAccountId: status === "CLEARED" ? wallets[0]?.id : undefined,
          bouncedReason: status === "BOUNCED" ? "بینک میں عدم فنڈز (Insufficient funds)" : undefined,
        });
        setFeedbackMsg(
          status === "CLEARED" ? "چیک کلیئر ہو گیا اور کھاتے میں رقم جمع ہو گئی۔" : "چیک باؤنس درج ہو گیا۔"
        );
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "چیک اپڈیٹ کرنے میں خرابی");
      }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
            <Bell className="h-6 w-6 text-primary" />
            خودکار یاد دہانی اور اقساط انجن (Reminder & Installment Engine)
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            واٹس ایپ 1-ٹیپ تقاضا، آسان اقساط، چیک ٹریکنگ اور اوقاتِ نماز تحفظ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPlanModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-primary text-primary-foreground font-bold rounded-xl text-xs hover:bg-primary/90 transition shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            نیا قسط پلان (Installment)
          </button>
          <button
            onClick={() => setShowChequeModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-border bg-card hover:bg-muted font-bold rounded-xl text-xs transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            چیک درج کریں (Cheque)
          </button>
        </div>
      </div>

      {/* Global Alerts */}
      {errorMsg && (
        <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 text-red-700 dark:text-red-300 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {feedbackMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("QUEUE")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "QUEUE"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          واٹس ایپ تقاضا قطار ({data.queue.length})
        </button>
        <button
          onClick={() => setActiveTab("INSTALLMENTS")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "INSTALLMENTS"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          اقساط پلانز ({data.activeInstallmentPlans.length})
        </button>
        <button
          onClick={() => setActiveTab("CHEQUES")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "CHEQUES"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          چیک ٹریکنگ ({data.pendingCheques.length})
        </button>
        <button
          onClick={() => setActiveTab("SETTINGS")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "SETTINGS"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          اوقات و قواعد (Quiet Hours)
        </button>
      </div>

      {/* TAB 1: Ready WhatsApp Queue */}
      {activeTab === "QUEUE" && (
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
            <div>
              <h2 className="text-sm font-bold">1-ٹیپ واٹس ایپ تقاضا کی قطار (Ready-to-Send Queue)</h2>
              <p className="text-[11px] text-muted-foreground">
                کسٹمر کے دن کی میعاد کے مطابق شائستہ یا تاکیدی پیغام تیار ہے
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
              {data.queue.length} واجب الادا کھاتے
            </span>
          </div>

          <div className="divide-y divide-border">
            {data.queue.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-xs">
                ماشاءاللہ، تمام ادھار وقت پر ادا ہو رہے ہیں۔ قطار خالی ہے۔
              </div>
            ) : (
              data.queue.map((item) => (
                <div
                  key={item.partyId}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/20 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        #{item.khataNumber}
                      </span>
                      <Link
                        href={`/parties/${item.partyId}`}
                        className="font-bold text-sm text-foreground hover:text-primary transition"
                      >
                        {item.urduName || item.name}
                      </Link>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.stage === "FINAL"
                            ? "bg-red-500/10 text-red-600"
                            : item.stage === "FIRM"
                              ? "bg-orange-500/10 text-orange-600"
                              : item.stage === "POLITE"
                                ? "bg-amber-500/10 text-amber-600"
                                : "bg-emerald-500/10 text-emerald-600"
                        }`}
                      >
                        {item.daysOverdue} دن پرانا •{" "}
                        {item.stage === "FINAL"
                          ? "حتمی نوٹس"
                          : item.stage === "FIRM"
                            ? "تاکیدی"
                            : item.stage === "POLITE"
                              ? "معمول"
                              : "شائستہ"}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground font-mono" dir="ltr">
                      {item.phone || "بغیر فون نمبر"}
                    </p>

                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl italic line-clamp-1 bg-muted/40 px-2 py-1 rounded-lg">
                      &ldquo;{item.messageText}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-muted-foreground">کل بقایا</p>
                      <p className="text-base font-black text-red-600 dark:text-red-400 font-mono">
                        {item.balanceFormatted}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSnooze(item.partyId)}
                        disabled={isPending}
                        title="7 دن موخر کریں (Snooze 7 Days)"
                        className="p-2.5 rounded-xl border border-border hover:bg-muted text-muted-foreground text-xs font-bold transition cursor-pointer"
                      >
                        <Clock className="h-4 w-4" />
                      </button>

                      {item.whatsappUrl ? (
                        <a
                          href={item.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition"
                        >
                          <MessageCircle className="h-4 w-4" />
                          واٹس ایپ تقاضا
                        </a>
                      ) : (
                        <button
                          disabled
                          className="px-3 py-2 rounded-xl bg-muted text-muted-foreground text-xs font-semibold"
                        >
                          نمبر نہیں ہے
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Installment Plans */}
      {activeTab === "INSTALLMENTS" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.activeInstallmentPlans.length === 0 ? (
              <div className="col-span-2 p-8 text-center rounded-3xl border border-dashed border-border text-xs text-muted-foreground bg-card">
                کوئی فعال قسط پلان موجود نہیں ہے۔ اوپر والے بٹن سے نیا پلان بنائیں!
              </div>
            ) : (
              data.activeInstallmentPlans.map((plan) => {
                const progressPct = Math.round(
                  (plan.paidInstallments / plan.installmentCount) * 100
                );

                return (
                  <div
                    key={plan.id}
                    className="p-5 rounded-3xl border border-border bg-card shadow-xs space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-muted-foreground">
                            #{plan.partyKhata}
                          </span>
                          <h3 className="font-bold text-base text-foreground">{plan.partyName}</h3>
                        </div>
                        {plan.partyPhone && (
                          <p className="text-xs text-muted-foreground font-mono" dir="ltr">
                            {plan.partyPhone}
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-muted-foreground block">باقی ماندہ رقم</span>
                        <span className="font-mono font-black text-base text-primary">
                          {plan.remainingFormatted}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-muted-foreground">
                        <span>
                          ادائیگی کی پیش رفت: {plan.paidInstallments} از {plan.installmentCount} اقساط
                        </span>
                        <span>{progressPct}%</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Installments List */}
                    <div className="space-y-1.5 pt-2 border-t border-border/60">
                      {plan.installments.map((inst) => (
                        <div
                          key={inst.id}
                          className="p-2 rounded-xl bg-muted/30 border border-border flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-bold">قسط #{inst.sequenceNumber}</span>
                            <span className="text-muted-foreground font-mono text-[11px]">
                              میعاد: {inst.dueDate}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold">{inst.amountFormatted}</span>
                            {inst.status === "PAID" ? (
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                                ادا شدہ
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setPayInstallmentId(inst.id);
                                  setInstallmentPayAmount("");
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 transition cursor-pointer"
                              >
                                وصول کریں
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Cheque Tracking */}
      {activeTab === "CHEQUES" && (
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
            <div>
              <h2 className="text-sm font-bold">زیرِ التواء چیکس (Pending Cheques)</h2>
              <p className="text-[11px] text-muted-foreground">
                پوسٹ ڈیٹڈ چیکس اور کلیئرنس کی تاریخوں کا باقاعدہ حساب
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
              {data.pendingCheques.length} چیکس
            </span>
          </div>

          <div className="divide-y divide-border">
            {data.pendingCheques.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-xs">
                کوئی زیرِ التواء چیک موجود نہیں ہے۔
              </div>
            ) : (
              data.pendingCheques.map((c) => (
                <div
                  key={c.id}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/20 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        #{c.partyKhata}
                      </span>
                      <span className="font-bold text-sm text-foreground">{c.partyName}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                        {c.bankName}
                      </span>
                      {c.isApproaching && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 animate-pulse">
                          کلیئرنس قریب ہے ({c.daysUntilClearance} دن)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground font-mono">
                      چیک نمبر: {c.chequeNumber} • کلیئرنس تاریخ: {c.clearanceDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="font-mono font-black text-base text-foreground">
                      {c.amountFormatted}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpdateCheque(c.id, "CLEARED")}
                        disabled={isPending}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition cursor-pointer"
                      >
                        کلیئر ہو گیا
                      </button>
                      <button
                        onClick={() => handleUpdateCheque(c.id, "BOUNCED")}
                        disabled={isPending}
                        className="px-3 py-1.5 rounded-xl border border-red-500/40 text-red-600 font-bold text-xs hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                      >
                        باؤنس
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Quiet Hours & Rules */}
      {activeTab === "SETTINGS" && (
        <div className="bg-card border border-border rounded-3xl p-6 shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Moon className="h-5 w-5 text-indigo-600" />
              اوقاتِ خاموشی اور اسلامی نماز تحفظ (Quiet Hours Protection)
            </h2>
            <p className="text-xs text-muted-foreground">
              سسٹم خودکار طور پر رات کے اوقات اور نماز کے وقفوں میں نوٹیفیکیشنز کو روکتا ہے
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-muted/30 border border-border space-y-2">
              <div className="flex items-center gap-2 font-bold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                رات کے اوقات میں خاموشی (9 PM - 9 AM)
              </div>
              <p className="text-muted-foreground leading-relaxed">
                رات 9 بجے سے صبح 9 بجے تک کسی بھی کسٹمر کو نوٹیفیکیشن ارسال نہیں کیا جاتا تاکہ گاہک کی نیند میں خلل نہ پڑے۔
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-muted/30 border border-border space-y-2">
              <div className="flex items-center gap-2 font-bold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                پنج وقتہ نماز اور جمعہ مبارک کا وقفہ
              </div>
              <p className="text-muted-foreground leading-relaxed">
                فجر، ظہر، عصر، مغرب، عشاء کے اوقات اور جمعۃ المبارک کے دوران پیغامات کی ترسیل عارضی طور پر موخر کی جاتی ہے۔
              </p>
            </div>
          </div>
        </div>
      )}

      {/* New Installment Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-right">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-base">نیا قسط پلان بنائیں (New Installment Plan)</h3>
              <button onClick={() => setShowPlanModal(false)} className="p-1 rounded-lg text-muted-foreground hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">کسٹمر کا انتخاب:</label>
                <select
                  value={planPartyId}
                  onChange={(e) => setPlanPartyId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-semibold"
                >
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (#{p.khataNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">کل رقم (Total PKR):</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={planAmountPkr}
                  onChange={(e) => setPlanAmountPkr(e.target.value)}
                  placeholder="مثلاً 30000"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">پیشگی ادائیگی / ڈاؤن پیمنٹ (اختیاری):</label>
                <input
                  type="number"
                  min={0}
                  value={planDownPaymentPkr}
                  onChange={(e) => setPlanDownPaymentPkr(e.target.value)}
                  placeholder="مثلاً 5000"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">اقساط کی تعداد:</label>
                  <select
                    value={planCount}
                    onChange={(e) => setPlanCount(parseInt(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-bold"
                  >
                    <option value={2}>2 ماہ (2 Months)</option>
                    <option value={3}>3 ماہ (3 Months)</option>
                    <option value={6}>6 ماہ (6 Months)</option>
                    <option value={12}>12 ماہ (1 Year)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">شروع ہونے کی تاریخ:</label>
                  <input
                    type="date"
                    value={planStartDate}
                    onChange={(e) => setPlanStartDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold"
                >
                  منسوخ
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90"
                >
                  {isPending ? "پلان بن رہا ہے..." : "پلان محفوظ کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Installment Modal */}
      {payInstallmentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-right">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-base">قسط کی رقم وصول کریں</h3>
              <button onClick={() => setPayInstallmentId(null)} className="p-1 rounded-lg text-muted-foreground hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePayInstallment} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">وصول شدہ رقم (PKR):</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={installmentPayAmount}
                  onChange={(e) => setInstallmentPayAmount(e.target.value)}
                  placeholder="مثلاً 5000"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">طریقہ ادائیگی:</label>
                <select
                  value={installmentPayMethod}
                  onChange={(e) => setInstallmentPayMethod(e.target.value as PaymentMethod)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm"
                >
                  <option value={PaymentMethod.CASH}>نقد (Cash)</option>
                  <option value={PaymentMethod.EASYPAISA}>ایزی پیسہ (Easypaisa)</option>
                  <option value={PaymentMethod.JAZZCASH}>جاز کیش (Jazzcash)</option>
                  <option value={PaymentMethod.BANK}>بینک (Bank)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">کھاتہ / والٹ:</label>
                <select
                  value={installmentPayWallet}
                  onChange={(e) => setInstallmentPayWallet(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayInstallmentId(null)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold"
                >
                  منسوخ
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700"
                >
                  {isPending ? "محفوظ ہو رہا ہے..." : "وصولی درج کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Cheque Modal */}
      {showChequeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-right">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-base">نیا چیک درج کریں (Record Cheque)</h3>
              <button onClick={() => setShowChequeModal(false)} className="p-1 rounded-lg text-muted-foreground hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCheque} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">گاہک کا انتخاب:</label>
                <select
                  value={chequePartyId}
                  onChange={(e) => setChequePartyId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-semibold"
                >
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (#{p.khataNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">چیک نمبر:</label>
                  <input
                    type="text"
                    required
                    value={chequeNum}
                    onChange={(e) => setChequeNum(e.target.value)}
                    placeholder="مثلاً CHQ-981240"
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">بینک کا نام:</label>
                  <input
                    type="text"
                    required
                    value={chequeBank}
                    onChange={(e) => setChequeBank(e.target.value)}
                    placeholder="مثلاً HBL / Meezan"
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">چیک کی رقم (PKR):</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={chequeAmountPkr}
                  onChange={(e) => setChequeAmountPkr(e.target.value)}
                  placeholder="مثلاً 50000"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">کلیئرنس کی تاریخ:</label>
                <input
                  type="date"
                  required
                  value={chequeClearDate}
                  onChange={(e) => setChequeClearDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChequeModal(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold"
                >
                  منسوخ
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90"
                >
                  {isPending ? "درج ہو رہا ہے..." : "چیک محفوظ کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
