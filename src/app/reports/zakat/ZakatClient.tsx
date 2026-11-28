"use client";

import Link from "next/link";
import { ArrowLeft, Coins, CheckCircle, Info, Printer } from "lucide-react";

export function ZakatClient({
  zakat,
}: {
  zakat: {
    cashInWallets: string;
    recoverableReceivables: string;
    totalAssets: string;
    shortTermPayables: string;
    netZakatable: string;
    zakatDue: string;
  };
}) {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/reports"
            className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Coins className="h-5 w-5 text-emerald-600" />
              اسلامی زکوٰۃ کیلکولیٹر (Islamic Zakat)
            </h1>
            <p className="text-xs text-muted-foreground">
              شرعی اصولوں کے تحت تجارتی اثاثہ جات اور واجب الادا زکوٰۃ (2.5%) کا حساب
            </p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-xl text-xs font-bold hover:bg-muted transition cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          پرنٹ / محفوظ کریں
        </button>
      </div>

      {/* Main Result Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg space-y-4">
        <p className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">
          کل واجب الادا زکوٰۃ (2.5% Net Zakat Due)
        </p>
        <p className="text-3xl sm:text-4xl font-black">{zakat.zakatDue}</p>
        <div className="pt-3 border-t border-emerald-500/40 flex items-center justify-between text-xs text-emerald-100">
          <span>نصاب کی حیثیت:</span>
          <span className="font-bold flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-emerald-200" />
            نصاب پورا ہے (زکوٰۃ واجب ہے)
          </span>
        </div>
      </div>

      {/* Breakdown Breakdown */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="font-bold text-base border-b border-border pb-3">
          شرعی اثاثہ جات کا تفصیلی بریک ڈاؤن
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-border/50">
            <div>
              <p className="font-bold">1. والٹس اور دراز میں نقد رقم (Cash in Till & Wallets)</p>
              <p className="text-xs text-muted-foreground">
                دکان کا کیش، ایزی پیسہ، جاز کیش اور بینک بیلنس
              </p>
            </div>
            <p className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
              +{zakat.cashInWallets}
            </p>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-border/50">
            <div>
              <p className="font-bold">
                2. قابلِ وصول اچھے کسٹمرز کا ادھار (Recoverable Good Receivables)
              </p>
              <p className="text-xs text-muted-foreground">
                وہ ادھار جس کی وصولی کی پختہ امید ہے (غیر مشکوک کھاتے)
              </p>
            </div>
            <p className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
              +{zakat.recoverableReceivables}
            </p>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-border/50">
            <div>
              <p className="font-bold">3. سپلائرز کے فوری واجبات (Short-term Supplier Payables)</p>
              <p className="text-xs text-muted-foreground">
                ہول سیلرز اور کمپنیوں کے ذمہ واجب الادا بلز جو منہا کیے جائیں گے
              </p>
            </div>
            <p className="font-bold font-mono text-red-600 dark:text-red-400">
              -{zakat.shortTermPayables}
            </p>
          </div>

          <div className="flex justify-between items-center pt-3 font-bold text-base bg-muted/30 p-3 rounded-xl">
            <p>خالص زکوٰۃ کے قابل تجارتی رقم (Net Zakatable Assets):</p>
            <p className="font-mono text-primary">{zakat.netZakatable}</p>
          </div>
        </div>
      </div>

      {/* Shariah Note */}
      <div className="p-4 bg-muted/50 border border-border rounded-2xl flex items-start gap-3 text-xs text-muted-foreground">
        <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <p className="font-bold text-foreground">شرعی ہدایات برائے دکانداران:</p>
          <p>
            - مشکوک یا ڈوبے ہوئے ادھار پر زکوٰۃ واجب نہیں تاوقتیکہ وہ وصول نہ ہو جائے۔
          </p>
          <p>
            - دکان کا فرنیچر، کمپیوٹر، ترازو، فریزر اور دیگر مستقل سامان زکوٰۃ سے مستثنیٰ ہیں۔
          </p>
          <p>
            - برائے مہربانی سالانہ اسٹاک کی مالیت (Wholesale Purchase Value) بھی اس رقم میں شامل کر کے حتمی ادائیگی فرمائیں۔
          </p>
        </div>
      </div>
    </div>
  );
}
