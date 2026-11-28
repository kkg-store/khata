"use client";

import { useEffect, useState } from "react";
import {
  subscribeSyncStatus,
  processOfflineSyncQueue,
  SyncStatus,
} from "@/lib/offline/sync-engine";
import { WifiOff, RefreshCw, CheckCircle2 } from "lucide-react";

export function OfflineSyncStatus() {
  const [status, setStatus] = useState<SyncStatus>({
    isOnline: true,
    isSyncing: false,
    pendingCount: 0,
    lastSyncedAt: null,
  });

  useEffect(() => {
    return subscribeSyncStatus((s) => {
      setStatus(s);
    });
  }, []);

  // Hide if online and no pending items and not syncing
  if (status.isOnline && status.pendingCount === 0 && !status.isSyncing) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-sm">
      <div
        className={`px-3.5 py-2.5 rounded-2xl shadow-lg border backdrop-blur-md flex items-center gap-2.5 text-xs transition-all duration-300 ${
          !status.isOnline
            ? "bg-amber-500/90 text-white border-amber-600"
            : status.isSyncing
            ? "bg-blue-600/90 text-white border-blue-700"
            : "bg-emerald-600/90 text-white border-emerald-700"
        }`}
      >
        {!status.isOnline ? (
          <WifiOff className="w-4 h-4 shrink-0 animate-pulse" />
        ) : status.isSyncing ? (
          <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}

        <div className="flex-1">
          {!status.isOnline ? (
            <div>
              <span className="font-bold">آپ آف لائن ہیں (Offline)</span>
              {status.pendingCount > 0 && (
                <span className="block text-[10px] opacity-90">
                  {status.pendingCount} اندراجات لوکل اسٹوریج میں محفوظ ہیں
                </span>
              )}
            </div>
          ) : status.isSyncing ? (
            <div>
              <span className="font-bold">ہم آہنگی جاری ہے (Syncing)...</span>
              <span className="block text-[10px] opacity-90">
                {status.pendingCount} اندراجات سرور پر منتقل ہو رہے ہیں
              </span>
            </div>
          ) : (
            <div>
              <span className="font-bold">{status.pendingCount} غیر منتقل شدہ اندراجات</span>
            </div>
          )}
        </div>

        {status.isOnline && !status.isSyncing && status.pendingCount > 0 && (
          <button
            type="button"
            onClick={() => processOfflineSyncQueue()}
            className="px-2 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-[10px] font-bold tracking-tight transition"
          >
            ابھی سنک کریں
          </button>
        )}
      </div>
    </div>
  );
}
