"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { updateUiPreferencesAction } from "@/app/actions/auth";
import type { LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";

export function TopControls({
  lang,
  urduFont,
}: {
  lang: LocaleCode;
  urduFont: UrduFontChoice;
  theme?: "light" | "dark";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toggleLanguage = () => {
    const nextLang: LocaleCode = lang === "en" ? "ur" : "en";
    startTransition(async () => {
      await updateUiPreferencesAction({ lang: nextLang });
      router.refresh();
    });
  };

  const toggleFont = () => {
    const nextFont: UrduFontChoice =
      urduFont === "noto_nastaliq" ? "jameel_noori" : "noto_nastaliq";
    startTransition(async () => {
      await updateUiPreferencesAction({ urduFont: nextFont });
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      {lang === "ur" && (
        <button
          type="button"
          onClick={toggleFont}
          disabled={isPending}
          className="min-h-11 px-3 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-medium text-[var(--slate-800)] hover:bg-[var(--sky-100)] transition"
          title="Switch Urdu Font"
        >
          {urduFont === "noto_nastaliq" ? "Noto" : "Jameel"}
        </button>
      )}
      <button
        type="button"
        onClick={toggleLanguage}
        disabled={isPending}
        className="min-h-11 px-3.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--slate-800)] inline-flex items-center gap-2 hover:bg-[var(--sky-100)] hover:text-[var(--blue-700)] shadow-sm transition"
      >
        <Languages className="h-4 w-4 text-[var(--blue-600)]" />
        <span>{lang === "en" ? "اردو" : "English"}</span>
      </button>
    </div>
  );
}
