"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  Search,
  BookOpen,
  Calculator,
  Wallet,
  ArrowLeftRight,
  TrendingUp,
  Boxes,
  Store,
  Users,
  Settings,
  ShieldCheck,
  DatabaseBackup,
  History,
  CircleHelp,
  Languages,
  Sparkles,
  PlusCircle,
  FileText,
  UserPlus,
  Eye,
} from "lucide-react";
import { updateUiPreferencesAction } from "@/app/actions/auth";
import { useUiPreferences } from "@/components/providers/UiPreferenceContext";

interface CommandPaletteProps {
  lang?: "en" | "ur";
  onOpenQuickEntry?: (type?: "udhaar" | "jama" | "expense") => void;
}

export function CommandPalette({
  lang = "en",
  onOpenQuickEntry,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { motionSetting, setMotionSetting, showDecorativeArt, toggleDecorativeArt } = useUiPreferences();
  const isUrdu = lang === "ur";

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
        setOpen((prev) => !prev);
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
    const nextLang = lang === "ur" ? "en" : "ur";
    await updateUiPreferencesAction({ lang: nextLang });
    window.location.reload();
  };

  const cycleMotionSetting = () => {
    const next = motionSetting === "full" ? "reduced" : motionSetting === "reduced" ? "off" : "full";
    setMotionSetting(next);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="fixed inset-0"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-xl rounded-2xl bg-[var(--paper)] border border-[var(--line)] shadow-2xl overflow-hidden z-10">
        <Command
          className="w-full flex flex-col focus:outline-none"
          filter={(value, search) => {
            // Fuzzy search handling English, Roman Urdu, and Urdu text
            const normalizedValue = value.toLowerCase();
            const normalizedSearch = search.trim().toLowerCase();
            if (normalizedValue.includes(normalizedSearch)) return 1;
            return 0;
          }}
        >
          {/* Search Input Bar */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--line)] bg-[var(--card)]">
            <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <Command.Input
              placeholder={
                isUrdu
                  ? "تلاش کریں یا کمانڈ درج کریں... (Ctrl + K)"
                  : "Type a command, search khata, or jump to page... (Ctrl + K)"
              }
              className="w-full bg-transparent text-sm text-[var(--text-strong)] placeholder:text-[var(--text-muted)] focus:outline-none font-ui"
              autoFocus
            />
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded-md border border-[var(--line)] bg-[var(--paper)] text-[var(--text-muted)]">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <Command.List className="max-h-80 overflow-y-auto p-2 space-y-1.5 font-ui">
            <Command.Empty className="py-8 text-center text-xs text-[var(--text-muted)]">
              {isUrdu ? "کوئی نتیجہ نہیں ملا۔" : "No matching pages, customers, or actions found."}
            </Command.Empty>

            {/* 1. Actions Group */}
            <Command.Group
              heading={isUrdu ? "فوری کارروائیاں" : "Actions / فوری کارروائی"}
              className="text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase px-2 py-1"
            >
              <Command.Item
                value="new entry udhaar diya record credit نیا ادھار اندراج"
                onSelect={() => {
                  setOpen(false);
                  onOpenQuickEntry?.("udhaar");
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] hover:text-[var(--kkgs-pine)] cursor-pointer select-none transition"
              >
                <PlusCircle className="h-4 w-4 text-[var(--danger)]" />
                <span className="flex-1">Record Udhaar Given / ادھار دیا</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">Udhaar</span>
              </Command.Item>

              <Command.Item
                value="add payment paise mile cash received وصولی پیسے ملے"
                onSelect={() => {
                  setOpen(false);
                  onOpenQuickEntry?.("jama");
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] hover:text-[var(--kkgs-pine)] cursor-pointer select-none transition"
              >
                <PlusCircle className="h-4 w-4 text-[var(--success)]" />
                <span className="flex-1">Record Payment Received / پیسے ملے</span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">Jama</span>
              </Command.Item>

              <Command.Item
                value="add customer new party گاہک شامل کریں"
                onSelect={() => navigate("/app/khata?action=new-customer")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] hover:text-[var(--kkgs-pine)] cursor-pointer select-none transition"
              >
                <UserPlus className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span className="flex-1">Add New Customer / نیا گاہک</span>
              </Command.Item>

              <Command.Item
                value="create receipt print slip رسید بنائیں"
                onSelect={() => navigate("/app/receipts")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] hover:text-[var(--kkgs-pine)] cursor-pointer select-none transition"
              >
                <FileText className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span className="flex-1">Create Digital Receipt / رسید جاری کریں</span>
              </Command.Item>
            </Command.Group>

            {/* 2. Pages Navigation Group */}
            <Command.Group
              heading={isUrdu ? "صفحات" : "Pages / صفحات"}
              className="text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase px-2 py-1 pt-2"
            >
              <Command.Item
                value="home dashboard مرکزی صفحہ ہوم"
                onSelect={() => navigate("/app")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <BookOpen className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Home Dashboard (ہوم)</span>
              </Command.Item>

              <Command.Item
                value="khata customer ledgers parties کھاتہ داران گاہک"
                onSelect={() => navigate("/app/khata")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Users className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Khata Customer Directory (کھاتہ)</span>
              </Command.Item>

              <Command.Item
                value="pos counter barcode scanner کاؤنٹر پی او ایس"
                onSelect={() => navigate("/app/pos")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Calculator className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Counter POS & Barcode Checkout (کاؤنٹر)</span>
              </Command.Item>

              <Command.Item
                value="cashbook roznamcha daily closing روزنامچہ کیش بک"
                onSelect={() => navigate("/app/cashbook")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Wallet className="h-4 w-4 text-[var(--success)]" />
                <span>Daily Cashbook & Accounts (روزنامچہ)</span>
              </Command.Item>

              <Command.Item
                value="transactions audit journal لین دین"
                onSelect={() => navigate("/app/transactions")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <ArrowLeftRight className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Transactions Journal (لین دین)</span>
              </Command.Item>

              <Command.Item
                value="reports profit loss ageing مالی رپورٹس نفع نقصان"
                onSelect={() => navigate("/app/reports")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <TrendingUp className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Financial Reports & P&L (رپورٹس)</span>
              </Command.Item>

              <Command.Item
                value="stock inventory items expiry اسٹاک سامان"
                onSelect={() => navigate("/app/inventory")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Boxes className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Stock & Inventory (اسٹاک)</span>
              </Command.Item>

              <Command.Item
                value="storefront online shop آن لائن دکان"
                onSelect={() => navigate("/app/storefront")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Store className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Online Storefront (آن لائن دکان)</span>
              </Command.Item>

              <Command.Item
                value="activity undo timeline سرگرمیاں واپسی"
                onSelect={() => navigate("/app/activity")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <History className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Activity & Undo Trail (سرگرمیاں)</span>
              </Command.Item>
            </Command.Group>

            {/* 3. Settings & Preferences Group */}
            <Command.Group
              heading={isUrdu ? "ترتیبات اور ترجیحات" : "Settings / ترتیبات"}
              className="text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase px-2 py-1 pt-2"
            >
              <Command.Item
                value="switch language urdu english زبان تبدیل کریں"
                onSelect={toggleLanguage}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Languages className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span className="flex-1">
                  Switch Language ({lang === "ur" ? "English" : "اردو"})
                </span>
              </Command.Item>

              <Command.Item
                value="motion animations speed اینیمیشن رفتار"
                onSelect={cycleMotionSetting}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Sparkles className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span className="flex-1">
                  Motion Level: <span className="capitalize font-mono">{motionSetting}</span>
                </span>
              </Command.Item>

              <Command.Item
                value="decorative art pixel ascii تصاویر ڈیکوریشن"
                onSelect={toggleDecorativeArt}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Eye className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span className="flex-1">
                  Decorative Art: <span className="font-mono">{showDecorativeArt ? "On" : "Off"}</span>
                </span>
              </Command.Item>

              <Command.Item
                value="shop settings backup security سیٹنگز بیک اپ سیکیورٹی"
                onSelect={() => navigate("/app/settings")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <Settings className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Shop Settings & Preferences (سیٹنگز)</span>
              </Command.Item>

              <Command.Item
                value="secure backup drive کلاؤڈ بیک اپ"
                onSelect={() => navigate("/app/backup")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <DatabaseBackup className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Cloud & Local Backup (بیک اپ)</span>
              </Command.Item>

              <Command.Item
                value="security 2fa pin حفاظت دو فیکٹر"
                onSelect={() => navigate("/app/security")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Security & 2FA (حفاظت)</span>
              </Command.Item>
            </Command.Group>

            {/* 4. Help Group */}
            <Command.Group
              heading={isUrdu ? "رہنمائی اور مدد" : "Help / مدد"}
              className="text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase px-2 py-1 pt-2"
            >
              <Command.Item
                value="help tour faq keyboard shortcuts رہنمائی"
                onSelect={() => navigate("/app/help")}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--accent-soft)] cursor-pointer select-none transition"
              >
                <CircleHelp className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Help Center & Keyboard Tour (مدد)</span>
              </Command.Item>
            </Command.Group>
          </Command.List>

          {/* ASCII Shortcut Hint Line Footer */}
          <div className="px-4 py-2.5 border-t border-[var(--line)] bg-[var(--card)] font-mono text-[11px] text-[var(--text-muted)] flex items-center justify-between select-none">
            <span className="tracking-tight">
              [↑↓] Move &nbsp; [↵] Select &nbsp; [ESC] Close
            </span>
            <span className="hidden sm:inline text-[10px] text-[var(--kkgs-pine)]">
              KKGS Khata
            </span>
          </div>
        </Command>
      </div>
    </div>
  );
}

export default CommandPalette;
