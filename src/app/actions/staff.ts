"use server";

import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { requireShopMember } from "@/server/authz";
import { revalidatePath } from "next/cache";
import { AttendanceStatus, PaymentMethod, UserRole, PermissionKey } from "@/generated/prisma/client";

export async function getStaffMembersAction() {
  const { shop } = await requireCurrentShop();

  const members = await prisma.shopMember.findMany({
    where: { shopId: shop.id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  // Current month's attendance breakdown
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const attendances = await prisma.staffAttendance.findMany({
    where: {
      shopId: shop.id,
      date: { gte: startOfMonth },
    },
  });

  const wallets = await prisma.walletAccount.findMany({
    where: { shopId: shop.id, isActive: true },
    select: { id: true, name: true, type: true, balancePaisa: true },
  });

  const staff = members.map((m) => {
    const userAttendances = attendances.filter((a) => a.userId === m.userId);
    const presentCount = userAttendances.filter((a) => a.status === "PRESENT").length;
    const absentCount = userAttendances.filter((a) => a.status === "ABSENT").length;
    const leaveCount = userAttendances.filter((a) => a.status === "LEAVE").length;
    const halfDayCount = userAttendances.filter((a) => a.status === "HALF_DAY").length;

    return {
      memberId: m.id,
      userId: m.userId,
      name: m.user.name || "Staff Member",
      phone: m.user.phone || "-",
      email: m.user.email,
      role: m.role,
      baseSalaryPaisa: m.baseSalaryPaisa.toString(),
      isActive: m.isActive,
      presentCount,
      absentCount,
      leaveCount,
      halfDayCount,
    };
  });

  return {
    staff,
    wallets: wallets.map((w) => ({
      id: w.id,
      name: w.name,
      type: w.type,
      balancePaisa: w.balancePaisa.toString(),
    })),
  };
}

export async function addStaffMemberAction(data: {
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  baseSalaryPaisa: number | string;
}) {
  const { user: currentUser, shop } = await requireShopMember(undefined, "MANAGE_STAFF");

  // Check if user with this email or phone exists
  let targetUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.email.toLowerCase() }, { phone: data.phone.trim() }],
    },
  });

  if (!targetUser) {
    targetUser = await prisma.user.create({
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.toLowerCase(),
        role: data.role,
        preferredLang: "ur",
      },
    });
  }

  // Create or update ShopMember
  const member = await prisma.shopMember.upsert({
    where: {
      shopId_userId: {
        shopId: shop.id,
        userId: targetUser.id,
      },
    },
    update: {
      role: data.role,
      baseSalaryPaisa: BigInt(data.baseSalaryPaisa),
      isActive: true,
    },
    create: {
      shopId: shop.id,
      userId: targetUser.id,
      role: data.role,
      baseSalaryPaisa: BigInt(data.baseSalaryPaisa),
      isActive: true,
      invitedById: currentUser.id,
    },
  });

  revalidatePath("/app/staff");
  revalidatePath("/staff");
  return { success: true, memberId: member.id, userId: targetUser.id };
}

export async function updateStaffAction(data: {
  memberId: string;
  name?: string;
  phone?: string;
  email?: string;
  role?: UserRole;
  baseSalaryPaisa?: number | string;
  isActive?: boolean;
}) {
  const { user: currentUser, shop } = await requireShopMember(undefined, "MANAGE_STAFF");

  const member = await prisma.shopMember.findUnique({
    where: { id: data.memberId },
    include: { user: true },
  });

  if (!member || member.shopId !== shop.id) {
    throw new Error("Staff member not found in this shop");
  }

  const updateMemberData: {
    role?: UserRole;
    baseSalaryPaisa?: bigint;
    isActive?: boolean;
  } = {};

  if (data.role) updateMemberData.role = data.role;
  if (data.baseSalaryPaisa !== undefined) updateMemberData.baseSalaryPaisa = BigInt(data.baseSalaryPaisa);
  if (data.isActive !== undefined) updateMemberData.isActive = data.isActive;

  const updatedMember = await prisma.shopMember.update({
    where: { id: data.memberId },
    data: updateMemberData,
  });

  if (data.name || data.phone || data.email) {
    await prisma.user.update({
      where: { id: member.userId },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.phone ? { phone: data.phone.trim() } : {}),
        ...(data.email ? { email: data.email.toLowerCase().trim() } : {}),
      },
    });
  }

  revalidatePath("/app/staff");
  revalidatePath("/staff");
  return { success: true, memberId: updatedMember.id, userId: member.userId };
}

