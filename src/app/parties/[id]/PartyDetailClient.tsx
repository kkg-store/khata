"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  MapPin,
  Plus,
  AlertCircle,
  Trash2,
  Gift,
  AlertTriangle,
  Edit2,
  Archive,
  X,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import {
  createTransactionAction,
  softDeleteTransactionAction,
  applySettlementWaiverAction,
  writeOffBadDebtAction,
} from "@/app/actions/ledger";
import { resolveDisputeAction } from "@/app/actions/customer";
import { archivePartyAction } from "@/app/actions/parties";
import { ItemUnit, PaymentMethod, TransactionType } from "@/generated/prisma/enums";
import type { SerializedParty } from "@/app/actions/parties";
import { HisabChuktaStamp } from "@/components/motion/HisabChuktaStamp";

interface TransactionItem {
  id: string;
  type: TransactionType;
  amountPaisa: string;
  amountFormatted: string;
  consumedAdvancePaisa: string;
  consumedAdvanceFormatted: string | null;
  runningBalancePaisa: string;
  runningBalanceFormatted: string;
  quantityMilli: number | null;
  unit: ItemUnit | null;
  ratePaisa: string | null;
  rateFormatted: string | null;
  itemNote: string | null;
  attachmentUrl: string | null;
  paymentMethod: PaymentMethod;
  walletName: string | null;
  transactionDate: string;
  dueDate: string | null;
  harvestDueNote: string | null;
  disputed: boolean;
  disputeReason?: string | null;
  disputeStatus?: string | null;
  verifiedAt?: string | null;
  isWrittenOff: boolean;
  createdByName: string;
}

