import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";

export async function requireCustomerContext(selectedPartyId?: string) {
  const ctx = await requireRole(["CUSTOMER"]);
  const userId = ctx.user.id;
  const userPhone = ctx.user.phone?.replace(/\D/g, "") || null;

  // Find all parties linked to this user (by userId or phone number)
  const linkedParties = await prisma.party.findMany({
    where: {
      OR: [
        { userId },
        ...(userPhone ? [{ phone: { contains: userPhone } }] : []),
      ],
      isArchived: false,
    },
    include: {
      shop: {
        include: {
          settings: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (linkedParties.length === 0) {
    return {
      user: ctx.user,
      activeParty: null,
      shop: null,
      linkedParties: [],
      unlinked: true as const,
    };
  }

  // Pick active party: either selectedPartyId (if valid) or first one
  const activeParty =
    linkedParties.find((p) => p.id === selectedPartyId) || linkedParties[0];

  return {
    user: ctx.user,
    activeParty,
    shop: activeParty.shop,
    linkedParties,
    unlinked: false as const,
  };
}
