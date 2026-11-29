"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Bell,
  Globe,
  LogOut,
  User,
  Shield,
  ChevronDown,
} from "lucide-react";
import { signOutCurrentAction } from "@/app/actions/auth";
import { updateUiPreferencesAction } from "@/app/actions/auth";
import type { UserRole } from "@/generated/prisma/client";

interface TopBarProps {
  user: {
    name: string | null;
    email: string;
    role: UserRole;
  };
  lang: string;
  onOpenSearch: () => void;
  pageTitle?: string;
  notificationCount?: number;
}

export function TopBar({
  user,
  lang = "en",
  onOpenSearch,
  pageTitle,
  notificationCount = 2,
}: TopBarProps) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [isOpenStore, setIsOpenStore] = useState(true);

  // Derive dynamic page title if not passed
  const getDerivedTitle = () => {
    if (pageTitle) return pageTitle;
    if (pathname === "/") return "Home Dashboard";
    if (pathname.startsWith("/parties")) return "Customer & Supplier Ledgers";
    if (pathname.startsWith("/pos")) return "Counter POS & Barcode Checkout";
    if (pathname.startsWith("/orders")) return "Online Store Orders";
    if (pathname.startsWith("/cashbook")) return "Daily Cashbook";
    if (pathname.startsWith("/transactions")) return "Transaction Journal";
    if (pathname.startsWith("/reminders")) return "Recovery Reminders";
    if (pathname.startsWith("/receipts")) return "Receipt Audit & Email Log";
    if (pathname.startsWith("/reports")) return "Financial Reports";
    if (pathname.startsWith("/inventory")) return "Stock & Inventory";
    if (pathname.startsWith("/store")) return "Storefront Catalog";
    if (pathname.startsWith("/staff")) return "Staff & Payroll";
    if (pathname.startsWith("/settings")) return "Shop Settings";
    if (pathname.startsWith("/activity")) return "Activity & Undo Trail";
    return "KKGS Khata";
  };

  const toggleLanguage = async () => {
    const nextLang = lang === "ur" ? "en" : "ur";
    await updateUiPreferencesAction({ lang: nextLang as "ur" | "en" });
    window.location.reload();
  };

  const getInitials = (name?: string | null) => {
    if (!name) return "KK";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[var(--sky-200)] bg-[var(--cream-100)]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
      {/* Left: Page Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[var(--slate-900)] truncate">
          {getDerivedTitle()}
        </h1>
      </div>

      {/* Right: Controls & Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search / Command Palette Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="min-h-[38px] px-3 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-100)] text-xs text-[var(--slate-500)] hover:text-[var(--slate-900)] flex items-center gap-2 shadow-xs transition"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-[var(--sky-100)] border border-[var(--sky-200)] text-[10px] font-mono text-[var(--slate-700)]">
            Ctrl+K
          </kbd>
        </button>

        {/* Store Status Chip */}
        <button
          type="button"
          onClick={() => setIsOpenStore(!isOpenStore)}
          title="Click to toggle store open/closed status"
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--slate-800)] hover:bg-[var(--sky-100)] transition"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isOpenStore ? "bg-[var(--green-700)] animate-pulse" : "bg-[var(--slate-500)]"
            }`}
          />
          <span className="text-[11px]">{isOpenStore ? "Open" : "Closed"}</span>
        </button>

        {/* Language Switcher */}
        <button
          type="button"
          onClick={toggleLanguage}
          title="Toggle Urdu / English"
          className="min-h-[38px] px-2.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-100)] text-xs font-bold text-[var(--slate-800)] flex items-center gap-1.5 shadow-xs transition"
        >
          <Globe className="h-3.5 w-3.5 text-[var(--blue-600)]" />
          <span className={lang === "ur" ? "font-sans" : "font-urdu text-sm"}>
            {lang === "ur" ? "EN" : "اردو"}
          </span>
        </button>

        {/* Notifications Bell */}
        <Link
          href="/reminders"
          title="Notifications & Reminders"
          className="relative min-h-[38px] min-w-[38px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--sky-100)] text-[var(--slate-800)] flex items-center justify-center shadow-xs transition"
        >
          <Bell className="h-4 w-4" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -end-1 h-4 min-w-[16px] px-1 rounded-full bg-[var(--rose-600)] text-[var(--cream-50)] text-[10px] font-mono font-bold flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </Link>

        {/* Profile Avatar & Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-[var(--cream-200)] transition"
          >
            <div className="h-8 w-8 rounded-xl bg-[var(--blue-600)] text-[var(--cream-50)] flex items-center justify-center font-bold text-xs shadow-xs">
              {getInitials(user.name)}
            </div>
            <ChevronDown className="h-3 w-3 text-[var(--slate-500)] hidden sm:block" />
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
              />
              <div className="absolute end-0 mt-2 z-50 w-52 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-2 shadow-xl space-y-1 text-xs">
                <div className="px-3 py-2 border-b border-[var(--sky-200)]">
                  <div className="font-bold text-[var(--slate-900)] truncate">
                    {user.name || "Store Owner"}
                  </div>
                  <div className="text-[10px] text-[var(--slate-500)] font-mono truncate">
                    {user.email}
                  </div>
                  <div className="mt-1 inline-block px-1.5 py-0.5 rounded-md bg-[var(--sky-100)] text-[var(--blue-700)] text-[10px] font-mono font-semibold uppercase">
                    {user.role}
                  </div>
                </div>

                <Link
                  href="/settings/shop"
                  onClick={() => setProfileOpen(false)}
                  className="w-full px-3 py-2 rounded-xl text-left hover:bg-[var(--sky-100)] text-[var(--slate-800)] flex items-center gap-2 transition"
                >
                  <User className="h-3.5 w-3.5 text-[var(--slate-500)]" />
                  <span>Shop Profile</span>
                </Link>

                <Link
                  href="/settings/security"
                  onClick={() => setProfileOpen(false)}
                  className="w-full px-3 py-2 rounded-xl text-left hover:bg-[var(--sky-100)] text-[var(--slate-800)] flex items-center gap-2 transition"
                >
                  <Shield className="h-3.5 w-3.5 text-[var(--slate-500)]" />
                  <span>Security & 2FA</span>
                </Link>

                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await signOutCurrentAction();
                    window.location.href = "/login";
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left hover:bg-[var(--rose-100)] text-[var(--rose-600)] flex items-center gap-2 transition font-semibold"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
