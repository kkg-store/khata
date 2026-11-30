"use client";

import Link from "next/link";
import { Store, Clock, Phone, MapPin } from "lucide-react";
import type { CustomerShopInfo } from "../types";
import { getCustomerString } from "../translations";

interface CustomerHeaderProps {
  shop: CustomerShopInfo;
  greetingName?: string | null;
  lang?: "en" | "ur";
}

export function CustomerHeader({ shop, greetingName, lang = "en" }: CustomerHeaderProps) {
  const isUrdu = lang === "ur";
  const greeting = getCustomerString("greeting", lang);
  const welcomeSub = getCustomerString("welcomeSub", lang);
  const openLabel = getCustomerString("openStatus", lang);
  const closedLabel = getCustomerString("closedStatus", lang);

  return (
    <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-6 mb-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Greeting and Shop */}
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border border-[var(--line)] flex items-center justify-center font-display font-bold text-xl shrink-0 shadow-xs">
            {shop.name ? shop.name[0] : "K"}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-strong)] truncate">
                {greeting}, {greetingName || (isUrdu ? "معزز کسٹمر" : "Valued Customer")}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  shop.isOpen
                    ? "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]/20"
                    : "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]/20"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${shop.isOpen ? "bg-[var(--success)]" : "bg-[var(--danger)]"}`} />
                {shop.isOpen ? openLabel : closedLabel}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 flex items-center gap-2 flex-wrap">
              <span className="font-medium text-[var(--text-strong)]">{shop.fullName}</span>
              <span className="text-[var(--line-strong)]">|</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[var(--text-muted)] shrink-0" />
                {shop.address}
              </span>
            </p>
          </div>
        </div>

        {/* Right: Quick hotline button */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <a
            href={`tel:${shop.phone}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--muted-bg)] text-xs font-semibold text-[var(--text-strong)] transition"
          >
            <Phone className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
            <span>{shop.phone}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
