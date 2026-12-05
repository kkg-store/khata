import { isFeatureEnabledForMode, type FeatureFlagKey, type ShopMode } from "@/lib/features/flags";

export type NavGroup =
  | "Today"
  | "Sell"
  | "Customers"
  | "Stock"
  | "Money"
  | "Grow"
  | "Team"
  | "System";

export interface NavRegistryItem {
  id: string;
  group: NavGroup;
  labelEn: string;
  labelUr: string;
  href: string;
  flag?: FeatureFlagKey;
}

export const OWNER_NAV_REGISTRY: NavRegistryItem[] = [
  { id: "today", group: "Today", labelEn: "Today", labelUr: "آج", href: "/app" },
  { id: "pos", group: "Sell", labelEn: "Counter", labelUr: "کاؤنٹر", href: "/app/pos" },
  { id: "orders", group: "Sell", labelEn: "Orders", labelUr: "آرڈرز", href: "/app/orders", flag: "F02" },
  { id: "delivery", group: "Sell", labelEn: "Delivery", labelUr: "ڈیلیوری", href: "/delivery", flag: "F03" },
  { id: "khata", group: "Customers", labelEn: "Khata", labelUr: "کھاتہ", href: "/app/khata", flag: "F09" },
  { id: "inventory", group: "Stock", labelEn: "Items", labelUr: "اسٹاک", href: "/app/inventory", flag: "F06" },
  { id: "cashbook", group: "Money", labelEn: "Cashbook", labelUr: "کیش بک", href: "/app/cashbook" },
  { id: "reports", group: "Money", labelEn: "Reports", labelUr: "رپورٹس", href: "/app/reports", flag: "F19" },
  { id: "storefront", group: "Grow", labelEn: "Online Shop", labelUr: "آن لائن دکان", href: "/app/storefront", flag: "F01" },
  { id: "reminders", group: "Grow", labelEn: "Reminders", labelUr: "یاد دہانی", href: "/app/reminders", flag: "F15" },
  { id: "staff", group: "Team", labelEn: "Staff", labelUr: "اسٹاف", href: "/app/staff", flag: "F18" },
  { id: "settings", group: "System", labelEn: "Settings", labelUr: "سیٹنگز", href: "/app/settings" },
];

export function getVisibleOwnerNav(
  mode: ShopMode,
  overrides: Partial<Record<FeatureFlagKey, boolean>> = {}
): NavRegistryItem[] {
  return OWNER_NAV_REGISTRY.filter((item) =>
    item.flag ? isFeatureEnabledForMode(item.flag, mode, overrides[item.flag]) : true
  );
}
