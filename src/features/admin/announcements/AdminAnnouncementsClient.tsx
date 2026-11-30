"use client";

import React, { useState } from "react";
import {
  Megaphone,
  AlertTriangle,
  Info,
  AlertCircle,
  Clock,
  Send,
  Eye,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Calendar,
  Users,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  getAnnouncementsAction,
  createAnnouncementAction,
  toggleAnnouncementAction,
  broadcastMaintenanceAction,
} from "@/app/actions/admin";

export interface AdminAnnouncementsClientProps {
  initialAnnouncements: Array<{
    id: string;
    titleEn: string;
    titleUr: string;
    messageEn: string;
    messageUr: string;
    type: "INFO" | "WARNING" | "CRITICAL" | "MAINTENANCE";
    audience: "ALL" | "OWNERS" | "CUSTOMERS" | "STAFF";
    startsAt: string;
    endsAt: string;
    isActive: boolean;
    createdAt: string;
  }>;
}

export function AdminAnnouncementsClient({
  initialAnnouncements,
}: AdminAnnouncementsClientProps) {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);

  // Composer state
  const [titleEn, setTitleEn] = useState("");
  const [titleUr, setTitleUr] = useState("");
  const [messageEn, setMessageEn] = useState("");
  const [messageUr, setMessageUr] = useState("");
  const [type, setType] = useState<"INFO" | "WARNING" | "CRITICAL" | "MAINTENANCE">("INFO");
  const [audience, setAudience] = useState<"ALL" | "OWNERS" | "CUSTOMERS" | "STAFF">("ALL");
  const [startsAt, setStartsAt] = useState(new Date().toISOString().slice(0, 16));
  const [endsAt, setEndsAt] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 16)
  );
  const [composerReason, setComposerReason] = useState("");
  const [publishing, setPublishing] = useState(false);

  // Quick maintenance broadcaster state
  const [maintenanceHours, setMaintenanceHours] = useState(2);
  const [maintenanceDuration, setMaintenanceDuration] = useState(1);
  const [maintenanceReason, setMaintenanceReason] = useState("");
  const [broadcastingMaint, setBroadcastingMaint] = useState(false);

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
    variant: "primary",
    confirmLabel: "",
    onConfirm: async () => {},
  });

  const refreshAnnouncements = async () => {
    const refreshed = await getAnnouncementsAction();
    setAnnouncements(refreshed);
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn || !titleUr || !messageEn || !messageUr || composerReason.trim().length < 10)
      return;
    setPublishing(true);
    try {
      await createAnnouncementAction({
        titleEn: titleEn.trim(),
        titleUr: titleUr.trim(),
        messageEn: messageEn.trim(),
        messageUr: messageUr.trim(),
        type,
        audience,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        reason: composerReason.trim(),
      });
      setTitleEn("");
      setTitleUr("");
      setMessageEn("");
      setMessageUr("");
      setComposerReason("");
      await refreshAnnouncements();
    } finally {
      setPublishing(false);
    }
  };

  const handleBroadcastMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (maintenanceReason.trim().length < 10) return;
    setBroadcastingMaint(true);
    try {
      await broadcastMaintenanceAction({
        hoursUntilStart: Number(maintenanceHours),
        durationHours: Number(maintenanceDuration),
        messageEn: `Scheduled platform database optimization and cache indexing. Service will be briefly unavailable for ${maintenanceDuration} hour(s).`,
        messageUr: `ڈیٹا بیس آپٹیمائزیشن شیڈول ہے۔ سروس تقریبا ${maintenanceDuration} گھنٹے کے لیے دستیاب نہیں ہوگی۔`,
        reason: maintenanceReason.trim(),
      });
      setMaintenanceReason("");
      await refreshAnnouncements();
    } finally {
      setBroadcastingMaint(false);
    }
  };

  const triggerToggleActive = (item: { id: string; titleEn: string; isActive: boolean }) => {
    const nextState = !item.isActive;
    setDialogConfig({
      open: true,
      title: nextState ? `Activate Announcement` : `Deactivate Announcement`,
      titleUrdu: nextState ? "اعلان فعال کریں" : "اعلان بند کریں",
      description: nextState
        ? "Activates this system banner across web and mobile clients."
        : "Immediately removes this banner from all active user interfaces.",
      variant: nextState ? "primary" : "destructive",
      confirmLabel: nextState ? "Activate" : "Deactivate",
      onConfirm: async (reason: string) => {
        await toggleAnnouncementAction({ id: item.id, isActive: nextState, reason });
        await refreshAnnouncements();
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="System Announcements & Banners"
        titleUrdu="سسٹم اعلانات اور بینرز"
        description="Global banner composer with live preview, bilingual rendering, audience segmentation, and maintenance window countdown broadcaster."
        descriptionUrdu="تمام یا منتخب صارفین کے لیے اہم اطلاعات اور سسٹم ڈاؤن ٹائم الرٹس۔"
        icon={Megaphone}
        badge={`${announcements.filter((a) => a.isActive).length} Active Banners`}
      />

      {/* Quick Maintenance Broadcaster Banner */}
      <Card className="p-5 border-[var(--warning)]/40 bg-[var(--warning-bg)]/20 space-y-4">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-[var(--warning)] shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-[var(--text-strong)]">
              Scheduled Maintenance Countdown Broadcaster
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              1-click system countdown banner visible to all logged-in storekeepers and customers.
            </p>
          </div>
        </div>

        <form onSubmit={handleBroadcastMaintenance} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
              Window Starts In:
            </label>
            <select
              value={maintenanceHours}
              onChange={(e) => setMaintenanceHours(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
            >
              <option value={1}>In 1 Hour</option>
              <option value={2}>In 2 Hours</option>
              <option value={4}>In 4 Hours</option>
              <option value={12}>In 12 Hours</option>
              <option value={24}>In 24 Hours</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
              Estimated Duration:
            </label>
            <select
              value={maintenanceDuration}
              onChange={(e) => setMaintenanceDuration(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
            >
              <option value={1}>1 Hour</option>
              <option value={2}>2 Hours</option>
              <option value={4}>4 Hours</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
              Admin Reason (min 10 chars) *
            </label>
            <input
              type="text"
              placeholder="e.g. Postgres vacuum analyze"
              value={maintenanceReason}
              onChange={(e) => setMaintenanceReason(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
              required
            />
          </div>

          <div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={maintenanceReason.trim().length < 10 || broadcastingMaint}
              isLoading={broadcastingMaint}
              className="w-full text-xs"
            >
              Broadcast Maintenance
            </Button>
          </div>
        </form>
      </Card>

      {/* Composer & Live Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Composer Form Card */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[var(--kkgs-pine)]" />
              <span>Compose Announcement</span>
            </h3>
            <span className="text-[11px] text-[var(--text-muted)] font-mono">Bilingual (EN + UR)</span>
          </div>

          <form onSubmit={handleCreateAnnouncement} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Banner Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                >
                  <option value="INFO">Information (Blue)</option>
                  <option value="WARNING">Warning (Amber)</option>
                  <option value="CRITICAL">Critical Alert (Red)</option>
                  <option value="MAINTENANCE">Maintenance Window (Purple)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Target Audience *
                </label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                >
                  <option value="ALL">All Users (Global)</option>
                  <option value="OWNERS">Store Owners Only</option>
                  <option value="CUSTOMERS">Customers Only</option>
                  <option value="STAFF">Counter Staff Only</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  English Title *
                </label>
                <input
                  type="text"
                  placeholder="New feature announcement"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Urdu Title (اردو عنوان) *
                </label>
                <input
                  type="text"
                  placeholder="نیا فیچر دستیاب ہے"
                  value={titleUr}
                  onChange={(e) => setTitleUr(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-urdu text-end"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  English Message *
                </label>
                <textarea
                  rows={2}
                  placeholder="Detailed message..."
                  value={messageEn}
                  onChange={(e) => setMessageEn(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Urdu Message (اردو پیغام) *
                </label>
                <textarea
                  rows={2}
                  placeholder="تفصیلی پیغام..."
                  value={messageUr}
                  onChange={(e) => setMessageUr(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-urdu text-end"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Scheduled Start *
                </label>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                  Scheduled Expiry *
                </label>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-strong)] mb-1">
                Administrative Reason (Mandatory / لازمی وجہ) *
              </label>
              <input
                type="text"
                placeholder="Product management release approval"
                value={composerReason}
                onChange={(e) => setComposerReason(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)]"
                required
              />
              <span className="text-[10px] text-[var(--text-muted)] mt-0.5 block">
                {composerReason.trim().length}/10 min characters
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={
                !titleEn ||
                !titleUr ||
                !messageEn ||
                !messageUr ||
                composerReason.trim().length < 10 ||
                publishing
              }
              isLoading={publishing}
              className="w-full text-xs"
            >
              Publish Announcement
            </Button>
          </form>
        </Card>

        {/* Live Interactive Preview Card */}
        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <h3 className="text-sm font-bold text-[var(--text-strong)] flex items-center gap-2">
                <Eye className="h-4 w-4 text-[var(--kkgs-pine)]" />
                <span>Live Interactive Banner Preview</span>
              </h3>
              <Badge variant="secondary" className="text-[10px]">
                Audience: {audience}
              </Badge>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs text-[var(--text-muted)]">
                This shows exactly how the announcement renders across the top of the owner dashboard and customer portal:
              </p>

              {/* English Banner Mockup */}
              <div
                className={`p-4 rounded-xl border text-xs space-y-1 ${
                  type === "CRITICAL"
                    ? "bg-[var(--danger-bg)] border-[var(--danger)]/30 text-[var(--danger)]"
                    : type === "WARNING"
                    ? "bg-[var(--warning-bg)] border-[var(--warning)]/30 text-[var(--warning)]"
                    : type === "MAINTENANCE"
                    ? "bg-purple-50 border-purple-200 text-purple-900"
                    : "bg-[var(--card)] border-[var(--line)] text-[var(--text-strong)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 shrink-0" />
                    <span className="font-bold text-sm">
                      {titleEn || "Announcement Headline"}
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-mono font-bold">
                    [{type}]
                  </span>
                </div>
                <p className="opacity-90 ps-6 leading-relaxed">
                  {messageEn || "Message content will appear here..."}
                </p>
              </div>

              {/* Urdu Banner Mockup */}
              <div
                dir="rtl"
                className={`p-4 rounded-xl border text-xs space-y-1 font-urdu ${
                  type === "CRITICAL"
                    ? "bg-[var(--danger-bg)] border-[var(--danger)]/30 text-[var(--danger)]"
                    : type === "WARNING"
                    ? "bg-[var(--warning-bg)] border-[var(--warning)]/30 text-[var(--warning)]"
                    : type === "MAINTENANCE"
                    ? "bg-purple-50 border-purple-200 text-purple-900"
                    : "bg-[var(--card)] border-[var(--line)] text-[var(--text-strong)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 shrink-0" />
                    <span className="font-bold text-sm">
                      {titleUr || "اعلان کا عنوان"}
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-mono font-bold">
                    [{type}]
                  </span>
                </div>
                <p className="opacity-90 pe-6 leading-relaxed">
                  {messageUr || "اردو پیغام یہاں ظاہر ہوگا..."}
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--text-muted)]">
            Active Window: <span className="font-mono text-[var(--text-strong)]">{startsAt}</span> to{" "}
            <span className="font-mono text-[var(--text-strong)]">{endsAt}</span>
          </div>
        </Card>
      </div>

      {/* Announcements Registry Table */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-strong)]">
            Announcements Registry & History
          </h3>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {announcements.length} Total Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-2.5 px-3 font-normal">Headline (EN / UR)</th>
                <th className="py-2.5 px-3 font-normal">Type</th>
                <th className="py-2.5 px-3 font-normal">Audience</th>
                <th className="py-2.5 px-3 font-normal">Scheduled Range</th>
                <th className="py-2.5 px-3 font-normal">Status</th>
                <th className="py-2.5 px-3 text-end font-normal">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {announcements.map((a) => (
                <tr key={a.id} className="hover:bg-[var(--muted-bg)]/40 transition">
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[var(--text-strong)]">{a.titleEn}</p>
                    <p className="font-urdu text-[11px] text-[var(--text-muted)]">{a.titleUr}</p>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="font-mono text-[10px] font-bold text-[var(--text-strong)] bg-[var(--paper)] px-2 py-0.5 rounded border border-[var(--line)]">
                      {a.type}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <Badge variant="secondary" className="text-[10px]">
                      {a.audience}
                    </Badge>
                  </td>

                  <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(a.startsAt).toLocaleDateString()} - {new Date(a.endsAt).toLocaleDateString()}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {a.isActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--success)] bg-[var(--success-bg)] px-2 py-0.5 rounded-full border border-[var(--success)]/30">
                        <CheckCircle className="h-3 w-3" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] bg-[var(--muted-bg)] px-2 py-0.5 rounded-full border border-[var(--line)]">
                        Expired
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-end whitespace-nowrap">
                    <Button
                      variant={a.isActive ? "destructive" : "primary"}
                      size="sm"
                      onClick={() => triggerToggleActive(a)}
                      className="h-7 px-2 text-[11px]"
                    >
                      {a.isActive ? "Deactivate" : "Reactivate"}
                    </Button>
                  </td>
                </tr>
              ))}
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
