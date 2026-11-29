"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Store,
  BookOpen,
  ArrowLeftRight,
  Plus,
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  Settings,
  ChevronRight,
  Printer,
  Sparkles,
  Receipt,
  Scan,
  ShieldCheck,
} from "lucide-react";
import { NumberTicker } from "@/components/motion/NumberTicker";
import { CashFlowVisualizer } from "@/components/motion/CashFlowVisualizer";
import { ReceiptTearModal } from "@/components/motion/ReceiptTearModal";
import { HisabChuktaStamp } from "@/components/motion/HisabChuktaStamp";
import { FloatingQuickActions } from "@/components/layout/FloatingQuickActions";
import { fadeUpVariant, staggerContainerVariant } from "@/lib/motion/config";

interface DashboardClientProps {
  branding: {
    name: string;
    fullName: string;
    phone: string | null;
    tagline: string | null;
  };
  partiesData: {
    totals: {
      totalReceivableFormatted: string;
      totalPayableFormatted: string;
      totalReceivablePaisa: string;
      totalPayablePaisa: string;
    };
    totalCount: number;
  };
  txData: {
    totalCount: number;
    transactions: Array<{
      id: string;
      partyId: string;
      partyName: string;
      partyKhataNumber: string;
      type: string;
      amountFormatted: string;
      runningBalanceFormatted: string;
      transactionDate: string;
      itemNote?: string | null;
    }>;
  };
}

