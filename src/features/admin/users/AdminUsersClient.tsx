"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  Filter,
  UserCheck,
  UserX,
  LogOut,
  MailCheck,
  Eye,
  ShieldAlert,
  Smartphone,
  Laptop,
  Store,
  FileCheck,
  History,
  X,
} from "lucide-react";
import { AdminHeader } from "@/features/admin/shared/AdminHeader";
import { MaskedCell } from "@/features/admin/shared/MaskedCell";
import { ReasonDialog } from "@/features/admin/shared/ReasonDialog";
import { AuditHashBadge } from "@/features/admin/shared/AuditHashBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import {
  getAdminUsersAction,
  getUserDetailsAction,
  suspendUserAction,
  reactivateUserAction,
  forceSignOutUserAction,
  resendUserVerificationAction,
} from "@/app/actions/admin";

export interface AdminUsersClientProps {
  initialData: {
    users: Array<{
      id: string;
      name: string;
      maskedEmail: string;
      maskedPhone: string;
      role: string;
      isSuspended: boolean;
      suspendedAt: string | null;
      emailVerified: boolean;
      createdAt: string;
      shopsCount: number;
      sessionsCount: number;
      devicesCount: number;
      consentCount: number;
      ownedShops: Array<{ id: string; slug: string }>;
      memberships: Array<{ shopId: string; shopSlug: string; role: string }>;
    }>;
    totalCount: number;
    page: number;
    totalPages: number;
  };
}

