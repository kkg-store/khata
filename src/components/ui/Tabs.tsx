"use client";

import React from "react";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className = "" }: TabsProps) {
  return (
    <div
      className={`flex items-center gap-1 border-b border-[var(--line)] overflow-x-auto select-none ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[var(--kkgs-slate)] ${
              isActive
                ? "text-[var(--kkgs-pine)]"
                : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)]"
                      : "bg-[var(--muted-bg)] text-[var(--kkgs-stone)]"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </span>

            {/* Sliding underline indicator */}
            {isActive && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[var(--kkgs-pine)] rounded-t-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}
