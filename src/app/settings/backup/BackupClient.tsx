"use client";

import { useState } from "react";
import {
  exportShopBackupAction,
  verifyBackupAction,
} from "@/app/actions/backup";
import {
  ShieldCheck,
  Download,
  Upload,
  CheckCircle,
  AlertCircle,
  FileLock,
  Lock,
  HardDrive,
} from "lucide-react";
import Link from "next/link";

interface VerificationResult {
  valid: boolean;
  shopName?: string;
  timestamp?: string;
  version?: string;
  partyCount?: number;
  transactionCount?: number;
  productCount?: number;
  error?: string;
}

export function BackupClient() {
  const [exporting, setExporting] = useState(false);
  const [exportSummary, setExportSummary] = useState<{
    fileName: string;
    checksum: string;
    counts: { parties: number; transactions: number; products: number };
  } | null>(null);

  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerificationResult | null>(null);

  const handleDownloadBackup = async () => {
    setExporting(true);
    try {
      const res = await exportShopBackupAction();
      if (res.success && res.encryptedBase64) {
        // Trigger browser file download
        const blob = new Blob([res.encryptedBase64], { type: "application/octet-stream" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res.fileName;
        a.click();
        URL.revokeObjectURL(url);

        setExportSummary({
          fileName: res.fileName,
          checksum: res.checksumSha256,
          counts: res.recordCounts,
        });
      }
    } catch (err: unknown) {
      alert((err as Error).message || "بیک اپ بنانے میں ناکامی پیش آئی");
    } finally {
      setExporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVerifying(true);
    setVerifyResult(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const content = reader.result as string;
        const res = await verifyBackupAction(content.trim());
        setVerifyResult(res);
      } catch (err: unknown) {
        setVerifyResult({
          valid: false,
          error: (err as Error).message || "فائل پڑھنے میں نقص واقع ہوا",
        });
      } finally {
        setVerifying(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Link
            href="/settings/shop"
            className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            ← شاپ سیٹنگز (Back to Shop Settings)
          </Link>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-emerald-600" />
          محفوظ انکرپٹڈ بیک اپ اور بحالی (AES-256-GCM Backups)
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          اپنے اسٹور کا مکمل ڈیٹا فوجی معیار کی خفیہ کاری (Military-Grade AES-256) کے ساتھ محفوظ کریں
        </p>
      </div>

      {/* Security Info Card */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-start gap-3">
        <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
          <span className="font-bold block">100% نجی اور محفوظ انکرپشن (Zero-Knowledge Privacy):</span>
          <p>
            بیک اپ فائل میں تمام کھاتے، گاہک، لین دین اور انوینٹری ریکارڈز انکرپٹڈ ہوتے ہیں۔ آپ اس فائل کو
            گوگل ڈرائیو (Google Drive) یا یو ایس بی فلیش ڈرائیو (USB Drive) میں محفوظ رکھ سکتے ہیں۔
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export / Download Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-bold text-base mb-2">
              <Download className="w-5 h-5 text-emerald-600" />
              بیک اپ ڈاؤن لوڈ کریں (Create Backup)
            </div>
            <p className="text-xs text-zinc-500 mb-4">
              اسٹور کا تازہ ترین ڈیٹا ایک محفوظ فائل <code className="font-mono text-emerald-600">.kkgs</code> کی شکل میں ڈاؤن لوڈ کریں۔
            </p>

            {exportSummary && (
              <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs space-y-2 mb-4">
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                  <CheckCircle className="w-4 h-4" />
                  بیک اپ کامیابی سے تیار ہو گیا
                </div>
                <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300 break-all">
                  فائل: {exportSummary.fileName}
                </div>
                <div className="grid grid-cols-3 gap-1 pt-1 text-center font-semibold text-[11px]">
                  <div className="p-1 bg-white dark:bg-zinc-900 rounded-lg">
                    {exportSummary.counts.parties} کھاتے
                  </div>
                  <div className="p-1 bg-white dark:bg-zinc-900 rounded-lg">
                    {exportSummary.counts.transactions} ٹرانزیکشنز
                  </div>
                  <div className="p-1 bg-white dark:bg-zinc-900 rounded-lg">
                    {exportSummary.counts.products} پروڈکٹس
                  </div>
                </div>
                <div className="text-[10px] text-zinc-400 font-mono truncate">
                  SHA256: {exportSummary.checksum.slice(0, 24)}...
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadBackup}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            {exporting ? "بیک اپ تیار ہو رہا ہے..." : "نیا محفوظ بیک اپ ڈاؤن لوڈ کریں"}
          </button>
        </div>

        {/* Verify / Restore Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-bold text-base mb-2">
              <Upload className="w-5 h-5 text-blue-600" />
              بیک اپ فائل کی تصدیق (Verify File)
            </div>
            <p className="text-xs text-zinc-500 mb-4">
              پہلے سے محفوظ شدہ <code className="font-mono text-blue-600">.kkgs</code> فائل اپ لوڈ کر کے اس کی سالمیت اور ریکارڈز کی جانچ کریں۔
            </p>

            <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl p-4 text-center hover:border-zinc-400 transition cursor-pointer relative mb-4">
              <input
                type="file"
                accept=".kkgs"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <FileLock className="w-8 h-8 text-zinc-400 mx-auto mb-1" />
              <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {verifying ? "فائل کی جانچ ہو رہی ہے..." : "یہاں .kkgs فائل منتخب کریں"}
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">Click or drag & drop .kkgs file</div>
            </div>

            {verifyResult && (
              <div
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  verifyResult.valid
                    ? "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200"
                    : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200"
                }`}
              >
                {verifyResult.valid ? (
                  <div>
                    <div className="font-bold flex items-center gap-1.5 mb-1 text-blue-800 dark:text-blue-300">
                      <CheckCircle className="w-4 h-4" />
                      فائل درست اور مصدقہ ہے: {verifyResult.shopName}
                    </div>
                    <div className="text-[11px] opacity-80">
                      تاریخ بیک اپ: {new Date(verifyResult.timestamp || "").toLocaleString("en-PK")}
                    </div>
                    <div className="flex gap-2 pt-1 font-semibold text-[10px]">
                      <span>{verifyResult.partyCount} کھاتے</span>
                      <span>•</span>
                      <span>{verifyResult.transactionCount} ٹرانزیکشنز</span>
                      <span>•</span>
                      <span>{verifyResult.productCount} پروڈکٹس</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 font-medium">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>تصدیق ناکام: {verifyResult.error}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-2 text-center text-[11px] text-zinc-400 flex items-center justify-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5" />
            <span>محفوظ لوکل اور کلاؤڈ بحالی سپورٹ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
