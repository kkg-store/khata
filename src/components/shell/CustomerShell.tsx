"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  BookOpen,
  CreditCard,
  ShoppingBag,
  Receipt,
  FileSpreadsheet,
  Users,
  Settings,
  CircleHelp,
  Globe,
  LogOut,
  Menu,
  X,
  Bell,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { signOutCurrentAction, updateUiPreferencesAction } from "@/app/actions/auth";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/shell/Preloader";
import { OfflineSyncStatus } from "@/components/offline/OfflineSyncStatus";
import { ShellProvider, useShellContext } from "@/components/shell/ShellContext";
import type { ActiveShopBranding } from "@/lib/auth/branding";
import type { LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";

export interface CustomerShellProps {
  branding?: Partial<ActiveShopBranding>;
  lang?: LocaleCode;
  urduFont?: UrduFontChoice;
  user: {
    name: string | null;
    email: string;
    phone?: string | null;
  };
  pageTitle?: string;
  children: React.ReactNode;
}

export function CustomerShell({
  branding = {
    shopId: "shop-default",
    name: "Kamran Store",
    fullName: "Kamran Karyana General Store",
    phone: "+92 300 0000000",
    address: "Main Bazar",
    tagline: "Digital Ledger & Store Management",
    logoUrl: "/icons/kkgs-monogram.svg",
    primaryColor: "#2C423F",
    accentColor: "#E3E9E7",
  },
  lang = "en",
  user,
  pageTitle,
  children,
}: CustomerShellProps) {
  const pathname = usePathname();
  const isUrdu = lang === "ur";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { hasShell } = useShellContext();

  if (hasShell) {
    return <>{children}</>;
  }

  const toggleLanguage = async () => {
    const nextLang = lang === "ur" ? "en" : "ur";
    await updateUiPreferencesAction({ lang: nextLang });
    window.location.reload();
  };

  const navItems = [
    { href: "/me", altHref: "/customer", label: "My Khata", labelUrdu: "میرا کھاتہ", icon: House },
    { href: "/me/ledger", altHref: "/customer/ledger", label: "Ledger", labelUrdu: "کھاتہ تفصیل", icon: BookOpen },
    { href: "/me/pay", altHref: "/customer/pay", label: "Pay Online", labelUrdu: "ادائیگی", icon: CreditCard },
    { href: "/me/orders", altHref: "/customer/orders", label: "Orders", labelUrdu: "آرڈرز", icon: ShoppingBag },
    { href: "/me/shop", altHref: "/customer/shop", label: "Store", labelUrdu: "دکان کا سامان", icon: ShoppingBag },
    { href: "/me/receipts", altHref: "/customer/receipts", label: "Receipts", labelUrdu: "رسیدیں", icon: Receipt },
    { href: "/me/statements", altHref: "/customer/statement", label: "Statements", labelUrdu: "اسٹیٹمنٹ", icon: FileSpreadsheet },
    { href: "/me/household", altHref: "/customer/household", label: "Family", labelUrdu: "گھر والے", icon: Users },
    { href: "/me/settings", altHref: "/customer/settings", label: "Settings", labelUrdu: "سیٹنگز", icon: Settings },
    { href: "/me/help", altHref: "/customer/help", label: "Help", labelUrdu: "مدد", icon: CircleHelp },
  ];

  return (
    <ShellProvider shellType="customer">
    <div className="min-h-[100dvh] flex flex-col bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <Preloader />

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--line)] bg-[var(--card)]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
        {/* Left: Shop Logo and Name */}
        <Link href="/me" className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-2xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-display font-bold text-lg shadow-sm shrink-0">
            K
          </div>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-base tracking-tight text-[var(--text-strong)] truncate">
              {branding.name}
            </h1>
            <p className="text-[11px] text-[var(--text-muted)] truncate -mt-0.5">
              {branding.fullName}
            </p>
          </div>
        </Link>

        {/* Right: Language switch, Customer Name, Sign out */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleLanguage}
            className="min-h-[38px] px-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-xs font-bold text-[var(--text-strong)] flex items-center gap-1.5 transition"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
            <span>{isUrdu ? "English" : "اردو"}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--line)] text-xs">
            <div className="h-6 w-6 rounded-lg bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-bold text-[10px]">
              {user.name ? user.name[0].toUpperCase() : "C"}
            </div>
            <span className="font-semibold text-[var(--text-strong)] max-w-[120px] truncate">
              {user.name || "Customer"}
            </span>
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOutCurrentAction();
              window.location.href = "/login";
            }}
            className="h-9 w-9 rounded-xl hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] text-[var(--text-muted)] flex items-center justify-center transition"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="sm:hidden h-9 w-9 rounded-xl border border-[var(--line)] bg-[var(--paper)] flex items-center justify-center text-[var(--text-strong)]"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Body with Slim Left Rail on Desktop */}
      <div className="flex-1 flex max-w-[1280px] w-full mx-auto">
        {/* Slim Left Rail (Desktop >= 1024px) */}
        <aside className="hidden lg:flex flex-col w-20 shrink-0 border-e border-[var(--line)] bg-[var(--card)] py-4 items-center space-y-2 select-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              pathname === item.altHref ||
              pathname.startsWith(item.href + "/");
            const label = isUrdu ? item.labelUrdu : item.label;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={label}
                className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-1 transition ${
                  isActive
                    ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] font-bold shadow-xs"
                    : "text-[var(--text-muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--text-strong)]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[9px] tracking-tight text-center leading-none truncate max-w-[50px]">
                  {label}
                </span>
              </Link>
            );
          })}
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 pb-24 lg:pb-12">
          {pageTitle && (
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
                {pageTitle}
              </h2>
            </div>
          )}
          {children}
        </main>
      </div>

      <OfflineSyncStatus />
      <Footer />

      {/* Mobile Bottom Tab Bar (5 items: Home, Ledger, Pay, Orders, More) */}
      <nav
        aria-label="Customer Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[var(--line)] bg-[var(--card)]/95 backdrop-blur-md px-2 flex items-center justify-around select-none pb-[env(safe-area-inset-bottom,0px)] shadow-lg"
      >
        <Link
          href="/me"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            pathname === "/me" || pathname === "/customer"
              ? "text-[var(--kkgs-pine)] font-bold"
              : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <House className="h-5 w-5" />
          <span className="text-[10px]">{isUrdu ? "ہوم" : "Home"}</span>
        </Link>

        <Link
          href="/me/ledger"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            pathname.startsWith("/me/ledger") || pathname.startsWith("/customer/ledger")
              ? "text-[var(--kkgs-pine)] font-bold"
              : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <BookOpen className="h-5 w-5" />
          <span className="text-[10px]">{isUrdu ? "کھاتہ" : "Ledger"}</span>
        </Link>

        {/* Center Pay Button */}
        <div className="flex-1 flex justify-center -mt-5">
          <Link
            href="/me/pay"
            aria-label="Pay online"
            className="h-13 w-13 rounded-full bg-[var(--kkgs-pine)] text-white shadow-lg flex items-center justify-center hover:bg-[var(--primary-hover)] active:scale-95 transition ring-4 ring-[var(--paper)]"
          >
            <CreditCard className="h-6 w-6" />
          </Link>
        </div>

        <Link
          href="/me/orders"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            pathname.startsWith("/me/orders") || pathname.startsWith("/customer/orders")
              ? "text-[var(--kkgs-pine)] font-bold"
              : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <ShoppingBag className="h-5 w-5" />
          <span className="text-[10px]">{isUrdu ? "آرڈرز" : "Orders"}</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-strong)] transition"
        >
          <Menu className="h-5 w-5" />
          <span className="text-[10px]">{isUrdu ? "مزید" : "More"}</span>
        </button>
      </nav>

      {/* Mobile Drawer for More Items */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-t-3xl bg-[var(--card)] border-t border-[var(--line)] p-5 shadow-2xl space-y-4 max-h-[80vh] overflow-y-auto pb-[calc(env(safe-area-inset-bottom,16px)+20px)] animate-in slide-in-from-bottom-6 duration-200">
            <div className="w-12 h-1.5 rounded-full bg-[var(--line)] mx-auto -mt-1" />
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <h3 className="font-display text-base font-bold text-[var(--text-strong)]">
                {isUrdu ? "گاہک پورٹل مینیو" : "Customer Portal Navigation"}
              </h3>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-8 w-8 rounded-lg hover:bg-[var(--muted-bg)] flex items-center justify-center text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const label = isUrdu ? item.labelUrdu : item.label;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-3 rounded-2xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--accent-soft)] flex items-center gap-2.5 transition"
                  >
                    <Icon className="h-4 w-4 text-[var(--kkgs-pine)]" />
                    <span className="text-xs font-semibold text-[var(--text-strong)] truncate">
                      {label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
    </ShellProvider>
  );
}

export default CustomerShell;
