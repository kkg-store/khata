"use client";

import React, { useState } from "react";
import {
  Radio,
  Mail,
  MessageSquare,
  Smartphone,
  Bell,
  AlertTriangle,
  RotateCcw,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  CheckCircle,
  Plus,
  X,
  Layers,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { ConfirmHold } from "@/components/ui/ConfirmHold";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatTile } from "@/components/ui/StatTile";
import { formatPaisaToPkr } from "@/lib/money";
import {
  getMessagingHealthAction,
  getDeadLetterJobsAction,
  retryDeadLetterJobAction,
  discardDeadLetterJobAction,
  toggleGlobalKillSwitchAction,
  getSuppressionListAction,
  addSuppressionAction,
  removeSuppressionAction,
} from "@/app/actions/admin";

export interface AdminMessagingClientProps {
  initialHealth: {
    killSwitchActive: boolean;
    queueDepth: number;
    deadLetterCount: number;
    suppressionCount: number;
    dailyStats: {
      sent: number;
      failed: number;
      bounceRate: number;
      dailyQuota: number;
      quotaUsedPercent: number;
    };
    channels: Array<{
      channel: string;
      name: string;
      status: string;
      deliveryRate: string;
      latencyMs: number;
    }>;
    deliverability: {
      spf: { status: string; record: string };
      dkim: { status: string; selector: string };
      dmarc: { status: string; policy: string };
    };
  };
  initialDeadLetters: Array<{
    id: string;
    shopId: string;
    partyId: string;
    channel: string;
    recipientName: string;
    maskedPhone: string;
    amountPaisa: string;
    status: string;
    skipReason: string;
    scheduledFor: string;
    createdAt: string;
  }>;
  initialSuppressions: Array<{
    id: string;
    email: string;
    maskedEmail: string;
    reason: string;
    createdAt: string;
  }>;
}

