import Link from "next/link";
import { getActiveShopBranding } from "@/lib/auth/branding";

export default async function TransparencySubprocessorsPage() {
  const branding = await getActiveShopBranding();

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">{branding.name} — Data Storage & Sub-processors</h1>
        <Link href="/" className="text-sm font-semibold text-[var(--ink-900)] hover:underline">
          Back to App
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] p-6 space-y-4 text-xs leading-relaxed text-[var(--ink-700)]">
        <div className="text-[10px] font-mono uppercase text-[var(--ink-500)]">
          TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING
        </div>
        <p>
          {branding.fullName} works with trusted cloud infrastructure providers to guarantee encrypted, high-availability ledger operations:
        </p>
        <div className="space-y-3 pt-1">
          <div className="p-3 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-100)]">
            <div className="font-bold text-[var(--ink-900)]">Vercel Inc. (Global Edge Hosting)</div>
            <div className="text-[11px] text-[var(--ink-500)]">Application delivery, edge computing, and TLS encryption termination.</div>
          </div>
          <div className="p-3 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-100)]">
            <div className="font-bold text-[var(--ink-900)]">Neon Inc. (Serverless PostgreSQL)</div>
            <div className="text-[11px] text-[var(--ink-500)]">Relational database storage with at-rest encryption and automated branch backups.</div>
          </div>
          <div className="p-3 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-100)]">
            <div className="font-bold text-[var(--ink-900)]">Supabase Inc. (Encrypted Object Storage)</div>
            <div className="text-[11px] text-[var(--ink-500)]">Storage of digital receipt photos and verified invoice attachments.</div>
          </div>
          <div className="p-3 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-100)]">
            <div className="font-bold text-[var(--ink-900)]">Google Workspace / SMTP</div>
            <div className="text-[11px] text-[var(--ink-500)]">Secure dispatch of transactional one-time passwords and security notifications.</div>
          </div>
        </div>
      </div>
    </main>
  );
}
