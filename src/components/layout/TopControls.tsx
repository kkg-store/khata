"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages, Moon, Sun } from "lucide-react";
import { updateUiPreferencesAction } from "@/app/actions/auth";
import type { LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";

export function TopControls({
  lang,
  urduFont,
  theme,
}: {
  lang: LocaleCode;
  urduFont: UrduFontChoice;
  theme: "light" | "dark";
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

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    startTransition(async () => {
      await updateUiPreferencesAction({ theme: nextTheme });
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
          className="min-h-10 px-2.5 rounded-lg border border-border bg-card text-xs font-medium hover:bg-muted transition"
          title="Switch Urdu Font"
        >
          {urduFont === "noto_nastaliq" ? "Noto" : "Jameel"}
        </button>
      )}
      <button
        type="button"
        onClick={toggleLanguage}
        disabled={isPending}
        className="min-h-10 px-3 rounded-lg border border-border bg-card text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-muted transition"
      >
        <Languages className="h-4 w-4 text-[var(--kkgs-primary)]" />
        <span>{lang === "en" ? "اردو" : "English"}</span>
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        disabled={isPending}
        aria-label="Toggle dark mode"
        className="min-h-10 min-w-10 rounded-lg border border-border bg-card inline-flex items-center justify-center hover:bg-muted transition"
      >
        {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
      </button>
    </div>
  );
}