export async function recordStaffAttendanceAction(data: {
  userId: string;
  date: string;
  status: AttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  notes?: string;
}) {
  const { user: currentUser, shop } = await requireCurrentShop();

  const targetDate = new Date(data.date);
  targetDate.setHours(0, 0, 0, 0);

  const checkIn = data.checkInTime ? new Date(data.checkInTime) : null;
  const checkOut = data.checkOutTime ? new Date(data.checkOutTime) : null;

  const attendance = await prisma.staffAttendance.upsert({
    where: {
      shopId_userId_date: {
        shopId: shop.id,
        userId: data.userId,
        date: targetDate,
      },
    },
    update: {
      status: data.status,
      checkInTime: checkIn,
      checkOutTime: checkOut,
      notes: data.notes?.trim() || null,
      recordedById: currentUser.id,
    },
    create: {
      shopId: shop.id,
      userId: data.userId,
      date: targetDate,
      status: data.status,
      checkInTime: checkIn,
      checkOutTime: checkOut,
      notes: data.notes?.trim() || null,
      recordedById: currentUser.id,
    },
  });

  revalidatePath("/staff");
  return { success: true, attendanceId: attendance.id };
}

export async function recordStaffAdvanceAction(data: {
  userId: string;
  amountPaisa: number | string;
  reason?: string;
  walletAccountId?: string;
  paymentMethod?: PaymentMethod;
}) {
  const { shop } = await requireCurrentShop();

  const amount = BigInt(data.amountPaisa);

  return await prisma.$transaction(async (tx) => {
    const advance = await tx.staffAdvance.create({
      data: {
        shopId: shop.id,
        userId: data.userId,
        amountPaisa: amount,
        reason: data.reason?.trim() || "Salary Advance (پیشگی تنخواہ)",
        walletAccountId: data.walletAccountId || null,
        paymentMethod: data.paymentMethod || "CASH",
      },
    });

    if (data.walletAccountId) {
      await tx.walletAccount.update({
        where: { id: data.walletAccountId, shopId: shop.id },
        data: {
          balancePaisa: { decrement: amount },
        },
      });
    }

    revalidatePath("/staff");
    revalidatePath("/cashbook");
    return { success: true, advanceId: advance.id };
  });
}

