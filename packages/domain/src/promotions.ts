export interface CartLineInput {
  itemId: string;
  qty: number;
  unitPricePaisa: number;
  unitCostPaisa: number;
}

export interface PromotionRule {
  id: string;
  type: "percent_off" | "fixed_off";
  value: number; // percent (0-100) or fixed paisa
  stackable: boolean;
  minBasketPaisa?: number;
}

export interface PromotionResult {
  subtotalPaisa: number;
  discountPaisa: number;
  finalTotalPaisa: number;
  appliedIds: string[];
  belowCostWarning: boolean;
}

export function evaluatePromotions(
  lines: CartLineInput[],
  rules: PromotionRule[]
): PromotionResult {
  const subtotalPaisa = lines.reduce((s, l) => s + l.unitPricePaisa * l.qty, 0);
  const totalCostPaisa = lines.reduce((s, l) => s + l.unitCostPaisa * l.qty, 0);

  let discountPaisa = 0;
  const appliedIds: string[] = [];

  for (const rule of rules) {
    if (rule.minBasketPaisa && subtotalPaisa < rule.minBasketPaisa) continue;
    const ruleDiscount =
      rule.type === "percent_off"
        ? Math.round((subtotalPaisa * Math.min(100, Math.max(0, rule.value))) / 100)
        : Math.max(0, rule.value);

    discountPaisa += ruleDiscount;
    appliedIds.push(rule.id);
    if (!rule.stackable) break;
  }

  discountPaisa = Math.min(subtotalPaisa, discountPaisa);
  const finalTotalPaisa = subtotalPaisa - discountPaisa;

  return {
    subtotalPaisa,
    discountPaisa,
    finalTotalPaisa,
    appliedIds,
    belowCostWarning: finalTotalPaisa < totalCostPaisa,
  };
}
