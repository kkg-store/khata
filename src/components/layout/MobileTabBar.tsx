"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  BookOpenText,
  Plus,
  ClipboardList,
  Menu,
} from "lucide-react";
import { MobileMoreSheet } from "./MobileMoreSheet";

interface MobileTabBarProps {
  lang?: string;
  onOpenQuickAdd?: () => void;
}

export function MobileTabBar({
  lang = "en",
  onOpenQuickAdd,
}: MobileTabBarProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const isUrdu = lang === "ur";

  const isHome = pathname === "/";
  const isKhata = pathname.startsWith("/parties");
  const isOrders = pathname.startsWith("/orders");

  return (
    <>
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[var(--sky-200)] bg-[var(--cream-50)]/95 backdrop-blur-md px-2 flex items-center justify-around select-none pb-[env(safe-area-inset-bottom,0px)] shadow-lg"
      >
        {/* 1. Home */}
        <Link
          href="/"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            isHome
              ? "text-[var(--blue-600)] font-bold"
              : "text-[var(--slate-500)] hover:text-[var(--slate-900)]"
          }`}
        >
          <House className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "ہوم" : "Home"}</span>
        </Link>

        {/* 2. Khata */}
        <Link
          href="/parties"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            isKhata
              ? "text-[var(--blue-600)] font-bold"
              : "text-[var(--slate-500)] hover:text-[var(--slate-900)]"
          }`}
        >
          <BookOpenText className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "کھاتہ" : "Khata"}</span>
        </Link>

        {/* 3. Center Elevated Quick-Add Button */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            type="button"
            onClick={onOpenQuickAdd}
            aria-label="Add new ledger entry or sale"
            className="h-13 w-13 rounded-full bg-[var(--blue-600)] text-[var(--cream-50)] shadow-lg flex items-center justify-center hover:bg-[var(--blue-700)] active:scale-95 transition ring-4 ring-[var(--cream-50)]"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {/* 4. Orders */}
        <Link
          href="/orders"
          className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
            isOrders
              ? "text-[var(--blue-600)] font-bold"
              : "text-[var(--slate-500)] hover:text-[var(--slate-900)]"
          }`}
        >
          <ClipboardList className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "آرڈرز" : "Orders"}</span>
        </Link>

        {/* 5. More */}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex-1 min-h-[48px] flex flex-col items-center justify-center gap-1 text-[var(--slate-500)] hover:text-[var(--slate-900)] transition"
        >
          <Menu className="h-5 w-5" />
          <span className="text-[10px] tracking-tight">{isUrdu ? "مزید" : "More"}</span>
        </button>
      </nav>

      {/* Bottom Sheet for More Items */}
      <MobileMoreSheet
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        lang={lang}
      />
    </>
  );
}
