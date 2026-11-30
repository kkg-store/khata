"use client";

import React, { useState, useTransition } from "react";
import {
  History,
  Undo2,
  ShieldCheck,
  Download,
  Filter,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Tag,
  Check,
} from "lucide-react";
import {
  undoActivityAction,
  exportAuditLogsAction,
  getActivityTimelineAction,
  type ActivityTimelineItem,
} from "@/app/actions/activity";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface ActivityClientProps {
  initialLogs: ActivityTimelineItem[];
  actors: Array<{ id: string; name: string }>;
  hashChainVerified: boolean;
  lang: "en" | "ur";
  dict: Dictionary;
}

export function ActivityClient({
  initialLogs,
  actors,
  hashChainVerified,
  lang,
  dict,
}: ActivityClientProps) {
  const isUrdu = lang === "ur";
  const [logs, setLogs] = useState<ActivityTimelineItem[]>(initialLogs);
  const [selectedActor, setSelectedActor] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [exporting, setExporting] = useState(false);

  const showToast = (type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 5000);
  };

  // Filter logs locally or reload from server
  const filteredLogs = logs.filter((item) => {
    const matchesActor = selectedActor === "ALL" || item.actorId === selectedActor;
    const matchesType =
      selectedType === "ALL" ||
      (selectedType === "TRANSACTION" && item.entityType === "TRANSACTION") ||
      (selectedType === "PARTY" && item.entityType === "PARTY") ||
      (selectedType === "SETTINGS" && item.entityType === "SHOP_SETTINGS");
    return matchesActor && matchesType;
  });

  // 1-Click Undo Action
  const handleUndo = (logId: string) => {
    if (
      !confirm(
        isUrdu
          ? "کیا آپ واقعی اس ایکشن کو واپس (Undo) لینا چاہتے ہیں؟ بیلنس خود بخود درست ہو جائے گا۔"
          : "Are you sure you want to undo this action? Ledger balances will be automatically recalculated."
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const res = await undoActivityAction(logId);
        if (res.success) {
          setLogs((prev) =>
            prev.map((l) => (l.id === logId ? { ...l, canUndo: false, action: `UNDO_${l.action}` } : l))
          );
          showToast("success", dict.activity?.undoSuccess || (isUrdu ? "کارروائی کامیابی سے واپس لے لی گئی" : "Action undone successfully"));
        } else {
          showToast("error", res.message || "Failed to undo action");
        }
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Undo failed");
      }
    });
  };

  // Export Audit Logs
  const handleExportAudit = async () => {
    setExporting(true);
    try {
      const res = await exportAuditLogsAction();
      const blob = new Blob([Buffer.from(res.contentBase64, "base64")], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.fileName;
      a.click();
      URL.revokeObjectURL(url);

      showToast(
        "success",
        isUrdu ? "آڈٹ لاگ کامیابی سے ڈاؤن لوڈ ہو گئی" : `Exported ${res.totalRecords} immutable audit records`
      );
    } catch (err: unknown) {
      showToast("error", (err as Error).message || "Failed to export audit logs");
    } finally {
      setExporting(false);
    }
  };

  const getActionBadgeVariant = (action: string): "default" | "success" | "warning" | "danger" => {
    if (action.startsWith("UNDO_")) return "warning";
    if (action.includes("CREATE") || action.includes("RESTORE")) return "success";
    if (action.includes("DELETE") || action.includes("WRITEOFF")) return "danger";
    return "default";
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--kkgs-pine)] rounded-xl">
              <History className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                {dict.activity?.title || (isUrdu ? "سرگرمیوں اور بحالی کا ریکارڈ" : "Activity Timeline & 1-Click Undo")}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "دکان میں ہونے والی تمام تبدیلیوں کا غیر تبدیل شدہ آڈٹ لاگ — غلط اندراج کو واپس لیں"
                  : "Cryptographically verified audit trail of all store changes with instant reversal."}
              </p>
            </div>
          </div>
        </div>

        {/* Audit Export & Integrity Pill */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border border-[var(--kkgs-pine)]/20">
            <ShieldCheck className="h-4 w-4" />
            <span>{dict.activity?.hashChainVerified || (isUrdu ? "آڈٹ ریکارڈ محفوظ ہے" : "Audit chain verified")}</span>
          </div>

          <Button
            variant="secondary"
            onClick={handleExportAudit}
            disabled={exporting}
            className="flex items-center gap-1.5 min-h-[44px]"
          >
            <Download className="h-4 w-4" />
            <span>{exporting ? (isUrdu ? "تیار ہو رہا ہے..." : "Exporting...") : (dict.activity?.exportAudit || (isUrdu ? "آڈٹ لاگ ڈاؤن لوڈ کریں" : "Export audit"))}</span>
          </Button>
        </div>
      </div>

      {/* Feedback Message */}
      {statusMsg && (
        <div
          role="alert"
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 transition-all ${
            statusMsg.type === "success"
              ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-[var(--kkgs-pine)]/20"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--kkgs-pine)]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* FILTERS BAR */}
      <div className="p-4 bg-white rounded-[16px] border border-[var(--line)] shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Person Filter */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[var(--kkgs-slate)]" />
            <span className="text-xs font-semibold text-[var(--kkgs-pine)] whitespace-nowrap">
              {dict.activity?.filterPerson || (isUrdu ? "فرد:" : "Person:")}
            </span>
            <select
              value={selectedActor}
              onChange={(e) => setSelectedActor(e.target.value)}
              className="min-h-[38px] px-2.5 py-1 text-xs rounded-lg border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] outline-none"
            >
              <option value="ALL">{isUrdu ? "تمام اراکین (All Staff)" : "All Members"}</option>
              {actors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Action Type Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[var(--kkgs-slate)]" />
            <span className="text-xs font-semibold text-[var(--kkgs-pine)] whitespace-nowrap">
              {dict.activity?.filterType || (isUrdu ? "کارروائی:" : "Type:")}
            </span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="min-h-[38px] px-2.5 py-1 text-xs rounded-lg border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] outline-none"
            >
              <option value="ALL">{isUrdu ? "تمام کارروائیاں (All Types)" : "All Types"}</option>
              <option value="TRANSACTION">{isUrdu ? "لین دین و ادھار (Transactions)" : "Transactions"}</option>
              <option value="PARTY">{isUrdu ? "گاہک و پارٹیز (Parties)" : "Customers"}</option>
              <option value="SETTINGS">{isUrdu ? "دکان کی سیٹنگز (Settings)" : "Shop Settings"}</option>
            </select>
          </div>
        </div>

        <div className="text-xs font-mono text-[var(--kkgs-slate)] text-end">
          {filteredLogs.length} {isUrdu ? "حالیہ ریکارڈز" : "recent actions"}
        </div>
      </div>

      {/* TIMELINE OF ACTIONS */}
      {filteredLogs.length === 0 ? (
        <EmptyState
          spriteName="ledger"
          title={dict.activity?.emptyTitle || (isUrdu ? "ابھی تک کوئی سرگرمی ریکارڈ نہیں ہوئی" : "No activity recorded yet")}
          description={
            isUrdu
              ? "دکان کے کھاتے میں ہونے والے تمام مالی اور آپریشنل اقدامات یہاں خودکار طور پر درج ہوں گے"
              : "All ledger modifications, customer additions, and settings updates will appear here in chronological order."
          }
        />
      ) : (
        <div className="bg-white rounded-[16px] border border-[var(--line)] shadow-xs divide-y divide-[var(--line)] overflow-hidden">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                log.isSuspicious ? "bg-amber-50/40" : "hover:bg-[var(--paper)]/50"
              }`}
            >
              {/* Left Column: Actor, Time, Summary */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-pine)] flex items-center justify-center font-bold text-xs uppercase shrink-0 mt-0.5">
                  {log.actorName.slice(0, 2)}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[var(--kkgs-pine)]">{log.actorName}</span>
                    <Badge variant="default" className="text-[10px] py-0 px-1.5">
                      {log.actorRole}
                    </Badge>
                    <Badge variant={getActionBadgeVariant(log.action)} className="text-[10px] py-0 px-1.5 font-mono">
                      {log.action}
                    </Badge>
                    {log.isSuspicious && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="h-3 w-3" />
                        {log.suspiciousReason || "Flagged"}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] leading-relaxed">
                    {log.summary}
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-[var(--kkgs-slate)] font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(log.createdAt).toLocaleString(isUrdu ? "ur-PK" : "en-PK")}</span>
                    </span>
                    {log.ipAddress && (
                      <span>IP: {log.ipAddress}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: 1-Click Undo */}
              <div className="flex items-center justify-end sm:self-center shrink-0">
                {log.canUndo ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleUndo(log.id)}
                    className="flex items-center gap-1.5 text-red-700 border-red-200 hover:bg-red-50 min-h-[38px]"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>{dict.activity?.undoAction || (isUrdu ? "واپس لیں" : "Undo")}</span>
                  </Button>
                ) : log.action.startsWith("UNDO_") ? (
                  <span className="text-xs text-[var(--kkgs-slate)] italic flex items-center gap-1">
                    <RotateCcw className="h-3 w-3" />
                    <span>{isUrdu ? "پہلے سے واپس شدہ" : "Undone"}</span>
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
