"use client";

import { useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { useMotion, type MotionLevel } from "@/hooks/use-motion";

const ANIMATIONS = [
  { id: "A01", name: "Shutter Preloader", trigger: "Session start" },
  { id: "A02", name: "Route & Page Transitions", trigger: "Navigation" },
  { id: "A03", name: "Add-to-Cart Fly", trigger: "Add button" },
  { id: "A04", name: "Cart Drawer & Stepper", trigger: "Cart open / qty" },
  { id: "A05", name: "Order Journey Stepper", trigger: "Order status change" },
  { id: "A06", name: "Rider Route Schematic", trigger: "Stop update" },
  { id: "A07", name: "Kanban Drag Physics", trigger: "Card drag / move" },
  { id: "A08", name: "Money & Number Motion", trigger: "Balance change" },
  { id: "A09", name: "Khata PAID Stamp", trigger: "Balance reaches 0" },
  { id: "A10", name: "Thermal Receipt Print", trigger: "Receipt ready" },
];

export default function MotionGalleryPage() {
  const [level, setLevel] = useState<MotionLevel>("full");
  const [playing, setPlaying] = useState(true);
  const motion = useMotion(level);

  return (
    <main
      data-testid="motion-gallery-page"
      data-motion={motion.level}
      className="min-h-screen bg-[var(--paper)] text-[var(--text-strong)] p-6 md:p-10"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <h1 className="text-2xl font-bold">Motion Gallery (A01–A20)</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Level: {motion.level} • Tier: {motion.tier} • Dir: {motion.dir}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(["full", "reduced", "off"] as const).map((m) => (
              <button
                key={m}
                type="button"
                data-testid={`motion-level-${m}`}
                onClick={() => setLevel(m)}
                className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-medium ${
                  level === m
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]"
                    : "border-[var(--line-strong)] bg-[var(--card)]"
                }`}
              >
                {m.toUpperCase()}
              </button>
            ))}
            <button
              type="button"
              data-testid="motion-play-toggle"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line-strong)] bg-[var(--card)] px-3 py-2 text-sm"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              data-testid="motion-reset"
              onClick={() => setPlaying(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line-strong)] bg-[var(--card)] px-3 py-2 text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ANIMATIONS.map((anim) => (
            <div
              key={anim.id}
              data-testid={`motion-card-${anim.id}`}
              data-motion={anim.id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4"
            >
              <div className="font-mono text-xs text-[var(--text-muted)]">{anim.id}</div>
              <div className="mt-1 font-semibold">{anim.name}</div>
              <div className="mt-1 text-xs text-[var(--text-muted)]">
                Trigger: {anim.trigger}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
