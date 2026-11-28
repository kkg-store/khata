"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Phone,
  MessageCircle,
  Users,
  GitMerge,
  ChevronRight,
  AlertCircle,
  X,
} from "lucide-react";
import type { SerializedParty } from "@/app/actions/parties";
import { createTransactionAction } from "@/app/actions/ledger";
import { TransactionType } from "@/generated/prisma/enums";
import { matchesSearchQuery } from "@/lib/ledger/fuzzy-search";

export function PartiesClient({
  initialParties,
  initialTotals,
  tags,
}: {
  initialParties: SerializedParty[];
  initialTotals: {
    totalReceivableFormatted: string;
    totalPayableFormatted: string;
  };
  tags: { id: string; name: string; color: string }[];
}) {
  const [parties, setParties] = useState<SerializedParty[]>(initialParties);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "CUSTOMER" | "SUPPLIER">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "LENA_HAI" | "DENA_HAI">("ALL");
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);

  // Quick Transaction Modal State
  const [modalParty, setModalParty] = useState<SerializedParty | null>(null);
  const [modalType, setModalType] = useState<TransactionType>(TransactionType.UDHAAR_GIVEN);
  const [amountPkr, setAmountPkr] = useState("");
  const [itemNote, setItemNote] = useState("");
  const [isPending, startTransition] = useTransition();
  const [modalError, setModalError] = useState<string | null>(null);
  const [creditBreachWarning, setCreditBreachWarning] = useState<{
    breachAmountFormatted: string;
    creditLimitFormatted: string;
    message: string;
  } | null>(null);
  const [ownerPin, setOwnerPin] = useState("");

  const filteredParties = parties.filter((p) => {
    if (typeFilter !== "ALL" && p.type !== typeFilter) return false;
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (selectedTagId && !p.tags.some((t) => t.id === selectedTagId)) return false;
    if (search.trim()) {
      return matchesSearchQuery(
        {
          khataNumber: p.khataNumber,
          name: p.name,
          urduName: p.urduName,
          phone: p.phone,
          romanSearchTokens: `${p.name} ${p.urduName ?? ""} ${p.khataNumber} ${p.phone ?? ""}`,
        },
        search
      );
    }
    return true;
  });

  const openQuickModal = (party: SerializedParty, type: TransactionType) => {
    setModalParty(party);
    setModalType(type);
    setAmountPkr("");
    setItemNote("");
    setModalError(null);
    setCreditBreachWarning(null);
    setOwnerPin("");
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalParty) return;
    setModalError(null);

    startTransition(async () => {
      try {
        const res = await createTransactionAction({
          partyId: modalParty.id,
          type: modalType,
          amountPkr,
          itemNote,
          bypassCreditLimit: Boolean(creditBreachWarning),
          ownerPin: creditBreachWarning ? ownerPin : undefined,
        });

        if (res.requiresApproval) {
          setCreditBreachWarning({
            breachAmountFormatted: res.breachAmountFormatted,
            creditLimitFormatted: res.creditLimitFormatted,
            message: res.message,
          });
          return;
        }

        // Update local party balance
        setParties((prev) =>
          prev.map((p) => {
            if (p.id === modalParty.id) {
              return {
                ...p,
                formattedBalance: res.newBalanceFormatted ?? p.formattedBalance,
              };
            }
            return p;
          })
        );

        setModalParty(null);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to record transaction";
        setModalError(msg);
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Top Ledger Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl border border-red-200 dark:border-red-950 bg-red-50/60 dark:bg-red-950/20">
          <div className="flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-400">
            <ArrowDownLeft className="h-4 w-4" />
            <span>کل لینے ہیں (Receivable)</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-black text-red-600 dark:text-red-400">
            {initialTotals.totalReceivableFormatted}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">گاہکوں کے ذمے ادھار</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/60 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <ArrowUpRight className="h-4 w-4" />
            <span>کل دینے ہیں (Payable)</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {initialTotals.totalPayableFormatted}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">سپلائر یا گاہک ایڈوانس</div>
        </div>
      </div>

      {/* Header Controls & Quick Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Link
            href="/parties/new"
            className="min-h-11 px-4 rounded-xl bg-[var(--kkgs-primary)] text-white text-sm font-bold flex items-center gap-2 shadow-sm hover:opacity-95 active:scale-95 transition"
          >
            <Plus className="h-4 w-4" />
            <span>نیا کھاتہ کھولیں</span>
          </Link>
          <Link
            href="/parties/merge"
            className="min-h-11 px-3 rounded-xl border border-border text-sm font-medium flex items-center gap-1.5 hover:bg-muted active:scale-95 transition text-muted-foreground"
            title="ڈپلیکیٹ کھاتے ضم کریں"
          >
            <GitMerge className="h-4 w-4" />
            <span className="hidden sm:inline">ضم کھاتہ</span>
          </Link>
        </div>

        {/* Count Pill */}
        <div className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted">
          <Users className="h-3.5 w-3.5" />
          <span>{filteredParties.length} کھاتے</span>
        </div>
      </div>

      {/* Search Bar with Urdu & Roman Transliteration Support */}
      <div className="relative">
        <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="تلاش کریں... نام، فون یا کھاتہ نمبر (e.g. KKGS-1001 / Ahmed / احمد)"
          className="w-full min-h-12 ps-10 pe-10 rounded-2xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-primary)] transition"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => {
            setTypeFilter("ALL");
            setStatusFilter("ALL");
          }}
          className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
            typeFilter === "ALL" && statusFilter === "ALL"
              ? "bg-foreground text-background"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          تمام کھاتے
        </button>
        <button
          type="button"
          onClick={() => {
            setTypeFilter("CUSTOMER");
            setStatusFilter("ALL");
          }}
          className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
            typeFilter === "CUSTOMER" && statusFilter === "ALL"
              ? "bg-[var(--kkgs-primary)] text-white"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          گاہک (Customers)
        </button>
        <button
          type="button"
          onClick={() => {
            setTypeFilter("SUPPLIER");
            setStatusFilter("ALL");
          }}
          className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
            typeFilter === "SUPPLIER"
              ? "bg-[var(--kkgs-accent)] text-white"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          سپلائرز (Suppliers)
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter("LENA_HAI")}
          className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
            statusFilter === "LENA_HAI"
              ? "bg-red-600 text-white"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          لینے ہیں (بقایا)
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter("DENA_HAI")}
          className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition ${
            statusFilter === "DENA_HAI"
              ? "bg-emerald-600 text-white"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          دینے ہیں / پیشگی
        </button>

        {tags.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTagId(selectedTagId === t.id ? null : t.id)}
            className={`min-h-9 px-3 rounded-xl font-medium whitespace-nowrap transition border ${
              selectedTagId === t.id
                ? "bg-muted font-bold text-foreground border-foreground"
                : "border-transparent bg-muted/60 text-muted-foreground hover:text-foreground"
            }`}
          >
            #{t.name}
          </button>
        ))}
      </div>

      {/* Party Cards List */}
      <div className="space-y-2.5">
        {filteredParties.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-border bg-card/50">
            <Users className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
            <div className="font-bold text-sm">کوئی کھاتہ نہیں ملا</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              نئے گاہک یا سپلائر کا کھاتہ کھولنے کے لیے اوپر والے بٹن پر کلک کریں۔
            </div>
            <Link
              href="/parties/new"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>نیا کھاتہ کھولیں</span>
            </Link>
          </div>
        ) : (
          filteredParties.map((p) => {
            const isReceivable = p.status === "LENA_HAI";
            const isAdvance = p.status === "DENA_HAI";

            return (
              <div
                key={p.id}
                className="p-3.5 sm:p-4 rounded-2xl border border-border bg-card shadow-xs hover:border-[var(--kkgs-primary)]/40 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                        {p.khataNumber}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                        {p.type === "CUSTOMER" ? "گاہک" : "سپلائر"}
                      </span>
                      {p.tags.map((t) => (
                        <span
                          key={t.id}
                          className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
                          style={{ backgroundColor: `${t.color}15`, color: t.color }}
                        >
                          #{t.name}
                        </span>
                      ))}
                    </div>

                    <Link href={`/parties/${p.id}`} className="group block mt-1.5">
                      <div className="font-bold text-base group-hover:text-[var(--kkgs-primary)] transition flex items-center gap-1.5">
                        <span>{p.name}</span>
                        {p.urduName && (
                          <span className="text-sm font-urdu font-normal text-muted-foreground">
                            ({p.urduName})
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition text-[var(--kkgs-primary)]" />
                      </div>
                    </Link>

                    {p.phone && (
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <a
                          href={`tel:${p.phone}`}
                          className="flex items-center gap-1 hover:text-foreground transition"
                        >
                          <Phone className="h-3 w-3" />
                          <span>{p.phone}</span>
                        </a>
                        <a
                          href={`https://wa.me/${p.whatsappPhone || p.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 transition"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Balance Display */}
                  <div className="text-end shrink-0">
                    <div
                      className={`text-lg sm:text-xl font-black ${
                        isReceivable
                          ? "text-red-600 dark:text-red-400"
                          : isAdvance
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                      }`}
                    >
                      {p.formattedBalance}
                    </div>
                    <div className="text-[11px] font-semibold mt-0.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          isReceivable
                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                            : isAdvance
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {p.statusUrdu}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openQuickModal(
                          p,
                          p.type === "CUSTOMER"
                            ? TransactionType.UDHAAR_GIVEN
                            : TransactionType.SUPPLIER_BILL
                        )
                      }
                      className="min-h-9 px-3 rounded-xl bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border border-red-200 dark:border-red-900 text-xs font-bold flex items-center gap-1.5 hover:bg-red-100 dark:hover:bg-red-900/60 active:scale-95 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{p.type === "CUSTOMER" ? "+ ادھار دیا" : "+ مال آیا (بل)"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openQuickModal(
                          p,
                          p.type === "CUSTOMER"
                            ? TransactionType.PAYMENT_RECEIVED
                            : TransactionType.SUPPLIER_PAYMENT
                        )
                      }
                      className="min-h-9 px-3 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 active:scale-95 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{p.type === "CUSTOMER" ? "+ وصول ہوا" : "+ رقم ادا کی"}</span>
                    </button>
                  </div>

                  <Link
                    href={`/parties/${p.id}`}
                    className="min-h-9 px-3 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1 transition"
                  >
                    <span>تفصیل کھاتہ</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Entry Modal */}
      {modalParty && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <div className="font-bold text-base">
                  {modalType === TransactionType.UDHAAR_GIVEN
                    ? "ادھار دیا (Give Udhaar)"
                    : modalType === TransactionType.PAYMENT_RECEIVED
                      ? "رقم وصول ہوئی (Payment Received)"
                      : modalType === TransactionType.SUPPLIER_BILL
                        ? "سپلائر بل (Supplier Bill)"
                        : "سپلائر ادائیگی (Supplier Payment)"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {modalParty.name} ({modalParty.khataNumber})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalParty(null)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {creditBreachWarning && (
              <div className="p-3 rounded-xl bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 text-xs space-y-2 border border-amber-300 dark:border-amber-800">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>کریڈٹ لمیٹ کا انتباہ (Credit Limit Alert)</span>
                </div>
                <div>{creditBreachWarning.message}</div>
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

            <form onSubmit={handleQuickSubmit} className="space-y-3.5">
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

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  تفصیل / چیز کا نام (Item Note / Description)
                </label>
                <input
                  type="text"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="e.g. چینی 2 کلو، دال ماش"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalParty(null)}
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
    </div>
  );
}
