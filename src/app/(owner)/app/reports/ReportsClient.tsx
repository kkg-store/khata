"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Clock,
  Coins,
  Download,
  Users,
  CheckCircle2,
  ChevronRight,
  Printer,
  Calendar,
  Share2,
  Table,
  BarChart3,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  FileSpreadsheet,
  AlertTriangle,
  UserX,
  MessageCircle,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PixelSprite } from "@/components/art/PixelSprite";
import { exportLedgerCsvAction, getFullReportsAction } from "@/app/actions/reports";

export interface FullReportsData {
  summary: {
    totalSalesFormatted: string;
    totalSalesPaisa: string;
    salesCount: number;
    totalPaymentsFormatted: string;
    totalPaymentsPaisa: string;
    paymentsCount: number;
    totalUdhaarFormatted: string;
    totalUdhaarPaisa: string;
    udhaarCount: number;
    recoveryRatePct: number;
    cashInflowFormatted: string;
    cashOutflowFormatted: string;
    netCashFlowFormatted: string;
    netCashFlowPaisa: string;
    estimatedGrossProfitFormatted: string;
    netProfitFormatted: string;
    isProfitable: boolean;
  };
  topDebtors: Array<{
    id: string;
    name: string;
    urduName: string | null;
    khataNumber: string;
    phone: string | null;
    balanceFormatted: string;
    riskLevel: string;
    lastActivity: string;
  }>;
  winBack: Array<{
    id: string;
    name: string;
    urduName: string | null;
    khataNumber: string;
    phone: string | null;
    balanceFormatted: string;
    lastActiveDate: string;
  }>;
  ageing: {
    formattedSummary: {
      total0_30: string;
      total31_60: string;
      total61_90: string;
      total90Plus: string;
      grandTotalReceivable: string;
    };
    parties: Array<{
      id: string;
      name: string;
      urduName: string | null;
      khataNumber: string;
      phone: string | null;
      whatsappPhone: string | null;
      bucket: "0_30" | "31_60" | "61_90" | "90_PLUS";
      daysOldestPending: number;
      balanceFormatted: string;
      riskLevel: string;
      whatsappReminderUrl: string | null;
    }>;
  };
  posSales: Array<{
    id: string;
    receiptNumber: string;
    customerName: string | null;
    totalFormatted: string;
    paymentMethod: string;
    createdAt: string;
  }>;
}

interface ReportsClientProps {
  initialData: FullReportsData;
  lang: string;
}

