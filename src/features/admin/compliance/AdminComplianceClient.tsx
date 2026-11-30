"use client";

import React, { useState } from "react";
import {
  Scale,
  FileCheck,
  ShieldCheck,
  Clock,
  AlertTriangle,
  FileText,
  UserX,
  Download,
  Plus,
  CheckCircle,
  ExternalLink,
  Layers,
  X,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { MaskedCell } from "@/features/admin/shared/MaskedCell";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  getComplianceDataAction,
  publishPolicyVersionAction,
  processDataDeletionAction,
} from "@/app/actions/admin";

export interface AdminComplianceClientProps {
  initialData: {
    totalConsents: number;
    policies: Array<{
      version: string;
      publishedAt: string;
      title: string;
      summary: string;
      acceptanceCount: number;
    }>;
    recentConsents: Array<{
      id: string;
      userName: string;
      maskedEmail: string;
      consentType: string;
      policyVersion: string;
      consentedAt: string;
      ipAddress: string;
      userAgent: string;
    }>;
    deletionQueue: Array<{
      id: string;
      targetUserId: string;
      action: string;
      reason: string;
      requestedAt: string;
      slaDeadline: string;
      daysRemaining: number;
      status: string;
    }>;
    retentionPolicies: Array<{
      dataType: string;
      retentionPeriod: string;
      storageTier: string;
    }>;
  };
}

