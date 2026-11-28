import { prisma } from "@/lib/db/prisma";

/**
 * Generates the next sequential Khata number for a shop (e.g., KKGS-1001, KKGS-1002).
 */
export async function getNextKhataNumber(
  shopId: string,
  prefix = "KKGS-"
): Promise<string> {
  const latestParty = await prisma.party.findFirst({
    where: {
      shopId,
      khataNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      khataNumber: "desc",
    },
    select: {
      khataNumber: true,
    },
  });

  if (!latestParty) {
    return `${prefix}1001`;
  }

  // Extract the numeric portion
  const numericPart = latestParty.khataNumber.slice(prefix.length);
  const parsed = parseInt(numericPart, 10);

  if (isNaN(parsed)) {
    // If not a standard number, count total parties in shop
    const count = await prisma.party.count({ where: { shopId } });
    return `${prefix}${1000 + count + 1}`;
  }

  const nextNumber = parsed + 1;
  return `${prefix}${nextNumber}`;
}
