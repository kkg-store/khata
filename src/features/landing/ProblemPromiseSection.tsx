import { PixelSprite, AsciiArt } from "@/components/art";
import { dividers } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function ProblemPromiseSection({ copy }: { copy: LandingCopy }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
            {copy.problems.kicker}
          </p>
          <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
            {copy.problems.title}
          </h2>
          <p className="mt-2.5 text-base text-[var(--kkgs-slate)]">
            {copy.problems.subtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {copy.problems.items.map((item) => (
            <article
              key={item.problemTitle}
              className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow-sm)]"
            >
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--muted-bg)]">
                  <PixelSprite name={item.sprite} scale={2} />
                </div>
                <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[var(--kkgs-pine)]">
                  {item.problemTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--kkgs-slate)]">
                  {item.problemBody}
                </p>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--success)]">
                  {item.promiseLabel}
                </p>
                <p className="mt-1 text-sm font-medium leading-relaxed text-[var(--kkgs-pine)]">
                  {item.promiseBody}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-center overflow-hidden" aria-hidden="true">
          <AsciiArt
            lines={[dividers.doubleDash]}
            className="text-xs text-[var(--kkgs-stone)]"
          />
        </div>
      </div>
    </section>
  );
}
