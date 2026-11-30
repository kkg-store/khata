"use client";

import { PixelSprite } from "@/components/art/PixelSprite";
import { getCustomerString } from "../translations";

interface CustomerEmptyStateProps {
  titleKey?: "emptyKhataTitle" | "emptyOrdersTitle" | "emptyReceiptsTitle";
  descKey?: "emptyKhataDesc" | "emptyOrdersDesc" | "emptyReceiptsDesc";
  spriteName?: "shop_front" | "receipt" | "sack_rice" | "ledger";
  actionLabel?: string;
  onAction?: () => void;
  lang?: "en" | "ur";
}

export function CustomerEmptyState({
  titleKey = "emptyKhataTitle",
  descKey = "emptyKhataDesc",
  spriteName = "shop_front",
  actionLabel,
  onAction,
  lang = "en",
}: CustomerEmptyStateProps) {
  const title = getCustomerString(titleKey as any, lang);
  const description = getCustomerString(descKey as any, lang);

  return (
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-[var(--card)] rounded-3xl border border-dashed border-[var(--line-strong)] max-w-lg mx-auto shadow-xs my-6 select-none">
      <div className="p-4 rounded-3xl bg-[var(--paper)] mb-4 shadow-xs border border-[var(--line)]">
        <PixelSprite name={spriteName as any} scale={3} />
      </div>

      <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--kkgs-pine)] tracking-tight mb-2">
        {title}
      </h3>

      <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs transition active:scale-[0.98]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
