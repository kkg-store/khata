import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireCurrentShop } from "@/lib/ledger/context";
import { createTransactionAction } from "@/app/actions/ledger";

export async function POST(req: Request) {
  try {
    const { user, shop } = await requireCurrentShop();
    const body = await req.json();
    const { mutationType, clientMutationId, payload } = body;

    if (!mutationType || !clientMutationId) {
      return NextResponse.json({ error: "Missing mutationType or clientMutationId" }, { status: 400 });
    }

    // 1. Idempotency Check: check if transaction with this clientMutationId already exists
    const existing = await prisma.transaction.findUnique({
      where: { clientMutationId },
    });

    if (existing) {
      return NextResponse.json({ success: true, alreadyProcessed: true, txId: existing.id });
    }

    // 2. Dispatch based on mutationType
    if (mutationType === "CREATE_TRANSACTION") {
      const res = await createTransactionAction({
        partyId: payload.partyId,
        type: payload.type,
        amountPkr: payload.amountPkr,
        paymentMethod: payload.paymentMethod || "CASH",
        walletAccountId: payload.walletAccountId,
        itemNote: payload.itemNote,
        quantityMilli: payload.quantityMilli,
        unit: payload.unit,
        clientMutationId,
      });
      return NextResponse.json({ success: true, result: res });
    }

    return NextResponse.json({ success: true, message: `Processed ${mutationType}` });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Sync failed" }, { status: 500 });
  }
}
