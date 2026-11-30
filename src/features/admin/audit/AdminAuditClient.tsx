"use client";

import React, { useState } from "react";
import {
  History,
  ShieldCheck,
  ShieldAlert,
  Search,
  Download,
  Filter,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  FileText,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { AuditHashBadge } from "@/features/admin/shared/AuditHashBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  getAdminAuditLogsAction,
  verifyAdminAuditChainAction,
  exportAdminAuditLogAction,
} from "@/app/actions/admin";

export interface AdminAuditClientProps {
  initialData: {
    logs: Array<{
      id: string;
      adminId: string;
      adminName: string;
      maskedAdminEmail: string;
      action: string;
      targetType: string;
      targetId: string;
      reason: string;
      ipAddress: string;
      prevHash: string;
      hash: string;
      createdAt: string;
      metadata: Record<string, any>;
    }>;
    totalCount: number;
    page: number;
    totalPages: number;
  };
}

export function AdminAuditClient({ initialData }: AdminAuditClientProps) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [targetTypeFilter, setTargetTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  // Verification state
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    valid: boolean;
    totalVerified: number;
    brokenAtId?: string;
    failureReason?: string;
  } | null>(null);

  // Export dialog state
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"JSON" | "CSV">("JSON");

  const handleFilter = async (s = search, act = actionFilter, tt = targetTypeFilter) => {
    setLoading(true);
    try {
      const res = await getAdminAuditLogsAction({
        search: s,
        action: act,
        targetType: tt,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyChain = async () => {
    setVerifying(true);
    try {
      const res = await verifyAdminAuditChainAction();
      setVerificationResult(res);
    } finally {
      setVerifying(false);
    }
  };

  const handleExport = async (reason: string) => {
    const res = await exportAdminAuditLogAction({ reason, format: exportFormat });
    const blob = new Blob([JSON.stringify(res.data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    await handleFilter();
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Administrative Audit Trail & Cryptographic Ledger"
        titleUrdu="انتظامی آڈٹ ریکارڈ"
        description="Append-only tamper-evident audit ledger with forward-linked SHA-256 Merkle chain. Every action, PII reveal, and export is permanently sealed."
        descriptionUrdu="تمام اہم سسٹمز، تبدیلیوں اور ایکسپورٹس کا ناقابلِ ترمیم ریکارڈ۔"
        icon={History}
        badge="Merkle Chained"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleVerifyChain}
              disabled={verifying}
              isLoading={verifying}
              className="gap-1.5"
            >
              <ShieldCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Verify Hash Chain</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setExportModalOpen(true)}
              className="gap-1.5"
            >
              <Download className="h-4 w-4" />
              <span>Export Audit Trail</span>
            </Button>
          </div>
        }
      />

      {/* Verification Result Banner */}
      {verificationResult && (
        <div
          role="alert"
          className={`p-4 rounded-xl border flex items-center justify-between text-xs ${
            verificationResult.valid
              ? "bg-[var(--success-bg)] border-[var(--success)]/40 text-[var(--success)]"
              : "bg-[var(--danger-bg)] border-[var(--danger)]/40 text-[var(--danger)]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {verificationResult.valid ? (
              <ShieldCheck className="h-5 w-5 shrink-0" />
            ) : (
              <ShieldAlert className="h-5 w-5 shrink-0" />
            )}
            <div>
              <p className="font-bold text-sm">
                {verificationResult.valid
                  ? "Audit Chain Cryptographically Verified (Tamper-Proof)"
                  : "CRYPTOGRAPHIC CHAIN INTEGRITY FAILURE"}
              </p>
              <p className="opacity-90 mt-0.5">
                {verificationResult.valid
                  ? `All ${verificationResult.totalVerified} sequential records verified against SHA-256 hash seals. Zero broken links or record tampering detected.`
                  : verificationResult.failureReason}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setVerificationResult(null)}
            className="text-xs font-semibold underline px-2 py-1"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search by action, reason, target ID, admin name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                handleFilter(e.target.value, actionFilter, targetTypeFilter);
              }}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                handleFilter(search, e.target.value, targetTypeFilter);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            >
              <option value="ALL">All Actions</option>
              <option value="REVEAL_PII">REVEAL_PII</option>
              <option value="SUSPEND_USER">SUSPEND_USER</option>
              <option value="REACTIVATE_USER">REACTIVATE_USER</option>
              <option value="FORCE_SIGNOUT_USER">FORCE_SIGNOUT_USER</option>
              <option value="ACTIVATE_SHOP">ACTIVATE_SHOP</option>
              <option value="SUSPEND_SHOP">SUSPEND_SHOP</option>
              <option value="REQUEST_SUPPORT_ACCESS">REQUEST_SUPPORT_ACCESS</option>
              <option value="REVOKE_SUPPORT_ACCESS">REVOKE_SUPPORT_ACCESS</option>
              <option value="ENABLE_GLOBAL_KILL_SWITCH">ENABLE_GLOBAL_KILL_SWITCH</option>
              <option value="DISABLE_GLOBAL_KILL_SWITCH">DISABLE_GLOBAL_KILL_SWITCH</option>
              <option value="ROLLBACK_FEATURE_FLAG">ROLLBACK_FEATURE_FLAG</option>
              <option value="PUBLISH_POLICY_VERSION">PUBLISH_POLICY_VERSION</option>
              <option value="EXPORT_ADMIN_AUDIT_LOG">EXPORT_ADMIN_AUDIT_LOG</option>
            </select>

            <select
              value={targetTypeFilter}
              onChange={(e) => {
                setTargetTypeFilter(e.target.value);
                handleFilter(search, actionFilter, e.target.value);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            >
              <option value="ALL">All Targets</option>
              <option value="USER">USER</option>
              <option value="SHOP">SHOP</option>
              <option value="FEATURE_FLAG">FEATURE_FLAG</option>
              <option value="POLICY">POLICY</option>
              <option value="SYSTEM">SYSTEM</option>
              <option value="AUDIT_LOG">AUDIT_LOG</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Dense Audit Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-3 px-4 font-normal">Timestamp</th>
                <th className="py-3 px-4 font-normal">Administrator</th>
                <th className="py-3 px-4 font-normal">Action</th>
                <th className="py-3 px-4 font-normal">Target Entity</th>
                <th className="py-3 px-4 font-normal">Justification (Reason)</th>
                <th className="py-3 px-4 text-end font-normal">Cryptographic Hash Seal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {data.logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[var(--text-muted)]">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                data.logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>

                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-[var(--text-strong)]">{log.adminName}</p>
                      <p className="font-mono text-[10px] text-[var(--text-muted)]">{log.maskedAdminEmail}</p>
                    </td>

                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="font-mono text-[10px] font-bold text-[var(--kkgs-pine)] bg-[var(--paper)] px-2 py-0.5 rounded border border-[var(--line)]">
                        {log.action}
                      </span>
                    </td>

                    <td className="py-2.5 px-4 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                      <span className="font-bold text-[var(--text-strong)]">{log.targetType}</span>
                      <span className="ms-1 truncate max-w-[120px] inline-block align-bottom" title={log.targetId}>
                        ({log.targetId.slice(0, 10)}...)
                      </span>
                    </td>

                    <td className="py-2.5 px-4 text-[var(--text-strong)] max-w-xs truncate" title={log.reason}>
                      {log.reason}
                    </td>

                    <td className="py-2.5 px-4 text-end whitespace-nowrap">
                      <AuditHashBadge hash={log.hash} prevHash={log.prevHash} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Export Audit Log Reason Dialog */}
      <ReasonDialog
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        title="Export Tamper-Proof Audit Trail"
        titleUrdu="آڈٹ لاگ ایکسپورٹ کریں"
        description="Exporting administrative audit logs is a security-controlled operation. The export action itself will be permanently written into the immutable ledger."
        descriptionUrdu="یہ عمل قانونی ریکارڈ کے لیے خود آڈٹ لاگ میں محفوظ ہوگا۔"
        variant="primary"
        confirmLabel="Export & Log to Chain"
        onConfirm={handleExport}
      />
    </div>
  );
}
