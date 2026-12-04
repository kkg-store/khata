export type ShopMode = "OFFLINE" | "ONLINE" | "HYBRID";

export const FEATURE_FLAGS = [
  "F01", // Online Storefront & Shop Link
  "F02", // Unified Order Hub
  "F03", // Delivery Engine
  "F04", // Rider PWA & POD
  "F05", // Click & Collect
  "F06", // Inventory v2
  "F07", // Remaining Items Radar
  "F08", // Purchase Orders & Supplier Ledger
  "F09", // Khata as a Module
  "F10", // Wallet & Prepaid Balance
  "F11", // Loyalty Points & Tiers
  "F12", // Recurring Orders (Monthly Rashan)
  "F13", // Bundles & Kits
  "F14", // Promotions Engine
  "F15", // WhatsApp Commerce Toolkit
  "F16", // Payments Hub
  "F17", // Returns, Replacements & Complaints
  "F18", // Staff Operations
  "F19", // Business Analytics
  "F20", // Owner Assistant
] as const;

export type FeatureFlagKey = (typeof FEATURE_FLAGS)[number];

const ONLINE_ONLY_FLAGS: ReadonlySet<FeatureFlagKey> = new Set([
  "F01",
  "F03",
  "F04",
  "F05",
  "F12",
]);

export function isFeatureEnabledForMode(
  flag: FeatureFlagKey,
  mode: ShopMode,
  shopOverride?: boolean
): boolean {
  if (shopOverride === false) return false;
  if (mode === "OFFLINE" && ONLINE_ONLY_FLAGS.has(flag)) return false;
  return shopOverride ?? true;
}
