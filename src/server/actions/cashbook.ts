"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { getCashbookSummary } from "@/server/queries/cashbook";
import { createAuditChainEntry } from "@/server/audit";

export const CloseDayEndInputSchema = z.object({
  actualCashCountPaisa: z.number().int(),
  closingNotes: z.string().optional(),
});

export type CloseDayEndInput = z.infer<typeof CloseDayEndInputSchema>;

/**
 * 2.5 Cashbook: closeDayEndAction(input)
 */
export async function closeDayEndAction(
  rawInput: unknown,
  shopIdParam?: string
): Promise<{ success: true; differencePaisa: string; status: "MATCHED" | "DISCREPANCY" }> {
  const { user, shopId } = await requireShopMember(shopIdParam, "CLOSE_DAY_END");
  const input = CloseDayEndInputSchema.parse(rawInput);

  const summary = await getCashbookSummary(new Date(), shopId);
  const expectedPaisa = BigInt(summary.closingBalancePaisa);
  const actualPaisa = BigInt(input.actualCashCountPaisa);
  const diffPaisa = actualPaisa - expectedPaisa;
  const isMatched = diffPaisa === 0n;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  await prisma.$transaction(async (tx) => {
    let wallet = await tx.walletAccount.findFirst({
      where: { shopId, isActive: true },
      orderBy: { isDefault: "desc" },
    });

    if (!wallet) {
      wallet = await tx.walletAccount.create({
        data: {
          shopId,
          name: "Main Cash Drawer",
          type: "CASH",
          isDefault: true,
          balancePaisa: actualPaisa,
        },
      });
    }

    const existingClosing = await tx.dayEndClosing.findFirst({
      where: {
        shopId,
        walletAccountId: wallet.id,
        businessDate: startOfDay,
      },
    });

    if (existingClosing) {
      await tx.dayEndClosing.update({
        where: { id: existingClosing.id },
        data: {
          closedById: user.id,
          expectedCashPaisa: expectedPaisa,
          actualCashPaisa: actualPaisa,
          differencePaisa: diffPaisa,
          notes: input.closingNotes ?? null,
        },
      });
    } else {
      await tx.dayEndClosing.create({
        data: {
          shopId,
          walletAccountId: wallet.id,
          closedById: user.id,
          businessDate: startOfDay,
          expectedCashPaisa: expectedPaisa,
          actualCashPaisa: actualPaisa,
          differencePaisa: diffPaisa,
          notes: input.closingNotes ?? null,
        },
      });
    }

    await createAuditChainEntry(
      {
        shopId,
        actorId: user.id,
        action: "CLOSE_DAY_END",
        entityType: "DAY_END_CLOSING",
        entityId: `${shopId}-${startOfDay.toISOString()}`,
        summary: `Day-end closing completed: expected Rs ${Number(expectedPaisa / 100n)}, actual Rs ${Number(actualPaisa / 100n)}`,
        afterJson: {
          expectedPaisa: expectedPaisa.toString(),
          actualPaisa: actualPaisa.toString(),
          diffPaisa: diffPaisa.toString(),
          status: isMatched ? "MATCHED" : "DISCREPANCY",
        },
      },
      tx
    );
  });

  return {
    success: true,
    differencePaisa: diffPaisa.toString(),
    status: isMatched ? "MATCHED" : "DISCREPANCY",
  };
}
