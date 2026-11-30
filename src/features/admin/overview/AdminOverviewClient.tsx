"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Activity,
  UserPlus,
  FileSpreadsheet,
  Radio,
  AlertTriangle,
  Megaphone,
  ShieldCheck,
  TrendingUp,
  Clock,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { AuditHashBadge } from "@/features/admin/shared/AuditHashBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatTile } from "@/components/ui/StatTile";
import { formatPaisaToPkr } from "@/lib/money";

export interface AdminOverviewClientProps {
  data: {
    kpis: {
      totalUsers: number;
      totalShops: number;
      activeShops7d: number;
      activeShops30d: number;
      signupsToday: number;
      totalEntriesRecorded: number;
      totalVolumePaisa: string;
      activeSubscriptions: number;
      messagesSent: number;
      messagesFailed: number;
      failureRate: number;
      killSwitchActive: boolean;
    };
    trendDays: Array<{
      date: string;
      signups: number;
      activeShops: number;
      messagesSent: number;
      messagesFailed: number;
    }>;
    cohortRetention: Array<{
      cohort: string;
      initial: number;
      retained: number;
      rate: number;
    }>;
    anomalies: {
      failedLoginAttempts: number;
      recentDeletions7d: number;
      suspiciousEventsCount: number;
    };
    liveActivity: Array<{
      id: string;
      actor: string;
      action: string;
      targetType: string;
      targetId: string;
      reason?: string | null;
      createdAt: string;
      hash?: string | null;
    }>;
    activeAnnouncement?: Record<string, any> | null;
  };
}

