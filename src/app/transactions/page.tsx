import { requireRole } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AppShell } from "@/components/layout/AppShell";
import { getTransactionsAction } from "@/app/actions/ledger";
import { TransactionsClient } from "./TransactionsClient";

export default async function TransactionsPage() {
  const ctx = await requireRole(["OWNER", "MANAGER", "STAFF", "ACCOUNTANT"]);
  const [branding, prefs, txData] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    getTransactionsAction({ limit: 100 }),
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
      activePath="/transactions"
    >
      <TransactionsClient
        initialTransactions={txData.transactions as unknown as Parameters<typeof TransactionsClient>[0]["initialTransactions"]}
        totalCount={txData.totalCount}
      />
    </AppShell>
  );
}
