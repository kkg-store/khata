"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Wallet,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Send,
  Printer,
  ChevronDown,
  Search,
  Clock,
  Building,
  Smartphone,
  Info,
  X,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import {
  confirmCustomerTransactionAction,
  raiseCustomerDisputeAction,
  submitCustomerPaymentAction,
  createCustomerLinkRequestAction,
} from "@/app/actions/customer";
import { PaymentMethod } from "@/generated/prisma/enums";

export function CustomerClient({
  data,
}: {
  data: {
    unlinked: boolean;
    user: {
      id: string;
      name: string | null;
      phone: string | null;
      email: string;
    };
    pendingRequests?: Array<{
      id: string;
      shopName: string;
      phone: string;
      khataNumber: string | null;
      status: string;
      createdAt: string;
    }>;
    activeParty: {
      id: string;
      khataNumber: string;
      name: string;
      urduName: string | null;
      phone: string | null;
      balancePaisa: string;
      balanceFormatted: string;
      isOwed: boolean;
      isAdvance: boolean;
      trustScore: number;
      riskLevel: string;
      creditLimitFormatted: string | null;
      availableCreditFormatted: string | null;
      whatsappConsent: boolean;
      smsConsent: boolean;
    } | null;
    shop: {
      id: string;
      name: string;
      fullName: string;
      phone: string;
      tagline: string;
    } | null;
    linkedParties: Array<{
      id: string;
      shopId: string;
      shopName: string;
      khataNumber: string;
      name: string;
      balanceFormatted: string;
      isOwed: boolean;
    }>;
    transactions: Array<{
      id: string;
      type: string;
      amountFormatted: string;
      runningBalanceFormatted: string;
      quantityMilli: number | null;
      unit: string | null;
      ratePaisa: string | null;
      itemNote: string | null;
      paymentMethod: string;
      transactionDate: string;
      disputed: boolean;
      disputeReason: string | null;
      disputeStatus: string | null;
      verifiedAt: string | null;
    }>;
    paymentSubmissions: Array<{
      id: string;
      amountFormatted: string;
      paymentMethod: string;
      transactionRef: string | null;
      note: string | null;
      status: string;
      rejectionReason: string | null;
      createdAt: string;
    }>;
    paymentWallets: Array<{
      id: string;
      name: string;
      type: string;
      accountNumber: string | null;
    }>;
  };
}) {
  const [selectedPartyId, setSelectedPartyId] = useState(data.activeParty?.id ?? "");
  const [isPending, startTransition] = useTransition();

  // Search filter
  const [searchTerm, setSearchTerm] = useState("");

  // Pay Modal State
  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmountPkr, setPayAmountPkr] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>(PaymentMethod.EASYPAISA);
  const [payTrxRef, setPayTrxRef] = useState("");
  const [payNote, setPayNote] = useState("");
  const [paySuccessMsg, setPaySuccessMsg] = useState<string | null>(null);

  // Dispute Modal State
  const [disputeTxId, setDisputeTxId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");

  // Link Request Form State (for unlinked customers)
  const [linkPhone, setLinkPhone] = useState(data.user.phone ?? "");
  const [linkKhata, setLinkKhata] = useState("");
  const [linkSuccessMsg, setLinkSuccessMsg] = useState<string | null>(null);

  const [actionError, setActionError] = useState<string | null>(null);

  // Handle Confirm Transaction
  const handleConfirm = (txId: string) => {
    setActionError(null);
    startTransition(async () => {
      try {
        await confirmCustomerTransactionAction(txId);
      } catch (err: unknown) {
        setActionError(err instanceof Error ? err.message : "تصدیق میں خرابی");
      }
    });
  };

  // Handle Dispute Submit
  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeTxId || !disputeReason.trim()) return;
    setActionError(null);
    startTransition(async () => {
      try {
        await raiseCustomerDisputeAction({
          transactionId: disputeTxId,
          reason: disputeReason.trim(),
        });
        setDisputeTxId(null);
        setDisputeReason("");
      } catch (err: unknown) {
        setActionError(err instanceof Error ? err.message : "اعتراض درج کرنے میں خرابی");
      }
    });
  };

  // Handle Payment Submission
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.activeParty || !payAmountPkr.trim()) return;
    setActionError(null);
    startTransition(async () => {
      try {
        const res = await submitCustomerPaymentAction({
          partyId: data.activeParty!.id,
          amountPkr: payAmountPkr.trim(),
          paymentMethod: payMethod,
          transactionRef: payTrxRef.trim() || undefined,
          note: payNote.trim() || undefined,
        });
        setPaySuccessMsg(`ادائیگی کی اطلاع کامیابی سے بھیج دی گئی (${res.amountFormatted})۔ دکاندار کی تصدیق کے بعد بیلنس اپڈیٹ ہو جائے گا۔`);
        setPayAmountPkr("");
        setPayTrxRef("");
        setPayNote("");
        setShowPayModal(false);
      } catch (err: unknown) {
        setActionError(err instanceof Error ? err.message : "ادائیگی بھیجنے میں خرابی");
      }
    });
  };

  // Handle Link Request
  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkPhone.trim()) return;
    setActionError(null);
    startTransition(async () => {
      try {
        await createCustomerLinkRequestAction({
          phone: linkPhone.trim(),
          khataNumber: linkKhata.trim() || undefined,
        });
        setLinkSuccessMsg("کھاتہ جوڑنے کی درخواست بھیج دی گئی ہے۔ دکاندار کی منظوری کا انتظار کریں۔");
      } catch (err: unknown) {
        setActionError(err instanceof Error ? err.message : "درخواست بھیجنے میں خرابی");
      }
    });
  };

  // Filter transactions
  const filteredTransactions = data.transactions.filter((t) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      t.itemNote?.toLowerCase().includes(term) ||
      t.amountFormatted.includes(term) ||
      t.type.toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Multi-Khata Selector Bar */}
      {data.linkedParties.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs text-muted-foreground whitespace-nowrap">کھاتہ منتخب کریں:</span>
          {data.linkedParties.map((lp) => (
            <button
              key={lp.id}
              onClick={() => setSelectedPartyId(lp.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                lp.id === data.activeParty?.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border hover:bg-muted text-muted-foreground"
              }`}
            >
              {lp.shopName} (#{lp.khataNumber}) • {lp.balanceFormatted}
            </button>
          ))}
        </div>
      )}

      {/* Global Alerts */}
      {actionError && (
        <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="p-1 hover:bg-red-200/50 rounded-lg">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {paySuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{paySuccessMsg}</span>
        </div>
      )}

      {/* Unlinked State View */}
      {data.unlinked || !data.activeParty ? (
        <div className="p-6 rounded-3xl bg-card border border-border shadow-xs text-center space-y-6">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
            <Smartphone className="h-7 w-7" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground">
              خوش آمدید! اپنا کھاتہ جوڑیں (Link Your Khata)
            </h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              آپ کا آن لائن اکاؤنٹ بن چکا ہے لیکن ابھی دکان کے کھاتے سے منسلک نہیں ہے۔ اپنا فون نمبر درج کریں تاکہ دکاندار آپ کا کھاتہ جوڑ سکے۔
            </p>
          </div>

          {linkSuccessMsg ? (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              <span>{linkSuccessMsg}</span>
            </div>
          ) : (
            <form onSubmit={handleLinkSubmit} className="max-w-sm mx-auto space-y-3 text-right">
              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  موبائل نمبر (Mobile Phone):
                </label>
                <input
                  type="tel"
                  required
                  value={linkPhone}
                  onChange={(e) => setLinkPhone(e.target.value)}
                  placeholder="03001234567"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono text-center font-bold"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  کھاتہ نمبر (اگر معلوم ہو):
                </label>
                <input
                  type="text"
                  value={linkKhata}
                  onChange={(e) => setLinkKhata(e.target.value)}
                  placeholder="مثلاً 105"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm text-center"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full h-11 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition text-sm cursor-pointer shadow-sm"
              >
                {isPending ? "درخواست بھیجی جا رہی ہے..." : "کھاتہ جوڑنے کی درخواست بھیجیں"}
              </button>
            </form>
          )}

          {(data.pendingRequests?.length ?? 0) > 0 && (
            <div className="pt-6 border-t border-border text-xs text-muted-foreground space-y-2">
              <p className="font-bold text-foreground">زیرِ جائزہ درخواستیں:</p>
              {data.pendingRequests?.map((r) => (
                <div key={r.id} className="p-2.5 bg-muted/40 rounded-xl flex justify-between items-center">
                  <span>{r.shopName}</span>
                  <span className="font-mono">{r.phone}</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 font-bold">
                    {r.status === "PENDING" ? "زیرِ تصدیق" : r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Linked Active Khata View */
        <div className="space-y-6">
          {/* Shop Header Pill */}
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-primary" />
              <span className="font-bold text-foreground">{data.shop?.fullName}</span>
            </div>
            <div className="font-mono font-bold text-primary">
              کھاتہ #{data.activeParty.khataNumber}
            </div>
          </div>

          {/* Balance Hero Card */}
          <div
            className={`p-6 sm:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden transition ${
              data.activeParty.isOwed
                ? "bg-gradient-to-br from-amber-600 via-orange-600 to-red-600"
                : data.activeParty.isAdvance
                  ? "bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700"
                  : "bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900"
            }`}
          >
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/80">
                {data.activeParty.isOwed
                  ? "آپ کے ذمہ کل واجب الادا رقم (Amount You Owe)"
                  : data.activeParty.isAdvance
                    ? "آپ کی پیشگی جمع شدہ رقم (Your Advance Credit)"
                    : "آپ کا حساب بالکل بے باق ہے (All Clear - Zero Balance)"}
              </p>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
                {data.activeParty.balanceFormatted}
              </h1>
            </div>

            {/* Badges / Metrics Row */}
            <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
                <ShieldCheck className="h-4 w-4" />
                <span>اعتماد کا درجہ: {data.activeParty.trustScore}%</span>
              </div>

              {data.activeParty.creditLimitFormatted && (
                <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full backdrop-blur-xs">
                  <span>کریڈٹ حد: {data.activeParty.creditLimitFormatted}</span>
                </div>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowPayModal(true)}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-slate-900 font-bold text-sm shadow-md hover:bg-white/90 transition cursor-pointer"
              >
                <CreditCard className="h-4 w-4 text-emerald-600" />
                آن لائن ادائیگی درج کریں (Pay Now)
              </button>

              <Link
                href="/customer/statement"
                className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/20 text-white font-bold text-sm hover:bg-white/30 backdrop-blur-xs transition"
              >
                <Printer className="h-4 w-4" />
                کھاتہ اسٹیٹمنٹ پرنٹ کریں
              </Link>
            </div>
          </div>

          {/* Pending Payment Submissions banner */}
          {data.paymentSubmissions.some((s) => s.status === "PENDING") && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0" />
                <span>
                  آپ کی آن لائن ادائیگی کی اطلاع موصول ہو گئی ہے اور دکاندار کی تصدیق کی منتظر ہے۔
                </span>
              </div>
              <span className="font-bold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-800 text-[11px]">
                زیرِ جائزہ
              </span>
            </div>
          )}

          {/* Ledger History Section */}
          <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs space-y-4 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  تفصیلی کھاتہ و لین دین (Transaction Ledger)
                </h2>
                <p className="text-xs text-muted-foreground">
                  تمام خریداری اور جمع کروائی گئی رقوم کی تصدیق کریں
                </p>
              </div>

              {/* Search bar */}
              <div className="relative w-full sm:w-64">
                <Search className="h-4 w-4 text-muted-foreground absolute right-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="کھاتے میں تلاش کریں..."
                  className="w-full h-10 pr-9 pl-3 rounded-xl border border-border bg-background text-xs"
                />
              </div>
            </div>

            {/* Transactions List */}
            <div className="divide-y divide-border pt-2">
              {filteredTransactions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-xs">
                  کوئی لین دین درج نہیں ہے۔
                </div>
              ) : (
                filteredTransactions.map((tx) => {
                  const isUdhaar = tx.type === "UDHAAR_GIVEN";
                  const isPayment = tx.type === "PAYMENT_RECEIVED";

                  return (
                    <div
                      key={tx.id}
                      className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-muted/20 transition rounded-xl px-2"
                    >
                      {/* Left: Type, Details, Date */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              isUdhaar
                                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                                : isPayment
                                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                  : "bg-blue-500/10 text-blue-600"
                            }`}
                          >
                            {isUdhaar
                              ? "ادھار سامان لیا"
                              : isPayment
                                ? "رقم جمع کروائی"
                                : "مال واپسی"}
                          </span>

                          <span className="text-xs text-muted-foreground font-mono">
                            {new Date(tx.transactionDate).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>

                          {/* Verification status pill */}
                          {tx.verifiedAt ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3 w-3" />
                              تصدیق شدہ
                            </span>
                          ) : tx.disputed ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                              <AlertTriangle className="h-3 w-3" />
                              اعتراض زیرِ غور
                            </span>
                          ) : null}
                        </div>

                        {/* Item Note / Detail */}
                        {tx.itemNote && (
                          <p className="text-xs text-foreground font-medium">
                            {tx.itemNote}
                          </p>
                        )}
                      </div>

                      {/* Right: Amounts & Verification Buttons */}
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p
                            className={`text-base font-black font-mono ${
                              isUdhaar
                                ? "text-red-600 dark:text-red-400"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {isUdhaar ? `+ ${tx.amountFormatted}` : `- ${tx.amountFormatted}`}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            بقایا: {tx.runningBalanceFormatted}
                          </p>
                        </div>

                        {/* Action buttons (Confirm / Dispute) */}
                        {!tx.verifiedAt && !tx.disputed && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleConfirm(tx.id)}
                              disabled={isPending}
                              title="درست ہے (Confirm)"
                              className="px-2.5 py-1.5 rounded-xl border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold transition cursor-pointer"
                            >
                              ✓ درست
                            </button>
                            <button
                              onClick={() => setDisputeTxId(tx.id)}
                              disabled={isPending}
                              title="اعتراض درج کریں (Raise Dispute)"
                              className="px-2.5 py-1.5 rounded-xl border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-bold transition cursor-pointer"
                            >
                              اعتراض
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pay Modal */}
      {showPayModal && data.activeParty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 text-right">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-emerald-600" />
                آن لائن ادائیگی کی اطلاع دیں
              </h3>
              <button
                onClick={() => setShowPayModal(false)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Shop Wallet Account Info */}
            <div className="p-3 bg-muted/40 rounded-2xl border border-border space-y-2 text-xs">
              <p className="font-bold text-foreground">دکان کے ادائیگی اکاؤنٹس (KKGS Accounts):</p>
              {data.paymentWallets.map((w) => (
                <div key={w.id} className="flex justify-between items-center py-1 border-b border-border/50">
                  <span className="font-bold">{w.name} ({w.type}):</span>
                  <span className="font-mono font-bold text-primary" dir="ltr">
                    {w.accountNumber || data.shop?.phone}
                  </span>
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground pt-1">
                رقم اوپر دیے گئے نمبر پر ٹرانسفر کرنے کے بعد نیچے فارم پُر فرمائیں۔
              </p>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  ادا کردہ رقم (Amount in PKR):
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={payAmountPkr}
                  onChange={(e) => setPayAmountPkr(e.target.value)}
                  placeholder="مثلاً 1000"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-bold font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  ادائیگی کا ذریعہ (Payment Method):
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-semibold"
                >
                  <option value={PaymentMethod.EASYPAISA}>ایزی پیسہ (Easypaisa)</option>
                  <option value={PaymentMethod.JAZZCASH}>جاز کیش (JazzCash)</option>
                  <option value={PaymentMethod.BANK}>بینک ٹرانسفر (Bank / Raast)</option>
                  <option value={PaymentMethod.CASH}>کاؤنٹر پر نقد دی (Cash)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  ٹرانزیکشن ریفرنس / TRX ID:
                </label>
                <input
                  type="text"
                  value={payTrxRef}
                  onChange={(e) => setPayTrxRef(e.target.value)}
                  placeholder="مثلاً TID 1029384756"
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  اضافی نوٹ / نوٹ:
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="کوئی خاص وضاحت..."
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-border text-xs font-bold hover:bg-muted"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition shadow-sm"
                >
                  {isPending ? "ارسال ہو رہا ہے..." : "اطلاع بھیجیں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {disputeTxId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 text-right">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-bold text-base flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
                لین دین پر اعتراض درج کریں
              </h3>
              <button
                onClick={() => setDisputeTxId(null)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              اگر اس لین دین میں سامان، قیمت یا رقم کا کوئی غلط اندراج ہے تو وضاحت تحریر کریں۔ دکاندار جائزہ لے کر آپ سے رابطہ فرمائیں گے۔
            </p>

            <form onSubmit={handleDisputeSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  اعتراض کی وجہ (Dispute Reason):
                </label>
                <textarea
                  required
                  rows={3}
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="مثلاً یہ سامان میں نے نہیں لیا تھا / ریٹ 300 کی بجائے 340 لگا دیا گیا ہے..."
                  className="w-full p-3 rounded-xl border border-border bg-background text-xs leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDisputeTxId(null)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-muted"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 bg-amber-600 text-white text-xs font-bold rounded-xl hover:bg-amber-700 transition"
                >
                  {isPending ? "درج ہو رہا ہے..." : "اعتراض درج کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
