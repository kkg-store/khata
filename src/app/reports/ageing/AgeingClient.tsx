"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  MessageCircle,
  Phone,
} from "lucide-react";

export function AgeingClient({
  data,
}: {
  data: {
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
}) {
  const [selectedBucket, setSelectedBucket] = useState<
    "0_30" | "31_60" | "61_90" | "90_PLUS" | "ALL"
  >("ALL");

  const filteredParties =
    selectedBucket === "ALL"
      ? data.parties
      : data.parties.filter((p) => p.bucket === selectedBucket);

  const count0_30 = data.parties.filter((p) => p.bucket === "0_30").length;
  const count31_60 = data.parties.filter((p) => p.bucket === "31_60").length;
  const count61_90 = data.parties.filter((p) => p.bucket === "61_90").length;
  const count90Plus = data.parties.filter((p) => p.bucket === "90_PLUS").length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/reports"
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-600" />
            ادھار ایجنگ رپورٹ (Debt Ageing Matrix)
          </h1>
          <p className="text-xs text-muted-foreground">
            کل واجب الادا ادھار: {data.formattedSummary.grandTotalReceivable}
          </p>
        </div>
      </div>

      {/* Bucket KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setSelectedBucket(selectedBucket === "0_30" ? "ALL" : "0_30")}
          className={`p-4 rounded-2xl border text-right transition cursor-pointer ${
            selectedBucket === "0_30"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 shadow-sm"
              : "bg-card border-border hover:border-emerald-300"
          }`}
        >
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            0 سے 30 دن (محفوظ)
          </p>
          <p className="text-lg font-black text-foreground mt-1">
            {data.formattedSummary.total0_30}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {count0_30} کسٹمرز
          </p>
        </button>

        <button
          onClick={() => setSelectedBucket(selectedBucket === "31_60" ? "ALL" : "31_60")}
          className={`p-4 rounded-2xl border text-right transition cursor-pointer ${
            selectedBucket === "31_60"
              ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500 shadow-sm"
              : "bg-card border-border hover:border-amber-300"
          }`}
        >
          <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
            31 سے 60 دن (فالو اپ)
          </p>
          <p className="text-lg font-black text-foreground mt-1">
            {data.formattedSummary.total31_60}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {count31_60} کسٹمرز
          </p>
        </button>

        <button
          onClick={() => setSelectedBucket(selectedBucket === "61_90" ? "ALL" : "61_90")}
          className={`p-4 rounded-2xl border text-right transition cursor-pointer ${
            selectedBucket === "61_90"
              ? "bg-orange-50 dark:bg-orange-950/40 border-orange-500 shadow-sm"
              : "bg-card border-border hover:border-orange-300"
          }`}
        >
          <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
            61 سے 90 دن (فوری رابطہ)
          </p>
          <p className="text-lg font-black text-foreground mt-1">
            {data.formattedSummary.total61_90}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {count61_90} کسٹمرز
          </p>
        </button>

        <button
          onClick={() => setSelectedBucket(selectedBucket === "90_PLUS" ? "ALL" : "90_PLUS")}
          className={`p-4 rounded-2xl border text-right transition cursor-pointer ${
            selectedBucket === "90_PLUS"
              ? "bg-red-50 dark:bg-red-950/40 border-red-500 shadow-sm"
              : "bg-card border-border hover:border-red-300"
          }`}
        >
          <p className="text-xs font-bold text-red-600 dark:text-red-400">
            90+ دن (انتہائی پرانا / خطرہ)
          </p>
          <p className="text-lg font-black text-foreground mt-1">
            {data.formattedSummary.total90Plus}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {count90Plus} کسٹمرز
          </p>
        </button>
      </div>

      {/* Debtors List */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-sm">
            بقایا دار کسٹمرز کی فہرست ({filteredParties.length})
          </h2>
          {selectedBucket !== "ALL" && (
            <button
              onClick={() => setSelectedBucket("ALL")}
              className="text-xs text-primary hover:underline font-semibold cursor-pointer"
            >
              تمام دیکھیں
            </button>
          )}
        </div>

        <div className="divide-y divide-border">
          {filteredParties.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              اس کٹیگری میں کوئی کسٹمر موجود نہیں ہے۔
            </div>
          ) : (
            filteredParties.map((party) => (
              <div
                key={party.id}
                className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-muted/30 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      #{party.khataNumber}
                    </span>
                    <Link
                      href={`/parties/${party.id}`}
                      className="font-bold text-foreground hover:text-primary transition"
                    >
                      {party.urduName || party.name}
                    </Link>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        party.bucket === "90_PLUS"
                          ? "bg-red-500/10 text-red-600"
                          : party.bucket === "61_90"
                          ? "bg-orange-500/10 text-orange-600"
                          : party.bucket === "31_60"
                          ? "bg-amber-500/10 text-amber-600"
                          : "bg-emerald-500/10 text-emerald-600"
                      }`}
                    >
                      {party.daysOldestPending} دن پرانا
                    </span>
                  </div>
                  {party.phone && (
                    <p className="text-xs text-muted-foreground font-mono mt-0.5" dir="ltr">
                      {party.phone}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-left">
                    <p className="text-xs text-muted-foreground">کل بقایا</p>
                    <p className="font-black text-red-600 dark:text-red-400">
                      {party.balanceFormatted}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {party.phone && (
                      <a
                        href={`tel:${party.phone}`}
                        className="p-2.5 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
                        title="فون کال کریں"
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                    )}
                    {party.whatsappReminderUrl && (
                      <a
                        href={party.whatsappReminderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition text-xs font-bold shadow-xs"
                      >
                        <MessageCircle className="h-4 w-4" />
                        واٹس ایپ تقاضا
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
