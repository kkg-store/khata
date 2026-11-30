"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireShopMember } from "@/server/authz";
import { createLedgerEntryAction } from "./ledger";
import { formatPaisa } from "@/server/money";

export const QuickEntryInputSchema = z.object({
  partyId: z.string().optional(),
  type: z.enum(["UDHAAR_GIVEN", "PAYMENT_RECEIVED", "EXPENSE"]),
  amountPaisa: z.number().int().positive(),
  note: z.string().optional(),
  category: z.string().optional(),
  paymentMethod: z.enum(["CASH", "EASYPAISA", "JAZZCASH", "BANK"]).default("CASH"),
  accountId: z.string().optional(),
});

export type QuickEntryInput = z.infer<typeof QuickEntryInputSchema>;

export interface QuickEntryResponse {
  success: true;
  entryId: string;
  balanceAfterPaisa: string;
  receiptUrl: string;
}

/**
 * 2.4 Quick Entry Sheet: quickEntryAction(input)
 */
export async function quickEntryAction(
  rawInput: unknown,
  shopIdParam?: string
): Promise<QuickEntryResponse> {
  const { user, shopId } = await requireShopMember(shopIdParam, "CREATE_ENTRIES");
  const input = QuickEntryInputSchema.parse(rawInput);

  if (input.type === "EXPENSE") {
    const expense = await prisma.expense.create({
      data: {
        shopId,
        createdById: user.id,
        category: (input.category || "GENERAL").toUpperCase(),
        amountPaisa: BigInt(input.amountPaisa),
        note: input.note ?? null,
        walletAccountId: input.accountId ?? null,
        expenseDate: new Date(),
      },
    });

    if (input.accountId) {
      await prisma.walletAccount.update({
        where: { id: input.accountId },
        data: { balancePaisa: { decrement: BigInt(input.amountPaisa) } },
      });
    }

    return {
      success: true,
      entryId: expense.id,
      balanceAfterPaisa: "0",
      receiptUrl: `/app/cashbook`,
    };
  }

  if (!input.partyId) {
    throw new Error("Party ID is required for customer ledger entries");
  }

  const result = await createLedgerEntryAction(
    {
      partyId: input.partyId,
      type: input.type,
      amountPaisa: input.amountPaisa,
      note: input.note,
      paymentMethod: input.paymentMethod,
      accountId: input.accountId,
    },
    shopId
  );

  return {
    success: true,
    entryId: result.transactionId,
    balanceAfterPaisa: result.newBalancePaisa,
    receiptUrl: result.receipt.publicUrl,
  };
}
