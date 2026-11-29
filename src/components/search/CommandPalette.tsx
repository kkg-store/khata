"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  BookOpen,
  Calculator,
  Search,
  Settings,
  ShoppingBag,
  TrendingUp,
  Wallet,
  Globe,
  SunMoon,
  Sparkles,
} from "lucide-react";
import { updateUiPreferencesAction } from "@/app/actions/auth";

export function CommandPalette({
  lang,
}: {
  lang: "ur" | "en";
  theme?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          (e.target instanceof HTMLElement && e.target.isContentEditable) ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        ) {
          return;
        }
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const navigate = (url: string) => {
    setOpen(false);
    router.push(url);
  };

  const toggleLanguage = async () => {
    setOpen(false);
    await updateUiPreferencesAction({ lang: lang === "ur" ? "en" : "ur" });
    window.location.reload();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/30 backdrop-blur-sm">
      <div
        className="fixed inset-0"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg rounded-2xl bg-[var(--cream-50)] border border-[var(--sky-200)] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        <Command className="w-full flex flex-col focus:outline-none">
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-[var(--sky-200)] bg-[var(--sky-50)]">
            <Search className="h-4 w-4 text-[var(--slate-500)] shrink-0" />
            <Command.Input
              placeholder={lang === "ur" ? "تلاش کریں یا کمانڈ درج کریں... (Ctrl + K)" : "Type a command or search... (Ctrl + K)"}
              className="w-full bg-transparent text-sm text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none"
              autoFocus
            />
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded border border-[var(--sky-200)] bg-[var(--cream-50)] text-[var(--slate-500)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-72 overflow-y-auto p-2 space-y-1">
            <Command.Empty className="py-6 text-center text-xs text-[var(--slate-500)]">
              No matching pages or actions found.
            </Command.Empty>

            <Command.Group heading="Navigation" className="text-[10px] font-semibold uppercase tracking-wider text-[var(--slate-500)] px-2 py-1">
              <Command.Item
                onSelect={() => navigate("/parties")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[var(--blue-600)]" />
                <span>Customer Ledger & Parties (کھاتہ داران)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/pos")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <Calculator className="h-4 w-4 text-[var(--slate-900)]" />
                <span>Counter POS & Billing (پی او ایس)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/cashbook")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <Wallet className="h-4 w-4 text-[var(--green-700)]" />
                <span>Daily Cashbook (روزنامچہ کیش بک)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/reports")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <TrendingUp className="h-4 w-4 text-[var(--blue-600)]" />
                <span>Financial Reports & P&L (مالی رپورٹس)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/store")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-[var(--blue-600)]" />
                <span>Online Storefront (آن لائن اسٹور)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/admin/design-system")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[var(--blue-600)]" />
                <span>Design System Showcase (ڈیزائن سسٹم)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate("/settings/shop")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <Settings className="h-4 w-4 text-[var(--slate-500)]" />
                <span>Shop Settings & Preferences (سیٹنگز)</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Preferences" className="text-[10px] font-semibold uppercase tracking-wider text-[var(--slate-500)] px-2 py-1 pt-2">
              <Command.Item
                onSelect={toggleLanguage}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--slate-900)] hover:bg-[var(--sky-100)] cursor-pointer"
              >
                <Globe className="h-4 w-4 text-[var(--blue-600)]" />
                <span>Switch Language ({lang === "ur" ? "English" : "اردو"})</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
