"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  House,
  BookOpenText,
  ScanBarcode,
  ClipboardList,
  Wallet,
  ArrowLeftRight,
  BellRing,
  Receipt,
  ChartNoAxesCombined,
  Boxes,
  Store,
  Users,
  Settings,
  DatabaseBackup,
  ShieldCheck,
  History,
  CircleHelp,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Globe,
  LogOut,
  User,
  Plus,
  Menu,
  X,
  Mic,
  ArrowUpRight,
  ArrowDownLeft,
  ReceiptText,
} from "lucide-react";
import { CommandPalette } from "@/components/search/CommandPalette";
import { NotificationsDrawer } from "@/components/shell/NotificationsDrawer";
import { Preloader } from "@/components/shell/Preloader";
import { QuickEntrySheet } from "@/components/layout/QuickEntrySheet";
import { MobileMoreSheet } from "@/components/layout/MobileMoreSheet";
import { OfflineSyncStatus } from "@/components/offline/OfflineSyncStatus";
import { Footer } from "@/components/layout/Footer";
import { ShellProvider, useShellContext } from "@/components/shell/ShellContext";
import { signOutCurrentAction, updateUiPreferencesAction } from "@/app/actions/auth";
import type { UserRole } from "@/generated/prisma/client";
import type { ActiveShopBranding } from "@/lib/auth/branding";
import type { Dictionary, LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";

export interface OwnerShellProps {
  branding?: ActiveShopBranding;
  dict?: Dictionary;
  lang?: LocaleCode;
  urduFont?: UrduFontChoice;
  theme?: "light" | "dark";
  user: {
    name: string | null;
    email: string;
    role: UserRole;
  };
  activePath?: string;
  pageTitle?: string;
  notificationCount?: number;
  badges?: {
    orders?: number;
    reminders?: number;
    receipts?: number;
  };
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  labelUrdu: string;
  icon: typeof House;
  badge?: number;
}

interface NavGroup {
  id: string;
  title: string;
  titleUrdu: string;
  isCollapsible?: boolean;
  items: NavItem[];
}

export function OwnerShell({
  branding,
  dict,
  lang = "en",
  urduFont = "noto_nastaliq",
  user,
  activePath,
  pageTitle,
  notificationCount = 2,
  badges = { orders: 3, reminders: 1, receipts: 0 },
  children,
}: OwnerShellProps) {
  const pathname = usePathname();
  const isUrdu = lang === "ur";
  const { hasShell } = useShellContext();

  // State
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [systemGroupOpen, setSystemGroupOpen] = useState(false);
  const [hoveredNavItem, setHoveredNavItem] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(true);
  const [fabOpen, setFabOpen] = useState(false);

  // Scroll direction detection for hiding/showing mobile bottom bar
  const [showMobileBar, setShowMobileBar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Persistent sidebar collapse state
  useEffect(() => {
    try {
      const saved = localStorage.getItem("kkgs_sidebar_collapsed");
      if (saved !== null) {
        setSidebarCollapsed(saved === "true");
      }
    } catch {}
  }, []);

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      localStorage.setItem("kkgs_sidebar_collapsed", String(next));
    } catch {}
  };

  // Scroll listener for mobile bar auto-hide
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 60 && currentScrollY > lastScrollY) {
        setShowMobileBar(false);
      } else {
        setShowMobileBar(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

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

  // Dynamic Page Title
  const derivedTitle = () => {
    if (pageTitle) return pageTitle;
    if (pathname === "/" || pathname === "/app") return isUrdu ? "ہوم ڈیش بورڈ" : "Home Dashboard";
    if (pathname.startsWith("/app/khata") || pathname.startsWith("/parties")) return isUrdu ? "کھاتہ داران" : "Khata Ledgers";
    if (pathname.startsWith("/app/pos") || pathname.startsWith("/pos")) return isUrdu ? "کاؤنٹر پی او ایس" : "Counter POS";
    if (pathname.startsWith("/app/orders") || pathname.startsWith("/orders")) return isUrdu ? "آرڈرز" : "Orders";
    if (pathname.startsWith("/app/cashbook") || pathname.startsWith("/cashbook")) return isUrdu ? "روزنامچہ" : "Daily Cashbook";
    if (pathname.startsWith("/app/transactions") || pathname.startsWith("/transactions")) return isUrdu ? "لین دین" : "Transactions";
    if (pathname.startsWith("/app/reminders") || pathname.startsWith("/reminders")) return isUrdu ? "یاد دہانیاں" : "Recovery Reminders";
    if (pathname.startsWith("/app/receipts") || pathname.startsWith("/receipts")) return isUrdu ? "رسیدیں" : "Receipts Audit";
    if (pathname.startsWith("/app/reports") || pathname.startsWith("/reports")) return isUrdu ? "رپورٹس" : "Financial Reports";
    if (pathname.startsWith("/app/inventory") || pathname.startsWith("/inventory")) return isUrdu ? "اسٹاک" : "Stock & Inventory";
    if (pathname.startsWith("/app/storefront") || pathname.startsWith("/store")) return isUrdu ? "آن لائن دکان" : "Online Store";
    if (pathname.startsWith("/app/staff") || pathname.startsWith("/staff")) return isUrdu ? "عملہ و تنخواہ" : "Staff & Payroll";
    if (pathname.startsWith("/app/settings") || pathname.startsWith("/settings")) return isUrdu ? "ترتیبات" : "Shop Settings";
    if (pathname.startsWith("/app/backup")) return isUrdu ? "بیک اپ" : "Backup";
    if (pathname.startsWith("/app/security")) return isUrdu ? "حفاظت" : "Security";
    if (pathname.startsWith("/app/activity") || pathname.startsWith("/activity")) return isUrdu ? "سرگرمیاں" : "Activity & Undo";
    if (pathname.startsWith("/app/help")) return isUrdu ? "رہنمائی" : "Help";
    return "KKGS Khata";
  };

  // Navigation Groups per MASTER 8.1
  const navGroups: NavGroup[] = [
    {
      id: "daily",
      title: "DAILY",
      titleUrdu: "روزمرہ",
      items: [
        { href: "/app", label: "Home", labelUrdu: "ہوم", icon: House },
        { href: "/app/khata", label: "Khata", labelUrdu: "کھاتہ", icon: BookOpenText },
        { href: "/app/pos", label: "Counter", labelUrdu: "کاؤنٹر", icon: ScanBarcode },
        { href: "/app/orders", label: "Orders", labelUrdu: "آرڈرز", icon: ClipboardList, badge: badges.orders },
      ],
    },
    {
      id: "money",
      title: "MONEY",
      titleUrdu: "مالیات",
      items: [
        { href: "/app/cashbook", label: "Cashbook", labelUrdu: "روزنامچہ", icon: Wallet },
        { href: "/app/transactions", label: "Transactions", labelUrdu: "لین دین", icon: ArrowLeftRight },
        { href: "/app/reminders", label: "Reminders", labelUrdu: "یاد دہانی", icon: BellRing, badge: badges.reminders },
        { href: "/app/receipts", label: "Receipts", labelUrdu: "رسیدیں", icon: Receipt, badge: badges.receipts },
        { href: "/app/reports", label: "Reports", labelUrdu: "رپورٹس", icon: ChartNoAxesCombined },
      ],
    },
    {
      id: "shop",
      title: "SHOP",
      titleUrdu: "دکان",
      items: [
        { href: "/app/inventory", label: "Stock", labelUrdu: "اسٹاک", icon: Boxes },
        { href: "/app/storefront", label: "Online shop", labelUrdu: "آن لائن دکان", icon: Store },
        { href: "/app/staff", label: "Staff", labelUrdu: "عملہ", icon: Users },
      ],
    },
    {
      id: "system",
      title: "SYSTEM",
      titleUrdu: "سسٹم",
      isCollapsible: true,
      items: [
        { href: "/app/settings", label: "Settings", labelUrdu: "ترتیبات", icon: Settings },
        { href: "/app/backup", label: "Backup", labelUrdu: "بیک اپ", icon: DatabaseBackup },
        { href: "/app/security", label: "Security", labelUrdu: "حفاظت", icon: ShieldCheck },
        { href: "/app/activity", label: "Activity and undo", labelUrdu: "سرگرمیاں", icon: History },
        { href: "/app/help", label: "Help", labelUrdu: "مدد", icon: CircleHelp },
      ],
    },
  ];

  const getInitials = (name?: string | null) => {
    if (!name) return "KK";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (hasShell) {
    return <>{children}</>;
  }

  return (
    <ShellProvider shellType="owner">
      <div className="min-h-[100dvh] flex bg-[var(--paper)] text-[var(--text-strong)] selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)] font-ui">
      <Preloader />
      <CommandPalette lang={lang} onOpenQuickEntry={() => setQuickEntryOpen(true)} />
      <NotificationsDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        lang={lang}
      />

      {/* ========================================================================= */}
      {/* 1. DESKTOP SIDEBAR (248px Collapsible to 72px Rail Mode per MASTER 8.1)    */}
      {/* ========================================================================= */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-e border-[var(--line)] bg-[var(--card)] text-[var(--text-strong)] transition-all duration-300 select-none relative z-20 ${
          sidebarCollapsed ? "w-[72px]" : "w-[248px]"
        }`}
      >
        {/* Sidebar Header: Logo Mark, Name, Collapse Button */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--line)]">
          <Link href="/app" className="flex items-center gap-2.5 min-w-0 overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-bold font-display text-base shrink-0 shadow-xs">
              K
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="font-display font-bold text-base tracking-tight text-[var(--text-strong)] block truncate">
                  KKGS Khata
                </span>
                <span className="text-[10px] text-[var(--text-muted)] block truncate -mt-0.5">
                  Kamran Store
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar (72px rail)"}
            className="h-8 w-8 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)] hover:text-[var(--text-strong)] flex items-center justify-center transition shrink-0"
            aria-label="Toggle sidebar width"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Grouped Navigation Links */}
        <div className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
          {navGroups.map((group) => {
            const isSystem = group.id === "system";
            const isCollapsedGroup = isSystem && !systemGroupOpen;

            return (
              <div key={group.id} className="space-y-1">
                {/* Group Title */}
                {!sidebarCollapsed ? (
                  <div
                    onClick={() => isSystem && setSystemGroupOpen(!systemGroupOpen)}
                    className={`px-3 py-1 flex items-center justify-between text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase ${
                      isSystem ? "cursor-pointer hover:text-[var(--text-strong)]" : ""
                    }`}
                  >
                    <span>{isUrdu ? group.titleUrdu : group.title}</span>
                    {isSystem && (
                      <span>
                        {systemGroupOpen ? (
                          <ChevronDown className="h-3 w-3" />
                        ) : (
                          <ChevronRight className="h-3 w-3" />
                        )}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="h-px bg-[var(--line)] my-2 mx-2" />
                )}

                {/* Items */}
                {(!isCollapsedGroup || sidebarCollapsed) && (
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      // Handle both /app/* and root equivalents
                      const isActive =
                        item.href === "/app"
                          ? pathname === "/app" || pathname === "/"
                          : pathname.startsWith(item.href) ||
                            pathname.startsWith(item.href.replace("/app", ""));
                      const label = isUrdu ? item.labelUrdu : item.label;

                      return (
                        <div
                          key={item.href}
                          className="relative"
                          onMouseEnter={() => setHoveredNavItem(item.href)}
                          onMouseLeave={() => setHoveredNavItem(null)}
                        >
                          <Link
                            href={item.href}
                            className={`min-h-[40px] rounded-xl flex items-center transition group text-xs font-semibold ${
                              sidebarCollapsed ? "justify-center px-0" : "px-3"
                            } ${
                              isActive
                                ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-s-[3px] border-[var(--kkgs-pine)] rounded-s-xs font-bold"
                                : "text-[var(--text-strong)] hover:bg-[var(--muted-bg)]"
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isActive
                                  ? "text-[var(--kkgs-pine)]"
                                  : "text-[var(--text-muted)] group-hover:text-[var(--text-strong)]"
                              }`}
                            />

                            {!sidebarCollapsed && (
                              <span className="ms-2.5 truncate flex-1">{label}</span>
                            )}

                            {!sidebarCollapsed &&
                              item.badge !== undefined &&
                              item.badge > 0 && (
                                <span className="ms-1.5 px-1.5 py-0.5 rounded-full bg-[var(--kkgs-pine)] text-white text-[10px] font-mono font-bold">
                                  {item.badge}
                                </span>
                              )}
                          </Link>

                          {/* Rail Tooltip on Hover/Focus */}
                          {sidebarCollapsed && hoveredNavItem === item.href && (
                            <div className="absolute start-full top-1/2 -translate-y-1/2 ms-2 z-50 px-2.5 py-1 rounded-lg bg-[var(--kkgs-pine)] text-white text-xs font-medium whitespace-nowrap shadow-lg pointer-events-none">
                              {label}
                              {item.badge !== undefined && item.badge > 0 && (
                                <span className="ms-1.5 px-1 rounded-sm bg-white/20 text-[10px]">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer: Avatar, Name, Role, Lang Toggle, Sign out, Version */}
        <div className="p-3 border-t border-[var(--line)] bg-[var(--paper)] space-y-2 select-none">
          {!sidebarCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {getInitials(user.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold truncate text-[var(--text-strong)]">
                    {user.name || "Store Owner"}
                  </div>
                  <div className="inline-block px-1.5 py-0.2 rounded-md bg-[var(--muted-bg)] text-[10px] font-mono uppercase text-[var(--text-muted)]">
                    {user.role}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="px-2 py-1 rounded-lg hover:bg-[var(--muted-bg)] text-xs font-semibold text-[var(--kkgs-pine)] flex items-center gap-1.5"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{isUrdu ? "English" : "اردو"}</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await signOutCurrentAction();
                    window.location.href = "/login";
                  }}
                  className="h-7 w-7 rounded-lg hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] text-[var(--text-muted)] flex items-center justify-center transition"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="text-center font-pixel text-[11px] text-[var(--text-muted)] tracking-wider">
                v1.0.0-rc1
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <div
                className="h-8 w-8 rounded-xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-bold text-xs"
                title={user.name || "Store Owner"}
              >
                {getInitials(user.name)}
              </div>
              <div className="font-pixel text-[9px] text-[var(--text-muted)]">
                v1.0
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT VIEWPORT                                                  */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar (64px) per MASTER 8.2 */}
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--line)] bg-[var(--card)]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
          {/* Left: Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-strong)] truncate">
              {derivedTitle()}
            </h1>
          </div>

          {/* Right: Search, Status, Language, Notifications, Avatar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Input (Ctrl+K) */}
            <button
              type="button"
              onClick={openSearch}
              className="min-h-[38px] px-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-xs text-[var(--text-muted)] hover:text-[var(--text-strong)] flex items-center gap-2 shadow-xs transition"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isUrdu ? "تلاش کریں..." : "Search..."}
              </span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-[var(--card)] border border-[var(--line)] text-[10px] font-mono text-[var(--text-muted)]">
                Ctrl+K
              </kbd>
            </button>

            {/* Shop Status Chip (Open / Closed toggle) */}
            <button
              type="button"
              onClick={() => setIsStoreOpen(!isStoreOpen)}
              title="Click to toggle store open/closed status"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--line)] bg-[var(--paper)] text-xs font-semibold text-[var(--text-strong)] hover:bg-[var(--muted-bg)] transition"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isStoreOpen ? "bg-[var(--success)] animate-pulse" : "bg-[var(--text-muted)]"
                }`}
              />
              <span className="text-[11px]">
                {isStoreOpen ? (isUrdu ? "دکان کھلی ہے" : "Open") : isUrdu ? "دکان بند ہے" : "Closed"}
              </span>
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              title="Toggle Urdu / English"
              className="min-h-[38px] px-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-xs font-bold text-[var(--text-strong)] flex items-center gap-1.5 shadow-xs transition"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
              <span className={isUrdu ? "font-ui" : "font-urdu-ui text-sm"}>
                {isUrdu ? "EN" : "اردو"}
              </span>
            </button>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="relative min-h-[38px] min-w-[38px] rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-[var(--text-strong)] flex items-center justify-center shadow-xs transition"
              aria-label="View notifications"
            >
              <Bell className="h-4 w-4" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -end-1 h-4 min-w-[16px] px-1 rounded-full bg-[var(--danger)] text-white text-[10px] font-mono font-bold flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </button>

            {/* Profile Avatar Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-[var(--muted-bg)] transition"
                aria-label="Open user profile menu"
              >
                <div className="h-8 w-8 rounded-xl bg-[var(--kkgs-pine)] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {getInitials(user.name)}
                </div>
                <ChevronDown className="h-3 w-3 text-[var(--text-muted)] hidden sm:block" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute end-0 mt-2 z-50 w-52 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-2 shadow-xl space-y-1 text-xs animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-2 border-b border-[var(--line)]">
                      <div className="font-bold text-[var(--text-strong)] truncate">
                        {user.name || "Store Owner"}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] font-mono truncate">
                        {user.email}
                      </div>
                      <div className="mt-1 inline-block px-1.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--kkgs-pine)] text-[10px] font-mono font-semibold uppercase">
                        {user.role}
                      </div>
                    </div>

                    <Link
                      href="/app/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full px-3 py-2 rounded-xl text-start hover:bg-[var(--muted-bg)] text-[var(--text-strong)] flex items-center gap-2 transition"
                    >
                      <User className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      <span>{isUrdu ? "دکان کی ترتیبات" : "Shop Profile"}</span>
                    </Link>

                    <Link
                      href="/app/security"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full px-3 py-2 rounded-xl text-start hover:bg-[var(--muted-bg)] text-[var(--text-strong)] flex items-center gap-2 transition"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      <span>{isUrdu ? "سیکیورٹی و پن کوڈ" : "Security & PIN"}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await signOutCurrentAction();
                        window.location.href = "/login";
                      }}
                      className="w-full px-3 py-2 rounded-xl text-start hover:bg-[var(--danger-bg)] text-[var(--danger)] flex items-center gap-2 transition font-semibold"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{isUrdu ? "لاگ آؤٹ" : "Sign Out"}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto pb-28 lg:pb-12">
          {children}
        </main>

        {/* Global Offline Network Status */}
        <OfflineSyncStatus />

        {/* Global Footer */}
        <Footer />
      </div>

      {/* ========================================================================= */}
      {/* 3. MOBILE BOTTOM TAB BAR & FAB CLUSTER per MASTER 8.3                    */}
      {/* ========================================================================= */}
      {/* FAB Cluster (visible on mobile) */}
      <div className="lg:hidden fixed bottom-20 end-4 z-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {fabOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              className="flex flex-col items-end gap-2 mb-1"
            >
              <button
                type="button"
                onClick={() => {
                  setFabOpen(false);
                  setQuickEntryOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--card)] border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--danger)]"
              >
                <span>{isUrdu ? "ادھار دیا" : "Udhaar diya"}</span>
                <div className="h-7 w-7 rounded-full bg-[var(--danger-bg)] flex items-center justify-center">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFabOpen(false);
                  setQuickEntryOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--card)] border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--success)]"
              >
                <span>{isUrdu ? "پیسے ملے" : "Paise mile"}</span>
                <div className="h-7 w-7 rounded-full bg-[var(--success-bg)] flex items-center justify-center">
                  <ArrowDownLeft className="h-4 w-4" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFabOpen(false);
                  setQuickEntryOpen(true);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--card)] border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--kkgs-pine)]"
              >
                <span>{isUrdu ? "خرچہ درج کریں" : "Expense"}</span>
                <div className="h-7 w-7 rounded-full bg-[var(--accent-soft)] flex items-center justify-center">
                  <ReceiptText className="h-4 w-4" />
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setFabOpen(!fabOpen)}
          className={`h-12 w-12 rounded-full bg-[var(--kkgs-pine)] text-white shadow-xl flex items-center justify-center active:scale-95 transition ${
            fabOpen ? "rotate-45" : ""
          }`}
          aria-label="Floating quick actions"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {/* 5-Item Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className={`lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[var(--line)] bg-[var(--card)]/95 backdrop-blur-md px-2 flex items-center justify-around select-none pb-[env(safe-area-inset-bottom,0px)] shadow-lg transition-transform duration-200 ${
          showMobileBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* 1. Home */}
        <Link
          href="/app"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            pathname === "/app" || pathname === "/"
              ? "text-[var(--kkgs-pine)] font-bold"
              : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <House className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "ہوم" : "Home"}</span>
        </Link>

        {/* 2. Khata */}
        <Link
          href="/app/khata"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            pathname.startsWith("/app/khata") || pathname.startsWith("/parties")
              ? "text-[var(--kkgs-pine)] font-bold"
              : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <BookOpenText className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "کھاتہ" : "Khata"}</span>
        </Link>

        {/* 3. Center Raised Add Button */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            type="button"
            onClick={() => setQuickEntryOpen(true)}
            aria-label="Add new transaction entry"
            className="h-13 w-13 rounded-full bg-[var(--kkgs-pine)] text-white shadow-lg flex items-center justify-center hover:bg-[var(--primary-hover)] active:scale-95 transition ring-4 ring-[var(--paper)]"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {/* 4. Orders */}
        <Link
          href="/app/orders"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            pathname.startsWith("/app/orders") || pathname.startsWith("/orders")
              ? "text-[var(--kkgs-pine)] font-bold"
              : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          <ClipboardList className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "آرڈرز" : "Orders"}</span>
        </Link>

        {/* 5. More */}
        <button
          type="button"
          onClick={() => setMoreSheetOpen(true)}
          className="flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-strong)] transition"
        >
          <Menu className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "مزید" : "More"}</span>
        </button>
      </nav>

      {/* More Sheet for Mobile */}
      <MobileMoreSheet
        isOpen={moreSheetOpen}
        onClose={() => setMoreSheetOpen(false)}
        lang={lang}
      />

      {/* Quick Entry Drawer Host */}
      <QuickEntrySheet
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
      />
    </div>
    </ShellProvider>
  );
}

export default OwnerShell;