export function DashboardClient({
  branding,
  partiesData,
  txData,
}: DashboardClientProps) {
  // Modal states
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<{
    customerName: string;
    receiptNumber: string;
    totalPkr: string;
    dateStr: string;
    itemNote: string;
  } | null>(null);

  const [showStampDemo, setShowStampDemo] = useState(false);

  // Convert paisa to integer for NumberTicker
  const recPaisa = Number(partiesData.totals.totalReceivablePaisa || "0");
  const payPaisa = Number(partiesData.totals.totalPayablePaisa || "0");
  const recRupees = Math.round(recPaisa / 100);
  const payRupees = Math.round(payPaisa / 100);

  const handleOpenReceipt = (tx: (typeof txData.transactions)[0]) => {
    setSelectedReceiptTx({
      customerName: `${tx.partyName} (${tx.partyKhataNumber})`,
      receiptNumber: `KKGS-${tx.id.slice(0, 8).toUpperCase()}`,
      totalPkr: tx.amountFormatted,
      dateStr: new Date(tx.transactionDate).toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      itemNote: tx.itemNote || "Udhaar Ledger Entry",
    });
  };

  return (
    <motion.div
      variants={staggerContainerVariant}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12"
    >
      {/* 1. Welcome Header Banner */}
      <motion.div
        variants={fadeUpVariant}
        className="rounded-3xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
      >
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center shrink-0 border border-[var(--sky-200)] shadow-xs">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-[var(--slate-900)]">
                {branding.fullName}
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--green-100)] text-[var(--green-700)] text-[10px] font-bold">
                <ShieldCheck className="h-3 w-3" />
                <span>Verified</span>
              </span>
            </div>
            <p className="text-xs text-[var(--slate-500)] mt-0.5">
              {branding.name} Khata • {branding.tagline || "Digital Paper Ledger"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowStampDemo(!showStampDemo)}
            className="ledger-btn-secondary min-h-[44px] px-3.5 text-xs flex items-center gap-1.5 shadow-xs"
          >
            <Sparkles className="h-4 w-4 text-[var(--amber-700)]" />
            <span>{showStampDemo ? "Hide Stamp Demo" : "Hisab Chukta Stamp"}</span>
          </button>

          <Link
            href="/parties/new"
            className="ledger-btn-primary min-h-[44px] px-4 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <Plus className="h-4 w-4" />
            <span className="font-urdu text-sm">نیا کھاتہ کھولیں</span>
          </Link>
        </div>
      </motion.div>

      {/* Interactive Stamp Demonstration Banner (if toggled) */}
      <AnimatePresence>
        {showStampDemo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <HisabChuktaStamp
              partyName="Chaudhry General Store (Lahore)"
              amountPkr="Rs 18,400.00"
              colorScheme="green"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Interactive KPI Cards with Rolling NumberTicker */}
      <motion.div variants={fadeUpVariant} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Lena Hai (Receivable) */}
        <div className="p-4 rounded-2xl border border-[var(--green-700)]/30 bg-[var(--green-100)] space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--green-700)]">
            <span className="flex items-center gap-1">
              <ArrowDownLeft className="h-4 w-4" />
              <span>کل لینے ہیں (Lena Hai)</span>
            </span>
            <span className="font-urdu text-xs font-bold">لینا ہے</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--green-700)]">
            <NumberTicker value={recRupees} prefix="Rs " />
          </div>
          <div className="text-[11px] text-[var(--green-700)]/80">گاہکوں کے ذمے کل بقایا</div>
        </div>

        {/* Dena Hai (Payable) */}
        <div className="p-4 rounded-2xl border border-[var(--rose-600)]/30 bg-[var(--rose-100)] space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--rose-600)]">
            <span className="flex items-center gap-1">
              <ArrowUpRight className="h-4 w-4" />
              <span>کل دینے ہیں (Dena Hai)</span>
            </span>
            <span className="font-urdu text-xs font-bold">دینا ہے</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--rose-600)]">
            <NumberTicker value={payRupees} prefix="Rs " />
          </div>
          <div className="text-[11px] text-[var(--rose-600)]/80">سپلائرز یا ایڈوانس جمع</div>
        </div>

        {/* Total Parties */}
        <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--slate-500)]">
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4 text-[var(--blue-600)]" />
              <span>کل کھاتے (Parties)</span>
            </span>
            <span className="font-urdu text-xs font-bold text-[var(--slate-800)]">کھاتے</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--slate-900)]">
            <NumberTicker value={partiesData.totalCount} />
          </div>
          <div className="text-[11px] text-[var(--slate-500)]">فعال کسٹمرز اور سپلائرز</div>
        </div>

        {/* Total Entries */}
        <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--slate-500)]">
            <span className="flex items-center gap-1">
              <ArrowLeftRight className="h-4 w-4 text-[var(--blue-600)]" />
              <span>کل لین دین (Entries)</span>
            </span>
            <span className="font-urdu text-xs font-bold text-[var(--slate-800)]">اندراج</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--slate-900)]">
            <NumberTicker value={txData.totalCount} />
          </div>
          <div className="text-[11px] text-[var(--slate-500)]">محفوظ شدہ کھاتہ اندراجات</div>
        </div>
      </motion.div>

      {/* 3. Daily Cash Drawer Flow Visualizer */}
      <motion.div variants={fadeUpVariant}>
        <CashFlowVisualizer />
      </motion.div>

      {/* 4. Quick Navigation Grid */}
      <motion.div variants={fadeUpVariant} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link
          href="/parties"
          className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-50)] hover:border-[var(--blue-600)]/40 transition flex items-center justify-between group shadow-xs"
        >
          <div className="space-y-1">
            <div className="h-9 w-9 rounded-xl bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="font-bold text-sm text-[var(--slate-900)]">کھاتہ جات</div>
            <div className="text-[11px] text-[var(--slate-500)]">گاہک اور سپلائر ڈائریکٹری</div>
          </div>
          <ChevronRight className="h-5 w-5 text-[var(--slate-500)] group-hover:text-[var(--blue-600)] transition group-hover:translate-x-1" />
        </Link>

        <Link
          href="/pos"
          className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-50)] hover:border-[var(--blue-600)]/40 transition flex items-center justify-between group shadow-xs"
        >
          <div className="space-y-1">
            <div className="h-9 w-9 rounded-xl bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center">
              <Scan className="h-5 w-5" />
            </div>
            <div className="font-bold text-sm text-[var(--slate-900)]">کاؤنٹر پی او ایس</div>
            <div className="text-[11px] text-[var(--slate-500)]">بارکوڈ اسکین اور رسید</div>
          </div>
          <ChevronRight className="h-5 w-5 text-[var(--slate-500)] group-hover:text-[var(--blue-600)] transition group-hover:translate-x-1" />
        </Link>

        <Link
          href="/activity"
          className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-50)] hover:border-[var(--blue-600)]/40 transition flex items-center justify-between group shadow-xs"
        >
          <div className="space-y-1">
            <div className="h-9 w-9 rounded-xl bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center">
              <History className="h-5 w-5" />
            </div>
            <div className="font-bold text-sm text-[var(--slate-900)]">سرگرمیاں اور Undo</div>
            <div className="text-[11px] text-[var(--slate-500)]">1-کلک میں غلطی واپس لیں</div>
          </div>
          <ChevronRight className="h-5 w-5 text-[var(--slate-500)] group-hover:text-[var(--blue-600)] transition group-hover:translate-x-1" />
        </Link>

        <Link
          href="/settings/shop"
          className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-50)] hover:border-[var(--blue-600)]/40 transition flex items-center justify-between group shadow-xs"
        >
          <div className="space-y-1">
            <div className="h-9 w-9 rounded-xl bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center">
              <Settings className="h-5 w-5" />
            </div>
            <div className="font-bold text-sm text-[var(--slate-900)]">دکان سیٹنگز</div>
            <div className="text-[11px] text-[var(--slate-500)]">مالک پن اور کیش دراز</div>
          </div>
          <ChevronRight className="h-5 w-5 text-[var(--slate-500)] group-hover:text-[var(--blue-600)] transition group-hover:translate-x-1" />
        </Link>
      </motion.div>

      {/* 5. Recent Transactions List with Interactive Receipt Drawer */}
      <motion.div variants={fadeUpVariant} className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--slate-900)] font-serif">
              حالیہ لین دین (Recent Ledger Activity)
            </h2>
            <p className="text-xs text-[var(--slate-500)]">
              Click any entry to inspect or print its digital thermal receipt
            </p>
          </div>
          <Link
            href="/transactions"
            className="text-xs font-semibold text-[var(--blue-600)] hover:underline flex items-center gap-1"
          >
            <span>تمام دیکھیں</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {txData.transactions.length === 0 ? (
          <div className="py-10 text-center rounded-2xl border border-dashed border-[var(--sky-200)] bg-[var(--cream-50)] text-xs text-[var(--slate-500)]">
            ابھی تک کوئی لین دین نہیں ہوا۔ نیا کھاتہ کھولیں اور ادھار یا وصولی ریکارڈ کریں۔
          </div>
        ) : (
          <div className="space-y-2">
            {txData.transactions.map((t) => {
              const isDebit =
                t.type === "UDHAAR_GIVEN" ||
                t.type === "SUPPLIER_BILL" ||
                t.type === "LATE_FEE";

              return (
                <motion.div
                  key={t.id}
                  whileHover={{ scale: 1.005 }}
                  className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] flex items-center justify-between gap-3 text-xs shadow-xs hover:border-[var(--blue-600)]/40 transition"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/parties/${t.partyId}`}
                        className="font-bold text-sm text-[var(--slate-900)] hover:text-[var(--blue-600)] transition truncate"
                      >
                        {t.partyName}
                      </Link>
                      <span className="font-mono text-[10px] text-[var(--slate-500)] bg-[var(--sky-100)] px-1.5 py-0.5 rounded-md">
                        {t.partyKhataNumber}
                      </span>
                    </div>
                    <div className="text-[var(--slate-500)] mt-0.5 flex items-center gap-2">
                      <span>{t.itemNote || (isDebit ? "ادھار سامان" : "وصولی")}</span>
                      <span>•</span>
                      <span className="font-mono text-[11px]">
                        {new Date(t.transactionDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-end shrink-0">
                      <div
                        className={`font-black text-sm font-mono tabular-nums ${
                          isDebit ? "text-[var(--rose-600)]" : "text-[var(--green-700)]"
                        }`}
                      >
                        {isDebit ? "+" : "-"} {t.amountFormatted}
                      </div>
                      <div className="text-[10px] text-[var(--slate-500)] font-mono">
                        بقایا: {t.runningBalanceFormatted}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenReceipt(t)}
                      title="Inspect & Print Slip"
                      className="h-9 w-9 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--sky-100)] text-[var(--slate-800)] flex items-center justify-center transition active:scale-95 shrink-0"
                    >
                      <Receipt className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* 6. Perforated Receipt Modal */}
      {selectedReceiptTx && (
        <ReceiptTearModal
          isOpen={Boolean(selectedReceiptTx)}
          onClose={() => setSelectedReceiptTx(null)}
          shopName={branding.fullName}
          shopPhone={branding.phone || "+92-300-0000000"}
          receiptNumber={selectedReceiptTx.receiptNumber}
          customerName={selectedReceiptTx.customerName}
          dateStr={selectedReceiptTx.dateStr}
          totalPkr={selectedReceiptTx.totalPkr}
          items={[
            {
              name: selectedReceiptTx.itemNote,
              qty: 1,
              pricePkr: selectedReceiptTx.totalPkr,
            },
          ]}
        />
      )}

      {/* 7. Floating Action Speed-Dial Button */}
      <FloatingQuickActions />
    </motion.div>
  );
}
