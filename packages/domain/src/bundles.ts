export interface BundleComponent {
  itemId: string;
  qtyPerBundle: number;
  availableStock: number;
  unitPricePaisa: number;
}

export function computeBundleAvailability(components: BundleComponent[]): number {
  if (components.length === 0) return 0;
  return Math.min(
    ...components.map((c) =>
      c.qtyPerBundle > 0 ? Math.floor(Math.max(0, c.availableStock) / c.qtyPerBundle) : 0
    )
  );
}

export function computeBundleSavings(
  components: BundleComponent[],
  bundlePricePaisa: number
): number {
  const regularTotal = components.reduce(
    (sum, c) => sum + c.unitPricePaisa * c.qtyPerBundle,
    0
  );
  return Math.max(0, regularTotal - bundlePricePaisa);
}
