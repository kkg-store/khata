export class TenantScopeError extends Error {
  constructor(message = "Tenant scope (shopId) is required for this query") {
    super(message);
    this.name = "TenantScopeError";
  }
}

export function requireShopScope(shopId: string | null | undefined): string {
  const clean = shopId?.trim();
  if (!clean) {
    throw new TenantScopeError();
  }
  return clean;
}

export function withShopScope<T extends Record<string, unknown>>(
  shopId: string | null | undefined,
  where?: T
): T & { shopId: string } {
  const scopedShopId = requireShopScope(shopId);
  return {
    ...(where ?? ({} as T)),
    shopId: scopedShopId,
  };
}
