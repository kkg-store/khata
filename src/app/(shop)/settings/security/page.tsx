import { prisma } from "@/lib/db/prisma";
import { requireVerifiedUser } from "@/lib/auth/guards";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatKarachiDateTime } from "@/lib/timezone";
import { AppShell } from "@/components/layout/AppShell";
import { SecuritySettingsClient } from "@/components/auth/SecuritySettingsClient";

export default async function SecuritySettingsPage() {
  const ctx = await requireVerifiedUser();
  const [branding, prefs, sessions, trustedDevices, loginAlerts] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
    prisma.session.findMany({
      where: { userId: ctx.user.id, revokedAt: null, expires: { gt: new Date() } },
      orderBy: { lastActiveAt: "desc" },
      take: 15,
    }),
    prisma.trustedDevice.findMany({
      where: { userId: ctx.user.id, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastUsedAt: "desc" },
      take: 15,
    }),
    prisma.loginAlert.findMany({
      where: { userId: ctx.user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const dict = getDictionary(prefs.lang);
  const canUseTotp = ctx.user.role === "OWNER" || ctx.user.role === "SUPER_ADMIN";

  return (
    <AppShell
      branding={branding}
      dict={dict}
      lang={prefs.lang}
      urduFont={prefs.urduFont}
      theme={prefs.theme}
      user={{ name: ctx.user.name, email: ctx.user.email, role: ctx.user.role }}
      activePath="/settings/security"
    >
      <SecuritySettingsClient
        dict={dict}
        canUseTotp={canUseTotp}
        totpEnabled={Boolean(ctx.user.totpSecret?.enabled)}
        hasPassword={Boolean(ctx.user.passwordHash)}
        sessions={sessions.map((s) => ({
          id: s.id,
          deviceLabel: s.deviceLabel,
          ipAddress: s.ipAddress,
          lastActiveAt: formatKarachiDateTime(s.lastActiveAt),
          isCurrent: s.id === ctx.dbSession.id,
        }))}
        trustedDevices={trustedDevices.map((d) => ({
          id: d.id,
          deviceLabel: d.deviceLabel,
          ipAddress: d.ipAddress,
          expiresAt: formatKarachiDateTime(d.expiresAt, "dd MMM yyyy"),
        }))}
        loginAlerts={loginAlerts.map((a) => ({
          id: a.id,
          deviceLabel: a.deviceLabel,
          ipAddress: a.ipAddress,
          createdAt: formatKarachiDateTime(a.createdAt),
        }))}
      />
    </AppShell>
  );
}
