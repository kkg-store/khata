import { requireRole } from "@/lib/auth/guards";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { AdminShell } from "@/components/shell/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole(["SUPER_ADMIN"]);
  const prefs = await getServerUiPrefs();

  return (
    <AdminShell
      user={{
        name: ctx.user.name,
        email: ctx.user.email,
        role: ctx.user.role,
      }}
      lang={prefs.lang}
    >
      {children}
    </AdminShell>
  );
}
