"use client";

import React from "react";
import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export interface AdminHeaderProps {
  title: string;
  titleUrdu?: string;
  description?: string;
  descriptionUrdu?: string;
  icon?: LucideIcon;
  badge?: string;
  actions?: React.ReactNode;
}

export function AdminHeader({
  title,
  titleUrdu,
  description,
  descriptionUrdu,
  icon: Icon,
  badge,
  actions,
}: AdminHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[var(--line)]">
      <div className="flex items-start gap-3.5 min-w-0">
        {Icon && (
          <div className="h-10 w-10 rounded-xl bg-[var(--kkgs-pine)]/10 text-[var(--kkgs-pine)] flex items-center justify-center shrink-0 mt-0.5 border border-[var(--kkgs-pine)]/20 shadow-xs">
            <Icon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-[var(--text-strong)]">
              {title}
            </h1>
            {titleUrdu && (
              <span className="text-sm font-semibold text-[var(--kkgs-pine)] font-urdu-heading opacity-90">
                ({titleUrdu})
              </span>
            )}
            {badge && (
              <Badge variant="secondary" className="border-[var(--kkgs-pine)]/30 text-[var(--kkgs-pine)] bg-[var(--paper)]">
                {badge}
              </Badge>
            )}
          </div>
          {(description || descriptionUrdu) && (
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 max-w-3xl leading-relaxed">
              {description}
              {descriptionUrdu && (
                <span className="ms-2 font-urdu text-xs opacity-85 block sm:inline">
                  {descriptionUrdu}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
