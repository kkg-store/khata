/**
 * Pakistani Currency Denomination Calculator
 * Handles PKR notes: 5000, 1000, 500, 100, 50, 20, 10
 */

export const PAKISTANI_NOTES = [5000, 1000, 500, 100, 50, 20, 10] as const;

export type DenominationCountMap = Record<string, number>;

export function computePhysicalCashPaisa(denominations: DenominationCountMap): bigint {
  let totalPaisa = 0n;

  for (const note of PAKISTANI_NOTES) {
    const count = denominations[note.toString()] ?? 0;
    if (count > 0) {
      const notePaisa = BigInt(note) * 100n;
      totalPaisa += notePaisa * BigInt(count);
    }
  }

  // Handle coins or miscellaneous change if present
  if (denominations["coins"]) {
    totalPaisa += BigInt(Math.trunc(denominations["coins"])) * 100n;
  }

  return totalPaisa;
}

export function evaluateCashMismatch(
  expectedPaisa: bigint,
  actualPaisa: bigint
): {
  differencePaisa: bigint;
  isMismatch: boolean;
  status: "EXACT" | "SURPLUS" | "SHORTAGE";
} {
  const differencePaisa = actualPaisa - expectedPaisa;
  const isMismatch = differencePaisa !== 0n;

  let status: "EXACT" | "SURPLUS" | "SHORTAGE" = "EXACT";
  if (differencePaisa > 0n) {
    status = "SURPLUS"; // Extra cash in drawer
  } else if (differencePaisa < 0n) {
    status = "SHORTAGE"; // Cash is missing!
  }

  return {
    differencePaisa,
    isMismatch,
    status,
  };
}