export function AdminMessagingClient({
  initialHealth,
  initialDeadLetters,
  initialSuppressions,
}: AdminMessagingClientProps) {
  const [health, setHealth] = useState(initialHealth);
  const [deadLetters, setDeadLetters] = useState(initialDeadLetters);
  const [suppressions, setSuppressions] = useState(initialSuppressions);

  // New suppression input
  const [newEmail, setNewEmail] = useState("");
  const [newReason, setNewReason] = useState("");
  const [addingSuppression, setAddingSuppression] = useState(false);

  // Reason dialog state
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
    const [h, dl, sup] = await Promise.all([
      getMessagingHealthAction(),
      getDeadLetterJobsAction(),
      getSuppressionListAction(),
    ]);
    setHealth(h);
    setDeadLetters(dl);
    setSuppressions(sup);
  };

  const handleKillSwitchHold = () => {
    const nextState = !health.killSwitchActive;
    setDialogConfig({
      open: true,
      title: nextState
        ? "HALT ALL PLATFORM MESSAGING"
        : "RESUME GLOBAL OUTBOUND MESSAGING",
      titleUrdu: nextState ? "تمام پیغامات روکیں" : "پیغامات بحال کریں",
      description: nextState
        ? "Emergency stop! This will immediately block all reminder jobs, POS receipts, and customer notification queues across all stores."
        : "This will restore scheduled reminder queues and automated dispatch workers.",
      variant: nextState ? "destructive" : "primary",
      confirmLabel: nextState ? "Engage Emergency Stop" : "Resume All Dispatchers",
      onConfirm: async (reason: string) => {
        await toggleGlobalKillSwitchAction({ enabled: nextState, reason });
        await refreshData();
      },
    });
  };

  const triggerRetryJob = (jobId: string) => {
    setDialogConfig({
      open: true,
      title: "Retry Failed Reminder Message",
      titleUrdu: "پیغام دوبارہ بھیجیں",
      description: "Re-queues this message for immediate dispatch and resets retry backoff counters.",
      variant: "primary",
      confirmLabel: "Retry Message",
      onConfirm: async (reason: string) => {
        await retryDeadLetterJobAction({ jobId, reason });
        await refreshData();
      },
    });
  };

  const triggerDiscardJob = (jobId: string) => {
    setDialogConfig({
      open: true,
      title: "Discard Message from Queue",
      titleUrdu: "پیغام خارج کریں",
      description: "Marks this reminder as skipped and prevents any future retry attempts.",
      variant: "destructive",
      confirmLabel: "Discard Message",
      onConfirm: async (reason: string) => {
        await discardDeadLetterJobAction({ jobId, reason });
        await refreshData();
      },
    });
  };

  const handleAddSuppression = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || newReason.trim().length < 10) return;
    setAddingSuppression(true);
    try {
      await addSuppressionAction({ email: newEmail.trim(), reason: newReason.trim() });
      setNewEmail("");
      setNewReason("");
      await refreshData();
    } finally {
      setAddingSuppression(false);
    }
  };

  const triggerRemoveSuppression = (email: string) => {
    setDialogConfig({
      open: true,
      title: `Remove from Suppression List: ${email}`,
      titleUrdu: "ای میل بحال کریں",
      description: "Removes email address from bounce suppression and allows delivery attempts again.",
      variant: "primary",
      confirmLabel: "Unsuppress Email",
      onConfirm: async (reason: string) => {
        await removeSuppressionAction({ email, reason });
        await refreshData();
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Messaging Health & Deliverability"
        titleUrdu="پیغامات اور ترسیل"
        description="Outbound channel gateways (Resend, WhatsApp Cloud, Telco SMS), dead-letter retry queue, DNS authentication, and emergency kill switch."
        descriptionUrdu="ای میل اور واٹس ایپ پیغامات کی ترسیل، باؤنس ریٹ اور ایمرجنسی کنٹرولز۔"
        icon={Radio}
        badge={health.killSwitchActive ? "KILL SWITCH ENGAGED" : "Dispatchers Active"}
      />

      {/* Emergency Kill Switch Header Card */}
      <Card
        className={`p-5 border transition ${
          health.killSwitchActive
            ? "bg-[var(--danger-bg)] border-[var(--danger)]/40 text-[var(--danger)]"
            : "bg-[var(--card)] border-[var(--line)]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                health.killSwitchActive
                  ? "bg-[var(--danger)] text-white border-white/20"
                  : "bg-[var(--paper)] text-[var(--text-strong)] border-[var(--line)]"
              }`}
            >
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text-strong)]">
                  Platform Emergency Messaging Kill Switch
                </h2>
                {health.killSwitchActive && (
                  <Badge variant="danger">Active (Halted)</Badge>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1 max-w-2xl leading-relaxed">
                Hold button for 2.5 seconds to engage or disengage the global kill switch. When active, all automated SMS, WhatsApp, and Resend email reminder dispatchers are frozen.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <ConfirmHold
              durationMs={2500}
              onConfirm={handleKillSwitchHold}
              label={health.killSwitchActive ? "Hold to Resume Messaging" : "Hold to Stop All Outbound Messaging"}
              confirmingLabel="Verifying Authorization..."
              variant={health.killSwitchActive ? "primary" : "destructive"}
            />
          </div>
        </div>
      </Card>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          title="Messages Sent Today"
          value={health.dailyStats.sent.toLocaleString()}
          subtitle={`Daily Quota: ${health.dailyStats.dailyQuota.toLocaleString()}`}
          icon={Mail}
        />
        <StatTile
          title="Failed / Bounced Today"
          value={health.dailyStats.failed.toLocaleString()}
          subtitle={`Bounce Rate: ${health.dailyStats.bounceRate}%`}
          icon={AlertTriangle}
        />
        <StatTile
          title="Active Queue Depth"
          value={health.queueDepth.toLocaleString()}
          subtitle="Pending Dispatch"
          icon={Radio}
        />
        <StatTile
          title="Dead-Letter Queue"
          value={health.deadLetterCount.toLocaleString()}
          subtitle="Requires Admin Action"
          icon={AlertTriangle}
        />
      </div>

      {/* Gateway Channels & Deliverability DNS Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Outbound Gateways (2 cols) */}
        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <Radio className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Channel Gateways Health</span>
            </h3>
            <span className="text-[11px] text-[var(--text-muted)] font-mono">Real-time Ping</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {health.channels.map((ch) => (
              <div
                key={ch.channel}
                className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-start justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
                    <span className="font-bold text-xs text-[var(--text-strong)]">
                      {ch.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Delivery SLA: <span className="font-mono font-bold text-[var(--kkgs-pine)]">{ch.deliveryRate}</span>
                  </p>
                </div>
                <span className="font-mono text-[10px] text-[var(--text-muted)] bg-[var(--card)] px-2 py-0.5 rounded border border-[var(--line)]">
                  {ch.latencyMs}ms
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Deliverability Checklist (1 col) */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>DNS Deliverability</span>
            </h3>
            <Badge variant="secondary" className="text-[10px]">
              100% Configured
            </Badge>
          </div>

          <div className="space-y-3">
            <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text-strong)]">SPF Authentication</span>
                <span className="text-[10px] font-bold text-[var(--success)]">PASS</span>
              </div>
              <p className="font-mono text-[10px] text-[var(--text-muted)] truncate">
                {health.deliverability.spf.record}
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text-strong)]">DKIM Cryptographic Key</span>
                <span className="text-[10px] font-bold text-[var(--success)]">PASS</span>
              </div>
              <p className="font-mono text-[10px] text-[var(--text-muted)] truncate">
                {health.deliverability.dkim.selector}
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text-strong)]">DMARC Policy</span>
                <span className="text-[10px] font-bold text-[var(--success)]">PASS (Reject)</span>
              </div>
              <p className="font-mono text-[10px] text-[var(--text-muted)] truncate">
                {health.deliverability.dmarc.policy}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Dead-Letter Queue Section */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />
              <span>Dead-Letter Queue (DLQ) Viewer</span>
              <span className="text-xs font-urdu text-[var(--text-muted)]">
                (ناکام پیغامات کی قطار)
              </span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Messages that repeatedly failed delivery due to invalid recipient numbers or provider rejections.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[var(--text-strong)]">
            {deadLetters.length} Failed Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-2.5 px-3 font-normal">Recipient</th>
                <th className="py-2.5 px-3 font-normal">Channel</th>
                <th className="py-2.5 px-3 font-normal">Amount</th>
                <th className="py-2.5 px-3 font-normal">Failure Diagnostics</th>
                <th className="py-2.5 px-3 font-normal">Attempted</th>
                <th className="py-2.5 px-3 text-end font-normal">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {deadLetters.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-[var(--text-muted)]">
                    Dead-letter queue is completely empty. All outbound messages delivered or processed cleanly.
                  </td>
                </tr>
              ) : (
                deadLetters.map((job) => (
                  <tr key={job.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[var(--text-strong)]">{job.recipientName}</p>
                      <p className="font-mono text-[10px] text-[var(--text-muted)]">{job.maskedPhone}</p>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-mono text-[10px] font-bold text-[var(--text-strong)] bg-[var(--paper)] px-2 py-0.5 rounded border border-[var(--line)]">
                        {job.channel}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap font-mono font-bold text-[var(--text-strong)]">
                      {formatPaisaToPkr(BigInt(job.amountPaisa))}
                    </td>

                    <td className="py-2.5 px-3 text-[var(--danger)] text-[11px] max-w-[260px] truncate" title={job.skipReason}>
                      {job.skipReason}
                    </td>

                    <td className="py-2.5 px-3 text-[var(--text-muted)] font-mono text-[11px] whitespace-nowrap">
                      {new Date(job.createdAt).toLocaleString()}
                    </td>

                    <td className="py-2.5 px-3 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => triggerRetryJob(job.id)}
                          className="h-7 px-2 text-[11px] gap-1"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Retry</span>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => triggerDiscardJob(job.id)}
                          className="h-7 px-2 text-[11px] gap-1"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Discard</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Email Suppression List Manager */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <Mail className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Email Suppression & Hard Bounce List</span>
              <span className="text-xs font-urdu text-[var(--text-muted)]">
                (روکی گئی ای میلز)
              </span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Addresses automatically suppressed to protect domain reputation and prevent spam complaints.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-[var(--text-strong)]">
            {suppressions.length} Suppressed
          </span>
        </div>

        {/* Add manual suppression form */}
        <form onSubmit={handleAddSuppression} className="flex flex-col sm:flex-row gap-2.5 p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
          <input
            type="email"
            placeholder="recipient@domain.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-white text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            required
          />
          <input
            type="text"
            placeholder="Administrative reason (min 10 chars)..."
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-white text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            required
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!newEmail || newReason.trim().length < 10 || addingSuppression}
            isLoading={addingSuppression}
            className="text-xs gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Suppression</span>
          </Button>
        </form>

        {/* Suppression Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-2.5 px-3 font-normal">Suppressed Email (PII Masked)</th>
                <th className="py-2.5 px-3 font-normal">Suppression Reason</th>
                <th className="py-2.5 px-3 font-normal">Recorded Date</th>
                <th className="py-2.5 px-3 text-end font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {suppressions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-xs text-[var(--text-muted)]">
                    No active suppressions recorded.
                  </td>
                </tr>
              ) : (
                suppressions.map((s) => (
                  <tr key={s.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                    <td className="py-2.5 px-3 font-mono font-medium text-[var(--text-strong)]">
                      {s.maskedEmail}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-muted)]">
                      {s.reason}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)]">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 px-3 text-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => triggerRemoveSuppression(s.email)}
                        className="h-7 px-2 text-[11px]"
                      >
                        Unsuppress
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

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