export function AdminUsersClient({ initialData }: AdminUsersClientProps) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  // Drawer state
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userDetails, setUserDetails] = useState<any | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  // Action Dialog state
  const [actionConfig, setActionConfig] = useState<{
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

  const handleFilter = async (s = search, r = roleFilter, st = statusFilter) => {
    setLoading(true);
    try {
      const res = await getAdminUsersAction({ search: s, role: r, status: st });
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  const openDrawer = async (userId: string) => {
    setSelectedUserId(userId);
    setDrawerLoading(true);
    try {
      const details = await getUserDetailsAction(userId);
      setUserDetails(details);
    } finally {
      setDrawerLoading(false);
    }
  };

  const triggerSuspend = (user: { id: string; name: string }) => {
    setActionConfig({
      open: true,
      title: `Suspend User: ${user.name}`,
      titleUrdu: "صارف کو معطل کریں",
      description: "Suspending this user will immediately revoke all active sessions and block sign-in access across all associated stores.",
      variant: "destructive",
      confirmLabel: "Suspend User",
      onConfirm: async (reason: string) => {
        await suspendUserAction({ userId: user.id, reason });
        await handleFilter();
        if (selectedUserId === user.id) openDrawer(user.id);
      },
    });
  };

  const triggerReactivate = (user: { id: string; name: string }) => {
    setActionConfig({
      open: true,
      title: `Reactivate User: ${user.name}`,
      titleUrdu: "اکاؤنٹ بحال کریں",
      description: "Reactivating will restore sign-in privileges and allow tenant operations.",
      variant: "primary",
      confirmLabel: "Reactivate User",
      onConfirm: async (reason: string) => {
        await reactivateUserAction({ userId: user.id, reason });
        await handleFilter();
        if (selectedUserId === user.id) openDrawer(user.id);
      },
    });
  };

  const triggerForceSignOut = (user: { id: string; name: string }) => {
    setActionConfig({
      open: true,
      title: `Force Sign-Out: ${user.name}`,
      titleUrdu: "تمام سیشنز بند کریں",
      description: "Immediately revokes all active device tokens and session cookies for this user across all web and mobile apps.",
      variant: "destructive",
      confirmLabel: "Revoke All Sessions",
      onConfirm: async (reason: string) => {
        await forceSignOutUserAction({ userId: user.id, reason });
        await handleFilter();
        if (selectedUserId === user.id) openDrawer(user.id);
      },
    });
  };

  const triggerResendVerification = (user: { id: string; name: string }) => {
    setActionConfig({
      open: true,
      title: `Resend Verification: ${user.name}`,
      titleUrdu: "تصدیقی ای میل دوبارہ بھیجیں",
      description: "Generates a fresh OTP verification email and dispatches it via Resend.",
      variant: "primary",
      confirmLabel: "Dispatch Verification",
      onConfirm: async (reason: string) => {
        await resendUserVerificationAction({ userId: user.id, reason });
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="User Accounts Directory"
        titleUrdu="صارفین کی فہرست"
        description="Global identity directory with masked PII, session revocation, suspension controls, and statutory right-to-erasure workflows."
        descriptionUrdu="رازداری کے تحفظ کے ساتھ تمام صارفین اور دکانداروں کی تفصیلات۔"
        icon={Users}
        badge={`${data.totalCount} Identities`}
      />

      {/* Filters Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                handleFilter(e.target.value, roleFilter, statusFilter);
              }}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                handleFilter(search, e.target.value, statusFilter);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            >
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="OWNER">Shop Owner</option>
              <option value="MANAGER">Manager</option>
              <option value="STAFF">Counter Staff</option>
              <option value="ACCOUNTANT">Accountant</option>
              <option value="DELIVERY">Delivery</option>
              <option value="CUSTOMER">Customer</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                handleFilter(search, roleFilter, e.target.value);
              }}
              className="px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] text-[var(--text-strong)] font-medium focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="SUSPENDED">Suspended Only</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Users Data Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead className="bg-[var(--paper)] border-b border-[var(--line)]">
              <tr className="text-[var(--text-muted)] text-[11px] font-semibold text-start">
                <th className="py-3 px-4 font-normal">Identity</th>
                <th className="py-3 px-4 font-normal">Masked Contact (PII)</th>
                <th className="py-3 px-4 font-normal">System Role</th>
                <th className="py-3 px-4 font-normal">Tenants</th>
                <th className="py-3 px-4 font-normal">Status</th>
                <th className="py-3 px-4 font-normal">Created</th>
                <th className="py-3 px-4 text-end font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {data.users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[var(--text-muted)]">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                data.users.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-[var(--muted-bg)]/40 transition"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-[var(--kkgs-pine)]/10 text-[var(--kkgs-pine)] font-bold text-xs flex items-center justify-center shrink-0 border border-[var(--kkgs-pine)]/20">
                          {u.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openDrawer(u.id)}
                            className="font-bold text-[var(--text-strong)] hover:text-[var(--kkgs-pine)] hover:underline truncate block text-start"
                          >
                            {u.name}
                          </button>
                          <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                            ID: {u.id.slice(0, 10)}...
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <MaskedCell userId={u.id} maskedValue={u.maskedEmail} type="email" />
                        <div>
                          <MaskedCell userId={u.id} maskedValue={u.maskedPhone} type="phone" />
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[var(--paper)] border border-[var(--line)] text-[var(--text-strong)]">
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono font-medium text-[var(--text-strong)]">
                        {u.shopsCount}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] ms-1">
                        ({u.ownedShops.length} owned)
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {u.isSuspended ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--danger)] bg-[var(--danger-bg)] px-2 py-0.5 rounded-full border border-[var(--danger)]/30">
                          <UserX className="h-3 w-3" />
                          <span>Suspended</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--success)] bg-[var(--success-bg)] px-2 py-0.5 rounded-full border border-[var(--success)]/30">
                          <UserCheck className="h-3 w-3" />
                          <span>Active</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-[var(--text-muted)] font-mono text-[11px] whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openDrawer(u.id)}
                          className="h-7 px-2 text-[11px]"
                        >
                          Details
                        </Button>

                        {u.isSuspended ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => triggerReactivate(u)}
                            className="h-7 px-2 text-[11px]"
                            title="Reactivate account"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                          </Button>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => triggerSuspend(u)}
                            className="h-7 px-2 text-[11px]"
                            title="Suspend account"
                          >
                            <UserX className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => triggerForceSignOut(u)}
                          className="h-7 px-1.5 text-[var(--text-muted)] hover:text-[var(--danger)]"
                          title="Force sign-out all sessions"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => triggerResendVerification(u)}
                          className="h-7 px-1.5 text-[var(--text-muted)] hover:text-[var(--kkgs-pine)]"
                          title="Resend verification email"
                        >
                          <MailCheck className="h-3.5 w-3.5" />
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

      {/* User Details Drawer */}
      <Drawer
        open={!!selectedUserId}
        onOpenChange={(open) => !open && setSelectedUserId(null)}
      >
        {drawerLoading || !userDetails ? (
          <div className="py-12 text-center text-xs text-[var(--text-muted)]">
            Loading user profile & security context...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start justify-between border-b border-[var(--line)] pb-4">
              <div>
                <h3 className="text-base font-bold text-[var(--text-strong)]">
                  {userDetails.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)] font-mono">
                  User ID: {userDetails.id}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary">{userDetails.role}</Badge>
                  {userDetails.isSuspended ? (
                    <Badge variant="danger">Suspended</Badge>
                  ) : (
                    <Badge variant="default">Active</Badge>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* PII & Contacts */}
            <div className="bg-[var(--paper)] p-3.5 rounded-xl border border-[var(--line)] space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider">
                Confidential Identifiers
              </h4>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-muted)]">Email:</span>
                <MaskedCell userId={userDetails.id} maskedValue={userDetails.maskedEmail} type="email" />
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-muted)]">Phone:</span>
                <MaskedCell userId={userDetails.id} maskedValue={userDetails.maskedPhone} type="phone" />
              </div>
            </div>

            {/* Linked Shops */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
                <span>Associated Store Tenants</span>
              </h4>
              <div className="space-y-1.5">
                {userDetails.ownedShops.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No owned shops registered.</p>
                ) : (
                  userDetails.ownedShops.map((s: any) => (
                    <div
                      key={s.id}
                      className="p-2 rounded-lg bg-[var(--paper)] border border-[var(--line)] flex justify-between items-center text-xs"
                    >
                      <span className="font-semibold text-[var(--text-strong)]">{s.name} ({s.slug})</span>
                      <span className="text-[10px] font-mono text-[var(--kkgs-pine)]">{s.plan}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Active Sessions & Devices */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                <Laptop className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
                <span>Active Sessions ({userDetails.sessions.length})</span>
              </h4>
              <div className="space-y-1.5">
                {userDetails.sessions.map((s: any) => (
                  <div key={s.id} className="p-2 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs">
                    <p className="font-medium text-[var(--text-strong)] truncate">{s.userAgent}</p>
                    <p className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">
                      IP: {s.ipAddress} · Expires: {new Date(s.expires).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Consent History */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="h-3.5 w-3.5 text-[var(--kkgs-pine)]" />
                <span>Statutory Consent Records ({userDetails.consentRecords.length})</span>
              </h4>
              <div className="space-y-1">
                {userDetails.consentRecords.map((c: any) => (
                  <div key={c.id} className="p-2 rounded-lg bg-[var(--paper)] border border-[var(--line)] text-xs flex justify-between">
                    <div>
                      <p className="font-semibold text-[var(--text-strong)]">{c.consentType}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">Ver: {c.policyVersion}</p>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {new Date(c.consentedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="pt-4 border-t border-[var(--line)] flex gap-2">
              {userDetails.isSuspended ? (
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1"
                  onClick={() => triggerReactivate(userDetails)}
                >
                  Reactivate Account
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => triggerSuspend(userDetails)}
                >
                  Suspend Account
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => triggerForceSignOut(userDetails)}
              >
                Force Sign-Out
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Mandatory Reason Dialog */}
      <ReasonDialog
        open={actionConfig.open}
        onOpenChange={(open) => setActionConfig((prev) => ({ ...prev, open }))}
        title={actionConfig.title}
        titleUrdu={actionConfig.titleUrdu}
        description={actionConfig.description}
        variant={actionConfig.variant}
        confirmLabel={actionConfig.confirmLabel}
        onConfirm={actionConfig.onConfirm}
      />
    </div>
  );
}
