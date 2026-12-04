import { Truck, CheckSquare, Banknote } from "lucide-react";

export default function RiderPwaPage() {
  return (
    <main
      data-testid="rider-pwa-page"
      className="min-h-screen bg-[var(--paper)] text-[var(--text-strong)] px-4 py-6"
    >
      <div className="mx-auto max-w-md space-y-6">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2.5">
            <Truck className="h-5 w-5 text-[var(--primary)]" />
            <h1 className="text-xl font-bold">Rider Runs</h1>
          </div>
          <span className="rounded-full border border-[var(--line-strong)] px-3 py-1 text-xs font-medium">
            Offline Ready
          </span>
        </header>

        <section
          data-testid="rider-empty-runs"
          className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 text-center"
        >
          <CheckSquare className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
          <p className="mt-3 text-base font-semibold">No active delivery runs</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Assigned delivery runs and 4-digit proof-of-delivery codes will appear here.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Banknote className="h-4 w-4 text-[var(--text-muted)]" />
              <span className="text-sm font-medium">Cash to Settle</span>
            </div>
            <span data-testid="rider-cash-expected" className="font-mono text-sm font-bold">
              Rs 0
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