export async function processStaffSalaryAction(data: {
  userId: string;
  monthYear: string; // "2026-11"
  baseSalaryPaisa: number | string;
  deductionsPaisa?: number | string;
  bonusesPaisa?: number | string;
  advancesAdjustedPaisa?: number | string;
  netPaidPaisa: number | string;
  paymentMethod?: PaymentMethod;
  walletAccountId?: string;
  notes?: string;
}) {
  const { user: currentUser, shop } = await requireCurrentShop();

  const baseSalary = BigInt(data.baseSalaryPaisa);
  const deductions = BigInt(data.deductionsPaisa || 0);
  const bonuses = BigInt(data.bonusesPaisa || 0);
  const advances = BigInt(data.advancesAdjustedPaisa || 0);
  const netPaid = BigInt(data.netPaidPaisa);

  return await prisma.$transaction(async (tx) => {
    // 1. Create Salary Payment
    const payment = await tx.staffSalaryPayment.create({
      data: {
        shopId: shop.id,
        userId: data.userId,
        monthYear: data.monthYear,
        baseSalaryPaisa: baseSalary,
        deductionsPaisa: deductions,
        bonusesPaisa: bonuses,
        advancesAdjustedPaisa: advances,
        netPaidPaisa: netPaid,
        paymentMethod: data.paymentMethod || "CASH",
        walletAccountId: data.walletAccountId || null,
        notes: data.notes?.trim() || null,
        paidById: currentUser.id,
      },
    });

    // 2. Mark unsettled advances as settled up to advances amount
    if (advances > 0n) {
      const unsettledAdvances = await tx.staffAdvance.findMany({
        where: {
          shopId: shop.id,
          userId: data.userId,
          isSettled: false,
        },
        orderBy: { createdAt: "asc" },
      });

      let remainingToSettle = advances;
      for (const adv of unsettledAdvances) {
        if (remainingToSettle <= 0n) break;
        await tx.staffAdvance.update({
          where: { id: adv.id },
          data: {
            isSettled: true,
            settledAt: new Date(),
          },
        });
        remainingToSettle -= adv.amountPaisa;
      }
    }

    // 3. Deduct net paid from selected wallet
    if (netPaid > 0n && data.walletAccountId) {
      await tx.walletAccount.update({
        where: { id: data.walletAccountId, shopId: shop.id },
        data: {
          balancePaisa: { decrement: netPaid },
        },
      });
    }

    revalidatePath("/staff");
    revalidatePath("/cashbook");
    return { success: true, paymentId: payment.id };
  });
}

export async function getStaffHistoryAction(userId: string) {
  const { shop } = await requireCurrentShop();

  const [attendances, salaries, advances] = await Promise.all([
    prisma.staffAttendance.findMany({
      where: { shopId: shop.id, userId },
      orderBy: { date: "desc" },
      take: 31,
    }),
    prisma.staffSalaryPayment.findMany({
      where: { shopId: shop.id, userId },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.staffAdvance.findMany({
      where: { shopId: shop.id, userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return {
    attendances: attendances.map((a) => ({
      id: a.id,
      date: a.date.toISOString(),
      status: a.status,
      notes: a.notes,
    })),
    salaries: salaries.map((s) => ({
      id: s.id,
      monthYear: s.monthYear,
      baseSalaryPaisa: s.baseSalaryPaisa.toString(),
      netPaidPaisa: s.netPaidPaisa.toString(),
      paymentDate: s.paymentDate.toISOString(),
      paymentMethod: s.paymentMethod,
    })),
    advances: advances.map((adv) => ({
      id: adv.id,
      amountPaisa: adv.amountPaisa.toString(),
      date: adv.date.toISOString(),
      reason: adv.reason,
      isSettled: adv.isSettled,
    })),
  };
}

export async function getRolePermissionsAction() {
  const { shop } = await requireCurrentShop();

  const permissions = await prisma.rolePermission.findMany({
    where: { shopId: shop.id },
  });

  return permissions.map((p) => ({
    id: p.id,
    role: p.role,
    permission: p.permission,
    allowed: p.allowed,
  }));
}

export async function saveStaffRolePermissionsAction(
  overrides: Array<{ role: UserRole; permission: PermissionKey; allowed: boolean }>
) {
  const { shop } = await requireShopMember(undefined, "MANAGE_STAFF");

  for (const item of overrides) {
    await prisma.rolePermission.upsert({
      where: {
        shopId_role_permission: {
          shopId: shop.id,
          role: item.role,
          permission: item.permission,
        },
      },
      create: {
        shopId: shop.id,
        role: item.role,
        permission: item.permission,
        allowed: item.allowed,
      },
      update: {
        allowed: item.allowed,
      },
    });
  }

  revalidatePath("/app/staff");
  revalidatePath("/staff");
  return { success: true, message: "اختیارات کامیابی سے محفوظ ہو گئے (Permissions saved successfully)" };
}

