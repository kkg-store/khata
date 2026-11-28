import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getCashbookOverviewAction, getExpensesAction } from "@/app/actions/cashbook";
import { CashbookClient } from "./CashbookClient";

export default async function CashbookPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [branding, prefs, overview, expensesData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getCashbookOverviewAction(),
    getExpensesAction({ limit: 10 }),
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
      activePath="/cashbook"
    >
      <CashbookClient overview={overview} recentExpenses={expensesData.expenses} />
    </AppShell>
  );
}
