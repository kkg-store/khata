"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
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
  X,
  ScanBarcode,
} from "lucide-react";

interface MobileMoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: string;
}

export function MobileMoreSheet({
  isOpen,
  onClose,
  lang = "en",
}: MobileMoreSheetProps) {
  const isUrdu = lang === "ur";

  const groups = [
    {
      title: isUrdu ? "مالیات اور کھاتہ" : "MONEY & ACCOUNTING",
      items: [
        { href: "/cashbook", label: "Cashbook", labelUrdu: "کیش بک", icon: Wallet },
        { href: "/transactions", label: "Transactions", labelUrdu: "لین دین", icon: ArrowLeftRight },
        { href: "/reminders", label: "Reminders", labelUrdu: "یاد دہانی", icon: BellRing },
        { href: "/receipts", label: "Receipts", labelUrdu: "رسیدیں", icon: Receipt },
        { href: "/reports", label: "Reports", labelUrdu: "رپورٹس", icon: ChartNoAxesCombined },
      ],
    },
    {
      title: isUrdu ? "دکان اور ریٹیل" : "SHOP & RETAIL",
      items: [
        { href: "/pos", label: "Counter POS", labelUrdu: "کاؤنٹر پی او ایس", icon: ScanBarcode },
        { href: "/inventory", label: "Inventory", labelUrdu: "اسٹاک", icon: Boxes },
        { href: "/store", label: "Online Storefront", labelUrdu: "آن لائن اسٹور", icon: Store },
        { href: "/staff", label: "Staff & Payroll", labelUrdu: "اسٹاف", icon: Users },
      ],
    },
    {
      title: isUrdu ? "سسٹم اور سیکیورٹی" : "SYSTEM & SECURITY",
      items: [
        { href: "/settings/shop", label: "Shop Settings", labelUrdu: "سیٹنگز", icon: Settings },
        { href: "/settings/backup", label: "Secure Backup", labelUrdu: "بیک اپ", icon: DatabaseBackup },
        { href: "/settings/security", label: "Security & 2FA", labelUrdu: "سیکیورٹی", icon: ShieldCheck },
        { href: "/activity", label: "Activity & Undo", labelUrdu: "سرگرمیاں", icon: History },
      ],
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="relative z-10 w-full max-w-lg rounded-t-3xl border-t border-[var(--sky-200)] bg-[var(--cream-50)] p-5 shadow-2xl max-h-[82vh] overflow-y-auto pb-[calc(env(safe-area-inset-bottom,16px)+20px)] space-y-5"
          >
            {/* Grab handle */}
            <div className="w-12 h-1.5 rounded-full bg-[var(--sky-200)] mx-auto -mt-1" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--sky-200)] pb-3">
              <h3 className="font-serif text-base font-bold text-[var(--slate-900)]">
                {isUrdu ? "تمام فیچرز اور سیٹنگز" : "All Features & Sections"}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="h-8 w-8 rounded-lg hover:bg-[var(--sky-100)] flex items-center justify-center text-[var(--slate-500)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Grouped links grid */}
            <div className="space-y-4">
              {groups.map((group, gIdx) => (
                <div key={gIdx} className="space-y-2">
                  <div className="text-[10px] font-bold tracking-wider text-[var(--slate-500)] uppercase px-1">
                    {group.title}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const label = isUrdu ? item.labelUrdu : item.label;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onClose}
                          className="min-h-[48px] p-2.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)] hover:bg-[var(--sky-100)] flex items-center gap-2.5 transition active:scale-95"
                        >
                          <div className="h-8 w-8 rounded-lg bg-[var(--sky-100)] text-[var(--blue-600)] flex items-center justify-center shrink-0">
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-semibold text-[var(--slate-800)] truncate">
                            {label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