export function AdminComplianceClient({ initialData }: AdminComplianceClientProps) {
  const [data, setData] = useState(initialData);

  // Publish policy modal state
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [version, setVersion] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [triggerReconsent, setTriggerReconsent] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [policyReason, setPolicyReason] = useState("");

  // Action dialog state
  const [dialogConfig, setDialogConfig] = useState<{
    open: boolean;
    title: string;
    titleUrdu: string;
    description: string;
    variant: "destructive" | "primary";
    confirmLabel: string;
    onConfirm: (reason: string) => Promise<void>;
  }>({
    open: false,
    title: "",
    titleUrdu: "",
    description: "",
    variant: "destructive",
    confirmLabel: "",
    onConfirm: async () => {},
  });

  const refreshData = async () => {
    const fresh = await getComplianceDataAction();
    setData(fresh);
  };

  const handlePublishPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!version || !title || !summary || policyReason.trim().length < 10) return;
    setPublishing(true);
    try {
      await publishPolicyVersionAction({
        version: version.trim(),
        title: title.trim(),
        summary: summary.trim(),
        triggerReconsent,
        reason: policyReason.trim(),
      });
      setPolicyModalOpen(false);
      setVersion("");
      setTitle("");
      setSummary("");
      setPolicyReason("");
      await refreshData();
    } finally {
      setPublishing(false);
    }
  };

  const triggerProcessDeletion = (item: { targetUserId: string }) => {
    setDialogConfig({
      open: true,
      title: `Execute Statutory Data Erasure: User ${item.targetUserId.slice(0, 8)}`,
      titleUrdu: "صارف کا ڈیٹا حذف کریں",
      description: "Permanently anonymizes user PII under Pakistan PECA 2016 statutory guidelines while retaining financial ledger transaction amounts for 7-year sales tax requirements.",
      variant: "destructive",
      confirmLabel: "Anonymize & Erase PII",
      onConfirm: async (reason: string) => {
        await processDataDeletionAction({ userId: item.targetUserId, reason });
        await refreshData();
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Compliance & Privacy Directorate"
        titleUrdu="قانونی تعمیل و رازداری"
        description="Statutory consent logs, Terms of Service policy version publisher, PECA 2016 right-to-erasure SLA countdowns, and data retention schedules."
        descriptionUrdu="پاکستانی قوانین اور رازداری کے ضوابط کے تحت ڈیٹا کے تحفظ کی نگرانی۔"
        icon={Scale}
        badge="PECA 2016 Aligned"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setPolicyModalOpen(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>Publish Policy Version</span>
          </Button>
        }
      />

      {/* Policy Versions & Deletion Queue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Policy Versions Card */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Published Terms & Policy Versions</span>
            </h3>
            <span className="text-xs font-mono text-[var(--kkgs-pine)] font-semibold">
              {data.totalConsents} Consents Captured
            </span>
          </div>

          <div className="space-y-3">
            {data.policies.map((p) => (
              <div
                key={p.version}
                className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[var(--text-strong)]">
                      {p.title}
                    </span>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      v{p.version}
                    </Badge>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {new Date(p.publishedAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {p.summary}
                </p>
                <div className="flex justify-between items-center text-[11px] pt-1 border-t border-[var(--line)]">
                  <span className="text-[var(--text-muted)]">User Acceptance:</span>
                  <span className="font-mono font-bold text-[var(--kkgs-pine)]">
                    {p.acceptanceCount.toLocaleString()} consents
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right-to-Erasure SLA Countdown Queue */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--warning)]" />
                <span>Statutory Erasure Queue (30-day SLA)</span>
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Pakistan statutory right-to-erasure compliance requests.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-[var(--text-strong)]">
              {data.deletionQueue.length} In Queue
            </span>
          </div>

          <div className="space-y-3">
            {data.deletionQueue.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-muted)] rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                No pending customer data deletion or export requests.
              </div>
            ) : (
              data.deletionQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-xs text-[var(--text-strong)]">
                      User: {item.targetUserId.slice(0, 10)}...
                    </span>
                    <Badge
                      variant={
                        item.status === "COMPLETED"
                          ? "default"
                          : item.daysRemaining <= 5
                          ? "danger"
                          : "secondary"
                      }
                      className="text-[10px]"
                    >
                      {item.status === "COMPLETED"
                        ? "Erased"
                        : `${item.daysRemaining} days left`}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    Reason: {item.reason}
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--line)]">
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      SLA: {new Date(item.slaDeadline).toLocaleDateString()}
                    </span>
                    {item.status !== "COMPLETED" && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => triggerProcessDeletion(item)}
                        className="h-6 px-2 text-[10px]"
                      >
                        Execute Anonymization
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Statutory Retention Schedule Card */}
      <Card className="p-5 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--kkgs-pine)]" />
          <span>Statutory Data Retention & Partitioning Schedule</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {data.retentionPolicies.map((rp) => (
            <div
              key={rp.dataType}
              className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1"
            >
              <p className="font-bold text-[var(--text-strong)]">{rp.dataType}</p>
              <p className="text-[11px] font-mono text-[var(--kkgs-pine)] font-semibold">
                {rp.retentionPeriod}
              </p>
              <p className="text-[10px] text-[var(--text-muted)]">{rp.storageTier}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Consent Log Stream */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <span>Recent Consent Records (Audit Stream)</span>
          </h3>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            Showing latest 20
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-2.5 px-3 font-normal">Customer</th>
                <th className="py-2.5 px-3 font-normal">Consent Type</th>
                <th className="py-2.5 px-3 font-normal">Version</th>
                <th className="py-2.5 px-3 font-normal">IP Address</th>
                <th className="py-2.5 px-3 font-normal">Timestamp</th>
                <th className="py-2.5 px-3 text-end font-normal">Audit Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {data.recentConsents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-[var(--text-muted)]">
                    No consent records logged.
                  </td>
                </tr>
              ) : (
                data.recentConsents.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                    <td className="py-2.5 px-3 font-medium text-[var(--text-strong)]">
                      {c.userName} ({c.maskedEmail})
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[10px] text-[var(--kkgs-pine)]">
                      {c.consentType}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] font-bold">
                      v{c.policyVersion}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)]">
                      {c.ipAddress}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)]">
                      {new Date(c.consentedAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-end font-mono text-[10px] text-[var(--success)]">
                      Verified
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Publish Policy Modal */}
      <Dialog open={policyModalOpen} onOpenChange={setPolicyModalOpen}>
        <form onSubmit={handlePublishPolicy} className="space-y-4">
          <div className="flex items-start justify-between border-b border-[var(--line)] pb-3">
            <div>
              <h3 className="text-base font-bold text-[var(--text-strong)]">
                Publish New Platform Policy Version
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Creates a new official policy version and optionally prompts active users for re-consent on their next sign-in.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPolicyModalOpen(false)}
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-strong)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Version Identifier (e.g. 2026-03) *
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="2026-03"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Policy Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Updated Data Protection & Third-Party Gateway Disclosures"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Summary of Changes / Legal Diff *
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Added disclosures regarding payment aggregator webhooks and offline IndexedDB sync storage limits."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)]">
              <input
                type="checkbox"
                id="reconsent-check"
                checked={triggerReconsent}
                onChange={(e) => setTriggerReconsent(e.target.checked)}
                className="h-4 w-4 text-[var(--kkgs-pine)] rounded border-[var(--line)]"
              />
              <label htmlFor="reconsent-check" className="text-xs text-[var(--text-strong)] select-none">
                Require explicit re-consent from all active users on next sign-in
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Administrative Justification (Mandatory / لازمی وجہ) *
              </label>
              <input
                type="text"
                value={policyReason}
                onChange={(e) => setPolicyReason(e.target.value)}
                placeholder="Authorized by legal council for compliance review Q1"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
              <span className="text-[10px] text-[var(--text-muted)] mt-0.5 block">
                {policyReason.trim().length}/10 min chars
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--line)]">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setPolicyModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={
                !version ||
                !title ||
                !summary ||
                policyReason.trim().length < 10 ||
                publishing
              }
              isLoading={publishing}
            >
              Publish Policy Version
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Mandatory Reason Dialog */}
      <ReasonDialog
        open={dialogConfig.open}
        onOpenChange={(open) => setDialogConfig((prev) => ({ ...prev, open }))}
        title={dialogConfig.title}
        titleUrdu={dialogConfig.titleUrdu}
        description={dialogConfig.description}
        variant={dialogConfig.variant}
        confirmLabel={dialogConfig.confirmLabel}
        onConfirm={dialogConfig.onConfirm}
      />
    </div>
  );
}
