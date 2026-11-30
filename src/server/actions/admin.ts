"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/server/authz";

export const RevealUserPiiInputSchema = z.object({
  userId: z.string(),
  reason: z.string().min(10, "A valid reason of at least 10 characters is required"),
});

export type RevealUserPiiInput = z.infer<typeof RevealUserPiiInputSchema>;

/**
 * 2.9 Super Admin: revealUserPiiAction(userId, reason)
 */
export async function revealUserPiiAction(
  userIdOrInput: string | RevealUserPiiInput,
  reasonParam?: string
): Promise<{ success: true; unmaskedPhone: string; unmaskedEmail: string }> {
  let parsed: RevealUserPiiInput;
  if (typeof userIdOrInput === "object" && userIdOrInput !== null) {
    parsed = RevealUserPiiInputSchema.parse(userIdOrInput);
  } else {
    parsed = RevealUserPiiInputSchema.parse({
      userId: userIdOrInput,
      reason: reasonParam,
    });
  }

  const { user: admin } = await requireAdmin(undefined, parsed.reason);

  const targetUser = await prisma.user.findUnique({
    where: { id: parsed.userId },
  });

  if (!targetUser) {
    throw new Error("Target user not found");
  }

  // Record audit log
  await prisma.adminAuditLog.create({
    data: {
      adminId: admin.id,
      action: "REVEAL_PII",
      targetType: "USER",
      targetId: targetUser.id,
      reason: parsed.reason,
    },
  });

  return {
    success: true,
    unmaskedPhone: targetUser.phone || "No phone registered",
    unmaskedEmail: targetUser.email,
  };
}

export const ToggleGlobalKillSwitchInputSchema = z.object({
  enabled: z.boolean(),
  reason: z.string().min(10, "A valid reason of at least 10 characters is required"),
});

export type ToggleGlobalKillSwitchInput = z.infer<typeof ToggleGlobalKillSwitchInputSchema>;

/**
 * 2.9 Super Admin: toggleGlobalKillSwitchAction(reason)
 */
export async function toggleGlobalKillSwitchAction(
  reasonOrInput: string | ToggleGlobalKillSwitchInput,
  reasonParam?: string
): Promise<{ success: true; killSwitchActive: boolean }> {
  let parsed: ToggleGlobalKillSwitchInput;
  if (typeof reasonOrInput === "object" && reasonOrInput !== null) {
    parsed = ToggleGlobalKillSwitchInputSchema.parse(reasonOrInput);
  } else if (typeof reasonOrInput === "boolean") {
    parsed = ToggleGlobalKillSwitchInputSchema.parse({
      enabled: reasonOrInput,
      reason: reasonParam,
    });
  } else {
    parsed = ToggleGlobalKillSwitchInputSchema.parse({
      enabled: true,
      reason: reasonOrInput,
    });
  }

  const { user: admin } = await requireAdmin(undefined, parsed.reason);

  await prisma.featureFlag.upsert({
    where: { key: "GLOBAL_MESSAGING_KILL_SWITCH" },
    create: {
      key: "GLOBAL_MESSAGING_KILL_SWITCH",
      description: "Emergency kill switch halting all outbound WhatsApp, SMS, and Email reminders",
      isGlobalEnabled: !parsed.enabled, // enabled = true means kill switch active (messaging disabled)
    },
    update: {
      isGlobalEnabled: !parsed.enabled,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: admin.id,
      action: "TOGGLE_KILL_SWITCH",
      targetType: "SYSTEM",
      targetId: "GLOBAL_MESSAGING",
      reason: parsed.reason,
      metadata: { killSwitchActive: parsed.enabled },
    },
  });

  return {
    success: true,
    killSwitchActive: parsed.enabled,
  };
}
