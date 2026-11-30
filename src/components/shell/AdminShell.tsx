"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Store,
  Radio,
  Scale,
  Headphones,
  Flag,
  Megaphone,
  History,
  Activity,
  Sparkles,
  ShieldAlert,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Globe,
  LogOut,
  X,
  Menu,
  AlertOctagon,
} from "lucide-react";
import { signOutCurrentAction, updateUiPreferencesAction } from "@/app/actions/auth";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/shell/Preloader";
import { CommandPalette } from "@/components/search/CommandPalette";
import { Button } from "@/components/ui/Button";
import { ShellProvider, useShellContext } from "@/components/shell/ShellContext";
import type { LocaleCode } from "@/lib/i18n/dictionaries";

export interface SupportAccessGrant {
  active: boolean;
  shopName: string;
  shopId: string;
  expiresInMinutes: number;
}

export interface AdminShellProps {
  user: {
    name: string | null;
    email: string;
    role: string;
  };
  lang?: LocaleCode;
  supportAccess?: SupportAccessGrant | null;
  pageTitle?: string;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  lang = "en",
  supportAccess,
  pageTitle,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const isUrdu = lang === "ur";

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [activeSupport, setActiveSupport] = useState<SupportAccessGrant | null>(
    supportAccess ?? null
  );
  const { hasShell } = useShellContext();

  if (hasShell) {
    return <>{children}</>;
  }

  const toggleLanguage = async () => {
    const nextLang = lang === "ur" ? "en" : "ur";
    await updateUiPreferencesAction({ lang: nextLang });
    window.location.reload();
  };

