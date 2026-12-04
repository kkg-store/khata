import { CheckCircle2, Package, Truck, Clock } from "lucide-react";

interface TrackPageProps {
  params: Promise<{ token: string }>;
}

const STEPS = [
  { key: "placed", label: "Order Placed", icon: Clock },
  { key: "packing", label: "Packing", icon: Package },
  { key: "out_for_delivery", label: "Out for Delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
] as const;

export default async function OrderTrackingPage({ params }: TrackPageProps) {
  const { token } = await params;

  return (
    <main
      data-testid="tracking-page"
      className="min-h-screen bg-[var(--paper)] text-[var(--text-strong)] px-4 py-8 md:px-8"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="border-b border-[var(--line)] pb-4">
          <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Order Tracking
          </p>
          <h1 data-testid="tracking-token" className="mt-1 font-mono text-xl font-bold">
            #{token.slice(0, 12)}
          </h1>
        </header>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6">
          <ol className="space-y-4" data-testid="tracking-stepper">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const active = idx === 0;
              return (
                <li
                  key={step.key}
                  className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3"
                >
                  <Icon
                    className={`h-5 w-5 ${
                      active ? "text-[var(--primary)]" : "text-[var(--text-muted)]"
                    }`}
                  />
                  <span className={active ? "font-semibold" : "text-[var(--text-muted)]"}>
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </main>
  );
}
