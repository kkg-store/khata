import Link from "next/link";
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Calculator,
  History,
  Home,
  LogOut,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  Store,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { signOutCurrentAction } from "@/app/actions/auth";
import { TopControls } from "@/components/layout/TopControls";
import { FloatingVoiceButton } from "@/components/voice/FloatingVoiceButton";
import { OfflineSyncStatus } from "@/components/offline/OfflineSyncStatus";
import type { ActiveShopBranding } from "@/lib/auth/branding";
import type { Dictionary, LocaleCode, UrduFontChoice } from "@/lib/i18n/dictionaries";
import type { UserRole } from "@/generated/prisma/client";

export function AppShell({
  branding,
  dict,
  lang,
  urduFont,
  theme,
  user,
  activePath = "/",
  children,
}: {
  branding: ActiveShopBranding;
  dict: Dictionary;
  lang: LocaleCode;
  urduFont: UrduFontChoice;
  theme: "light" | "dark";
  user: { name: string | null; email: string; role: UserRole };
  activePath?: string;
  children: React.ReactNode;
}) {
  const navItems =
    user.role === "CUSTOMER"
      ? [
          { href: "/customer", label: dict.navCustomerPortal, icon: UserCheck },
          { href: "/store", label: "آن لائن خریداری (Store)", icon: ShoppingBag },
          { href: "/settings/security", label: dict.navSecurity, icon: Shield },
        ]
      : user.role === "DELIVERY"
        ? [
            { href: "/delivery", label: "ڈلیوری آرڈرز", icon: Store },
            { href: "/settings/security", label: dict.navSecurity, icon: Shield },
          ]
        : user.role === "SUPER_ADMIN"
          ? [
              { href: "/admin", label: dict.navAdminPortal, icon: Shield },
              { href: "/settings/security", label: dict.navSecurity, icon: Shield },
            ]
          : [
              { href: "/", label: dict.navHome, icon: Home },
              { href: "/parties", label: dict.navParties, icon: BookOpen },
              { href: "/pos", label: dict.navPos, icon: Calculator },
              { href: "/orders", label: "آرڈرز کانبان (Orders)", icon: Package },
              { href: "/inventory", label: "انوینٹری و اسٹاک (Inventory)", icon: Package },
              { href: "/staff", label: "عملہ اور تنخواہ (Staff)", icon: Users },
              { href: "/store", label: "اسٹور فرنٹ (Store)", icon: ShoppingBag },
              { href: "/cashbook", label: dict.navCashbook, icon: Wallet },
              { href: "/reminders", label: "یاد دہانیاں (Reminders)", icon: Bell },
              { href: "/reports", label: "رپورٹس (Reports)", icon: TrendingUp },
              { href: "/transactions", label: dict.navTransactions, icon: ArrowLeftRight },
              { href: "/activity", label: dict.navActivity, icon: History },
              { href: "/settings/shop", label: dict.navShopSettings, icon: Settings },
              { href: "/settings/backup", label: "محفوظ بیک اپ (Backup)", icon: Shield },
              { href: "/settings/security", label: dict.navSecurity, icon: Shield },
            ];

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-e border-border bg-card shrink-0">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <img
            src={branding.logoUrl || "/icons/kkgs-logo.svg"}
            alt={branding.name}
            className="h-10 w-10 rounded-xl border border-border object-cover"
          />
          <div className="min-w-0">
            <div className="font-bold text-sm truncate">{branding.name} Khata</div>
            <div className="text-xs text-muted-foreground truncate">{branding.fullName}</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePath === item.href;
            const disabled = Boolean((item as { phaseNote?: string }).phaseNote);
            return disabled ? (
              <div
                key={item.href}
                className="min-h-11 px-3 rounded-xl flex items-center justify-between text-sm text-muted-foreground/60 cursor-not-allowed"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted">
                  {(item as { phaseNote?: string }).phaseNote}
                </span>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-11 px-3 rounded-xl flex items-center gap-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--kkgs-primary)] text-white"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border space-y-2">
          <div className="px-2">
            <div className="text-xs font-semibold truncate">{user.name || user.email}</div>
            <div className="text-[11px] text-muted-foreground">{user.role}</div>
          </div>
          <form action={signOutCurrentAction}>
            <button
              type="submit"
              className="w-full min-h-10 px-3 rounded-xl border border-border text-xs font-semibold flex items-center justify-center gap-2 hover:bg-muted transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{dict.signOut}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 md:hidden">
            <img
              src={branding.logoUrl || "/icons/kkgs-logo.svg"}
              alt={branding.name}
              className="h-9 w-9 rounded-lg border border-border"
            />
            <div>
              <div className="font-bold text-sm leading-tight">{branding.name} Khata</div>
              <div className="text-[11px] text-muted-foreground">{branding.fullName}</div>
            </div>
          </div>
          <div className="hidden md:block text-xs text-muted-foreground">
            {branding.fullName} • {branding.tagline}
          </div>
          <TopControls lang={lang} urduFont={urduFont} theme={theme} />
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-24 md:pb-8 max-w-5xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Navigation (48px+ tap targets) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur px-2 py-1.5 flex items-center justify-around">
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = activePath === item.href;
            const disabled = Boolean((item as { phaseNote?: string }).phaseNote);
            return disabled ? (
              <div
                key={item.href}
                className="min-h-12 min-w-14 flex flex-col items-center justify-center text-[11px] text-muted-foreground/50"
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-12 min-w-14 px-2 rounded-xl flex flex-col items-center justify-center text-[11px] font-medium ${
                  active ? "text-[var(--kkgs-primary)] font-bold" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {user.role !== "CUSTOMER" && user.role !== "DELIVERY" && <FloatingVoiceButton />}
        <OfflineSyncStatus />
      </div>
    </div>
  );
}
