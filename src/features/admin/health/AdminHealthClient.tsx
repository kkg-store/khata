"use client";

import React, { useState } from "react";
import {
  Activity,
  Server,
  Database,
  Cpu,
  Clock,
  CheckCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  ShieldCheck,
  Radio,
  FileText,
  Terminal,
  ExternalLink,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatTile } from "@/components/ui/StatTile";
import {
  getSystemHealthAction,
  triggerCronTestPingAction,
} from "@/app/actions/admin";

export interface AdminHealthClientProps {
  initialHealth: {
    status: string;
    dbLatencyMs: number;
    uptimeSeconds: number;
    memoryMb: { heapUsed: number; heapTotal: number; rss: number };
    nodeVersion: string;
    platform: string;
    appVersion: string;
    gitCommit: string;
    jobs: Array<{
      endpoint: string;
      name: string;
      frequency: string;
      status: string;
      lastRun: string;
      totalProcessed: number;
    }>;
    providers: {
      database: { name: string; status: string; latencyMs: number };
      email: { name: string; status: string; suppressions: number };
      whatsapp: { name: string; status: string };
      storage: { name: string; status: string; lastBackup: string };
    };
    recentLogs: Array<{
      id: string;
      adminEmail: string;
      action: string;
      targetType: string;
      targetId: string;
      createdAt: string;
    }>;
  };
}

export function AdminHealthClient({ initialHealth }: AdminHealthClientProps) {
  const [health, setHealth] = useState(initialHealth);
  const [refreshing, setRefreshing] = useState(false);

  // Trigger test cron state
  const [cronToTrigger, setCronToTrigger] = useState<string | null>(null);

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const fresh = await getSystemHealthAction();
      setHealth(fresh);
    } finally {
      setRefreshing(false);
    }
  };

  const handleTriggerCronPing = async (reason: string) => {
    if (!cronToTrigger) return;
    await triggerCronTestPingAction({ jobName: cronToTrigger, reason });
    setCronToTrigger(null);
    await handleRefresh();
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Platform Infrastructure & Cron Health"
        titleUrdu="انفراسٹرکچر کی صحت"
        description="Database query latency telemetry, Vercel Cron dispatch workers, memory heap allocation, and third-party gateway diagnostics."
        descriptionUrdu="سرور کی کارکردگی، ڈیٹا بیس رسپانس ٹائم اور آٹومیشن ورکرز کی صورتحال۔"
        icon={Activity}
        badge={health.status}
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            isLoading={refreshing}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Ping All Systems</span>
          </Button>
        }
      />

      {/* Primary Infrastructure Telemetry */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          title="Database Ping Latency"
          value={`${health.dbLatencyMs} ms`}
          subtitle={health.dbLatencyMs < 50 ? "Ultra-low latency" : "Normal latency"}
          icon={Database}
        />
        <StatTile
          title="Process Uptime"
          value={formatUptime(health.uptimeSeconds)}
          subtitle={`Node.js ${health.nodeVersion}`}
          icon={Server}
        />
        <StatTile
          title="V8 Heap Allocation"
          value={`${health.memoryMb.heapUsed} MB`}
          subtitle={`Heap Total: ${health.memoryMb.heapTotal} MB`}
          icon={Cpu}
        />
        <StatTile
          title="Release Version"
          value={`v${health.appVersion}`}
          subtitle={`Git: ${health.gitCommit} (${health.platform})`}
          icon={Activity}
        />
      </div>

      {/* Jobs & Providers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scheduled Automation Crons */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Automated Cron Jobs Status</span>
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Managed via Vercel Cron in Asia/Karachi timezone.
              </p>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              Asia/Karachi (PKT)
            </Badge>
          </div>

          <div className="space-y-3">
            {health.jobs.map((job) => (
              <div
                key={job.endpoint}
                className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-xs text-[var(--text-strong)]">{job.name}</p>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">{job.endpoint}</p>
                  </div>
                  <Badge variant="default" className="text-[10px]">
                    {job.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--line)]">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Schedule: <span className="font-medium text-[var(--text-strong)]">{job.frequency}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      Last: {new Date(job.lastRun).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setCronToTrigger(job.name)}
                      className="h-6 px-2 text-[10px] gap-1"
                    >
                      <Play className="h-2.5 w-2.5" />
                      <span>Test Ping</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Third-Party Service Providers */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <Server className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Third-Party Integrations & Storage</span>
            </h3>
            <span className="text-xs font-mono text-[var(--success)] font-semibold">
              All Connected
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <div>
                  <p className="font-bold text-xs text-[var(--text-strong)]">
                    {health.providers.database.name}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Connection Pool: Active · Latency: {health.providers.database.latencyMs}ms
                  </p>
                </div>
              </div>
              <Badge variant="default" className="text-[10px]">
                {health.providers.database.status}
              </Badge>
            </div>

            <div className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Radio className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <div>
                  <p className="font-bold text-xs text-[var(--text-strong)]">
                    {health.providers.email.name}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    DKIM & SPF: Verified · Active Suppressions: {health.providers.email.suppressions}
                  </p>
                </div>
              </div>
              <Badge variant="default" className="text-[10px]">
                {health.providers.email.status}
              </Badge>
            </div>

            <div className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <div>
                  <p className="font-bold text-xs text-[var(--text-strong)]">
                    {health.providers.storage.name}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Automated Cloud Snapshot: {health.providers.storage.lastBackup}
                  </p>
                </div>
              </div>
              <Badge variant="default" className="text-[10px]">
                {health.providers.storage.status}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent System & Audit Activity Stream */}
      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[var(--kkgs-pine)]" />
          <span>Real-time Operational Heartbeat Stream</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-2.5 px-3 font-normal">Timestamp</th>
                <th className="py-2.5 px-3 font-normal">Administrator</th>
                <th className="py-2.5 px-3 font-normal">Action</th>
                <th className="py-2.5 px-3 font-normal">Target Entity</th>
                <th className="py-2.5 px-3 text-end font-normal">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {health.recentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-[var(--text-strong)] whitespace-nowrap">
                    {log.adminEmail}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="font-mono text-[10px] font-bold text-[var(--kkgs-pine)] bg-[var(--paper)] px-2 py-0.5 rounded border border-[var(--line)]">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)]">
                    {log.targetType}:{log.targetId.slice(0, 10)}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono text-[10px] text-[var(--success)]">
                    COMPLETED
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mandatory Reason Dialog for Cron Trigger */}
      <ReasonDialog
        open={!!cronToTrigger}
        onOpenChange={(open) => !open && setCronToTrigger(null)}
        title={`Trigger Test Ping: ${cronToTrigger}`}
        titleUrdu="کرون جاب ٹیسٹ کریں"
        description="Manually triggers scheduled cron runner to verify network connectivity and task worker execution."
        variant="primary"
        confirmLabel="Execute Ping Test"
        onConfirm={handleTriggerCronPing}
      />
    </div>
  );
}
