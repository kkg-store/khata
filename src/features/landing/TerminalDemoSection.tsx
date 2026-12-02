"use client";

import { useState } from "react";
import { SkipForward, RotateCcw, Terminal } from "lucide-react";
import { AsciiArt } from "@/components/art";
import { terminalDemo, divider } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function TerminalDemoSection({ copy }: { copy: LandingCopy }) {
  const [skipped, setSkipped] = useState(false);
  const [runKey, setRunKey] = useState(0);

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
              {copy.terminal.kicker}
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-3xl">
              {copy.terminal.title}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--kkgs-slate)] sm:text-base">
              {copy.terminal.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!skipped ? (
              <button
                type="button"
                onClick={() => setSkipped(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] px-3.5 text-sm font-medium text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.terminal.skipButton}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSkipped(false);
                  setRunKey((k) => k + 1);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] px-3.5 text-sm font-medium text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.terminal.replayButton}</span>
              </button>
            )}
          </div>
        </div>

        <div
          dir="ltr"
          className="mt-6 overflow-hidden rounded-2xl border-2 border-[var(--kkgs-pine)] bg-[var(--kkgs-pine)] text-[var(--paper)] shadow-[var(--shadow-md)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--kkgs-slate)] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-[var(--font-mono)] text-[var(--paper)]">
              <Terminal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>kkgs-khata-cli</span>
            </div>
            <span className="font-[var(--font-mono)] text-[var(--kkgs-mist)]">
              {skipped ? copy.terminal.skippedNotice : "UTF-8 · en-PK"}
            </span>
          </div>
          <div className="overflow-x-auto p-4 sm:p-6">
            <AsciiArt
              key={`${runKey}-${skipped ? "static" : "type"}`}
              scene={terminalDemo}
              animate={skipped ? "none" : "type"}
              speed={18}
              className="text-[var(--paper)]"
            />
          </div>
        </div>

        <div className="mt-10 flex justify-center overflow-hidden" aria-hidden="true">
          <AsciiArt
            lines={[divider]}
            className="text-xs text-[var(--kkgs-stone)]"
          />
        </div>
      </div>
    </section>
  );
}
