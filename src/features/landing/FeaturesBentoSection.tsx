import { PixelSprite, AsciiArt } from "@/components/art";
import { cornerBracket, divider } from "@/lib/art/ascii";
import type { LandingCopy } from "./copy";

export function FeaturesBentoSection({ copy }: { copy: LandingCopy }) {
  return (
    <section id="features" className="scroll-mt-20 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-[var(--font-pixel)] text-xs uppercase tracking-[0.08em] text-[var(--kkgs-slate)] sm:text-sm">
            {copy.features.kicker}
          </p>
          <h2 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold text-[var(--kkgs-pine)] sm:text-4xl">
            {copy.features.title}
          </h2>
          <p className="mt-2.5 text-base text-[var(--kkgs-slate)]">
            {copy.features.subtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {copy.features.items.map((item) => (
            <article
              key={item.id}
              className={`group relative rounded-2xl border p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] motion-reduce:hover:translate-y-0 ${
                item.highlight
                  ? "border-[var(--kkgs-pine)] bg-[var(--card)] shadow-[var(--shadow-sm)] sm:col-span-2 lg:col-span-1"
                  : "border-[var(--line)] bg-[var(--card)] shadow-[var(--shadow-sm)]"
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute end-3 top-2.5 hidden font-[var(--font-mono)] text-[10px] leading-[1.1] text-[var(--kkgs-mist)] transition-colors group-hover:text-[var(--kkgs-sage)] sm:block"
              >
                {cornerBracket.topRight.join("\n")}
              </span>

              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--paper)] transition-transform duration-200 group-hover:scale-105 motion-reduce:group-hover:scale-100">
                <PixelSprite name={item.sprite} scale={2} />
              </div>

              <h3 className="mt-4 font-[var(--font-display)] text-lg font-bold text-[var(--kkgs-pine)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--kkgs-slate)]">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-center overflow-hidden" aria-hidden="true">
          <AsciiArt
            lines={[divider]}
            className="text-xs text-[var(--kkgs-stone)]"
          />
        </div>
      </div>
    </section>
  );
}
