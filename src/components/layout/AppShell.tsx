"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Calculator,
  Command as CommandIcon,
  History,
  Home,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Store,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { signOutCurrentAction } from "@/app/actions/auth";
import { TopControls } from "@/components/layout/TopControls";
import { FloatingVoiceButton } from "@/components/voice/FloatingVoiceButton";
import { OfflineSyncStatus } from "@/components/offline/OfflineSyncStatus";
import { CommandPalette } from "@/components/search/CommandPalette";
import { Preloader } from "@/components/layout/Preloader";
import { Footer } from "@/components/layout/Footer";
import type { ActiveShopBranding } from "@/lib/auth/branding";
import type { Dictionary, LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";
import type { UserRole } from "@/generated/prisma/client";

export function AppShell({
  branding,
  dict,
  lang,
  urduFont,
  theme,
  user,
  activePath = "/",
  children,
}: {
  branding: ActiveShopBranding;
  dict: Dictionary;
  lang: LocaleCode;
  urduFont: UrduFontChoice;
  theme: "light" | "dark";
  user: { name: string | null; email: string; role: UserRole };
  activePath?: string;
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems =
    user.role === "CUSTOMER"
      ? [
          { href: "/customer", label: dict.navCustomerPortal, icon: UserCheck },
          { href: "/store", label: "Store Catalog", icon: ShoppingBag },
          { href: "/settings/security", label: dict.navSecurity, icon: Shield },
        ]
      : user.role === "DELIVERY"
        ? [
            { href: "/delivery", label: "Delivery Orders", icon: Store },
            { href: "/settings/security", label: dict.navSecurity, icon: Shield },
          ]
        : user.role === "SUPER_ADMIN"
          ? [
              { href: "/admin", label: dict.navAdminPortal, icon: Shield },
              { href: "/admin/design-system", label: "Design System", icon: BookOpen },
              { href: "/settings/security", label: dict.navSecurity, icon: Shield },
            ]
          : [
              { href: "/", label: dict.navHome, icon: Home },
              { href: "/parties", label: dict.navParties, icon: BookOpen },
              { href: "/pos", label: dict.navPos, icon: Calculator },
              { href: "/orders", label: "Orders Kanban", icon: Package },
              { href: "/inventory", label: "Inventory & Stock", icon: Package },
              { href: "/staff", label: "Staff & Payroll", icon: Users },
              { href: "/store", label: "Online Storefront", icon: ShoppingBag },
              { href: "/cashbook", label: dict.navCashbook, icon: Wallet },
              { href: "/reminders", label: "Ledger Reminders", icon: Bell },
              { href: "/reports", label: "Financial Reports", icon: TrendingUp },
              { href: "/transactions", label: dict.navTransactions, icon: ArrowLeftRight },
              { href: "/activity", label: dict.navActivity, icon: History },
              { href: "/settings/shop", label: dict.navShopSettings, icon: Settings },
              { href: "/settings/backup", label: "Secure Backup", icon: Shield },
              { href: "/settings/security", label: dict.navSecurity, icon: Shield },
            ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--cream-100)] text-[var(--ink-900)] selection:bg-[var(--cream-300)] selection:text-[var(--ink-900)]">
      <Preloader />
      <CommandPalette lang={lang} theme={theme} />

      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex md:w-64 md:flex-col border-e border-[var(--cream-300)] bg-[var(--cream-50)] shrink-0 shadow-sm z-20">
          {/* Shop Header */}
          <div className="p-4 border-b border-[var(--cream-300)] flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5 min-w-0">
              <img
                src="/icons/kkgs-monogram.svg"
                alt={branding.name}
                className="h-9 w-9 rounded-xl border border-[var(--cream-300)] object-cover shadow-sm"
              />
              <div className="min-w-0">
                <div className="font-serif font-bold text-sm truncate text-[var(--ink-900)]">
                  {branding.name} Khata
                </div>
                <div className="text-[11px] text-[var(--ink-500)] truncate">
                  {branding.fullName}
                </div>
              </div>
            </Link>
          </div>

          {/* Quick Search Shortcut */}
          <div className="p-3 pb-1">
            <button
              onClick={() => {
                const event = new KeyboardEvent("keydown", {
                  key: "k",
                  ctrlKey: true,
                  bubbles: true,
                });
                document.dispatchEvent(event);
              }}
              className="w-full min-h-9 px-3 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-100)] text-xs text-[var(--ink-500)] flex items-center justify-between hover:border-[var(--ink-900)] hover:text-[var(--ink-900)] transition"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span>Search...</span>
              </span>
              <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-[var(--cream-50)] border border-[var(--cream-300)]">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Nav items */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative min-h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[var(--ink-900)] text-[var(--cream-50)] shadow-sm"
                      : "text-[var(--ink-700)] hover:bg-[var(--cream-200)] hover:text-[var(--ink-900)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User profile & sign out */}
          <div className="p-3 border-t border-[var(--cream-300)] bg-[var(--cream-50)] space-y-2">
            <div className="px-2">
              <div className="text-xs font-semibold truncate text-[var(--ink-900)]">
                {user.name || user.email}
              </div>
              <div className="text-[10px] font-mono text-[var(--ink-500)] uppercase">
                {user.role}
              </div>
            </div>
            <form action={signOutCurrentAction}>
              <button
                type="submit"
                className="w-full min-h-9 px-3 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-100)] text-xs font-medium text-[var(--ink-700)] flex items-center justify-center gap-2 hover:bg-[var(--cream-200)] hover:text-[var(--ink-900)] transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{dict.signOut}</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header
            className={`sticky top-0 z-20 border-b border-[var(--cream-300)] px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
              scrolled
                ? "bg-[var(--cream-50)]/90 backdrop-blur-md shadow-sm"
                : "bg-[var(--cream-50)]/70 backdrop-blur-sm"
            }`}
          >
            {/* Mobile Branding & Hamburger */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg border border-[var(--cream-300)] bg-[var(--cream-50)] text-[var(--ink-900)]"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <Link href="/" className="flex items-center gap-2">
                <img
                  src="/icons/kkgs-monogram.svg"
                  alt={branding.name}
                  className="h-8 w-8 rounded-lg border border-[var(--cream-300)]"
                />
                <span className="font-serif font-bold text-sm text-[var(--ink-900)]">
                  {branding.name}
                </span>
              </Link>
            </div>

            {/* Shop Status Indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--cream-300)] bg-[var(--cream-50)] text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-[var(--olive-700)] animate-pulse" />
              <span className="text-[var(--ink-700)]">Store Open</span>
              <span className="text-[var(--ink-500)]">• Main Bazar</span>
            </div>

            {/* Controls (Theme, Language, etc.) */}
            <TopControls lang={lang} urduFont={urduFont} theme={theme} />
          </header>

          {/* Mobile Full Screen Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-b border-[var(--cream-300)] bg-[var(--cream-50)] p-4 space-y-2 z-20 overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activePath === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`min-h-10 px-3 rounded-xl flex items-center gap-2 text-xs font-medium ${
                          active
                            ? "bg-[var(--ink-900)] text-[var(--cream-50)]"
                            : "bg-[var(--cream-100)] text-[var(--ink-700)]"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-12 max-w-6xl w-full mx-auto space-y-6">
            {children}
          </main>

          <Footer />

          {/* Mobile Bottom Tab Bar (48px+ tap target) */}
          <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--cream-300)] bg-[var(--cream-50)]/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around shadow-lg">
            {navItems.slice(0, 4).map((item) => {
              const Icon = item.icon;
              const active = activePath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-12 min-w-14 px-2 rounded-xl flex flex-col items-center justify-center text-[10px] font-semibold transition active:scale-95 ${
                    active
                      ? "text-[var(--ink-900)] font-bold"
                      : "text-[var(--ink-500)] hover:text-[var(--ink-900)]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="mt-0.5 truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {user.role !== "CUSTOMER" && user.role !== "DELIVERY" && <FloatingVoiceButton />}
          <OfflineSyncStatus />
        </div>
      </div>
    </div>
  );
}
