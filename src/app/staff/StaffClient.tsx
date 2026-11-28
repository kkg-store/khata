"use client";

import { useState } from "react";
import { formatPaisaToPkr } from "@/lib/money";
import {
  recordStaffAttendanceAction,
  recordStaffAdvanceAction,
  processStaffSalaryAction,
  addStaffMemberAction,
} from "@/app/actions/staff";
import {
  Users,
  DollarSign,
  Plus,
  CheckCircle,
  CreditCard,
  Phone,
} from "lucide-react";
import { AttendanceStatus, UserRole } from "@/generated/prisma/client";

interface StaffMemberItem {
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

interface WalletItem {
  id: string;
  name: string;
  type: string;
  balancePaisa: string;
}

interface StaffClientProps {
  initialStaff: StaffMemberItem[];
  initialWallets: WalletItem[];
}

export function StaffClient({ initialStaff, initialWallets }: StaffClientProps) {
  const [staff, setStaff] = useState(initialStaff);
  const [wallets] = useState(initialWallets);

  // Modals state
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [isSalaryOpen, setIsSalaryOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMemberItem | null>(null);

  // Form states
  const [addStaffData, setAddStaffData] = useState({
    name: "",
    phone: "",
    email: "",
    role: "STAFF" as UserRole,
    baseSalaryPkr: "25000",
  });

  const [advanceData, setAdvanceData] = useState({
    amountPkr: "5000",
    reason: "Monthly advance",
    walletId: wallets[0]?.id || "",
  });

  const [salaryData, setSalaryData] = useState({
    monthYear: "2026-11",
    deductionsPkr: "0",
    bonusesPkr: "0",
    advancesAdjustedPkr: "0",
    walletId: wallets[0]?.id || "",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleQuickAttendance = async (userId: string, status: AttendanceStatus) => {
    try {
      const today = new Date().toISOString().split("T")[0];
      await recordStaffAttendanceAction({
        userId,
        date: today,
        status,
      });

      // Update local counts
      setStaff(
        staff.map((s) => {
          if (s.userId === userId) {
            return {
              ...s,
              presentCount: status === "PRESENT" ? s.presentCount + 1 : s.presentCount,
              absentCount: status === "ABSENT" ? s.absentCount + 1 : s.absentCount,
              leaveCount: status === "LEAVE" ? s.leaveCount + 1 : s.leaveCount,
              halfDayCount: status === "HALF_DAY" ? s.halfDayCount + 1 : s.halfDayCount,
            };
          }
          return s;
        })
      );

      setFeedback(`حاضری درج ہو گئی: ${status} (Attendance recorded)`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error recording attendance");
    }
  };

  const handleAddStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addStaffData.name || !addStaffData.phone || !addStaffData.email) return;

    setSubmitting(true);
    try {
      const baseSalaryPaisa = Math.round(parseFloat(addStaffData.baseSalaryPkr || "0") * 100);
      const res = await addStaffMemberAction({
        name: addStaffData.name,
        phone: addStaffData.phone,
        email: addStaffData.email,
        role: addStaffData.role,
        baseSalaryPaisa,
      });

      if (res.success) {
        const newMember: StaffMemberItem = {
          memberId: res.memberId,
          userId: res.userId,
          name: addStaffData.name,
          phone: addStaffData.phone,
          email: addStaffData.email,
          role: addStaffData.role,
          baseSalaryPaisa: baseSalaryPaisa.toString(),
          isActive: true,
          presentCount: 0,
          absentCount: 0,
          leaveCount: 0,
          halfDayCount: 0,
        };
        setStaff([...staff, newMember]);
        setIsAddStaffOpen(false);
        setFeedback("ملازم کامیابی سے شامل کر لیا گیا (Staff member added)");
        setTimeout(() => setFeedback(null), 3000);
      }
    } catch (err: unknown) {
      alert((err as Error).message || "Error adding staff member");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;

    setSubmitting(true);
    try {
      const amountPaisa = Math.round(parseFloat(advanceData.amountPkr || "0") * 100);
      await recordStaffAdvanceAction({
        userId: selectedStaff.userId,
        amountPaisa,
        reason: advanceData.reason,
        walletAccountId: advanceData.walletId || undefined,
      });

      setIsAdvanceOpen(false);
      setFeedback("پیشگی تنخواہ کامیابی سے جاری ہو گئی (Salary advance recorded)");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error issuing advance");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSalarySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;

    setSubmitting(true);
    try {
      const basePkr = Number(selectedStaff.baseSalaryPaisa) / 100;
      const deductionsPkr = parseFloat(salaryData.deductionsPkr || "0");
      const bonusesPkr = parseFloat(salaryData.bonusesPkr || "0");
      const advancesPkr = parseFloat(salaryData.advancesAdjustedPkr || "0");
      const netPaidPkr = Math.max(0, basePkr - deductionsPkr + bonusesPkr - advancesPkr);

      await processStaffSalaryAction({
        userId: selectedStaff.userId,
        monthYear: salaryData.monthYear,
        baseSalaryPaisa: selectedStaff.baseSalaryPaisa,
        deductionsPaisa: Math.round(deductionsPkr * 100),
        bonusesPaisa: Math.round(bonusesPkr * 100),
        advancesAdjustedPaisa: Math.round(advancesPkr * 100),
        netPaidPaisa: Math.round(netPaidPkr * 100),
        walletAccountId: salaryData.walletId || undefined,
        notes: salaryData.notes || undefined,
      });

      setIsSalaryOpen(false);
      setFeedback("ماہانہ تنخواہ کامیابی سے ادا کر دی گئی (Monthly salary processed)");
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error processing salary");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Users className="w-7 h-7 text-emerald-600" />
            عملہ اور تنخواہیں (Staff & Salaries)
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            ملازمین کی فہرست، روزانہ حاضری، ایڈوانس اور ماہانہ تنخواہ کی ادائیگی (Attendance, advances & payroll)
          </p>
        </div>
        <div>
          <button
            onClick={() => setIsAddStaffOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            نیا ملازم شامل کریں (Add Staff Member)
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {feedback}
        </div>
      )}

      {/* Staff Roster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-500">
            کوئی ملازم درج نہیں ہے (No staff members yet. Click Add Staff Member above.)
          </div>
        ) : (
          staff.map((member) => (
            <div
              key={member.memberId}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base">{member.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3 text-zinc-400" />
                        {member.phone}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {member.role}
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">ماہانہ بنیادی تنخواہ:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                    {formatPaisaToPkr(member.baseSalaryPaisa)}
                  </span>
                </div>

                {/* Monthly Attendance Mini Counter */}
                <div className="mt-3 p-2.5 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl grid grid-cols-4 gap-1 text-center">
                  <div>
                    <div className="text-[10px] text-zinc-500">حاضر</div>
                    <div className="text-xs font-bold text-emerald-600">{member.presentCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">غیر حاضر</div>
                    <div className="text-xs font-bold text-red-500">{member.absentCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">رخصت</div>
                    <div className="text-xs font-bold text-amber-500">{member.leaveCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500">ہاف ڈے</div>
                    <div className="text-xs font-bold text-blue-500">{member.halfDayCount}</div>
                  </div>
                </div>

                {/* Today's Quick Attendance Buttons */}
                <div className="mt-3">
                  <div className="text-[10px] font-semibold text-zinc-500 mb-1">
                    آج کی حاضری لگائیں (Today&apos;s Attendance):
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-xs">
                    <button
                      onClick={() => handleQuickAttendance(member.userId, "PRESENT")}
                      className="py-1 px-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold rounded-lg text-center transition text-[11px]"
                    >
                      حاضر
                    </button>
                    <button
                      onClick={() => handleQuickAttendance(member.userId, "ABSENT")}
                      className="py-1 px-1.5 bg-red-50 hover:bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300 font-semibold rounded-lg text-center transition text-[11px]"
                    >
                      غیر حاضر
                    </button>
                    <button
                      onClick={() => handleQuickAttendance(member.userId, "LEAVE")}
                      className="py-1 px-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 font-semibold rounded-lg text-center transition text-[11px]"
                    >
                      رخصت
                    </button>
                    <button
                      onClick={() => handleQuickAttendance(member.userId, "HALF_DAY")}
                      className="py-1 px-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 font-semibold rounded-lg text-center transition text-[11px]"
                    >
                      ہاف ڈے
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedStaff(member);
                    setIsAdvanceOpen(true);
                  }}
                  className="flex-1 py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-xl transition text-center"
                >
                  ایڈوانس دیں
                </button>
                <button
                  onClick={() => {
                    setSelectedStaff(member);
                    setIsSalaryOpen(true);
                  }}
                  className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition text-center"
                >
                  تنخواہ ادا کریں
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Staff Modal */}
      {isAddStaffOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                نیا ملازم شامل کریں (Add Staff)
              </h2>
              <button onClick={() => setIsAddStaffOpen(false)} className="text-zinc-400 font-bold">
                ✕
              </button>
            </div>
            <form onSubmit={handleAddStaffSubmit} className="space-y-3 pt-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">نام (Full Name) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Muhammad Ali"
                  value={addStaffData.name}
                  onChange={(e) => setAddStaffData({ ...addStaffData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">فون نمبر (Phone Number) *</label>
                <input
                  type="tel"
                  required
                  placeholder="03001234567"
                  value={addStaffData.phone}
                  onChange={(e) => setAddStaffData({ ...addStaffData, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">ای میل (Email Address) *</label>
                <input
                  type="email"
                  required
                  placeholder="staff@store.com"
                  value={addStaffData.email}
                  onChange={(e) => setAddStaffData({ ...addStaffData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">عہدہ (Role)</label>
                  <select
                    value={addStaffData.role}
                    onChange={(e) => setAddStaffData({ ...addStaffData, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  >
                    <option value="STAFF">Staff (سیلز مین)</option>
                    <option value="DELIVERY">Delivery (رائیڈر)</option>
                    <option value="MANAGER">Manager (مینیجر)</option>
                    <option value="ACCOUNTANT">Accountant (اکاؤنٹنٹ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">تنخواہ PKR (Base Salary)</label>
                  <input
                    type="number"
                    required
                    value={addStaffData.baseSalaryPkr}
                    onChange={(e) => setAddStaffData({ ...addStaffData, baseSalaryPkr: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-semibold"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddStaffOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-500"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  {submitting ? "محفوظ ہو رہا ہے..." : "شامل کریں (Save)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Advance Modal */}
      {isAdvanceOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-600" />
                پیشگی تنخواہ (Salary Advance)
              </h2>
              <button onClick={() => setIsAdvanceOpen(false)} className="text-zinc-400 font-bold">
                ✕
              </button>
            </div>
            <div className="py-2 text-xs text-zinc-600 dark:text-zinc-400">
              ملازم: <strong>{selectedStaff.name}</strong> ({formatPaisaToPkr(selectedStaff.baseSalaryPaisa)})
            </div>
            <form onSubmit={handleAdvanceSubmit} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  ایڈوانس رقم PKR (Amount) *
                </label>
                <input
                  type="number"
                  required
                  value={advanceData.amountPkr}
                  onChange={(e) => setAdvanceData({ ...advanceData, amountPkr: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  خزانہ / والٹ (Deduct From Wallet)
                </label>
                <select
                  value={advanceData.walletId}
                  onChange={(e) => setAdvanceData({ ...advanceData, walletId: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({formatPaisaToPkr(w.balancePaisa)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  وجہ / تفصیل (Reason)
                </label>
                <input
                  type="text"
                  value={advanceData.reason}
                  onChange={(e) => setAdvanceData({ ...advanceData, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAdvanceOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-500"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  {submitting ? "جاری ہو رہا ہے..." : "ایڈوانس جاری کریں"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salary Payout Modal */}
      {isSalaryOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                تنخواہ کی ادائیگی (Process Salary Payout)
              </h2>
              <button onClick={() => setIsSalaryOpen(false)} className="text-zinc-400 font-bold">
                ✕
              </button>
            </div>
            <div className="py-2 text-xs text-zinc-600 dark:text-zinc-400">
              ملازم: <strong>{selectedStaff.name}</strong> | بنیادی تنخواہ:{" "}
              <strong>{formatPaisaToPkr(selectedStaff.baseSalaryPaisa)}</strong>
            </div>
            <form onSubmit={handleSalarySubmit} className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    مہینہ اور سال (Month/Year)
                  </label>
                  <input
                    type="month"
                    required
                    value={salaryData.monthYear}
                    onChange={(e) => setSalaryData({ ...salaryData, monthYear: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    ادائیگی والٹ (Wallet)
                  </label>
                  <select
                    value={salaryData.walletId}
                    onChange={(e) => setSalaryData({ ...salaryData, walletId: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({formatPaisaToPkr(w.balancePaisa)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    کٹوتیاں (Deductions)
                  </label>
                  <input
                    type="number"
                    value={salaryData.deductionsPkr}
                    onChange={(e) => setSalaryData({ ...salaryData, deductionsPkr: e.target.value })}
                    className="w-full px-2 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    بونس (Bonus)
                  </label>
                  <input
                    type="number"
                    value={salaryData.bonusesPkr}
                    onChange={(e) => setSalaryData({ ...salaryData, bonusesPkr: e.target.value })}
                    className="w-full px-2 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    ایڈوانس کٹوتی (Advance)
                  </label>
                  <input
                    type="number"
                    value={salaryData.advancesAdjustedPkr}
                    onChange={(e) => setSalaryData({ ...salaryData, advancesAdjustedPkr: e.target.value })}
                    className="w-full px-2 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">صافی قابل ادائیگی رقم:</span>
                <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  Rs.{" "}
                  {Math.max(
                    0,
                    Number(selectedStaff.baseSalaryPaisa) / 100 -
                      parseFloat(salaryData.deductionsPkr || "0") +
                      parseFloat(salaryData.bonusesPkr || "0") -
                      parseFloat(salaryData.advancesAdjustedPkr || "0")
                  ).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsSalaryOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-500"
                >
                  منسوخ کریں
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs"
                >
                  {submitting ? "ادائیگی ہو رہی ہے..." : "تنخواہ ادا کریں (Pay Salary)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
