"use client";

import Link from "next/link";
import { ArrowLeft, Printer, QrCode, ShieldCheck } from "lucide-react";

export function QrPosterClient({
  shopBranding,
  wallets,
}: {
  shopBranding: {
    name: string;
    fullName: string;
    phone: string;
    tagline: string;
  };
  wallets: Array<{
    id: string;
    name: string;
    type: string;
    accountNumber: string | null;
  }>;
}) {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Screen Controls */}
      <div className="print:hidden flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/settings/shop"
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <QrCode className="h-5 w-5 text-primary" />
              دکان کا A4 پیمنٹ QR پوسٹر
            </h1>
            <p className="text-xs text-muted-foreground">
              کاؤنٹر پر آویزاں کرنے کے لیے پرنٹ کے لیے تیار پوسٹر
            </p>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-md hover:bg-primary/90 transition text-sm cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          A4 پرنٹ کریں (Print)
        </button>
      </div>

      {/* Printable Poster Sheet */}
      <div className="bg-white text-slate-900 border-2 border-slate-300 rounded-3xl p-8 sm:p-12 shadow-xl print:shadow-none print:border-none print:m-0 print:p-6 text-center space-y-8">
        {/* Poster Top Banner */}
        <div className="border-b-2 border-emerald-600 pb-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 font-serif">
            {shopBranding.name}
          </h1>
          <p className="text-lg font-bold text-emerald-800">
            {shopBranding.fullName}
          </p>
          <p className="text-xs text-slate-600">
            {shopBranding.tagline} • فون: {shopBranding.phone}
          </p>
        </div>

        {/* QR Code Graphic Frame */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-6 bg-slate-50 border-4 border-slate-900 rounded-3xl shadow-inner flex flex-col items-center justify-center">
            {/* Clean inline SVG QR placeholder stylized for payment */}
            <svg
              className="w-48 h-48 sm:w-56 sm:h-56 text-slate-900"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="5" height="5" x="3" y="3" rx="1" fill="currentColor" />
              <rect width="5" height="5" x="16" y="3" rx="1" fill="currentColor" />
              <rect width="5" height="5" x="3" y="16" rx="1" fill="currentColor" />
              <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
              <path d="M21 21v.01" />
              <path d="M12 7v3a2 2 0 0 1-2 2H7" />
              <path d="M3 12h.01" />
              <path d="M12 3h.01" />
              <path d="M12 16v.01" />
              <path d="M16 12h1" />
              <path d="M21 12v.01" />
              <path d="M12 21v-1" />
            </svg>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              <ShieldCheck className="h-4 w-4" />
              راست (Raast) / ایزی پیسہ / جاز کیش
            </div>
          </div>

          <p className="text-sm font-black text-slate-800 max-w-md leading-relaxed">
            کسی بھی بینکنگ ایپ یا ایزی پیسہ / جاز کیش سے کیو آر کوڈ اسکین کر کے باآسانی ادائیگی فرمائیں
          </p>
        </div>

        {/* Wallet Account Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right pt-4 border-t border-slate-200">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="p-4 bg-slate-100/80 rounded-2xl border border-slate-200 space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-emerald-800">
                  {wallet.type}
                </span>
                <span className="text-xs font-bold text-slate-700">{wallet.name}</span>
              </div>
              {wallet.accountNumber && (
                <p className="font-mono text-base font-black text-slate-900 tracking-wider" dir="ltr">
                  {wallet.accountNumber}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Poster Footer Instructions */}
        <div className="pt-4 border-t-2 border-slate-900 text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-900">
            نوٹ: ادائیگی مکمل ہونے پر سکرین شاٹ کاؤنٹر پر دکھائیں یا واٹس ایپ پر ارسال فرمائیں۔ شکریہ!
          </p>
          <p className="text-[10px] text-slate-400">
            Kamran Karyana General Store Digital Ledger • KKGS Khata
          </p>
        </div>
      </div>
    </div>
  );
}
