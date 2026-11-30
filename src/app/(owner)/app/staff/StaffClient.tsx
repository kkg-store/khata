"use client";

import React, { useState, useTransition } from "react";
import { formatPaisaToPkr, formatPaisa } from "@/lib/money";
import {
  recordStaffAttendanceAction,
  recordStaffAdvanceAction,
  processStaffSalaryAction,
  addStaffMemberAction,
  saveStaffRolePermissionsAction,
} from "@/app/actions/staff";
import {
  Users,
  Plus,
  CheckCircle2,
  Phone,
  ShieldCheck,
  CalendarCheck,
  CreditCard,
  Clock,
  UserPlus,
  Save,
  Check,
  X,
  AlertCircle,
  Mail,
  User,
} from "lucide-react";
import { AttendanceStatus, UserRole, PermissionKey } from "@/generated/prisma/client";
import { Tabs } from "@/components/ui/Tabs";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export interface StaffMemberItem {
  memberId: string;
  userId: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  baseSalaryPaisa: string;
  isActive: boolean;
  presentCount: number;
  absentCount: number;
  leaveCount: number;
  halfDayCount: number;
}

export interface WalletItem {
  id: string;
  name: string;
  type: string;
  balancePaisa: string;
}

export interface PermissionItem {
  id: string;
  role: UserRole;
  permission: PermissionKey;
  allowed: boolean;
}

interface StaffClientProps {
  initialStaff: StaffMemberItem[];
  initialWallets: WalletItem[];
  initialPermissions: PermissionItem[];
  lang: "en" | "ur";
  dict: Dictionary;
}

const CANONICAL_PERMISSIONS: Array<{ key: PermissionKey; labelEn: string; labelUr: string }> = [
  { key: "VIEW_BALANCES", labelEn: "View Ledgers & Balances", labelUr: "کھاتہ و بیلنس دیکھنا" },
  { key: "CREATE_ENTRIES", labelEn: "Create Entries (Udhaar/Jama)", labelUr: "نیا ادھار یا جمع اندراج" },
  { key: "EDIT_ENTRIES", labelEn: "Edit Existing Entries", labelUr: "اندراج میں ترمیم" },
  { key: "DELETE_ENTRIES", labelEn: "Soft-Delete & Undo", labelUr: "اندراج منسوخ و واپسی" },
  { key: "GIVE_DISCOUNTS", labelEn: "Discounts & Waivers", labelUr: "رعایت اور معافی" },
  { key: "EXPORT_DATA", labelEn: "Export Reports & Ledger", labelUr: "رپورٹس ڈاؤن لوڈ کرنا" },
  { key: "MANAGE_INVENTORY", labelEn: "Inventory & Pricing", labelUr: "اسٹاک اور قیمتیں تبدیل کرنا" },
  { key: "MANAGE_ORDERS", labelEn: "Order Fulfillment Kanban", labelUr: "آن لائن آرڈرز و ترسیل" },
  { key: "MANAGE_REMINDERS", labelEn: "Send Debt Reminders", labelUr: "یاد دہانیاں بھیجنا" },
  { key: "MANAGE_STAFF", labelEn: "Staff & Salary Payroll", labelUr: "عملہ و تنخواہ انتظام" },
  { key: "OVERRIDE_CREDIT_LIMIT", labelEn: "Override Credit Limit", labelUr: "ادھار حد سے زائد دینے کی اجازت" },
];

const ROLES_LIST: UserRole[] = ["OWNER", "MANAGER", "STAFF", "ACCOUNTANT", "DELIVERY"];

