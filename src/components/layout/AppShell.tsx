"use client";

import { useState } from "react";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { QuickEntrySheet } from "@/components/layout/QuickEntrySheet";
import { CommandPalette } from "@/components/search/CommandPalette";
import { Preloader } from "@/components/layout/Preloader";
import { Footer } from "@/components/layout/Footer";
import { OfflineSyncStatus } from "@/components/offline/OfflineSyncStatus";
import type { ActiveShopBranding } from "@/lib/auth/branding";
import type { Dictionary, LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";
import type { UserRole } from "@/generated/prisma/client";

export function AppShell({
  branding,
  dict,
  lang,
  urduFont,
  user,
  activePath = "/",
  pageTitle,
  children,
}: {
  branding: ActiveShopBranding;
  dict: Dictionary;
  lang: LocaleCode;
  urduFont: UrduFontChoice;
  theme?: "light" | "dark";
  user: { name: string | null; email: string; role: UserRole };
  activePath?: string;
  pageTitle?: string;
  children: React.ReactNode;
}) {
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const handleOpenSearch = () => {
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <div className="min-h-[100dvh] flex bg-[var(--cream-100)] text-[var(--slate-800)] selection:bg-[var(--sky-200)] selection:text-[var(--blue-800)]">
      <Preloader />
      <CommandPalette lang={lang} />

      {/* 1. Collapsible Linear-Style Desktop Sidebar */}
      <AppSidebar role={user.role} lang={lang} />

      {/* 2. Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar with Search & Profile */}
        <TopBar
          user={user}
          lang={lang}
          pageTitle={pageTitle}
          onOpenSearch={handleOpenSearch}
        />

        {/* Page Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto pb-24 lg:pb-12">
          {children}
        </main>

        {/* Global Offline Network Status */}
        <OfflineSyncStatus />

        {/* Global Footer */}
        <Footer />
      </div>

      {/* 3. Mobile Bottom Tab Bar (5 items with elevated center Add button) */}
      <MobileTabBar
        lang={lang}
        onOpenQuickAdd={() => setQuickAddOpen(true)}
      />

      {/* 4. Quick Entry Sheet (Drawer on desktop / Bottom Sheet on mobile) */}
      <QuickEntrySheet
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
      />
    </div>
  );
}
