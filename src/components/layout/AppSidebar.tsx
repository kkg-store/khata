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
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import type { UserRole } from "@/generated/prisma/client";

interface SidebarProps {
  role: UserRole;
  lang: string;
  badges?: {
    orders?: number;
    reminders?: number;
    receipts?: number;
  };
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
  items: NavItem[];
  defaultCollapsed?: boolean;
}

export function AppSidebar({
  role = "OWNER",
  lang = "en",
  badges = { orders: 2, reminders: 3, receipts: 0 },
}: SidebarProps) {
  const pathname = usePathname();
  const isUrdu = lang === "ur";

  // Persistent collapse state
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSystemOpen, setIsSystemOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("kkgs_sidebar_collapsed");
      if (stored !== null) {
        setIsCollapsed(stored === "true");
      }
    } catch {
      // localStorage may fail in private mode
    }
  }, []);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    try {
      localStorage.setItem("kkgs_sidebar_collapsed", String(next));
    } catch {}
  };

  const navGroups: NavGroup[] = [
    {
      id: "daily",
      title: "DAILY",
      titleUrdu: "روزمرہ",
      items: [
        { href: "/", label: "Home", labelUrdu: "ہوم", icon: House },
        { href: "/parties", label: "Khata", labelUrdu: "کھاتہ جات", icon: BookOpenText },
        { href: "/pos", label: "POS", labelUrdu: "پی او ایس", icon: ScanBarcode },
        { href: "/orders", label: "Orders", labelUrdu: "آرڈرز", icon: ClipboardList, badge: badges.orders },
      ],
    },
    {
      id: "money",
      title: "MONEY",
      titleUrdu: "مالیات",
      items: [
        { href: "/cashbook", label: "Cashbook", labelUrdu: "کیش بک", icon: Wallet },
        { href: "/transactions", label: "Transactions", labelUrdu: "لین دین", icon: ArrowLeftRight },
        { href: "/reminders", label: "Reminders", labelUrdu: "یاد دہانی", icon: BellRing, badge: badges.reminders },
        { href: "/receipts", label: "Receipts", labelUrdu: "رسیدیں", icon: Receipt, badge: badges.receipts },
        { href: "/reports", label: "Reports", labelUrdu: "رپورٹس", icon: ChartNoAxesCombined },
      ],
    },
    {
      id: "shop",
      title: "SHOP",
      titleUrdu: "دکان",
      items: [
        { href: "/inventory", label: "Inventory", labelUrdu: "اسٹاک", icon: Boxes },
        { href: "/store", label: "Online Store", labelUrdu: "آن لائن اسٹور", icon: Store },
        { href: "/staff", label: "Staff & Payroll", labelUrdu: "اسٹاف", icon: Users },
      ],
    },
    {
      id: "system",
      title: "SYSTEM",
      titleUrdu: "سسٹم",
      defaultCollapsed: true,
      items: [
        { href: "/settings/shop", label: "Shop Settings", labelUrdu: "سیٹنگز", icon: Settings },
        { href: "/settings/backup", label: "Secure Backup", labelUrdu: "بیک اپ", icon: DatabaseBackup },
        { href: "/settings/security", label: "Security", labelUrdu: "سیکیورٹی", icon: ShieldCheck },
        { href: "/activity", label: "Activity & Undo", labelUrdu: "سرگرمیاں", icon: History },
      ],
    },
  ];

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 border-e border-[var(--sky-200)] bg-[var(--sky-100)] text-[var(--slate-800)] transition-all duration-300 select-none relative ${
        isCollapsed ? "w-[72px]" : "w-[248px]"
      }`}
    >
      {/* 1. Sidebar Top Logo */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--sky-200)]">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 overflow-hidden">
          {/* Compact Logo Mark */}
          <div className="h-9 w-9 rounded-xl bg-[var(--blue-600)] text-[var(--cream-50)] flex items-center justify-center font-bold font-serif text-sm shrink-0 shadow-xs">
            K
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="font-serif font-bold text-base tracking-tight text-[var(--slate-900)] block truncate">
                KKGS Khata
              </span>
            </div>
          )}
        </Link>

        {/* Collapse toggle button */}
        <button
          type="button"
          onClick={toggleCollapsed}
          title={isCollapsed ? "Expand Sidebar (248px)" : "Collapse Sidebar (72px)"}
          className="h-8 w-8 rounded-lg hover:bg-[var(--cream-200)] text-[var(--slate-500)] hover:text-[var(--slate-900)] flex items-center justify-center transition shrink-0"
        >
          {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* 2. Grouped Navigation Items */}
      <div className="flex-1 overflow-y-auto px-2 py-4 space-y-5">
        {navGroups.map((group) => {
          const isSystemGroup = group.id === "system";
          const isGroupCollapsed = isSystemGroup && !isSystemOpen;

          return (
            <div key={group.id} className="space-y-1">
              {/* Group Header */}
              {!isCollapsed ? (
                <div
                  onClick={() => isSystemGroup && setIsSystemOpen(!isSystemOpen)}
                  className={`px-3 py-1 flex items-center justify-between text-[10px] font-bold tracking-wider text-[var(--slate-500)] uppercase ${
                    isSystemGroup ? "cursor-pointer hover:text-[var(--slate-900)]" : ""
                  }`}
                >
                  <span>{isUrdu ? group.titleUrdu : group.title}</span>
                  {isSystemGroup && (
                    <span className="text-[var(--slate-500)]">
                      {isSystemOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                    </span>
                  )}
                </div>
              ) : (
                <div className="h-px bg-[var(--sky-200)] my-2 mx-2" />
              )}

              {/* Group Item Links */}
              {(!isGroupCollapsed || isCollapsed) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                    const label = isUrdu ? item.labelUrdu : item.label;

                    return (
                      <div
                        key={item.href}
                        className="relative"
                        onMouseEnter={() => setHoveredItem(item.href)}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <Link
                          href={item.href}
                          className={`min-h-[40px] rounded-xl flex items-center transition group text-xs font-semibold ${
                            isCollapsed ? "justify-center px-0" : "px-3"
                          } ${
                            isActive
                              ? "bg-[var(--sky-100)] text-[var(--blue-700)] border-s-[3px] border-[var(--blue-600)] rounded-s-xs font-bold"
                              : "text-[var(--slate-700)] hover:bg-[var(--cream-200)] hover:text-[var(--slate-900)]"
                          }`}
                        >
                          <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-[var(--blue-600)]" : "text-[var(--slate-500)] group-hover:text-[var(--slate-900)]"}`} />
                          
                          {!isCollapsed && (
                            <span className="ms-2.5 truncate flex-1">
                              {label}
                            </span>
                          )}

                          {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                            <span className="ms-1.5 px-1.5 py-0.5 rounded-full bg-[var(--blue-600)] text-[var(--cream-50)] text-[10px] font-mono font-bold">
                              {item.badge}
                            </span>
                          )}
                        </Link>

                        {/* Rail mode tooltip */}
                        {isCollapsed && hoveredItem === item.href && (
                          <div className="absolute start-full top-1/2 -translate-y-1/2 ms-2 z-50 px-2.5 py-1 rounded-lg bg-[var(--slate-900)] text-[var(--cream-50)] text-xs font-medium whitespace-nowrap shadow-lg pointer-events-none">
                            {label}
                            {item.badge !== undefined && item.badge > 0 && (
                              <span className="ms-1.5 px-1 rounded-sm bg-[var(--blue-600)] text-[10px]">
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
    </aside>
  );
}
