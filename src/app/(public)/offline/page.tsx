"use client";

import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold">KKGS Khata — You are offline</h1>
        <p dir="rtl" className="text-base text-muted-foreground">
          آپ کا انٹرنیٹ منقطع ہے۔ کنکشن بحال ہونے پر دوبارہ کوشش کریں۔
        </p>
        <p className="text-sm text-muted-foreground">
          Kamran Karyana General Store Khata requires a connection for this page. Queued offline
          entries will sync automatically when you reconnect.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="w-full min-h-12 rounded-xl bg-[var(--kkgs-primary)] text-white font-semibold text-sm"
        >
          Retry Connection
        </button>
      </div>
    </div>
  );
}