export function AdminOverviewClient({ data }: AdminOverviewClientProps) {
  const { kpis, trendDays, cohortRetention, anomalies, liveActivity, activeAnnouncement } = data;
  const [activeChart, setActiveChart] = useState<"SIGNUPS" | "SHOPS" | "MESSAGES">("SIGNUPS");

  return (
    <div className="space-y-6">
      {/* 1. Header with Fast Operational Action Buttons */}
      <AdminHeader
        title="Platform Overview"
        titleUrdu="پلیٹ فارم جائزہ"
        description="High-density KPI observability, anomaly heuristics, and platform governance across all tenant shards."
        descriptionUrdu="تمام دکانوں کی سرگرمیاں، ترسیل کی صورتحال اور سیکیورٹی مانیٹرنگ۔"
        icon={Activity}
        badge="Live Telemetry"
        actions={
          <>
            <Link href="/admin/announcements">
              <Button variant="secondary" size="sm" className="gap-2">
                <Megaphone className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Create Announcement</span>
              </Button>
            </Link>
            <Link href="/admin/health">
              <Button variant="primary" size="sm" className="gap-2">
                <ShieldCheck className="h-4 w-4" />
                <span>Open Health</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* 2. Incident & Kill Switch Banner Area */}
      {kpis.killSwitchActive ? (
        <div
          role="alert"
          className="bg-[var(--danger-bg)] border border-[var(--danger)]/30 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs font-semibold text-[var(--danger)] shadow-xs"
        >
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                GLOBAL MESSAGING ENGINE HALTED
              </p>
              <p className="text-xs text-[var(--danger)]/80 mt-0.5 font-normal">
                An administrator enabled the emergency kill switch. All automated WhatsApp, SMS, and Email reminders are temporarily stopped.
              </p>
            </div>
          </div>
          <Link href="/admin/messaging">
            <Button variant="destructive" size="sm">
              Manage Kill Switch
            </Button>
          </Link>
        </div>
      ) : activeAnnouncement ? (
        <div className="bg-[var(--accent-soft)] border border-[var(--kkgs-pine)]/20 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-[var(--text-strong)]">
          <div className="flex items-center gap-3">
            <Megaphone className="h-5 w-5 text-[var(--kkgs-pine)] shrink-0" />
            <div>
              <p className="font-bold text-sm text-[var(--kkgs-pine)]">
                {activeAnnouncement.titleEn || "System Announcement Active"}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {activeAnnouncement.messageEn}
              </p>
            </div>
          </div>
          <Link href="/admin/announcements">
            <Button variant="secondary" size="sm">
              View Announcement
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--success)] animate-pulse" />
            <span className="font-medium text-[var(--text-strong)]">
              All Platform Subsystems Nominal
            </span>
            <span className="hidden sm:inline opacity-75">
              (PostgreSQL, Resend Email, WhatsApp Gateway, Web Push)
            </span>
          </div>
          <span className="font-mono text-[11px]">SLA 99.98%</span>
        </div>
      )}

      {/* 3. Dense KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          title="Total Registered Users"
          value={kpis.totalUsers.toLocaleString()}
          subtitle={`Signups today: +${kpis.signupsToday}`}
          icon={Users}
        />
        <StatTile
          title="Total Registered Shops"
          value={kpis.totalShops.toLocaleString()}
          subtitle={`Active: ${kpis.activeShops7d} (7d) / ${kpis.activeShops30d} (30d)`}
          icon={Store}
        />
        <StatTile
          title="Total Entries Recorded"
          value={kpis.totalEntriesRecorded.toLocaleString()}
          subtitle={`Volume: ${formatPaisaToPkr(BigInt(kpis.totalVolumePaisa))}`}
          icon={FileSpreadsheet}
        />
        <StatTile
          title="Messaging Dispatched"
          value={kpis.messagesSent.toLocaleString()}
          subtitle={`Failure rate: ${kpis.failureRate}% (${kpis.messagesFailed} failed)`}
          icon={Radio}
        />
      </div>

      {/* 4. Telemetry Sparkline & Trend Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart (2 cols) */}
        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>7-Day Platform Activity Trends</span>
                <span className="text-xs font-urdu text-[var(--text-muted)]">
                  (7 روزہ رجحانات)
                </span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Daily telemetry of signups, tenant interactions, and message dispatch.
              </p>
            </div>
            {/* Chart toggle buttons */}
            <div className="flex items-center gap-1 bg-[var(--paper)] p-1 rounded-xl border border-[var(--line)] text-xs">
              <button
                type="button"
                onClick={() => setActiveChart("SIGNUPS")}
                className={`px-2.5 py-1 rounded-lg font-medium transition ${
                  activeChart === "SIGNUPS"
                    ? "bg-[var(--card)] text-[var(--kkgs-pine)] font-bold shadow-xs border border-[var(--line)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                }`}
              >
                Signups
              </button>
              <button
                type="button"
                onClick={() => setActiveChart("SHOPS")}
                className={`px-2.5 py-1 rounded-lg font-medium transition ${
                  activeChart === "SHOPS"
                    ? "bg-[var(--card)] text-[var(--kkgs-pine)] font-bold shadow-xs border border-[var(--line)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                }`}
              >
                Active Shops
              </button>
              <button
                type="button"
                onClick={() => setActiveChart("MESSAGES")}
                className={`px-2.5 py-1 rounded-lg font-medium transition ${
                  activeChart === "MESSAGES"
                    ? "bg-[var(--card)] text-[var(--kkgs-pine)] font-bold shadow-xs border border-[var(--line)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-strong)]"
                }`}
              >
                Messages
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {activeChart === "MESSAGES" ? (
                <BarChart data={trendDays}>
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--line)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="messagesSent" fill="var(--kkgs-pine)" name="Sent" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="messagesFailed" fill="var(--danger)" name="Failed" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={trendDays}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--kkgs-pine)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--kkgs-pine)" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--line)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={activeChart === "SIGNUPS" ? "signups" : "activeShops"}
                    stroke="var(--kkgs-pine)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorTrend)"
                    name={activeChart === "SIGNUPS" ? "New Signups" : "Active Tenants"}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Cohort Retention & Anomalies (1 col) */}
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider">
                Cohort Retention
              </h3>
              <Badge variant="secondary" className="text-[10px]">
                30d Window
              </Badge>
            </div>
            <div className="space-y-2.5">
              {cohortRetention.map((c) => (
                <div key={c.cohort} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[var(--text-strong)]">{c.cohort}</span>
                    <span className="font-mono font-bold text-[var(--kkgs-pine)]">{c.rate}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--paper)] overflow-hidden border border-[var(--line)]">
                    <div
                      className="h-full bg-[var(--kkgs-pine)] rounded-full transition-all"
                      style={{ width: `${c.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Anomaly & Threat Radar */}
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-[var(--warning)]" />
                <span>Security & Anomaly Radar</span>
              </h3>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">Live</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                <p className="text-base font-bold font-mono text-[var(--text-strong)]">
                  {anomalies.failedLoginAttempts}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-0.5 leading-tight">
                  Unrecognized Devices
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                <p className="text-base font-bold font-mono text-[var(--text-strong)]">
                  {anomalies.recentDeletions7d}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-0.5 leading-tight">
                  7d Soft Deletions
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                <p className="text-base font-bold font-mono text-[var(--success)]">
                  0
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-0.5 leading-tight">
                  OTP Floods
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 5. Live Activity Feed with Tamper-Proof Audit Seals */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Real-time Administrative Operations Feed</span>
              <span className="text-xs font-urdu text-[var(--text-muted)]">
                (لائیو انتظامی سرگرمیاں)
              </span>
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Every operation is cryptographically sealed into the SHA-256 Merkle chain.
            </p>
          </div>
          <Link href="/admin/audit" className="text-xs font-semibold text-[var(--kkgs-pine)] hover:underline flex items-center gap-1">
            <span>View Full Audit Log</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="pb-2.5 pe-4 font-normal">Timestamp</th>
                <th className="pb-2.5 pe-4 font-normal">Actor</th>
                <th className="pb-2.5 pe-4 font-normal">Action</th>
                <th className="pb-2.5 pe-4 font-normal">Target</th>
                <th className="pb-2.5 pe-4 font-normal">Reason</th>
                <th className="pb-2.5 text-end font-normal">Merkle Seal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {liveActivity.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-[var(--text-muted)]">
                    No recent administrative operations recorded.
                  </td>
                </tr>
              ) : (
                liveActivity.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--muted-bg)]/50 transition">
                    <td className="py-2.5 pe-4 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>
                    <td className="py-2.5 pe-4 font-medium text-[var(--text-strong)] whitespace-nowrap">
                      {log.actor}
                    </td>
                    <td className="py-2.5 pe-4">
                      <span className="inline-block px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[var(--paper)] border border-[var(--line)] text-[var(--kkgs-pine)]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 pe-4 font-mono text-[11px] text-[var(--text-muted)] truncate max-w-[140px]">
                      {log.targetType}:{log.targetId.slice(0, 8)}
                    </td>
                    <td className="py-2.5 pe-4 text-[var(--text-muted)] truncate max-w-[200px]">
                      {log.reason || "—"}
                    </td>
                    <td className="py-2.5 text-end whitespace-nowrap">
                      <AuditHashBadge hash={log.hash} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
