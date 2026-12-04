import { describe, expect, it } from "vitest";
import {
  applyPercentDiscount,
  assertOrderTransition,
  assertPaymentTransition,
  formatMoney,
  fromPaisa,
  IllegalTransitionError,
  ORDER_TRANSITIONS,
  PAYMENT_TRANSITIONS,
  toPaisa,
  type OrderStatus,
  type PaymentStatus,
} from "./index";

describe("money helpers", () => {
  it("converts rupees to integer paisa and back", () => {
    expect(toPaisa(125.5)).toBe(12550);
    expect(fromPaisa(12550)).toBe(125.5);
    expect(toPaisa(0)).toBe(0);
    expect(toPaisa(0.01)).toBe(1);
  });

  it("formats money with Rs prefix and en-PK grouping", () => {
    expect(formatMoney(0)).toBe("Rs 0");
    expect(formatMoney(1)).toBe("Rs 0.01");
    expect(formatMoney(125000)).toBe("Rs 1,250");
    expect(formatMoney(-50000)).toBe("-Rs 500");
  });

  it("applies percent discount with half-up rounding", () => {
    expect(applyPercentDiscount(1000, 10)).toBe(100);
    expect(applyPercentDiscount(105, 10)).toBe(11);
    expect(applyPercentDiscount(1000, 0)).toBe(0);
    expect(applyPercentDiscount(1000, 120)).toBe(1000);
  });
});

describe("order & payment state machines", () => {
  it("allows every legal order transition and rejects illegal ones", () => {
    const statuses = Object.keys(ORDER_TRANSITIONS) as OrderStatus[];
    for (const from of statuses) {
      for (const to of statuses) {
        if (ORDER_TRANSITIONS[from].includes(to)) {
          expect(() => assertOrderTransition(from, to)).not.toThrow();
        } else {
          expect(() => assertOrderTransition(from, to)).toThrow(IllegalTransitionError);
        }
      }
    }
  });

  it("allows every legal payment transition and rejects illegal ones", () => {
    const statuses = Object.keys(PAYMENT_TRANSITIONS) as PaymentStatus[];
    for (const from of statuses) {
      for (const to of statuses) {
        if (PAYMENT_TRANSITIONS[from].includes(to)) {
          expect(() => assertPaymentTransition(from, to)).not.toThrow();
        } else {
          expect(() => assertPaymentTransition(from, to)).toThrow(IllegalTransitionError);
        }
      }
    }
  });
});

import { allocateBatches, computeStocktakeDiff, InsufficientStockError } from "./index";

describe("inventory batch allocation & stocktake", () => {
  it("allocates FEFO batches by earliest expiry", () => {
    const batches = [
      { id: "b1", qty: 5, costPaisa: 1000, expiryDate: new Date("2026-12-20"), receivedAt: new Date("2026-12-01") },
      { id: "b2", qty: 4, costPaisa: 1100, expiryDate: new Date("2026-12-10"), receivedAt: new Date("2026-12-02") },
    ];
    expect(allocateBatches(batches, 6, "FEFO")).toEqual([
      { batchId: "b2", qty: 4, costPaisa: 1100 },
      { batchId: "b1", qty: 2, costPaisa: 1000 },
    ]);
  });

  it("throws InsufficientStockError when requested exceeds available", () => {
    expect(() =>
      allocateBatches([{ id: "b1", qty: 2, costPaisa: 500, receivedAt: new Date() }], 5)
    ).toThrow(InsufficientStockError);
  });

  it("computes stocktake diff", () => {
    expect(computeStocktakeDiff(10, 10)).toEqual({ diff: 0, status: "match" });
    expect(computeStocktakeDiff(10, 12)).toEqual({ diff: 2, status: "surplus" });
    expect(computeStocktakeDiff(10, 7)).toEqual({ diff: -3, status: "shortage" });
  });
});

import {
  computeBundleAvailability,
  computeBundleSavings,
  computeEarnedPoints,
  computeLoyaltyTier,
  computeWalletBalance,
  evaluatePromotions,
  reversePointsOnReturn,
} from "./index";

describe("promotions, loyalty, wallet, and bundles", () => {
  it("evaluates stackable promotions and flags below-cost margin", () => {
    const res = evaluatePromotions(
      [{ itemId: "i1", qty: 2, unitPricePaisa: 10000, unitCostPaisa: 8500 }],
      [
        { id: "p1", type: "percent_off", value: 10, stackable: true },
        { id: "p2", type: "fixed_off", value: 2000, stackable: false },
      ]
    );
    expect(res.subtotalPaisa).toBe(20000);
    expect(res.discountPaisa).toBe(4000);
    expect(res.finalTotalPaisa).toBe(16000);
    expect(res.belowCostWarning).toBe(true);
  });

  it("computes loyalty points, tiers, and return reversals", () => {
    expect(computeEarnedPoints(25000)).toBe(2);
    expect(computeLoyaltyTier(1200)).toBe("Silver");
    expect(reversePointsOnReturn(10, 0.5)).toBe(5);
  });

  it("reconciles wallet balance", () => {
    expect(
      computeWalletBalance([
        { type: "topup", amountPaisa: 100000 },
        { type: "bonus", amountPaisa: 10000 },
        { type: "spend", amountPaisa: 35000 },
        { type: "refund", amountPaisa: 5000 },
      ])
    ).toBe(80000);
  });

  it("computes bundle availability and savings", () => {
    const comps = [
      { itemId: "rice", qtyPerBundle: 2, availableStock: 10, unitPricePaisa: 30000 },
      { itemId: "oil", qtyPerBundle: 1, availableStock: 3, unitPricePaisa: 50000 },
    ];
    expect(computeBundleAvailability(comps)).toBe(3);
    expect(computeBundleSavings(comps, 95000)).toBe(15000);
  });
});