export function PartyDetailClient({
  party,
  initialTransactions,
  wallets,
}: {
  party: SerializedParty & {
    isOverLimit: boolean;
    availableCreditFormatted: string | null;
    advanceAvailableFormatted: string;
  };
  initialTransactions: TransactionItem[];
  wallets: { id: string; name: string; type: string }[];
}) {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionItem[]>(initialTransactions);
  const [isPending, startTransition] = useTransition();

  // Modals state
  const [activeModal, setActiveModal] = useState<
    "UDHAAR" | "PAYMENT" | "WAIVER" | "BAD_DEBT" | "DELETE_TX" | "DISPUTE_RESOLVE" | null
  >(null);
  const [disputeTxId, setDisputeTxId] = useState<string | null>(null);
  const [disputeNote, setDisputeNote] = useState("");
  const [disputeResolutionStatus, setDisputeResolutionStatus] = useState<"RESOLVED" | "REJECTED">("RESOLVED");

  // Form states
  const [amountPkr, setAmountPkr] = useState("");
  const [itemNote, setItemNote] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<ItemUnit | "">("");
  const [ratePkr, setRatePkr] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [walletAccountId, setWalletAccountId] = useState<string>(wallets[0]?.id ?? "");
  const [dueDate, setDueDate] = useState("");
  const [harvestDueNote, setHarvestDueNote] = useState("");

  // Approval / Owner PIN
  const [creditBreachAlert, setCreditBreachAlert] = useState<{
    breachAmountFormatted: string;
    creditLimitFormatted: string;
    message: string;
  } | null>(null);
  const [ownerPin, setOwnerPin] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Soft delete target
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState("");

  // Waiver / Bad debt
  const [waiverReason, setWaiverReason] = useState("حساب چکتا / رعایت (Discount)");
  const [badDebtReason, setBadDebtReason] = useState("");

  const isCustomer = party.type === "CUSTOMER";
  const isReceivable = party.status === "LENA_HAI";
  const isAdvance = party.status === "DENA_HAI";

  const closeModal = () => {
    setActiveModal(null);
    setAmountPkr("");
    setItemNote("");
    setQuantity("");
    setUnit("");
    setRatePkr("");
    setDueDate("");
    setHarvestDueNote("");
    setCreditBreachAlert(null);
    setOwnerPin("");
    setErrorMsg(null);
    setDeleteTargetId(null);
    setDeleteReason("");
  };

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const txType =
      activeModal === "UDHAAR"
        ? isCustomer
          ? TransactionType.UDHAAR_GIVEN
          : TransactionType.SUPPLIER_BILL
        : isCustomer
          ? TransactionType.PAYMENT_RECEIVED
          : TransactionType.SUPPLIER_PAYMENT;

    const quantityMilli = quantity ? Math.round(parseFloat(quantity) * 1000) : null;

    startTransition(async () => {
      try {
        const res = await createTransactionAction({
          partyId: party.id,
          type: txType,
          amountPkr,
          quantityMilli,
          unit: unit ? (unit as ItemUnit) : null,
          ratePkr: ratePkr || null,
          itemNote,
          paymentMethod,
          walletAccountId: walletAccountId || null,
          dueDate: dueDate || null,
          harvestDueNote: harvestDueNote || null,
          bypassCreditLimit: Boolean(creditBreachAlert),
          ownerPin: creditBreachAlert ? ownerPin : undefined,
        });

        if (res.requiresApproval) {
          setCreditBreachAlert({
            breachAmountFormatted: res.breachAmountFormatted,
            creditLimitFormatted: res.creditLimitFormatted,
            message: res.message,
          });
          return;
        }

        closeModal();
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to record transaction";
        setErrorMsg(msg);
      }
    });
  };

  const handleWaiverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await applySettlementWaiverAction({
          partyId: party.id,
          waiverPkr: amountPkr,
          reason: waiverReason,
        });
        closeModal();
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to apply waiver";
        setErrorMsg(msg);
      }
    });
  };

  const handleBadDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await writeOffBadDebtAction({
          partyId: party.id,
          amountPkr,
          reason: badDebtReason,
          ownerPin,
        });
        closeModal();
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to write off bad debt";
        setErrorMsg(msg);
      }
    });
  };

  const handleDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTargetId) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await softDeleteTransactionAction({
          transactionId: deleteTargetId,
          deleteReason,
        });
        setTransactions((prev) => prev.filter((t) => t.id !== deleteTargetId));
        closeModal();
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to delete transaction";
        setErrorMsg(msg);
      }
    });
  };

  const handleDisputeResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeTxId) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        await resolveDisputeAction({
          transactionId: disputeTxId,
          resolutionNote: disputeNote,
          status: disputeResolutionStatus,
        });
        setTransactions((prev) =>
          prev.map((t) =>
            t.id === disputeTxId
              ? {
                  ...t,
                  disputed: disputeResolutionStatus === "RESOLVED" ? false : t.disputed,
                  disputeStatus: disputeResolutionStatus,
                }
              : t
          )
        );
        closeModal();
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "اعتراض حل کرنے میں خرابی";
        setErrorMsg(msg);
      }
    });
  };

  const handleArchiveToggle = () => {
    const nextState = !party.isArchived;
    if (confirm(`کیا آپ واقعی اس کھاتے کو ${nextState ? "آرکائیو" : "بحال"} کرنا چاہتے ہیں؟`)) {
      startTransition(async () => {
        await archivePartyAction(party.id, nextState);
        router.refresh();
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/parties"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>تمام کھاتے</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/parties/${party.id}/edit`}
            className="min-h-9 px-3 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5 transition text-muted-foreground hover:text-foreground"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>ترمیم</span>
          </Link>
          <button
            type="button"
            onClick={handleArchiveToggle}
            className="min-h-9 px-3 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5 transition text-muted-foreground hover:text-foreground"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>{party.isArchived ? "بحال کریں" : "آرکائیو"}</span>
          </button>
        </div>
      </div>

      {/* Main Party Info Card */}
      <div className="p-4 sm:p-6 rounded-3xl border border-border bg-card shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                {party.khataNumber}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                {isCustomer ? "گاہک (Customer)" : "سپلائر (Supplier)"}
              </span>
              {party.isArchived && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  آرکائیو شدہ
                </span>
              )}
            </div>

            <h1 className="text-2xl font-black flex items-center gap-2">
              <span>{party.name}</span>
              {party.urduName && (
                <span className="text-lg font-urdu font-normal text-muted-foreground">
                  ({party.urduName})
                </span>
              )}
            </h1>

            {/* Contact & Address */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
              {party.phone && (
                <a
                  href={`tel:${party.phone}`}
                  className="flex items-center gap-1.5 hover:text-foreground transition font-medium"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{party.phone}</span>
                </a>
              )}
              {party.whatsappPhone && (
                <a
                  href={`https://wa.me/${party.whatsappPhone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-emerald-600 font-medium hover:text-emerald-700 transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              )}
              {party.address && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{party.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Running Balance Banner */}
          <div className="relative p-4 rounded-2xl bg-[var(--cream-100)] border border-[var(--sky-200)] sm:text-end shrink-0 min-w-48 overflow-hidden">
            {!isReceivable && !isAdvance && (
              <div className="mb-2 flex justify-center sm:justify-end">
                <HisabChuktaStamp
                  partyName={party.name}
                  amountPkr={party.formattedBalance}
                  colorScheme="green"
                />
              </div>
            )}
            <div className="text-xs text-[var(--slate-500)] font-semibold">موجودہ نیٹ بیلنس</div>
            <div
              className={`text-2xl sm:text-3xl font-black ${
                isReceivable
                  ? "text-[var(--rose-600)]"
                  : isAdvance
                    ? "text-[var(--green-700)]"
                    : "text-[var(--slate-600)]"
              }`}
            >
              {party.formattedBalance}
            </div>
            <div className="text-xs font-bold mt-1">
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] ${
                  isReceivable
                    ? "bg-[var(--rose-100)] text-[var(--rose-600)]"
                    : isAdvance
                      ? "bg-[var(--green-100)] text-[var(--green-700)]"
                      : "bg-[var(--sky-100)] text-[var(--slate-700)]"
                }`}
              >
                {party.statusUrdu}
              </span>
            </div>
          </div>
        </div>

        {/* Extra Info: Guarantor, Credit Limit, Harvest */}
        <div className="pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {party.creditLimitPaisa && (
            <div className="p-2.5 rounded-xl bg-muted/30 border border-border">
              <div className="text-muted-foreground">ادھار کی حد (Credit Limit)</div>
              <div className="font-bold text-sm mt-0.5">{party.availableCreditFormatted} دستیاب</div>
            </div>
          )}

          {party.guarantorName && (
            <div className="p-2.5 rounded-xl bg-muted/30 border border-border">
              <div className="text-muted-foreground">ضامن (Guarantor)</div>
              <div className="font-bold text-sm mt-0.5">
                {party.guarantorName} ({party.guarantorRelation || "ضامن"})
              </div>
              {party.guarantorPhone && (
                <div className="text-[11px] text-muted-foreground">{party.guarantorPhone}</div>
              )}
            </div>
          )}

          {party.harvestDueDate && (
            <div className="p-2.5 rounded-xl bg-muted/30 border border-border">
              <div className="text-muted-foreground">فصل ادائیگی (Harvest Due)</div>
              <div className="font-bold text-sm mt-0.5">
                {new Date(party.harvestDueDate).toLocaleDateString()}
              </div>
              {party.harvestDueNote && (
                <div className="text-[11px] text-muted-foreground">{party.harvestDueNote}</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Ledger Action Bar (Udhaar vs Payment) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => setActiveModal("UDHAAR")}
          className="min-h-14 p-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
        >
          <Plus className="h-5 w-5" />
          <span>{isCustomer ? "ادھار دیا (Udhaar)" : "مال خریدا (Bill)"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("PAYMENT")}
          className="min-h-14 p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
        >
          <Plus className="h-5 w-5" />
          <span>{isCustomer ? "رقم ملی (Received)" : "رقم ادا کی (Paid)"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("WAIVER")}
          className="min-h-14 p-3 rounded-2xl border border-border bg-card hover:bg-muted font-semibold text-xs flex items-center justify-center gap-2 active:scale-95 transition text-muted-foreground hover:text-foreground"
        >
          <Gift className="h-4 w-4 text-purple-600" />
          <span>معافی / رعایت (Chhoot)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("BAD_DEBT")}
          className="min-h-14 p-3 rounded-2xl border border-border bg-card hover:bg-muted font-semibold text-xs flex items-center justify-center gap-2 active:scale-95 transition text-red-600 hover:text-red-700"
        >
          <AlertTriangle className="h-4 w-4" />
          <span>رائٹ آف (Bad Debt)</span>
        </button>
      </div>

      {/* Transactions Ledger Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">کھاتہ کی تفصیل (Ledger Statement)</h2>
          <span className="text-xs text-muted-foreground">{transactions.length} اندراجات</span>
        </div>

        {transactions.length === 0 ? (
          <div className="py-12 text-center rounded-3xl border border-dashed border-border bg-card/50">
            <CreditCard className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
            <div className="font-bold text-sm">ابھی کوئی لین دین ریکارڈ نہیں ہوا</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              اوپر والے بٹن سے ادھار یا وصولی کا اندراج کریں
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => {
              const isDebit =
                tx.type === "UDHAAR_GIVEN" ||
                tx.type === "SUPPLIER_BILL" ||
                tx.type === "LATE_FEE";

              return (
                <div
                  key={tx.id}
                  className="p-3.5 sm:p-4 rounded-2xl border border-border bg-card shadow-2xs hover:border-[var(--kkgs-primary)]/30 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isDebit
                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        }`}
                      >
                        {tx.type === "UDHAAR_GIVEN"
                          ? "ادھار دیا"
                          : tx.type === "PAYMENT_RECEIVED"
                            ? "وصول ہوا"
                            : tx.type === "DISCOUNT_WAIVER"
                              ? "رعایت / معافی"
                              : tx.type === "BAD_DEBT_WRITEOFF"
                                ? "بیڈ ڈیٹ"
                                : tx.type === "SUPPLIER_BILL"
                                  ? "سپلائر بل"
                                  : "سپلائر ادائیگی"}
                      </span>

                      <span className="text-[11px] text-muted-foreground">
                        {new Date(tx.transactionDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>

                      {tx.walletName && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          {tx.walletName}
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-semibold truncate">
                      {tx.itemNote || "کوئی تفصیل نہیں"}
                      {tx.quantityMilli && tx.unit && (
                        <span className="text-xs text-muted-foreground ms-2">
                          ({tx.quantityMilli / 1000} {tx.unit} @ {tx.rateFormatted})
                        </span>
                      )}
                    </div>

                    {tx.consumedAdvanceFormatted && (
                      <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        پچھلا ایڈوانس {tx.consumedAdvanceFormatted} خودکار ایڈجسٹ ہوا
                      </div>
                    )}

                    {tx.disputed && (
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 mt-1">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span className="flex-1 font-medium">
                          اعتراض: {tx.disputeReason || "کسٹمر نے اس لین دین پر اعتراض کیا ہے"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setDisputeTxId(tx.id);
                            setDisputeNote("");
                            setDisputeResolutionStatus("RESOLVED");
                            setActiveModal("DISPUTE_RESOLVE");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px] hover:bg-amber-700 transition cursor-pointer"
                        >
                          حل کریں
                        </button>
                      </div>
                    )}

                    {tx.verifiedAt && (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>کسٹمر کی طرف سے تصدیق شدہ</span>
                      </div>
                    )}
                  </div>

                  {/* Amounts */}
                  <div className="text-end shrink-0 space-y-1">
                    <div
                      className={`text-base font-black ${
                        isDebit
                          ? "text-red-600 dark:text-red-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {isDebit ? "+" : "-"} {tx.amountFormatted}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      بقایا: <span className="font-mono font-bold">{tx.runningBalanceFormatted}</span>
                    </div>
                  </div>

                  {/* Soft Delete */}
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteTargetId(tx.id);
                      setActiveModal("DELETE_TX");
                    }}
                    title="اندراج خارج کریں (Delete)"
                    aria-label="اندراج خارج کریں (Delete entry)"
                    className="p-1.5 rounded-lg text-muted-foreground/60 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Transaction Modal (Udhaar / Payment) */}
      {(activeModal === "UDHAAR" || activeModal === "PAYMENT") && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base">
                  {activeModal === "UDHAAR"
                    ? isCustomer
                      ? "ادھار دیا (Give Udhaar)"
                      : "مال خریدا (Supplier Bill)"
                    : isCustomer
                      ? "رقم وصول ہوئی (Receive Payment)"
                      : "سپلائر ادائیگی (Supplier Payment)"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {party.name} ({party.khataNumber})
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="بند کریں (Close)"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {creditBreachAlert && (
              <div className="p-3.5 rounded-2xl bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 text-xs space-y-2 border border-amber-300 dark:border-amber-800">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>ادھار کی حد پار ہو گئی ہے! (Credit Limit Alert)</span>
                </div>
                <div>{creditBreachAlert.message}</div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    اوور رائیڈ کے لیے مالک پن (Owner PIN) درج کریں:
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={ownerPin}
                    onChange={(e) => setOwnerPin(e.target.value)}
                    placeholder="Owner PIN"
                    className="w-full min-h-10 px-3 rounded-xl border border-border bg-background text-sm font-mono text-center"
                  />
                </div>
              </div>
            )}

            <form onSubmit={handleTransactionSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  رقم (Amount in PKR) *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={amountPkr}
                  onChange={(e) => setAmountPkr(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full min-h-12 px-3 rounded-2xl border border-border bg-background text-lg font-bold font-mono focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>

              {/* Advance consumption callout */}
              {activeModal === "UDHAAR" && isAdvance && (
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs flex items-center gap-2 border border-emerald-200 dark:border-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    گاہک کا <strong>{party.advanceAvailableFormatted}</strong> ایڈوانس موجود ہے، یہ خود بخود استعمال ہو جائے گا!
                  </span>
                </div>
              )}

              {/* Item Note */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  تفصیل / سامان کا نام (Item Note)
                </label>
                <input
                  type="text"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="e.g. دودھ، چینی، گھی، صابن"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>

              {/* Units & Quantity (Optional for Udhaar) */}
              {activeModal === "UDHAAR" && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      مقدار (Qty)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="1.5"
                      className="w-full min-h-10 px-3 rounded-xl border border-border bg-background text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      یونٹ (Unit)
                    </label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value as ItemUnit)}
                      className="w-full min-h-10 px-2 rounded-xl border border-border bg-background text-xs"
                    >
                      <option value="">کوئی نہیں</option>
                      <option value="KG">کلو (KG)</option>
                      <option value="GRAM">گرام (Gram)</option>
                      <option value="LITER">لیٹر (Liter)</option>
                      <option value="PIECE">عدد (Piece)</option>
                      <option value="PACK">پیکٹ (Pack)</option>
                      <option value="BORI">بوری (Bori)</option>
                      <option value="DOZEN">درجن (Dozen)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      ریٹ (Rate PKR)
                    </label>
                    <input
                      type="text"
                      value={ratePkr}
                      onChange={(e) => setRatePkr(e.target.value)}
                      placeholder="120"
                      className="w-full min-h-10 px-3 rounded-xl border border-border bg-background text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Payment Methods (for Payment received / given) */}
              {activeModal === "PAYMENT" && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      طریقہ ادائیگی (Method)
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-medium"
                    >
                      <option value="CASH">نقد (Cash)</option>
                      <option value="EASYPAISA">EasyPaisa</option>
                      <option value="JAZZCASH">JazzCash</option>
                      <option value="BANK">Bank Transfer</option>
                      <option value="CHEQUE">چیک (Cheque)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      کھاتہ / والٹ (Wallet)
                    </label>
                    <select
                      value={walletAccountId}
                      onChange={(e) => setWalletAccountId(e.target.value)}
                      className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-medium"
                    >
                      {wallets.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name} ({w.type})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-11 px-4 rounded-xl border border-border text-xs font-semibold hover:bg-muted"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending || !amountPkr}
                  className="min-h-11 px-5 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold hover:opacity-95 disabled:opacity-50 transition"
                >
                  {isPending ? "محفوظ ہو رہا ہے..." : "محفوظ کریں (Save)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Waiver Modal */}
      {activeModal === "WAIVER" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base">معافی / رعایت (Discount Waiver)</div>
                <div className="text-xs text-muted-foreground">
                  حساب چکتا کرنے یا رعایت دینے کے لیے رقم درج کریں
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="بند کریں (Close)"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleWaiverSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  معاف شدہ رقم (Waiver Amount in PKR) *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={amountPkr}
                  onChange={(e) => setAmountPkr(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full min-h-12 px-3 rounded-2xl border border-border bg-background text-lg font-bold font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  وجہ / ریمارکس (Reason)
                </label>
                <input
                  type="text"
                  value={waiverReason}
                  onChange={(e) => setWaiverReason(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-11 px-4 rounded-xl border border-border text-xs font-semibold"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending || !amountPkr}
                  className="min-h-11 px-5 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-50 transition"
                >
                  {isPending ? "محفوظ ہو رہا ہے..." : "رعایت لاگو کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bad Debt Modal */}
      {activeModal === "BAD_DEBT" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base text-red-600">بیڈ ڈیٹ رائٹ آف (Write Off Bad Debt)</div>
                <div className="text-xs text-muted-foreground">
                  ناقابل وصول ادھار کو رائٹ آف کریں (کھاتہ بلاک ہو جائے گا)
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="بند کریں (Close)"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleBadDebtSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  رائٹ آف رقم (Amount in PKR) *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={amountPkr}
                  onChange={(e) => setAmountPkr(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full min-h-12 px-3 rounded-2xl border border-border bg-background text-lg font-bold font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  وجہ (Reason) *
                </label>
                <input
                  type="text"
                  required
                  value={badDebtReason}
                  onChange={(e) => setBadDebtReason(e.target.value)}
                  placeholder="شہر چھوڑ گیا / دیوالیہ"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  مالک پن (Owner PIN) *
                </label>
                <input
                  type="password"
                  required
                  maxLength={6}
                  value={ownerPin}
                  onChange={(e) => setOwnerPin(e.target.value)}
                  placeholder="PIN"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono text-center"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-11 px-4 rounded-xl border border-border text-xs font-semibold"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending || !amountPkr || !badDebtReason}
                  className="min-h-11 px-5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 transition"
                >
                  {isPending ? "کارروائی جاری ہے..." : "رائٹ آف کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Transaction Modal */}
      {activeModal === "DELETE_TX" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base text-red-600">اندراج خارج کریں (Soft Delete Entry)</div>
                <div className="text-xs text-muted-foreground">
                  اندراج خارج کرنے پر کھاتے کا بقایا خود بخود ایڈجسٹ ہو جائے گا
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="بند کریں (Close)"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleDeleteSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  خارج کرنے کی وجہ (Reason for Deletion) *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="غلط رقم درج ہو گئی تھی"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-11 px-4 rounded-xl border border-border text-xs font-semibold"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending || !deleteReason.trim()}
                  className="min-h-11 px-5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 transition"
                >
                  {isPending ? "خارج ہو رہا ہے..." : "خارج کریں (Delete)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute Resolution Modal */}
      {activeModal === "DISPUTE_RESOLVE" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base text-amber-600">اعتراض کا تصفیہ (Resolve Dispute)</div>
                <div className="text-xs text-muted-foreground">
                  کسٹمر کے اعتراض کا جائزہ لے کر فیصلہ محفوظ کریں
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="بند کریں (Close)"
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleDisputeResolveSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  فیصلہ کی نوعیت (Resolution Status) *
                </label>
                <select
                  value={disputeResolutionStatus}
                  onChange={(e) =>
                    setDisputeResolutionStatus(e.target.value as "RESOLVED" | "REJECTED")
                  }
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-semibold"
                >
                  <option value="RESOLVED">اعتراض حل شدہ / درست کر دیا گیا (Resolved)</option>
                  <option value="REJECTED">اعتراض مسترد / اندراج درست ہے (Rejected)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  تصفیہ نوٹ / وضاحت (Resolution Note) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={disputeNote}
                  onChange={(e) => setDisputeNote(e.target.value)}
                  placeholder="کسٹمر سے فون پر بات کر کے ریٹ درست کر دیا گیا..."
                  className="w-full p-3 rounded-xl border border-border bg-background text-xs leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-11 px-4 rounded-xl border border-border text-xs font-semibold"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={isPending || !disputeNote.trim()}
                  className="min-h-11 px-5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-50 transition"
                >
                  {isPending ? "محفوظ ہو رہا ہے..." : "تصفیہ محفوظ کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
