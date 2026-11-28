"use client";

import Link from "next/link";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";

export function CustomerStatementClient({
  data,
}: {
  data: {
    shop: {
      name: string;
      fullName: string;
      phone: string;
      tagline: string;
    };
    party: {
      khataNumber: string;
      name: string;
      urduName: string | null;
      phone: string | null;
      balanceFormatted: string;
      isOwed: boolean;
      isAdvance: boolean;
    };
    transactions: Array<{
      id: string;
      date: string;
      type: string;
      itemNote: string | null;
      amountFormatted: string;
      runningBalanceFormatted: string;
      isDebit: boolean;
    }>;
  };
}) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Screen action bar */}
      <div className="print:hidden flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/customer"
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold">کھاتہ اسٹیٹمنٹ (Account Statement)</h1>
            <p className="text-xs text-muted-foreground">پرنٹ یا پی ڈی ایف محفوظ کرنے کے لیے تیار</p>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-md hover:bg-primary/90 transition text-sm cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          پرنٹ / پی ڈی ایف (Print A4)
        </button>
      </div>

      {/* Printable Sheet */}
      <div className="bg-white text-slate-900 border-2 border-slate-300 rounded-3xl p-8 sm:p-12 shadow-xl print:shadow-none print:border-none print:m-0 print:p-4 space-y-6">
        {/* Header */}
        <div className="border-b-2 border-emerald-600 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-800">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
              {data.shop.name}
            </h1>
            <p className="text-sm font-bold text-emerald-800">{data.shop.fullName}</p>
            <p className="text-xs text-slate-600">{data.shop.tagline} • فون: {data.shop.phone}</p>
          </div>

          <div className="text-left sm:text-right bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <p className="text-xs text-slate-500">تاریخِ جاری کردہ:</p>
            <p className="text-xs font-mono font-bold text-slate-900">
              {new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="text-xs font-bold text-emerald-700 mt-1">
              کھاتہ نمبر: #{data.party.khataNumber}
            </p>
          </div>
        </div>

        {/* Customer Info Box */}
        <div className="p-4 bg-slate-100 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <span className="text-xs text-slate-500">گاہک کا نام:</span>
            <h2 className="text-lg font-black text-slate-900">
              {data.party.urduName || data.party.name}
            </h2>
            {data.party.phone && (
              <p className="text-xs text-slate-600 font-mono" dir="ltr">
                {data.party.phone}
              </p>
            )}
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-500">خالص واجب الادا بقایا رقم:</span>
            <p
              className={`text-2xl font-black ${
                data.party.isOwed
                  ? "text-red-600"
                  : data.party.isAdvance
                    ? "text-emerald-700"
                    : "text-slate-800"
              }`}
            >
              {data.party.balanceFormatted}
            </p>
            <p className="text-[11px] text-slate-500">
              {data.party.isOwed ? "واجب الادا ادھار" : data.party.isAdvance ? "پیشگی جمع" : "حساب بے باق"}
            </p>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-200/80 border-b-2 border-slate-300 text-slate-700">
                <th className="p-2.5 text-right">تاریخ</th>
                <th className="p-2.5 text-right">تفصیل / سامان</th>
                <th className="p-2.5 text-right">قسم</th>
                <th className="p-2.5 text-left">ادھار لیا (+)</th>
                <th className="p-2.5 text-left">رقم جمع کی (-)</th>
                <th className="p-2.5 text-left font-black">بقایا</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="p-2.5 font-mono text-slate-600 whitespace-nowrap">{tx.date}</td>
                  <td className="p-2.5 font-medium text-slate-900">{tx.itemNote || "—"}</td>
                  <td className="p-2.5 whitespace-nowrap text-slate-600">{tx.type}</td>
                  <td className="p-2.5 text-left font-mono font-bold text-red-600 whitespace-nowrap">
                    {tx.isDebit ? tx.amountFormatted : "—"}
                  </td>
                  <td className="p-2.5 text-left font-mono font-bold text-emerald-700 whitespace-nowrap">
                    {!tx.isDebit ? tx.amountFormatted : "—"}
                  </td>
                  <td className="p-2.5 text-left font-mono font-black text-slate-900 whitespace-nowrap">
                    {tx.runningBalanceFormatted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Notes & Signatures */}
        <div className="pt-8 border-t-2 border-slate-300 flex flex-col sm:flex-row justify-between items-center gap-6 text-xs text-slate-600">
          <div className="space-y-1 text-right">
            <p className="font-bold text-slate-800">
              نوٹ: کسی بھی قسم کے فرق یا غلطی کی صورت میں فوراً دکاندار سے رابطہ فرمائیں۔
            </p>
            <p className="text-[10px] text-slate-400">
              ڈیجیٹل کھاتہ سسٹم — کامران کریانہ جنرل اسٹور (KKGS Khata)
            </p>
          </div>

          <div className="flex items-center gap-8 text-center pt-4 sm:pt-0">
            <div>
              <div className="w-32 border-b border-slate-400 mb-1" />
              <p className="text-[11px] text-slate-500">دستخط دکاندار</p>
            </div>
            <div>
              <div className="w-32 border-b border-slate-400 mb-1" />
              <p className="text-[11px] text-slate-500">دستخط گاہک</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
