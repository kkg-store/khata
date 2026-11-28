import Link from "next/link";
import {
  Store,
  BookOpen,
  ArrowLeftRight,
  Plus,
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  Settings,
  ChevronRight,
} from "lucide-react";
import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getPartiesAction } from "@/app/actions/parties";
import { getTransactionsAction } from "@/app/actions/ledger";

export default async function ShopHomePage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [branding, prefs, partiesData, txData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getPartiesAction(),
    getTransactionsAction({ limit: 5 }),
  ]);
  const dict = getDictionary(prefs.lang);

  return (
    <AppShell
      branding={branding}
      dict={dict}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      theme={prefs.theme}
      user={{ name: ctx.user.name, email: ctx.user.email, role: ctx.user.role }}
      activePath="/"
    >
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-[var(--kkgs-primary)]/10 text-[var(--kkgs-primary)] flex items-center justify-center shrink-0">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">{branding.fullName}</h1>
              <p className="text-xs text-muted-foreground">
                {branding.name} Khata • {branding.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              href="/parties/new"
              className="min-h-11 px-4 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs hover:opacity-95 transition"
            >
              <Plus className="h-4 w-4" />
              <span>نیا کھاتہ کھولیں</span>
            </Link>
          </div>
        </div>

        {/* Ledger Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl border border-red-200 dark:border-red-950 bg-red-50/60 dark:bg-red-950/20">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
              <ArrowDownLeft className="h-4 w-4" />
              <span>کل لینے ہیں</span>
            </div>
            <div className="mt-2 text-xl sm:text-2xl font-black text-red-600 dark:text-red-400">
              {partiesData.totals.totalReceivableFormatted}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">گاہکوں کے ذمے بقایا</div>
          </div>

          <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/60 dark:bg-emerald-950/20">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ArrowUpRight className="h-4 w-4" />
              <span>کل دینے ہیں</span>
            </div>
            <div className="mt-2 text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {partiesData.totals.totalPayableFormatted}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">سپلائرز یا ایڈوانس</div>
          </div>

          <div className="p-4 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Users className="h-4 w-4 text-[var(--kkgs-primary)]" />
              <span>کل کھاتے</span>
            </div>
            <div className="mt-2 text-xl sm:text-2xl font-black text-foreground">
              {partiesData.totalCount}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">فعال کسٹمرز اور سپلائرز</div>
          </div>

          <div className="p-4 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <ArrowLeftRight className="h-4 w-4 text-[var(--kkgs-accent)]" />
              <span>کل لین دین</span>
            </div>
            <div className="mt-2 text-xl sm:text-2xl font-black text-foreground">
              {txData.totalCount}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">ریکارڈ شدہ اندراجات</div>
          </div>
        </div>

        {/* Quick Nav Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            href="/parties"
            className="p-4 rounded-2xl border border-border bg-card hover:border-[var(--kkgs-primary)]/50 transition flex items-center justify-between group"
          >
            <div className="space-y-1">
              <div className="h-9 w-9 rounded-xl bg-[var(--kkgs-primary)]/10 text-[var(--kkgs-primary)] flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="font-bold text-sm text-foreground">کھاتہ جات</div>
              <div className="text-[11px] text-muted-foreground">گاہک اور سپلائر ڈائریکٹری</div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-[var(--kkgs-primary)] transition" />
          </Link>

          <Link
            href="/transactions"
            className="p-4 rounded-2xl border border-border bg-card hover:border-[var(--kkgs-primary)]/50 transition flex items-center justify-between group"
          >
            <div className="space-y-1">
              <div className="h-9 w-9 rounded-xl bg-[var(--kkgs-accent)]/10 text-[var(--kkgs-accent)] flex items-center justify-center">
                <ArrowLeftRight className="h-5 w-5" />
              </div>
              <div className="font-bold text-sm text-foreground">روزنامچہ</div>
              <div className="text-[11px] text-muted-foreground">مکمل لین دین جرنل</div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-[var(--kkgs-accent)] transition" />
          </Link>

          <Link
            href="/activity"
            className="p-4 rounded-2xl border border-border bg-card hover:border-[var(--kkgs-primary)]/50 transition flex items-center justify-between group"
          >
            <div className="space-y-1">
              <div className="h-9 w-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                <History className="h-5 w-5" />
              </div>
              <div className="font-bold text-sm text-foreground">سرگرمیاں اور Undo</div>
              <div className="text-[11px] text-muted-foreground">1-کلک میں غلطی واپس لیں</div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-purple-600 transition" />
          </Link>

          <Link
            href="/settings/shop"
            className="p-4 rounded-2xl border border-border bg-card hover:border-[var(--kkgs-primary)]/50 transition flex items-center justify-between group"
          >
            <div className="space-y-1">
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Settings className="h-5 w-5" />
              </div>
              <div className="font-bold text-sm text-foreground">دکان سیٹنگز</div>
              <div className="text-[11px] text-muted-foreground">مالک پن اور کیش دراز</div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-amber-600 transition" />
          </Link>
        </div>

        {/* Recent Transactions List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">حالیہ لین دین (Recent Activity)</h2>
            <Link
              href="/transactions"
              className="text-xs font-semibold text-[var(--kkgs-primary)] hover:underline flex items-center gap-1"
            >
              <span>تمام دیکھیں</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {txData.transactions.length === 0 ? (
            <div className="py-8 text-center rounded-2xl border border-dashed border-border bg-card/50 text-xs text-muted-foreground">
              ابھی تک کوئی لین دین نہیں ہوا۔ نیا کھاتہ کھولیں اور ادھار یا وصولی ریکارڈ کریں۔
            </div>
          ) : (
            <div className="space-y-2">
              {txData.transactions.map((t) => {
                const isDebit =
                  t.type === "UDHAAR_GIVEN" ||
                  t.type === "SUPPLIER_BILL" ||
                  t.type === "LATE_FEE";

                return (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/parties/${t.partyId}`}
                        className="font-bold text-sm hover:text-[var(--kkgs-primary)] transition"
                      >
                        {t.partyName} ({t.partyKhataNumber})
                      </Link>
                      <div className="text-muted-foreground mt-0.5">
                        {t.itemNote || (isDebit ? "ادھار سامان" : "وصولی")} •{" "}
                        {new Date(t.transactionDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div
                        className={`font-black text-sm ${
                          isDebit
                            ? "text-red-600 dark:text-red-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {isDebit ? "+" : "-"} {t.amountFormatted}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        بقایا: {t.runningBalanceFormatted}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
