export interface RadarItemInput {
  itemId: string;
  name: string;
  currentStock: number;
  avgDailySales: number;
  reorderLevel: number;
  supplierId?: string;
}

export type RadarStatus = "out" | "running_out_week" | "healthy" | "slow_moving";

export interface RadarItemResult extends RadarItemInput {
  daysLeft: number | null;
  status: RadarStatus;
  suggestedOrderQty: number;
}

export function evaluateRemainingRadar(item: RadarItemInput): RadarItemResult {
  if (item.currentStock <= 0) {
    return {
      ...item,
      daysLeft: 0,
      status: "out",
      suggestedOrderQty: Math.max(1, item.reorderLevel * 2),
    };
  }
  if (item.avgDailySales <= 0) {
    return {
      ...item,
      daysLeft: null,
      status: "slow_moving",
      suggestedOrderQty: 0,
    };
  }
  const daysLeft = Math.floor(item.currentStock / item.avgDailySales);
  const status: RadarStatus = daysLeft <= 7 ? "running_out_week" : "healthy";
  const suggestedOrderQty =
    daysLeft <= 7 ? Math.max(0, item.reorderLevel * 2 - item.currentStock) : 0;

  return { ...item, daysLeft, status, suggestedOrderQty };
}
