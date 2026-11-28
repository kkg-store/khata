"use client";

import { useState, useTransition } from "react";
import {
  History,
  Undo2,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
} from "lucide-react";
import { undoAction } from "@/app/actions/ledger";

export interface ActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  partyId: string | null;
  summary: string;
  actorName: string;
  isSuspicious: boolean;
  suspiciousReason: string | null;
  createdAt: string;
  canUndo: boolean;
}

export function ActivityClient({ initialLogs }: { initialLogs: ActivityItem[] }) {
  const [logs, setLogs] = useState<ActivityItem[]>(initialLogs);
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const handleUndo = (logId: string) => {
    if (!confirm("کیا آپ واقعی اس ایکشن کو واپس (Undo) لینا چاہتے ہیں؟ بیلنس خود بخود پہلے والی حالت میں آ جائے گا۔")) {
      return;
    }
    setStatusMsg(null);

    startTransition(async () => {
      try {
        const res = await undoAction(logId);
        if (res.success) {
          setStatusMsg({ type: "success", text: res.message });
          // Mark the undone item
          setLogs((prev) =>
            prev.map((l) => (l.id === logId ? { ...l, canUndo: false } : l))
          );
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to undo action";
        setStatusMsg({ type: "error", text: msg });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>سرگرمیاں اور واپسی (Activity Log & Undo)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            دکان میں ہونے والی تمام تبدیلیوں کا آڈٹ ٹریل — غلط اندراج کو 1-کلک میں واپس لیں
          </p>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 border ${
            statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
              : "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-300 dark:border-red-800"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Log Feed */}
      <div className="space-y-2.5">
        {logs.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-border bg-card/50">
            <History className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
            <div className="font-bold text-sm">ابھی کوئی سرگرمی ریکارڈ نہیں ہوئی</div>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className={`p-3.5 sm:p-4 rounded-2xl border bg-card transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                log.isSuspicious
                  ? "border-amber-300 dark:border-amber-900 bg-amber-50/20 dark:bg-amber-950/10"
                  : "border-border hover:border-[var(--kkgs-primary)]/40"
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="font-bold px-2 py-0.5 rounded-md bg-muted text-foreground">
                    {log.action}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>{log.actorName}</span>
                  </span>
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {new Date(log.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </span>

                  {log.isSuspicious && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      <span>مشکوک سرگرمی: {log.suspiciousReason}</span>
                    </span>
                  )}
                </div>

                <div className="text-sm font-medium text-foreground">{log.summary}</div>
              </div>

              {/* Undo Button */}
              {log.canUndo && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleUndo(log.id)}
                  className="min-h-10 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold flex items-center justify-center gap-1.5 transition text-[var(--kkgs-primary)] shrink-0 self-start sm:self-auto active:scale-95"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>واپس لیں (Undo)</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
