"use client";

import { useState, useTransition } from "react";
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
} from "lucide-react";
import { exportLedgerCsvAction } from "@/app/actions/reports";

export function ReportsClient({
  analytics,
}: {
  analytics: {
    todaySalesFormatted: string;
    weekSalesFormatted: string;
    monthSalesFormatted: string;
    monthPaymentsFormatted: string;
    monthUdhaarFormatted: string;
    recoveryRatePct: number;
    topDebtors: Array<{
      id: string;
      name: string;
      urduName: string | null;
      khataNumber: string;
      phone: string | null;
      balanceFormatted: string;
      riskLevel: string;
    }>;
  };
}) {
  const [isExporting, startExport] = useTransition();
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleExportCsv = () => {
    startExport(async () => {
      try {
        const csvContent = await exportLedgerCsvAction();
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `khata_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 3000);
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : "CSV ڈاؤنلوڈ میں خرابی");
      }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-emerald-600" />
            کاروباری رپورٹس اور تجزیات (Reports & Analytics)
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            سیلز، بقایا جات، وصولی کی شرح اور اسلامی زکوٰۃ کا جائزہ
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2.5 bg-secondary text-secondary-foreground font-medium rounded-xl hover:bg-secondary/80 transition shadow-sm text-sm"
          >
            <Download className="h-4 w-4" />
            {isExporting ? "تیار ہو رہا ہے..." : "لیجر CSV ڈاؤنلوڈ"}
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-800 dark:text-emerald-300 rounded-xl flex items-center gap-2 text-sm">
          <CheckCircle2 className="h-4 w-4" />
          لیجر CSV کامیابی سے ڈاؤنلوڈ ہو گئی ہے۔
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">آج کی کل سیلز (Today)</p>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {analytics.todaySalesFormatted}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">کاؤنٹر پی او ایس</p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">اس ہفتے کی سیلز (This Week)</p>
          <p className="text-xl font-black text-foreground mt-2">
            {analytics.weekSalesFormatted}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">گزشتہ 7 دن</p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">اس ماہ کی کل ادھار (Udhaar)</p>
          <p className="text-xl font-black text-amber-600 dark:text-amber-400 mt-2">
            {analytics.monthUdhaarFormatted}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">جاری کردہ نیا ادھار</p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">وصولی کی شرح (Recovery)</p>
          <p className="text-xl font-black text-blue-600 dark:text-blue-400 mt-2">
            {analytics.recoveryRatePct}%
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">کل وصولی: {analytics.monthPaymentsFormatted}</p>
        </div>
      </div>

      {/* Specialized Reports Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/reports/ageing"
          className="group p-5 rounded-2xl bg-card border border-border hover:border-amber-500/50 hover:shadow-md transition flex flex-col justify-between"
        >
          <div>
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-base text-foreground group-hover:text-amber-600 transition">
              ادھار ایجنگ میٹرکس (Debt Ageing)
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              30، 60، 90+ دن کے پرانے پھنسے ہوئے ادھار کا بریک ڈاؤن اور واٹس ایپ یاد دہانی لنکس
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-amber-600">
            رپورٹ دیکھیں <ChevronRight className="h-4 w-4" />
          </div>
        </Link>

        <Link
          href="/reports/zakat"
          className="group p-5 rounded-2xl bg-card border border-border hover:border-emerald-500/50 hover:shadow-md transition flex flex-col justify-between"
        >
          <div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-3">
              <Coins className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-base text-foreground group-hover:text-emerald-600 transition">
              اسلامی زکوٰۃ کیلکولیٹر (Zakat Calculator)
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              شرعی اصولوں کے مطابق والٹس میں نقد رقم + قابلِ وصول رقم منہا واجب الادا بلز
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-600">
            حساب لگائیں <ChevronRight className="h-4 w-4" />
          </div>
        </Link>

        <Link
          href="/settings/qr-poster"
          className="group p-5 rounded-2xl bg-card border border-border hover:border-blue-500/50 hover:shadow-md transition flex flex-col justify-between"
        >
          <div>
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-3">
              <Printer className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-base text-foreground group-hover:text-blue-600 transition">
              دکان کا QR پوسٹر (A4 Store QR Poster)
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              راست، ایزی پیسہ، جاز کیش کا پرنٹ کے لیے تیار خوبصورت اردو پوسٹر
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600">
            پرنٹ کریں <ChevronRight className="h-4 w-4" />
          </div>
        </Link>
      </div>

      {/* Top Debtors Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <h2 className="font-bold text-base">سب سے زیادہ بقایا دار کسٹمرز (Top Debtors)</h2>
          </div>
          <Link
            href="/parties?filter=debtors"
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            تمام کھاتے <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right sm:text-right border-collapse">
            <thead>
              <tr className="bg-muted/40 border-b border-border text-xs text-muted-foreground">
                <th className="p-3 text-right">کھاتہ #</th>
                <th className="p-3 text-right">کسٹمر کا نام</th>
                <th className="p-3 text-right">فون نمبر</th>
                <th className="p-3 text-right">رسک لیول</th>
                <th className="p-3 text-left">کل بقایا رقم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {analytics.topDebtors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-muted-foreground text-sm">
                    ماشاءاللہ، اس وقت کوئی بقایا دار کسٹمر نہیں ہے۔
                  </td>
                </tr>
              ) : (
                analytics.topDebtors.map((debtor) => (
                  <tr key={debtor.id} className="hover:bg-muted/30 transition">
                    <td className="p-3 font-mono text-xs font-bold text-muted-foreground">
                      #{debtor.khataNumber}
                    </td>
                    <td className="p-3">
                      <Link
                        href={`/parties/${debtor.id}`}
                        className="font-bold text-foreground hover:text-primary transition block"
                      >
                        {debtor.urduName || debtor.name}
                      </Link>
                    </td>
                    <td className="p-3 font-mono text-xs text-muted-foreground" dir="ltr">
                      {debtor.phone || "—"}
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          debtor.riskLevel === "HIGH" || debtor.riskLevel === "BLOCKED"
                            ? "bg-red-500/10 text-red-600 dark:text-red-400"
                            : debtor.riskLevel === "MEDIUM"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {debtor.riskLevel}
                      </span>
                    </td>
                    <td className="p-3 text-left font-black text-red-600 dark:text-red-400">
                      {debtor.balanceFormatted}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