export function StaffClient({
  initialStaff,
  initialWallets,
  initialPermissions,
  lang,
  dict,
}: StaffClientProps) {
  const isUrdu = lang === "ur";
  const [activeTab, setActiveTab] = useState<string>("team");
  const [staff, setStaff] = useState<StaffMemberItem[]>(initialStaff);
  const [wallets] = useState<WalletItem[]>(initialWallets);
  const [permissions, setPermissions] = useState<PermissionItem[]>(initialPermissions);

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sheets & Dialogs
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [isSalaryOpen, setIsSalaryOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMemberItem | null>(null);

  // Form states
  const [inviteForm, setInviteForm] = useState({
    name: "",
    phone: "",
    email: "",
    role: "STAFF" as UserRole,
    baseSalaryPkr: "25000",
  });

  const [advanceForm, setAdvanceForm] = useState({
    amountPkr: "5000",
    reason: "Monthly advance",
    walletId: wallets[0]?.id || "",
  });

  const [salaryForm, setSalaryForm] = useState({
    monthYear: new Date().toISOString().slice(0, 7), // "2026-11"
    deductionsPkr: "0",
    bonusesPkr: "0",
    advancesAdjustedPkr: "0",
    walletId: wallets[0]?.id || "",
    notes: "",
  });

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Quick attendance
  const handleRecordAttendance = (userId: string, status: AttendanceStatus) => {
    startTransition(async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        await recordStaffAttendanceAction({
          userId,
          date: today,
          status,
        });

        setStaff((prev) =>
          prev.map((s) => {
            if (s.userId !== userId) return s;
            return {
              ...s,
              presentCount: status === "PRESENT" ? s.presentCount + 1 : s.presentCount,
              absentCount: status === "ABSENT" ? s.absentCount + 1 : s.absentCount,
              leaveCount: status === "LEAVE" ? s.leaveCount + 1 : s.leaveCount,
              halfDayCount: status === "HALF_DAY" ? s.halfDayCount + 1 : s.halfDayCount,
            };
          })
        );
        showToast(
          "success",
          isUrdu ? `حاضری درج ہو گئی: ${status}` : `Attendance recorded: ${status}`
        );
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to record attendance");
      }
    });
  };

  // Invite Staff Submit
  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.name || !inviteForm.phone || !inviteForm.email) return;

    startTransition(async () => {
      try {
        const baseSalaryPaisa = Math.round(parseFloat(inviteForm.baseSalaryPkr || "0") * 100);
        const res = await addStaffMemberAction({
          name: inviteForm.name,
          phone: inviteForm.phone,
          email: inviteForm.email,
          role: inviteForm.role,
          baseSalaryPaisa,
        });

        if (res.success) {
          const newMember: StaffMemberItem = {
            memberId: res.memberId,
            userId: res.userId,
            name: inviteForm.name,
            phone: inviteForm.phone,
            email: inviteForm.email,
            role: inviteForm.role,
            baseSalaryPaisa: baseSalaryPaisa.toString(),
            isActive: true,
            presentCount: 0,
            absentCount: 0,
            leaveCount: 0,
            halfDayCount: 0,
          };
          setStaff([...staff, newMember]);
          setIsInviteOpen(false);
          setInviteForm({ name: "", phone: "", email: "", role: "STAFF", baseSalaryPkr: "25000" });
          showToast(
            "success",
            isUrdu
              ? "ملازم کامیابی سے شامل کر لیا گیا"
              : "Staff member invited successfully"
          );
        }
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to add staff member");
      }
    });
  };

  // Record Advance Submit
  const handleAdvanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;

    startTransition(async () => {
      try {
        const amountPaisa = Math.round(parseFloat(advanceForm.amountPkr || "0") * 100);
        await recordStaffAdvanceAction({
          userId: selectedStaff.userId,
          amountPaisa,
          reason: advanceForm.reason,
          walletAccountId: advanceForm.walletId || undefined,
        });

        setIsAdvanceOpen(false);
        showToast(
          "success",
          isUrdu
            ? "پیشگی تنخواہ کامیابی سے ریکارڈ ہو گئی"
            : "Salary advance recorded successfully"
        );
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to record advance");
      }
    });
  };

  // Process Salary Submit
  const handleSalarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;

    startTransition(async () => {
      try {
        const basePkr = Number(selectedStaff.baseSalaryPaisa) / 100;
        const deductionsPkr = parseFloat(salaryForm.deductionsPkr || "0");
        const bonusesPkr = parseFloat(salaryForm.bonusesPkr || "0");
        const advancesPkr = parseFloat(salaryForm.advancesAdjustedPkr || "0");
        const netPaidPkr = Math.max(0, basePkr - deductionsPkr + bonusesPkr - advancesPkr);

        await processStaffSalaryAction({
          userId: selectedStaff.userId,
          monthYear: salaryForm.monthYear,
          baseSalaryPaisa: selectedStaff.baseSalaryPaisa,
          deductionsPaisa: Math.round(deductionsPkr * 100),
          bonusesPaisa: Math.round(bonusesPkr * 100),
          advancesAdjustedPaisa: Math.round(advancesPkr * 100),
          netPaidPaisa: Math.round(netPaidPkr * 100),
          walletAccountId: salaryForm.walletId || undefined,
          notes: salaryForm.notes,
        });

        setIsSalaryOpen(false);
        showToast(
          "success",
          isUrdu
            ? "تنخواہ کامیابی سے ادا کر دی گئی"
            : "Salary payment processed successfully"
        );
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to process salary");
      }
    });
  };

  // Permission Matrix Toggle
  const togglePermission = (role: UserRole, permissionKey: PermissionKey) => {
    if (role === "OWNER") return; // Owner always has all permissions

    setPermissions((prev) => {
      const existing = prev.find((p) => p.role === role && p.permission === permissionKey);
      if (existing) {
        return prev.map((p) =>
          p.role === role && p.permission === permissionKey ? { ...p, allowed: !p.allowed } : p
        );
      }
      return [
        ...prev,
        {
          id: `tmp-${role}-${permissionKey}`,
          role,
          permission: permissionKey,
          allowed: true,
        },
      ];
    });
  };

  const isAllowed = (role: UserRole, permissionKey: PermissionKey): boolean => {
    if (role === "OWNER") return true;
    const match = permissions.find((p) => p.role === role && p.permission === permissionKey);
    if (match !== undefined) return match.allowed;
    // Defaults based on role
    if (role === "MANAGER") return permissionKey !== "MANAGE_STAFF";
    if (role === "STAFF") return ["CREATE_ENTRIES", "VIEW_BALANCES", "GIVE_DISCOUNTS"].includes(permissionKey);
    if (role === "ACCOUNTANT") return ["VIEW_BALANCES", "EXPORT_DATA"].includes(permissionKey);
    if (role === "DELIVERY") return ["MANAGE_ORDERS", "RECONCILE_DELIVERY"].includes(permissionKey);
    return false;
  };

  const handleSavePermissions = () => {
    startTransition(async () => {
      try {
        const overrides: Array<{ role: UserRole; permission: PermissionKey; allowed: boolean }> = [];
        for (const r of ROLES_LIST) {
          if (r === "OWNER") continue;
          for (const perm of CANONICAL_PERMISSIONS) {
            overrides.push({
              role: r,
              permission: perm.key,
              allowed: isAllowed(r, perm.key),
            });
          }
        }
        const res = await saveStaffRolePermissionsAction(overrides);
        if (res.success) {
          showToast(
            "success",
            isUrdu
              ? "اختیارات کامیابی سے محفوظ ہو گئے"
              : "Permissions matrix updated successfully"
          );
        }
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to save permissions");
      }
    });
  };

  const tabsList = [
    { id: "team", label: dict.staff?.tabTeam || (isUrdu ? "اراکین" : "Team members"), count: staff.length },
    { id: "permissions", label: dict.staff?.tabPermissions || (isUrdu ? "اختیارات" : "Role permissions") },
    { id: "attendance", label: dict.staff?.tabAttendance || (isUrdu ? "حاضری" : "Attendance") },
    { id: "payroll", label: dict.staff?.tabPayroll || (isUrdu ? "تنخواہیں اور ایڈوانس" : "Payroll & advances") },
  ];

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--kkgs-pine)] rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                {dict.staff?.title || (isUrdu ? "عملے کی تفصیلات اور تنخواہیں" : "Staff & Payroll Management")}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "ملازمین کے اکاؤنٹس، روزانہ حاضری، پیشگی رقوم اور اختیارات کا مکمل کنٹرول"
                  : "Manage staff roles, daily counter attendance, role permissions, and monthly salaries."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            onClick={() => setIsInviteOpen(true)}
            className="flex items-center gap-2 min-h-[44px]"
          >
            <UserPlus className="h-4 w-4" />
            <span>{dict.staff?.inviteStaff || (isUrdu ? "نیا ملازم شامل کریں" : "Invite staff")}</span>
          </Button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          role="alert"
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 transition-all ${
            feedback.type === "success"
              ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-[var(--kkgs-pine)]/20"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--kkgs-pine)]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tabs navigation */}
      <Tabs tabs={tabsList} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: TEAM MEMBERS */}
      {activeTab === "team" && (
        <div className="space-y-4">
          {staff.length === 0 ? (
            <EmptyState
              spriteName="shop_front"
              title={dict.staff?.emptyTitle || (isUrdu ? "ابھی تک کوئی ملازم شامل نہیں کیا گیا" : "No staff members added")}
              description={
                isUrdu
                  ? "اپنے دکان کے کاؤنٹر ملازمین یا منیجر کو مدعو کریں تاکہ وہ کام میں مدد کر سکیں"
                  : "Invite counter staff or managers to record sales, manage inventory, or handle orders."
              }
              primaryAction={{
                label: dict.staff?.inviteStaff || (isUrdu ? "نیا ملازم شامل کریں" : "Invite staff member"),
                onClick: () => setIsInviteOpen(true),
              }}
            />
          ) : (
            <div className="bg-white rounded-[16px] border border-[var(--line)] shadow-xs overflow-hidden">
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-start text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] bg-[var(--paper)] text-[var(--kkgs-slate)] font-semibold">
                      <th className="py-3 px-4 text-start">{isUrdu ? "ملازم" : "Member"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "عہدہ" : "Role"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "رابطہ" : "Contact"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "ماہانہ بنیادی تنخواہ" : "Base Salary"}</th>
                      <th className="py-3 px-4 text-start">{isUrdu ? "اس ماہ کی حاضری" : "This Month"}</th>
                      <th className="py-3 px-4 text-end">{isUrdu ? "کارروائی" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {staff.map((member) => (
                      <tr key={member.memberId} className="hover:bg-[var(--paper)]/50 transition">
                        <td className="py-3.5 px-4 font-semibold text-[var(--kkgs-pine)]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--kkgs-pine)] flex items-center justify-center font-bold text-xs uppercase">
                              {member.name.slice(0, 2)}
                            </div>
                            <div>
                              <div>{member.name}</div>
                              <div className="text-[11px] text-[var(--kkgs-slate)] font-normal">{member.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={member.role === "OWNER" ? "success" : "default"}>
                            {member.role}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--kkgs-slate)] font-mono text-xs">
                          {member.phone}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[var(--kkgs-pine)]">
                          Rs. {formatPaisaToPkr(member.baseSalaryPaisa)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-emerald-700 font-medium">P: {member.presentCount}</span>
                            <span className="text-[var(--line-strong)]">|</span>
                            <span className="text-red-700 font-medium">A: {member.absentCount}</span>
                            <span className="text-[var(--line-strong)]">|</span>
                            <span className="text-amber-700 font-medium">L: {member.leaveCount}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setSelectedStaff(member);
                                setIsAdvanceOpen(true);
                              }}
                            >
                              {isUrdu ? "ایڈوانس" : "Advance"}
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                setSelectedStaff(member);
                                setIsSalaryOpen(true);
                              }}
                            >
                              {isUrdu ? "تنخواہ ادا کریں" : "Pay Salary"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View (360px) */}
              <div className="block md:hidden divide-y divide-[var(--line)]">
                {staff.map((member) => (
                  <div key={member.memberId} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-[var(--kkgs-pine)] flex items-center justify-center font-bold text-xs uppercase">
                          {member.name.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[var(--kkgs-pine)]">{member.name}</div>
                          <div className="text-xs text-[var(--kkgs-slate)]">{member.phone}</div>
                        </div>
                      </div>
                      <Badge variant={member.role === "OWNER" ? "success" : "default"}>
                        {member.role}
                      </Badge>
                    </div>

                    <div className="flex justify-between items-center text-xs py-1 px-2.5 bg-[var(--paper)] rounded-lg">
                      <span className="text-[var(--kkgs-slate)]">{isUrdu ? "ماہانہ تنخواہ:" : "Base Salary:"}</span>
                      <span className="font-bold text-[var(--kkgs-pine)]">
                        Rs. {formatPaisaToPkr(member.baseSalaryPaisa)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[var(--kkgs-slate)]">
                      <span>{isUrdu ? "حاضری کی تفصیل:" : "Attendance:"}</span>
                      <div className="flex gap-2 font-medium">
                        <span className="text-emerald-700">P: {member.presentCount}</span>
                        <span className="text-red-700">A: {member.absentCount}</span>
                        <span className="text-amber-700">L: {member.leaveCount}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSelectedStaff(member);
                          setIsAdvanceOpen(true);
                        }}
                        className="w-full"
                      >
                        {isUrdu ? "ایڈوانس دیں" : "Record advance"}
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSelectedStaff(member);
                          setIsSalaryOpen(true);
                        }}
                        className="w-full"
                      >
                        {isUrdu ? "تنخواہ ادا کریں" : "Pay salary"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERMISSION MATRIX */}
      {activeTab === "permissions" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--kkgs-pine)]" />
                <span>{dict.staff?.permissionMatrix || (isUrdu ? "اختیارات کا جدول (Role Permissions Matrix)" : "Role Permissions Matrix")}</span>
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "ہر عہدے کے لیے دستیاب خصوصیات اور پابندیوں کا تعین کریں"
                  : "Granular control over operational privileges across store roles."}
              </p>
            </div>
            <Button
              variant="primary"
              onClick={handleSavePermissions}
              disabled={isPending}
              className="flex items-center gap-2 min-h-[44px]"
            >
              <Save className="h-4 w-4" />
              <span>{isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (isUrdu ? "اختیارات محفوظ کریں" : "Save permissions")}</span>
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--paper)] text-[var(--kkgs-slate)] font-semibold">
                  <th className="py-3 px-4 text-start">{isUrdu ? "اختیار / فیچر" : "Privilege / Feature"}</th>
                  {ROLES_LIST.map((r) => (
                    <th key={r} className="py-3 px-3 text-center">
                      <span className="font-bold uppercase text-xs">{r}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {CANONICAL_PERMISSIONS.map((perm) => (
                  <tr key={perm.key} className="hover:bg-[var(--paper)]/50 transition">
                    <td className="py-3 px-4 font-medium text-[var(--kkgs-pine)]">
                      <div>{isUrdu ? perm.labelUr : perm.labelEn}</div>
                      <div className="font-mono text-[10px] text-[var(--kkgs-slate)]">{perm.key}</div>
                    </td>
                    {ROLES_LIST.map((r) => {
                      const active = isAllowed(r, perm.key);
                      const isOwnerRole = r === "OWNER";
                      return (
                        <td key={r} className="py-3 px-3 text-center">
                          <button
                            type="button"
                            disabled={isOwnerRole}
                            onClick={() => togglePermission(r, perm.key)}
                            aria-label={`Toggle ${perm.key} for ${r}`}
                            className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition border ${
                              active
                                ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                                : "bg-white text-[var(--kkgs-slate)] border-[var(--line-strong)] hover:border-[var(--kkgs-pine)]"
                            } ${isOwnerRole ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                          >
                            {active ? <Check className="h-4 w-4" /> : <X className="h-3.5 w-3.5 opacity-40" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DAILY ATTENDANCE */}
      {activeTab === "attendance" && (
        <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-[var(--kkgs-pine)]" />
                <span>{dict.staff?.tabAttendance || (isUrdu ? "روزانہ حاضری و روانگی" : "Daily Attendance Registry")}</span>
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "آج کی تاریخ کے لیے ہر ملازم کی حاضری 1-کلک میں درج کریں"
                  : "Quick 1-click counter attendance for today's active shift."}
              </p>
            </div>
            <div className="text-xs font-mono bg-[var(--paper)] px-3 py-1.5 rounded-lg border border-[var(--line)] text-[var(--kkgs-pine)] font-semibold">
              {new Date().toLocaleDateString(isUrdu ? "ur-PK" : "en-PK", {
                weekday: "long",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {staff.map((member) => (
              <div key={member.memberId} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--paper)] text-[var(--kkgs-pine)] border border-[var(--line)] flex items-center justify-center font-bold text-sm">
                    {member.name.slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-[var(--kkgs-pine)]">{member.name}</div>
                    <div className="text-xs text-[var(--kkgs-slate)]">{member.role} • {member.phone}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRecordAttendance(member.userId, "PRESENT")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition min-h-[36px]"
                  >
                    {isUrdu ? "حاضر (Present)" : "Present"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRecordAttendance(member.userId, "ABSENT")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-800 border border-red-200 hover:bg-red-100 transition min-h-[36px]"
                  >
                    {isUrdu ? "غیر حاضر (Absent)" : "Absent"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRecordAttendance(member.userId, "HALF_DAY")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition min-h-[36px]"
                  >
                    {isUrdu ? "ہاف ڈے (Half Day)" : "Half Day"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRecordAttendance(member.userId, "LEAVE")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 hover:bg-zinc-200 transition min-h-[36px]"
                  >
                    {isUrdu ? "چھٹی (Leave)" : "Leave"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PAYROLL & ADVANCES */}
      {activeTab === "payroll" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <div className="text-xs text-[var(--kkgs-slate)]">{isUrdu ? "کل ماہانہ تنخواہ بجٹ" : "Total Monthly Payroll"}</div>
              <div className="text-xl font-bold text-[var(--kkgs-pine)] mt-1">
                Rs.{" "}
                {formatPaisaToPkr(
                  staff.reduce((acc, m) => acc + BigInt(m.baseSalaryPaisa || "0"), 0n).toString()
                )}
              </div>
            </div>
            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <div className="text-xs text-[var(--kkgs-slate)]">{isUrdu ? "فعال ملازمین" : "Active Staff"}</div>
              <div className="text-xl font-bold text-[var(--kkgs-pine)] mt-1">{staff.length}</div>
            </div>
            <div className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs">
              <div className="text-xs text-[var(--kkgs-slate)]">{isUrdu ? "تنخواہ والیٹ" : "Primary Cash Drawer"}</div>
              <div className="text-xl font-bold text-[var(--kkgs-pine)] mt-1">
                {wallets[0]?.name || "Cash Drawer"}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{isUrdu ? "ملازمین کی تنخواہیں اور پیشگی رقوم" : "Staff Payroll Register"}</span>
            </h3>

            <div className="divide-y divide-[var(--line)]">
              {staff.map((m) => (
                <div key={m.memberId} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[var(--kkgs-pine)]">{m.name}</div>
                    <div className="text-xs text-[var(--kkgs-slate)]">
                      {m.role} • {isUrdu ? "بنیادی تنخواہ:" : "Base Salary:"} Rs. {formatPaisaToPkr(m.baseSalaryPaisa)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedStaff(m);
                        setIsAdvanceOpen(true);
                      }}
                    >
                      {isUrdu ? "پیشگی رقم درج کریں" : "Record advance"}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedStaff(m);
                        setIsSalaryOpen(true);
                      }}
                    >
                      {isUrdu ? "تنخواہ ادا کریں" : "Run payroll"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* INVITE STAFF SIDE SHEET */}
      <Sheet open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--kkgs-pine)] flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.staff?.inviteStaff || (isUrdu ? "نیا ملازم شامل کریں" : "Invite Staff Member")}</span>
            </h2>
            <p className="text-xs text-[var(--kkgs-slate)] mt-1">
              {isUrdu
                ? "ملازم کی بنیادی تفصیلات، عہدہ اور ماہانہ تنخواہ درج کریں"
                : "Enter member details, assign system role, and set starting base salary."}
            </p>
          </div>

          <form onSubmit={handleInviteSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "پورا نام" : "Full Name"}
              </label>
              <Input
                required
                value={inviteForm.name}
                onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                placeholder="Kamran Ahmed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "موبائل فون نمبر" : "Mobile Phone"}
              </label>
              <Input
                required
                value={inviteForm.phone}
                onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
                placeholder="0300-1234567"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "ای میل ایڈریس" : "Email Address"}
              </label>
              <Input
                required
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                placeholder="staff@kkgs.pk"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "عہدہ (Role)" : "Store Role"}
              </label>
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as UserRole })}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)] outline-none focus:ring-2 focus:ring-[var(--kkgs-slate)]"
              >
                <option value="STAFF">{isUrdu ? "کاؤنٹر اسٹاف (STAFF)" : "Counter Staff (STAFF)"}</option>
                <option value="MANAGER">{isUrdu ? "اسٹور منیجر (MANAGER)" : "Store Manager (MANAGER)"}</option>
                <option value="ACCOUNTANT">{isUrdu ? "اکاؤنٹنٹ (ACCOUNTANT)" : "Accountant (ACCOUNTANT)"}</option>
                <option value="DELIVERY">{isUrdu ? "ڈلیوری رائیڈر (DELIVERY)" : "Delivery Rider (DELIVERY)"}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "ماہانہ بنیادی تنخواہ (روپے)" : "Monthly Base Salary (PKR)"}
              </label>
              <Input
                required
                type="number"
                value={inviteForm.baseSalaryPkr}
                onChange={(e) => setInviteForm({ ...inviteForm, baseSalaryPkr: e.target.value })}
                placeholder="25000"
              />
            </div>

            <div className="pt-3">
              <Button type="submit" variant="primary" disabled={isPending} className="w-full min-h-[44px]">
                {isPending ? (isUrdu ? "شامل ہو رہا ہے..." : "Adding...") : (isUrdu ? "ملازم شامل کریں" : "Add staff member")}
              </Button>
            </div>
          </form>
        </div>
      </Sheet>

      {/* RECORD ADVANCE DIALOG */}
      <Dialog open={isAdvanceOpen} onOpenChange={setIsAdvanceOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {dict.staff?.recordAdvance || (isUrdu ? "پیشگی تنخواہ ریکارڈ کریں" : "Record Salary Advance")}
            </DialogTitle>
          </DialogHeader>

          {selectedStaff && (
            <div className="p-3 bg-[var(--paper)] rounded-xl text-xs space-y-1 text-[var(--kkgs-slate)]">
              <div>
                <span className="font-semibold text-[var(--kkgs-pine)]">{selectedStaff.name}</span> ({selectedStaff.role})
              </div>
              <div>
                {isUrdu ? "بنیادی تنخواہ:" : "Base Salary:"} Rs. {formatPaisaToPkr(selectedStaff.baseSalaryPaisa)}
              </div>
            </div>
          )}

          <form onSubmit={handleAdvanceSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "پیشگی رقم (روپے)" : "Advance Amount (PKR)"}
              </label>
              <Input
                required
                type="number"
                value={advanceForm.amountPkr}
                onChange={(e) => setAdvanceForm({ ...advanceForm, amountPkr: e.target.value })}
                placeholder="5000"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "وجہ / نوٹ" : "Reason / Note"}
              </label>
              <Input
                value={advanceForm.reason}
                onChange={(e) => setAdvanceForm({ ...advanceForm, reason: e.target.value })}
                placeholder={isUrdu ? "گھریلو ضرورت یا ایڈوانس" : "Emergency advance"}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "ادائیگی والیٹ" : "Disbursement Account"}
              </label>
              <select
                value={advanceForm.walletId}
                onChange={(e) => setAdvanceForm({ ...advanceForm, walletId: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.type}) - Rs. {formatPaisaToPkr(w.balancePaisa)}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsAdvanceOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary" disabled={isPending}>
                {isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (isUrdu ? "ایڈوانس جاری کریں" : "Issue advance")}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>

      {/* RUN PAYROLL DIALOG */}
      <Dialog open={isSalaryOpen} onOpenChange={setIsSalaryOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {dict.staff?.runPayroll || (isUrdu ? "ماہانہ تنخواہ ادا کریں" : "Process Monthly Salary")}
            </DialogTitle>
          </DialogHeader>

          {selectedStaff && (
            <div className="p-3.5 bg-[var(--paper)] rounded-xl text-xs space-y-1.5 text-[var(--kkgs-slate)] border border-[var(--line)]">
              <div className="font-bold text-sm text-[var(--kkgs-pine)]">{selectedStaff.name}</div>
              <div className="flex justify-between">
                <span>{isUrdu ? "بنیادی تنخواہ:" : "Base Salary:"}</span>
                <span className="font-bold text-[var(--kkgs-pine)]">
                  Rs. {formatPaisaToPkr(selectedStaff.baseSalaryPaisa)}
                </span>
              </div>
            </div>
          )}

          <form onSubmit={handleSalarySubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "مہینہ" : "Month"}
                </label>
                <Input
                  type="month"
                  value={salaryForm.monthYear}
                  onChange={(e) => setSalaryForm({ ...salaryForm, monthYear: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "بونس / اضافی (PKR)" : "Bonus (PKR)"}
                </label>
                <Input
                  type="number"
                  value={salaryForm.bonusesPkr}
                  onChange={(e) => setSalaryForm({ ...salaryForm, bonusesPkr: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "کٹوتیاں (PKR)" : "Deductions (PKR)"}
                </label>
                <Input
                  type="number"
                  value={salaryForm.deductionsPkr}
                  onChange={(e) => setSalaryForm({ ...salaryForm, deductionsPkr: e.target.value })}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "ایڈوانس ایڈجسٹمنٹ (PKR)" : "Advance Adjusted (PKR)"}
                </label>
                <Input
                  type="number"
                  value={salaryForm.advancesAdjustedPkr}
                  onChange={(e) => setSalaryForm({ ...salaryForm, advancesAdjustedPkr: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>

            {selectedStaff && (
              <div className="p-3 bg-[var(--accent-soft)] rounded-xl text-xs flex justify-between items-center text-[var(--kkgs-pine)] font-bold">
                <span>{isUrdu ? "خالص قابل ادائیگی رقم:" : "Net Payable Amount:"}</span>
                <span className="text-base font-mono">
                  Rs.{" "}
                  {Math.max(
                    0,
                    Number(selectedStaff.baseSalaryPaisa) / 100 -
                      parseFloat(salaryForm.deductionsPkr || "0") +
                      parseFloat(salaryForm.bonusesPkr || "0") -
                      parseFloat(salaryForm.advancesAdjustedPkr || "0")
                  ).toLocaleString("en-PK")}
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "ادائیگی والیٹ" : "Payment Account"}
              </label>
              <select
                value={salaryForm.walletId}
                onChange={(e) => setSalaryForm({ ...salaryForm, walletId: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-[var(--line-strong)] bg-white text-[var(--kkgs-pine)]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.type}) - Rs. {formatPaisaToPkr(w.balancePaisa)}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsSalaryOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary" disabled={isPending}>
                {isPending ? (isUrdu ? "ادائیگی ہو رہی ہے..." : "Processing...") : (isUrdu ? "تنخواہ ادا کریں" : "Process payment")}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>
    </div>
  );
}
