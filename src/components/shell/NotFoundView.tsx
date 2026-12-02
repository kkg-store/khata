"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  House,
  Search,
  LogIn,
  BookOpen,
  Receipt,
  Calculator,
  CreditCard,
  Users,
  Store,
  Activity,
  FileText,
} from "lucide-react";
import { AsciiArt } from "@/components/art/AsciiArt";
import { scene404 } from "@/lib/art/ascii";
import { Button } from "@/components/ui/Button";
import { getDictionary, type LocaleCode } from "@/lib/i18n/dictionaries";

export type NotFoundVariant = "owner" | "customer" | "admin" | "standalone";

export interface NotFoundViewProps {
  variant: NotFoundVariant;
  lang?: LocaleCode;
  embedded?: boolean;
}

interface RoleConfig {
  homeHref: string;
  links: Array<{
    href: string;
    labelKey:
      | "khata"
      | "transactions"
      | "counter"
      | "ledger"
      | "pay"
      | "receipts"
      | "users"
      | "shops"
      | "health";
    icon: React.ReactNode;
  }>;
}

const ROLE_CONFIG: Record<"owner" | "customer" | "admin", RoleConfig> = {
  owner: {
    homeHref: "/app",
    links: [
      {
        href: "/app/khata",
        labelKey: "khata",
        icon: <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      {
        href: "/app/transactions",
        labelKey: "transactions",
        icon: <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      {
        href: "/app/pos",
        labelKey: "counter",
        icon: <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
    ],
  },
  customer: {
    homeHref: "/me",
    links: [
      {
        href: "/me/ledger",
        labelKey: "ledger",
        icon: <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      {
        href: "/me/pay",
        labelKey: "pay",
        icon: <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      {
        href: "/me/receipts",
        labelKey: "receipts",
        icon: <Receipt className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
    ],
  },
  admin: {
    homeHref: "/admin",
    links: [
      {
        href: "/admin/users",
        labelKey: "users",
        icon: <Users className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      {
        href: "/admin/shops",
        labelKey: "shops",
        icon: <Store className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
      {
        href: "/admin/health",
        labelKey: "health",
        icon: <Activity className="h-4 w-4 shrink-0" aria-hidden="true" />,
      },
    ],
  },
};

export function NotFoundView({
  variant,
  lang: propLang,
  embedded = false,
}: NotFoundViewProps) {
  const [detectedLang, setDetectedLang] = useState<LocaleCode>(propLang ?? "en");

  useEffect(() => {
    if (!propLang && typeof document !== "undefined") {
      setDetectedLang(document.documentElement.lang === "ur" ? "ur" : "en");
    }
  }, [propLang]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      void fetch("/api/monitoring/not-found", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: window.location.pathname }),
        keepalive: true,
      }).catch(() => {
        // Non-blocking monitoring beacon
      });
    } catch {
      // Ignore beacon errors
    }
  }, []);

  const activeLang = propLang ?? detectedLang;
  const isUrdu = activeLang === "ur";
  const dict = getDictionary(activeLang);
  const t = dict.errors.notFound;

  const openCommandPalette = () => {
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  const roleConfig = variant === "standalone" ? null : ROLE_CONFIG[variant];

  const cardContent = (
    <div
      dir={isUrdu ? "rtl" : "ltr"}
      className={
        embedded
          ? "w-full text-center space-y-5"
          : "w-full max-w-md rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 sm:p-8 text-center space-y-6 shadow-sm"
      }
    >
      {variant === "standalone" && (
        <div className="flex items-center justify-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/kkgs-monogram.svg"
            alt={dict.brandShort}
            className="h-9 w-9 rounded-xl border border-[var(--line)] object-cover"
          />
          <span className="font-display text-lg font-bold text-[var(--text-strong)]">
            {dict.brandShort}
          </span>
        </div>
      )}

      {/* ASCII 404 Closed-Shop Shelf Sign */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] flex items-center justify-center overflow-x-auto max-w-full text-[var(--kkgs-pine)]">
        <AsciiArt
          scene={scene404}
          label={t.artLabel}
          className="text-[11px] sm:text-xs"
        />
      </div>

      {/* Bilingual Title & Body (zero stack traces, zero route lists, zero internal IDs) */}
      <div className="space-y-2">
        <h1
          className={`text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-strong)] ${
            isUrdu ? "font-urdu-ui leading-loose" : "font-display"
          }`}
        >
          {t.title}
        </h1>
        <p
          className={`text-sm text-[var(--text-muted)] leading-relaxed ${
            isUrdu ? "font-urdu-ui leading-loose" : ""
          }`}
        >
          {t.body}
        </p>
      </div>

      {/* Primary Actions */}
      {variant === "standalone" ? (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          <Link href="/" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              leftIcon={<House className="h-4 w-4" aria-hidden="true" />}
            >
              {t.home}
            </Button>
          </Link>
          <Link href="/login" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
            >
              {t.signIn}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4 pt-1">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link href={roleConfig!.homeHref} className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                leftIcon={<House className="h-4 w-4" aria-hidden="true" />}
              >
                {t.home}
              </Button>
            </Link>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={openCommandPalette}
              className="w-full sm:w-auto"
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            >
              <span>{t.search}</span>
              <kbd className="ms-1.5 hidden sm:inline-flex items-center rounded border border-[var(--line)] bg-[var(--muted-bg)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
                Ctrl+K
              </kbd>
            </Button>
          </div>

          {/* 3 Role-Appropriate Links */}
          <nav
            aria-label={t.home}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[var(--line)]"
          >
            {roleConfig!.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs font-medium text-[var(--kkgs-pine)] hover:bg-[var(--muted-bg)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kkgs-slate)]"
              >
                {item.icon}
                <span className={isUrdu ? "font-urdu-ui" : ""}>
                  {t.links[item.labelKey]}
                </span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return cardContent;
  }

  return (
    <div
      className={
        variant === "standalone"
          ? "min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-[var(--paper)] text-[var(--text-strong)] font-ui overflow-x-hidden"
          : "min-h-[65vh] w-full flex flex-col items-center justify-center p-4 sm:p-6 text-[var(--text-strong)] font-ui overflow-x-hidden"
      }
    >
      {cardContent}
    </div>
  );
}

export default NotFoundView;