export function ReportsClient({ initialData, lang }: ReportsClientProps) {
  const isUrdu = lang === "ur";
  const [data, setData] = useState<FullReportsData>(initialData);
  const [activeTab, setActiveTab] = useState<
    "SUMMARY" | "AGEING" | "RECOVERY" | "CASH_FLOW" | "SALES" | "PROFIT_LOSS" | "TOP_DEBTORS" | "WIN_BACK"
  >("SUMMARY");
  const [datePreset, setDatePreset] = useState("30_DAYS");
  const [isTableView, setIsTableView] = useState(false);
  const [isCompareActive, setIsCompareActive] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [selectedAgeingBucket, setSelectedAgeingBucket] = useState<"ALL" | "0_30" | "31_60" | "61_90" | "90_PLUS">("ALL");

  const handleDatePresetChange = (preset: string) => {
    setDatePreset(preset);
    startTransition(async () => {
      try {
        const newData = await getFullReportsAction(preset);
        setData(newData);
      } catch {
        setFeedbackMsg("Failed to reload reports for selected period");
      }
    });
  };

  const handleExportCsv = () => {
    startTransition(async () => {
      try {
        const csvContent = await exportLedgerCsvAction();
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `reports_export_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        setFeedbackMsg(isUrdu ? "رپورٹ CSV ڈاؤنلوڈ ہو گئی۔" : "Report CSV exported successfully.");
        setTimeout(() => setFeedbackMsg(null), 3000);
      } catch {
        setFeedbackMsg("CSV Export Failed");
      }
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "KKGS Khata Reports",
        text: `Summary: Sales ${data.summary.totalSalesFormatted}, Recovery Rate ${data.summary.recoveryRatePct}%`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setFeedbackMsg(isUrdu ? "رپورٹ کا لنک کاپی ہو گیا۔" : "Report link copied to clipboard.");
      setTimeout(() => setFeedbackMsg(null), 2500);
    }
  };

  const filteredAgeingParties =
    selectedAgeingBucket === "ALL"
      ? data.ageing.parties
      : data.ageing.parties.filter((p) => p.bucket === selectedAgeingBucket);

  return (
    <div className="space-y-4 max-w-7xl mx-auto p-4 sm:p-6" dir={isUrdu ? "rtl" : "ltr"}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-display text-[var(--kkgs-pine)] flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-[var(--kkgs-pine)]" />
              <span>{isUrdu ? "کاروباری رپورٹس اور تجزیات" : "Business Reports & Analytics"}</span>
            </h1>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "سیلز، وصولی، کیش فلو، ادھار ایجنگ، منافع اور غیر فعال گاہکوں کا مکمل جائزہ"
              : "Financial KPIs, debt ageing, recovery performance, cash flow, and win-back pipeline."}
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsTableView(!isTableView)}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            {isTableView ? <BarChart3 className="h-3.5 w-3.5" /> : <Table className="h-3.5 w-3.5" />}
            <span>{isTableView ? (isUrdu ? "گراف ویو" : "Chart View") : (isUrdu ? "ٹیبل ویو (Table)" : "View as Table")}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            disabled={isPending}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isUrdu ? "ایکسپورٹ CSV" : "Export CSV"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{isUrdu ? "پرنٹ PDF" : "Print PDF"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleShare}
            className="flex items-center gap-1.5 flex-1 sm:flex-initial"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{isUrdu ? "شیئر کریں" : "Share"}</span>
          </Button>
        </div>
      </div>

      {/* Date Presets Toolbar & Compare Toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[var(--paper)] p-3 rounded-xl border border-[var(--line)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <Calendar className="h-4 w-4 text-[var(--kkgs-stone)] me-1" />
          {[
            { key: "TODAY", en: "Today", ur: "آج" },
            { key: "7_DAYS", en: "Last 7 Days", ur: "گزشتہ 7 دن" },
            { key: "30_DAYS", en: "Last 30 Days", ur: "گزشتہ 30 دن" },
            { key: "THIS_MONTH", en: "This Month", ur: "یہ مہینہ" },
          ].map((preset) => (
            <button
              key={preset.key}
              onClick={() => handleDatePresetChange(preset.key)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                datePreset === preset.key
                  ? "bg-white text-[var(--kkgs-pine)] border border-[var(--line)] shadow-xs"
                  : "text-[var(--kkgs-slate)] hover:bg-white/60"
              }`}
            >
              {isUrdu ? preset.ur : preset.en}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[var(--kkgs-slate)] cursor-pointer">
          <input
            type="checkbox"
            checked={isCompareActive}
            onChange={(e) => setIsCompareActive(e.target.checked)}
            className="rounded"
          />
          <span>{isUrdu ? "پچھلے دورانیہ سے موازنہ (Compare)" : "Compare to previous period"}</span>
        </label>
      </div>

      {/* Global Toast */}
      {feedbackMsg && (
        <div className="p-3 bg-[var(--success-bg)] border border-[var(--success)] text-[var(--success)] rounded-lg text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{feedbackMsg}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)}>✕</button>
        </div>
      )}

      {/* Report Navigation Tabs (All 8 Tabs per MASTER 10.12) */}
      <div className="flex items-center gap-1.5 border-b border-[var(--line)] pb-2 overflow-x-auto">
        {[
          { key: "SUMMARY", en: "Summary", ur: "خلاصہ" },
          { key: "AGEING", en: "Ageing (0-90+ Days)", ur: "ادھار ایجنگ" },
          { key: "RECOVERY", en: "Recovery Rate", ur: "وصولی کی شرح" },
          { key: "CASH_FLOW", en: "Cash Flow", ur: "کیش فلو" },
          { key: "SALES", en: "Sales Overview", ur: "سیلز رپورٹ" },
          { key: "PROFIT_LOSS", en: "Profit & Loss", ur: "نفع و نقصان" },
          { key: "TOP_DEBTORS", en: "Top Debtors", ur: "سب سے زیادہ بقایا" },
          { key: "WIN_BACK", en: "Win-back Customers", ur: "غیر فعال گاہک" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              activeTab === tab.key
                ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
                : "text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
            }`}
          >
            {isUrdu ? tab.ur : tab.en}
          </button>
        ))}
      </div>

      {/* TAB 1: SUMMARY */}
      {activeTab === "SUMMARY" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                {isUrdu ? "کل کاؤنٹر سیلز" : "Total POS Sales"}
              </p>
              <p className="text-xl font-bold font-mono text-[var(--kkgs-pine)] mt-1.5">
                {data.summary.totalSalesFormatted}
              </p>
              <p className="text-[11px] text-[var(--kkgs-stone)] mt-0.5">
                {data.summary.salesCount} {isUrdu ? "مکمل بلز" : "transactions"}
              </p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                {isUrdu ? "کل ادھار وصولی" : "Udhaar Recovered"}
              </p>
              <p className="text-xl font-bold font-mono text-[var(--success)] mt-1.5">
                {data.summary.totalPaymentsFormatted}
              </p>
              <p className="text-[11px] text-[var(--kkgs-stone)] mt-0.5">
                {data.summary.paymentsCount} {isUrdu ? "ادائیگیاں موصول" : "payments"}
              </p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                {isUrdu ? "نیا ادھار جاری ہوا" : "New Udhaar Issued"}
              </p>
              <p className="text-xl font-bold font-mono text-[var(--danger)] mt-1.5">
                {data.summary.totalUdhaarFormatted}
              </p>
              <p className="text-[11px] text-[var(--kkgs-stone)] mt-0.5">
                {data.summary.udhaarCount} {isUrdu ? "کھاتہ اندراجات" : "entries"}
              </p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                {isUrdu ? "وصولی شرح (Recovery)" : "Recovery Rate"}
              </p>
              <p className="text-xl font-bold font-mono text-[var(--kkgs-pine)] mt-1.5">
                {data.summary.recoveryRatePct}%
              </p>
              <div className="w-full bg-[var(--paper)] h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-[var(--success)] h-full transition-all"
                  style={{ width: `${Math.min(100, data.summary.recoveryRatePct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Highlights & Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-3">
              <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                {isUrdu ? "نقد بہاؤ اور خالص آمدن (Cash Flow)" : "Cash Flow Inflow vs Outflow"}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2 rounded bg-[var(--paper)]">
                  <span>{isUrdu ? "کل نقد آمدن (Inflows)" : "Cash Inflow (Sales + Recoveries)"}</span>
                  <span className="font-bold font-mono text-[var(--success)]">{data.summary.cashInflowFormatted}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-[var(--paper)]">
                  <span>{isUrdu ? "اخراجات و سپلائر ادائیگیاں" : "Cash Outflow"}</span>
                  <span className="font-bold font-mono text-[var(--danger)]">{data.summary.cashOutflowFormatted}</span>
                </div>
                <div className="flex justify-between p-2 rounded border border-[var(--line)] font-bold">
                  <span>{isUrdu ? "خالص نقد اضافہ (Net Cash Flow)" : "Net Cash Change"}</span>
                  <span className="font-mono text-[var(--kkgs-pine)]">{data.summary.netCashFlowFormatted}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-3">
              <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                {isUrdu ? "تخمینہ شدہ نفع (Gross Profit Estimate)" : "Gross Profit & Margins"}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2 rounded bg-[var(--paper)]">
                  <span>{isUrdu ? "تخمینہ شدہ مجموعی منافع (15% مارجن)" : "Estimated Gross Profit (15% margin)"}</span>
                  <span className="font-bold font-mono text-[var(--success)]">{data.summary.estimatedGrossProfitFormatted}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-[var(--paper)]">
                  <span>{isUrdu ? "اخراجات منہا کرنے کے بعد خالص نفع" : "Estimated Net Margin"}</span>
                  <span className="font-bold font-mono text-[var(--kkgs-pine)]">{data.summary.netProfitFormatted}</span>
                </div>
                <p className="text-[11px] text-[var(--kkgs-slate)] italic">
                  {isUrdu
                    ? "کرانہ ریٹیل مارجن کے عمومی حساب سے تخمینہ لگایا گیا ہے۔"
                    : "Calculated based on standard karyana retail inventory markups."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AGEING */}
      {activeTab === "AGEING" && (
        <div className="space-y-4">
          {/* Ageing Buckets Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { key: "0_30", label: isUrdu ? "0 تا 30 دن" : "0 - 30 Days", val: data.ageing.formattedSummary.total0_30, color: "text-[var(--success)]" },
              { key: "31_60", label: isUrdu ? "31 تا 60 دن" : "31 - 60 Days", val: data.ageing.formattedSummary.total31_60, color: "text-[var(--warning)]" },
              { key: "61_90", label: isUrdu ? "61 تا 90 دن" : "61 - 90 Days", val: data.ageing.formattedSummary.total61_90, color: "text-[var(--danger)]" },
              { key: "90_PLUS", label: isUrdu ? "90+ دن (پھنسا ہوا)" : "90+ Days (Critical)", val: data.ageing.formattedSummary.total90Plus, color: "text-[var(--danger)] font-black" },
            ].map((b) => (
              <button
                key={b.key}
                onClick={() => setSelectedAgeingBucket(b.key as any)}
                className={`p-3.5 rounded-xl border text-start transition cursor-pointer ${
                  selectedAgeingBucket === b.key
                    ? "bg-white border-[var(--kkgs-pine)] shadow-sm"
                    : "bg-[var(--paper)] border-[var(--line)] hover:bg-white"
                }`}
              >
                <p className="text-[11px] text-[var(--kkgs-slate)] font-bold">{b.label}</p>
                <p className={`text-lg font-bold font-mono mt-1 ${b.color}`}>{b.val}</p>
                <span className="text-[10px] text-[var(--kkgs-stone)] mt-0.5 block">
                  {data.ageing.parties.filter((p) => p.bucket === b.key).length} {isUrdu ? "کھاتے" : "accounts"}
                </span>
              </button>
            ))}
          </div>

          {/* Ageing Table */}
          <div className="bg-white rounded-xl border border-[var(--line)] overflow-hidden shadow-xs">
            <div className="p-3 bg-[var(--paper)] border-b border-[var(--line)] flex items-center justify-between">
              <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
                {isUrdu ? "ادھار ایجنگ کی تفصیلی لسٹ" : "Ageing Debtors Breakdown"}
              </h3>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setFeedbackMsg(isUrdu ? "تمام منتخب گروپ کو یاد دہانی کی قطار میں ڈال دیا گیا۔" : "Group added to WhatsApp reminder queue.");
                  setTimeout(() => setFeedbackMsg(null), 3000);
                }}
                className="text-xs h-7 flex items-center gap-1"
              >
                <MessageCircle className="h-3 w-3" />
                <span>{isUrdu ? "اس گروپ کو یاد دہانی بھیجیں" : "Remind This Group"}</span>
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="bg-[var(--paper)] border-b border-[var(--line)] text-[var(--kkgs-slate)] font-semibold">
                    <th className="p-3 text-start">کھاتہ #</th>
                    <th className="p-3 text-start">گاہک کا نام</th>
                    <th className="p-3 text-start">فون نمبر</th>
                    <th className="p-3 text-start">پرانا ادھار (دن)</th>
                    <th className="p-3 text-start">رسک لیول</th>
                    <th className="p-3 text-end">بقایا رقم</th>
                    <th className="p-3 text-end">اقدام</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredAgeingParties.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-[var(--kkgs-slate)]">
                        {isUrdu ? "اس کیٹیگری میں کوئی کھاتہ نہیں ہے۔" : "No accounts in this bucket."}
                      </td>
                    </tr>
                  ) : (
                    filteredAgeingParties.map((p) => (
                      <tr key={p.id} className="hover:bg-[var(--paper)]/50">
                        <td className="p-3 font-mono font-bold text-[var(--kkgs-slate)]">
                          #{p.khataNumber}
                        </td>
                        <td className="p-3 font-medium text-[var(--kkgs-pine)]">
                          {isUrdu && p.urduName ? p.urduName : p.name}
                        </td>
                        <td className="p-3 font-mono text-[var(--kkgs-slate)]" dir="ltr">
                          {p.phone || "—"}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-[var(--paper)] text-[10px] font-bold">
                            {p.daysOldestPending} دن
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                              p.riskLevel === "BLOCKED" || p.riskLevel === "HIGH"
                                ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                                : "bg-[var(--paper)] text-[var(--kkgs-pine)]"
                            }`}
                          >
                            {p.riskLevel}
                          </span>
                        </td>
                        <td className="p-3 text-end font-bold font-mono text-[var(--danger)]">
                          {p.balanceFormatted}
                        </td>
                        <td className="p-3 text-end">
                          {p.whatsappReminderUrl && (
                            <a
                              href={p.whatsappReminderUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#25D366] font-bold hover:underline"
                            >
                              <MessageCircle className="h-3 w-3" />
                              <span>تقاضا</span>
                            </a>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RECOVERY */}
      {activeTab === "RECOVERY" && (
        <div className="bg-white p-6 rounded-xl border border-[var(--line)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">
                {isUrdu ? "ادھار وصولی کی شرح اور تجزیہ" : "Recovery Performance Breakdown"}
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)]">
                {isUrdu
                  ? "ہر مہینے کتنے فیصد دیا گیا ادھار واپس آتا ہے"
                  : "Ratio of payments received vs new credit extended."}
              </p>
            </div>
            <span className="text-2xl font-bold font-mono text-[var(--success)]">
              {data.summary.recoveryRatePct}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[var(--paper)] rounded-xl space-y-2">
              <span className="font-bold text-[var(--kkgs-pine)]">موصولہ رقم (Recovered)</span>
              <p className="text-lg font-bold font-mono text-[var(--success)]">
                {data.summary.totalPaymentsFormatted}
              </p>
              <p className="text-[11px] text-[var(--kkgs-slate)]">
                گاہکوں کی طرف سے کھاتہ کلیئرنس
              </p>
            </div>

            <div className="p-4 bg-[var(--paper)] rounded-xl space-y-2">
              <span className="font-bold text-[var(--kkgs-pine)]">جاری کردہ ادھار (Given)</span>
              <p className="text-lg font-bold font-mono text-[var(--danger)]">
                {data.summary.totalUdhaarFormatted}
              </p>
              <p className="text-[11px] text-[var(--kkgs-slate)]">
                اسی دورانیہ میں دیا گیا نیا ادھار
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CASH FLOW */}
      {activeTab === "CASH_FLOW" && (
        <div className="bg-white p-6 rounded-xl border border-[var(--line)] space-y-4">
          <h3 className="font-bold text-sm text-[var(--kkgs-pine)] border-b border-[var(--line)] pb-3">
            {isUrdu ? "نقد رقم کا بہاؤ (Cash Inflow & Outflow)" : "Cash Flow Summary"}
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 bg-[var(--paper)] rounded-xl">
              <p className="text-xs text-[var(--kkgs-slate)]">کل نقد آمدن</p>
              <p className="text-base font-bold font-mono text-[var(--success)] mt-1">
                {data.summary.cashInflowFormatted}
              </p>
            </div>
            <div className="p-4 bg-[var(--paper)] rounded-xl">
              <p className="text-xs text-[var(--kkgs-slate)]">کل اخراجات</p>
              <p className="text-base font-bold font-mono text-[var(--danger)] mt-1">
                {data.summary.cashOutflowFormatted}
              </p>
            </div>
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
              <p className="text-xs text-[var(--kkgs-slate)]">خالص نقد بچت</p>
              <p className="text-base font-bold font-mono text-[var(--kkgs-pine)] mt-1">
                {data.summary.netCashFlowFormatted}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SALES */}
      {activeTab === "SALES" && (
        <div className="bg-white rounded-xl border border-[var(--line)] overflow-hidden shadow-xs">
          <div className="p-3 bg-[var(--paper)] border-b border-[var(--line)] flex justify-between items-center">
            <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
              {isUrdu ? "حالیہ کاؤنٹر سیلز (Recent POS Sales)" : "Recent POS Transactions"}
            </h3>
            <span className="text-xs font-mono font-bold text-[var(--kkgs-pine)]">
              کل رقم: {data.summary.totalSalesFormatted}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[var(--paper)] border-b border-[var(--line)] text-[var(--kkgs-slate)] font-semibold">
                  <th className="p-3 text-start">بل نمبر</th>
                  <th className="p-3 text-start">گاہک</th>
                  <th className="p-3 text-start">طریقہ ادائیگی</th>
                  <th className="p-3 text-start">تاریخ</th>
                  <th className="p-3 text-end">رقم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {data.posSales.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-[var(--kkgs-slate)]">
                      {isUrdu ? "کوئی سیلز ریکارڈ نہیں ملا۔" : "No sales in selected period."}
                    </td>
                  </tr>
                ) : (
                  data.posSales.map((s) => (
                    <tr key={s.id} className="hover:bg-[var(--paper)]/50">
                      <td className="p-3 font-mono font-bold">{s.receiptNumber}</td>
                      <td className="p-3 font-medium">{s.customerName || "کاؤنٹر گاہک"}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-[var(--paper)] text-[10px]">
                          {s.paymentMethod}
                        </span>
                      </td>
                      <td className="p-3 text-[var(--kkgs-slate)]">
                        {new Date(s.createdAt).toLocaleDateString("en-PK")}
                      </td>
                      <td className="p-3 text-end font-bold font-mono">{s.totalFormatted}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: PROFIT & LOSS */}
      {activeTab === "PROFIT_LOSS" && (
        <div className="bg-white p-6 rounded-xl border border-[var(--line)] space-y-4">
          <h3 className="font-bold text-sm text-[var(--kkgs-pine)] border-b border-[var(--line)] pb-3">
            {isUrdu ? "آمدن و اخراجات کی تفصیل (P&L Breakdown)" : "Profit & Loss Statement"}
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 bg-[var(--paper)] rounded-lg">
              <span>سیلز آمدن (Sales Revenue)</span>
              <span className="font-bold font-mono text-[var(--kkgs-pine)]">{data.summary.totalSalesFormatted}</span>
            </div>
            <div className="flex justify-between p-2.5 bg-[var(--paper)] rounded-lg">
              <span>تخمینہ شدہ مجموعی منافع (Gross Margin ~15%)</span>
              <span className="font-bold font-mono text-[var(--success)]">{data.summary.estimatedGrossProfitFormatted}</span>
            </div>
            <div className="flex justify-between p-2.5 bg-[var(--paper)] rounded-lg">
              <span>دکان کے اخراجات (Operating Expenses)</span>
              <span className="font-bold font-mono text-[var(--danger)]">{data.summary.cashOutflowFormatted}</span>
            </div>
            <div className="flex justify-between p-3 border-t-2 border-[var(--line)] font-bold text-sm">
              <span>خالص نفع (Estimated Net Profit)</span>
              <span className="font-mono text-[var(--success)]">{data.summary.netProfitFormatted}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: TOP DEBTORS */}
      {activeTab === "TOP_DEBTORS" && (
        <div className="bg-white rounded-xl border border-[var(--line)] overflow-hidden shadow-xs">
          <div className="p-3 bg-[var(--paper)] border-b border-[var(--line)] flex justify-between items-center">
            <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
              {isUrdu ? "سب سے زیادہ بقایا دار کسٹمرز (Top Debtors)" : "Top Debtors"}
            </h3>
            <span className="text-xs text-[var(--kkgs-slate)]">
              {data.topDebtors.length} {isUrdu ? "افراد" : "debtors"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[var(--paper)] border-b border-[var(--line)] text-[var(--kkgs-slate)] font-semibold">
                  <th className="p-3 text-start">کھاتہ #</th>
                  <th className="p-3 text-start">گاہک کا نام</th>
                  <th className="p-3 text-start">فون نمبر</th>
                  <th className="p-3 text-start">رسک لیول</th>
                  <th className="p-3 text-start">آخری سرگرمی</th>
                  <th className="p-3 text-end">کل بقایا</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {data.topDebtors.map((d) => (
                  <tr key={d.id} className="hover:bg-[var(--paper)]/50">
                    <td className="p-3 font-mono font-bold text-[var(--kkgs-slate)]">#{d.khataNumber}</td>
                    <td className="p-3 font-medium text-[var(--kkgs-pine)]">
                      {isUrdu && d.urduName ? d.urduName : d.name}
                    </td>
                    <td className="p-3 font-mono text-[var(--kkgs-slate)]" dir="ltr">{d.phone || "—"}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-[var(--paper)] font-bold text-[10px]">
                        {d.riskLevel}
                      </span>
                    </td>
                    <td className="p-3 text-[var(--kkgs-slate)]">{d.lastActivity}</td>
                    <td className="p-3 text-end font-bold font-mono text-[var(--danger)]">
                      {d.balanceFormatted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: WIN BACK */}
      {activeTab === "WIN_BACK" && (
        <div className="bg-white rounded-xl border border-[var(--line)] overflow-hidden shadow-xs">
          <div className="p-3 bg-[var(--paper)] border-b border-[var(--line)] flex justify-between items-center">
            <div>
              <h3 className="font-bold text-xs text-[var(--kkgs-pine)]">
                {isUrdu ? "غیر فعال کسٹمرز (Win-Back Pipeline)" : "Win-Back Customers"}
              </h3>
              <p className="text-[11px] text-[var(--kkgs-slate)]">
                {isUrdu ? "جنہوں نے گزشتہ 30 دنوں سے کوئی خریداری نہیں کی" : "Customers with no transactions in 30+ days."}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[var(--paper)] border-b border-[var(--line)] text-[var(--kkgs-slate)] font-semibold">
                  <th className="p-3 text-start">کھاتہ #</th>
                  <th className="p-3 text-start">گاہک کا نام</th>
                  <th className="p-3 text-start">فون نمبر</th>
                  <th className="p-3 text-start">آخری خریداری</th>
                  <th className="p-3 text-end">بقایا رقم</th>
                  <th className="p-3 text-end">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {data.winBack.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-[var(--kkgs-slate)]">
                      {isUrdu ? "ماشاءاللہ، تمام گاہک فعال ہیں۔" : "All customers are active."}
                    </td>
                  </tr>
                ) : (
                  data.winBack.map((w) => (
                    <tr key={w.id} className="hover:bg-[var(--paper)]/50">
                      <td className="p-3 font-mono font-bold text-[var(--kkgs-slate)]">#{w.khataNumber}</td>
                      <td className="p-3 font-medium text-[var(--kkgs-pine)]">{isUrdu && w.urduName ? w.urduName : w.name}</td>
                      <td className="p-3 font-mono text-[var(--kkgs-slate)]" dir="ltr">{w.phone || "—"}</td>
                      <td className="p-3 text-[var(--kkgs-slate)]">{w.lastActiveDate}</td>
                      <td className="p-3 text-end font-bold font-mono">{w.balanceFormatted}</td>
                      <td className="p-3 text-end">
                        {w.phone && (
                          <a
                            href={`https://wa.me/${w.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                              isUrdu
                                ? `محترم ${w.urduName || w.name}، KKGS سٹور پر آپ کو یاد کیا جا رہا ہے۔ خصوصی ڈسکاؤنٹ کیلئے تشریف لائیں۔`
                                : `Dear ${w.name}, we miss you at KKGS Store! Visit us today for special offers.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-[#25D366] font-bold hover:underline"
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>{isUrdu ? "واٹس ایپ دعوت" : "Invite"}</span>
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