  const openSearch = () => {
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  const adminSections = [
    {
      title: "Overview",
      titleUrdu: "جائزہ",
      items: [
        { href: "/admin", label: "KPI Overview", labelUrdu: "پلیٹ فارم جائزہ", icon: LayoutDashboard },
      ],
    },
    {
      title: "People & Tenants",
      titleUrdu: "صارفین و دکانیں",
      items: [
        { href: "/admin/users", label: "User Directory", labelUrdu: "صارفین", icon: Users },
        { href: "/admin/shops", label: "Shop Registry", labelUrdu: "دکانیں", icon: Store },
      ],
    },
    {
      title: "Operations",
      titleUrdu: "آپریشنز",
      items: [
        { href: "/admin/messaging", label: "Messaging Health", labelUrdu: "پیغامات و ترسیل", icon: Radio },
        { href: "/admin/support", label: "Support Desk", labelUrdu: "کسٹمر سپورٹ", icon: Headphones },
      ],
    },
    {
      title: "Compliance",
      titleUrdu: "قانونی تعمیل",
      items: [
        { href: "/admin/compliance", label: "Privacy & Consent", labelUrdu: "پرائیویسی و ڈیٹا", icon: Scale },
      ],
    },
    {
      title: "Platform",
      titleUrdu: "سسٹم پلیٹ فارم",
      items: [
        { href: "/admin/flags", label: "Feature Flags", labelUrdu: "فیچر فلیگز", icon: Flag },
        { href: "/admin/announcements", label: "Announcements", labelUrdu: "اعلانات", icon: Megaphone },
        { href: "/admin/audit", label: "Admin Audit Trail", labelUrdu: "آڈٹ لاگ", icon: History },
        { href: "/admin/health", label: "System Health", labelUrdu: "انفراسٹرکچر", icon: Activity },
        { href: "/admin/design-system", label: "Design System", labelUrdu: "ڈیزائن سسٹم", icon: Sparkles },
      ],
    },
  ];

  const getInitials = (name?: string | null) => {
    if (!name) return "AD";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <ShellProvider shellType="admin">
    <div className="min-h-[100dvh] flex flex-col bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <Preloader />
      <CommandPalette lang={lang} />

      {/* ========================================================================= */}
      {/* 1. PERSISTENT SUPPORT ACCESS BANNER per MASTER 8.7                        */}
      {/* ========================================================================= */}
      {activeSupport?.active && (
        <div
          role="alert"
          className="bg-[var(--warning-bg)] border-b border-[var(--warning)]/30 text-[var(--warning)] px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs select-none z-50 sticky top-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[var(--warning)]" />
            <span className="truncate">
              <strong>Support Access Active:</strong> Viewing tenant{" "}
              <span className="underline">{activeSupport.shopName}</span> (ID: {activeSupport.shopId.slice(0, 8)}).
              Expires in {activeSupport.expiresInMinutes} minutes.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSupport(null)}
            className="px-2.5 py-1 rounded-lg bg-[var(--warning)] text-white hover:opacity-90 transition text-[11px] shrink-0"
          >
            Exit Support Mode
          </button>
        </div>
      )}

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--line)] bg-[var(--card)]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden h-9 w-9 rounded-xl border border-[var(--line)] bg-[var(--paper)] flex items-center justify-center text-[var(--text-strong)]"
            aria-label="Open admin navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-display font-bold text-sm shadow-xs">
              K
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight text-[var(--text-strong)] block truncate">
                KKGS Super Admin
              </span>
              <span className="text-[10px] text-[var(--text-muted)] block truncate -mt-0.5">
                Platform Console
              </span>
            </div>
          </Link>

          {/* Environment Badge */}
          <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-[var(--muted-bg)] border border-[var(--line)] text-[10px] font-mono font-bold uppercase text-[var(--kkgs-pine)]">
            Production
          </span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={openSearch}
            className="min-h-[38px] px-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-xs text-[var(--text-muted)] hover:text-[var(--text-strong)] flex items-center gap-2 transition"
            aria-label="Search admin console"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-[var(--card)] border border-[var(--line)] text-[10px] font-mono text-[var(--text-muted)]">
              Ctrl+K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            className="min-h-[38px] px-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-xs font-bold text-[var(--text-strong)] flex items-center gap-1.5 transition"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
            <span>{isUrdu ? "EN" : "اردو"}</span>
          </button>

          <div className="flex items-center gap-2 ps-1">
            <div className="h-8 w-8 rounded-xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {getInitials(user.name)}
            </div>
            <button
              type="button"
              onClick={async () => {
                await signOutCurrentAction();
                window.location.href = "/login";
              }}
              className="h-8 w-8 rounded-lg hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] text-[var(--text-muted)] flex items-center justify-center transition"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Admin Sidebar (Collapsible) */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 border-e border-[var(--line)] bg-[var(--card)] text-[var(--text-strong)] transition-all duration-300 select-none ${
            sidebarCollapsed ? "w-[72px]" : "w-[240px]"
          }`}
        >
          <div className="p-3 border-b border-[var(--line)] flex items-center justify-end">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="h-8 w-8 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)] flex items-center justify-center transition"
              aria-label="Toggle admin sidebar width"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-4">
            {adminSections.map((section, sIdx) => (
              <div key={sIdx} className="space-y-1">
                {!sidebarCollapsed ? (
                  <div className="px-3 py-1 text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    {isUrdu ? section.titleUrdu : section.title}
                  </div>
                ) : (
                  <div className="h-px bg-[var(--line)] my-2 mx-2" />
                )}

                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href);
                    const label = isUrdu ? item.labelUrdu : item.label;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={sidebarCollapsed ? label : undefined}
                        className={`min-h-[38px] rounded-xl flex items-center transition text-xs font-semibold ${
                          sidebarCollapsed ? "justify-center px-0" : "px-3"
                        } ${
                          isActive
                            ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] font-bold border-s-[3px] border-[var(--kkgs-pine)] rounded-s-xs"
                            : "text-[var(--text-strong)] hover:bg-[var(--muted-bg)]"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? "text-[var(--kkgs-pine)]" : "text-[var(--text-muted)]"
                          }`}
                        />
                        {!sidebarCollapsed && <span className="ms-2.5 truncate">{label}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-[var(--line)] bg-[var(--paper)] text-[10px] font-mono text-[var(--text-muted)] text-center">
            SUPER_ADMIN
          </div>
        </aside>

        {/* Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 max-w-[1360px] mx-auto w-full pb-16">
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

      <Footer />

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[80vw] bg-[var(--card)] border-e border-[var(--line)] h-full flex flex-col p-4 space-y-4 overflow-y-auto animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <div className="font-display font-bold text-sm text-[var(--text-strong)]">
                Admin Console
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="h-8 w-8 rounded-lg hover:bg-[var(--muted-bg)] flex items-center justify-center text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {adminSections.map((section, sIdx) => (
                <div key={sIdx} className="space-y-1">
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider px-2">
                    {isUrdu ? section.titleUrdu : section.title}
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        item.href === "/admin"
                          ? pathname === "/admin"
                          : pathname.startsWith(item.href);
                      const label = isUrdu ? item.labelUrdu : item.label;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileDrawerOpen(false)}
                          className={`min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold ${
                            isActive
                              ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] font-bold"
                              : "text-[var(--text-strong)] hover:bg-[var(--muted-bg)]"
                          }`}
                        >
                          <Icon className="h-4 w-4 text-[var(--kkgs-pine)]" />
                          <span>{label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
    </ShellProvider>
  );
}

export default AdminShell;
