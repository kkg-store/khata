export type LoyaltyTier = "Regular" | "Silver" | "Gold";

export function computeEarnedPoints(
  paidPaisa: number,
  paisaPerPoint = 10000 // default 1 point per Rs 100
): number {
  if (paidPaisa <= 0 || paisaPerPoint <= 0) return 0;
  return Math.floor(paidPaisa / paisaPerPoint);
}

export function computeLoyaltyTier(lifetimePoints: number): LoyaltyTier {
  if (lifetimePoints >= 5000) return "Gold";
  if (lifetimePoints >= 1000) return "Silver";
  return "Regular";
}

export function reversePointsOnReturn(
  earnedPoints: number,
  returnedRatio: number
): number {
  if (earnedPoints <= 0 || returnedRatio <= 0) return 0;
  const clamped = Math.min(1, returnedRatio);
  return Math.round(earnedPoints * clamped);
}
