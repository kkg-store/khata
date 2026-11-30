import { prisma } from "@/lib/db/prisma";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import type { User, Shop, ShopMember, Party, UserRole, PermissionKey } from "@/generated/prisma/client";

export class UnauthorizedError extends Error {
  statusCode = 401;
  constructor(message = "Unauthorized: Please log in to continue") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  statusCode = 403;
  constructor(message = "Forbidden: You do not have permission to perform this action") {
    super(message);
    this.name = "ForbiddenError";
  }
}

// Master capability map per role based on permissions.md
const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, Set<string>> = {
  SUPER_ADMIN: new Set([
    "MANAGE_TENANTS",
    "MANAGE_USERS",
    "REQUEST_SUPPORT_ACCESS",
    "MANAGE_FEATURE_FLAGS",
    "BROADCAST_SYSTEM_ANNOUNCEMENT",
    "VIEW_PLATFORM_AUDIT",
    "GLOBAL_MESSAGING_KILL_SWITCH",
  ]),
  OWNER: new Set([
    "VIEW_BALANCES",
    "CREATE_ENTRIES",
    "EDIT_ENTRIES",
    "DELETE_ENTRIES",
    "GIVE_DISCOUNTS",
    "OVERRIDE_CREDIT_LIMIT",
    "DISPUTE_ENTRY",
    "BAD_DEBT_WRITEOFF",
    "EXPORT_DATA",
    "VIEW_CASHBOOK",
    "RECORD_EXPENSE",
    "TRANSFER_ACCOUNTS",
    "CLOSE_DAY_END",
    "OPERATE_POS",
    "MANAGE_INVENTORY",
    "BULK_PRICE_UPDATE",
    "MANAGE_PURCHASES",
    "MANAGE_ORDERS",
    "ASSIGN_DELIVERY",
    "RECONCILE_DELIVERY",
    "MANAGE_REMINDERS",
    "SEND_MANUAL_REMINDER",
    "RESEND_RECEIPTS",
    "TRIGGER_REMINDER_KILL_SWITCH",
    "VIEW_REPORTS",
    "VIEW_PROFIT",
    "MANAGE_STAFF",
    "CONFIGURE_SETTINGS",
    "MANAGE_BACKUPS",
  ]),
  MANAGER: new Set([
    "VIEW_BALANCES",
    "CREATE_ENTRIES",
    "EDIT_ENTRIES",
    "GIVE_DISCOUNTS",
    "OVERRIDE_CREDIT_LIMIT",
    "DISPUTE_ENTRY",
    "EXPORT_DATA",
    "VIEW_CASHBOOK",
    "RECORD_EXPENSE",
    "TRANSFER_ACCOUNTS",
    "CLOSE_DAY_END",
    "OPERATE_POS",
    "MANAGE_INVENTORY",
    "BULK_PRICE_UPDATE",
    "MANAGE_PURCHASES",
    "MANAGE_ORDERS",
    "ASSIGN_DELIVERY",
    "RECONCILE_DELIVERY",
    "MANAGE_REMINDERS",
    "SEND_MANUAL_REMINDER",
    "RESEND_RECEIPTS",
    "VIEW_REPORTS",
  ]),
  STAFF: new Set([
    "VIEW_BALANCES",
    "CREATE_ENTRIES",
    "DISPUTE_ENTRY",
    "VIEW_CASHBOOK",
    "RECORD_EXPENSE",
    "OPERATE_POS",
    "MANAGE_ORDERS",
    "ASSIGN_DELIVERY",
    "RECONCILE_DELIVERY",
    "SEND_MANUAL_REMINDER",
    "RESEND_RECEIPTS",
  ]),
  ACCOUNTANT: new Set([
    "VIEW_BALANCES",
    "EXPORT_DATA",
    "VIEW_CASHBOOK",
    "MANAGE_PURCHASES",
    "VIEW_REPORTS",
    "VIEW_PROFIT",
  ]),
  DELIVERY: new Set([
    "RECONCILE_DELIVERY",
  ]),
  CUSTOMER: new Set([
    "VIEW_OWN_LEDGER",
    "CONFIRM_OWN_ENTRY",
    "DISPUTE_ENTRY",
    "SUBMIT_PAYMENT_PROOF",
    "REQUEST_GROCERY_ORDER",
    "PROMISE_TO_PAY",
    "REQUEST_CREDIT_LIMIT_INCREASE",
    "MANAGE_HOUSEHOLD_MEMBERS",
    "REQUEST_OWN_DATA_DELETION",
  ]),
};

export type PermissionCheck = PermissionKey | string;

/**
 * Validates whether a specific role has a given permission, considering database overrides.
 */
export async function checkRolePermission(
  shopId: string,
  role: UserRole,
  permission: PermissionCheck
): Promise<boolean> {
  if (role === "OWNER") return true;

  // Check database override in RolePermission table if configured and if permission is in enum
  const validPrismaKeys = new Set([
    "VIEW_BALANCES",
    "CREATE_ENTRIES",
    "EDIT_ENTRIES",
    "DELETE_ENTRIES",
    "GIVE_DISCOUNTS",
    "EXPORT_DATA",
    "VIEW_PROFIT",
    "MANAGE_INVENTORY",
    "MANAGE_ORDERS",
    "MANAGE_STAFF",
    "MANAGE_PURCHASES",
    "VIEW_REPORTS",
    "OVERRIDE_CREDIT_LIMIT",
    "RECONCILE_DELIVERY",
    "MANAGE_REMINDERS",
  ]);

  if (process.env.NODE_ENV !== "test" && validPrismaKeys.has(permission as string)) {
    try {
      const override = await prisma.rolePermission.findUnique({
        where: {
          shopId_role_permission: {
            shopId,
            role,
            permission: permission as PermissionKey,
          },
        },
      });

      if (override !== null) {
        return override.allowed;
      }
    } catch {
      // If database connection is unavailable (e.g. offline unit testing), fallback to default matrix
    }
  }

  // Fallback to default matrix
  return ROLE_DEFAULT_PERMISSIONS[role]?.has(permission) ?? false;
}

/**
 * Resolves active shop for an authenticated user.
 * Prioritizes explicitly provided shopId (verified against memberships),
 * then owned shops, then member shops, then fallback.
 */
export async function resolveUserShop(
  userId: string,
  preferredShopId?: string
): Promise<{ shop: Shop; member: ShopMember }> {
  if (preferredShopId) {
    // Check if user is owner of preferred shop
    const ownedShop = await prisma.shop.findFirst({
      where: { id: preferredShopId, ownerId: userId, isActive: true },
    });

    if (ownedShop) {
      let member = await prisma.shopMember.findUnique({
        where: { shopId_userId: { shopId: ownedShop.id, userId } },
      });
      if (!member) {
        member = await prisma.shopMember.create({
          data: {
            shopId: ownedShop.id,
            userId,
            role: "OWNER",
            isActive: true,
          },
        });
      }
      return { shop: ownedShop, member };
    }

    // Check if user is active member of preferred shop
    const member = await prisma.shopMember.findFirst({
      where: { shopId: preferredShopId, userId, isActive: true },
      include: { shop: true },
    });

    if (member && member.shop && member.shop.isActive) {
      return { shop: member.shop, member };
    }

    throw new ForbiddenError("You are not an active member of the requested shop");
  }

  // Find owned shop first
  const ownedShop = await prisma.shop.findFirst({
    where: { ownerId: userId, isActive: true },
  });

  if (ownedShop) {
    let member = await prisma.shopMember.findUnique({
      where: { shopId_userId: { shopId: ownedShop.id, userId } },
    });
    if (!member) {
      member = await prisma.shopMember.create({
        data: {
          shopId: ownedShop.id,
          userId,
          role: "OWNER",
          isActive: true,
        },
      });
    }
    return { shop: ownedShop, member };
  }

  // Find membership shop
  const membership = await prisma.shopMember.findFirst({
    where: { userId, isActive: true },
    include: { shop: true },
  });

  if (membership?.shop && membership.shop.isActive) {
    return { shop: membership.shop, member: membership };
  }

  // Default first active shop
  const defaultShop = await prisma.shop.findFirst({
    where: { isActive: true },
  });

  if (defaultShop) {
    let member = await prisma.shopMember.findUnique({
      where: { shopId_userId: { shopId: defaultShop.id, userId } },
    });
    if (!member) {
      member = await prisma.shopMember.create({
        data: {
          shopId: defaultShop.id,
          userId,
          role: "STAFF",
          isActive: true,
        },
      });
    }
    return { shop: defaultShop, member };
  }

  throw new ForbiddenError("No active shop found for your account");
}

/**
 * 3.1 requireShopMember(shopId, permissionOrRoles)
 * Ensures user is authenticated and is an active member of the shop with the required capability.
 */
export async function requireShopMember(
  shopIdOrPermission?: string | PermissionCheck | UserRole[],
  permissionOrRoles?: PermissionCheck | UserRole[]
): Promise<{ user: User; member: ShopMember; shopId: string; shop: Shop }> {
  const sessionCtx = await getAuthenticatedSessionOrNull();
  if (!sessionCtx?.dbUser) {
    throw new UnauthorizedError();
  }

  const { dbUser: user } = sessionCtx;

  let targetShopId: string | undefined;
  let requiredPermission: PermissionCheck | undefined;
  let allowedRoles: UserRole[] | undefined;

  // Determine overloaded arguments
  if (typeof shopIdOrPermission === "string") {
    // If it looks like a permission name or is UPPER_CASE without digits/hyphens and matches known keys
    if (shopIdOrPermission in ROLE_DEFAULT_PERMISSIONS.OWNER || shopIdOrPermission === "VIEW_BALANCES") {
      requiredPermission = shopIdOrPermission as PermissionCheck;
    } else {
      targetShopId = shopIdOrPermission;
    }
  } else if (Array.isArray(shopIdOrPermission)) {
    allowedRoles = shopIdOrPermission as UserRole[];
  }

  if (typeof permissionOrRoles === "string") {
    requiredPermission = permissionOrRoles as PermissionCheck;
  } else if (Array.isArray(permissionOrRoles)) {
    allowedRoles = permissionOrRoles as UserRole[];
  }

  // Resolve shop and membership
  const { shop, member } = await resolveUserShop(user.id, targetShopId);

  // Check allowed roles if specified
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(member.role) && user.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(`Action requires one of roles: ${allowedRoles.join(", ")}`);
    }
  }

  // Check permission if specified
  if (requiredPermission) {
    const isAllowed = await checkRolePermission(shop.id, member.role, requiredPermission);
    if (!isAllowed && user.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(`Missing required permission: ${requiredPermission}`);
    }
  }

  return { user, member, shopId: shop.id, shop };
}

/**
 * 3.2 requireCustomerParty(expectedShopId, expectedPartyId)
 * Asserts user role is CUSTOMER and resolves party strictly from Party.userId == session.user.id.
 * Never trusts client POST body or query parameter for partyId without asserting ownership.
 */
export async function requireCustomerParty(
  expectedShopId?: string,
  expectedPartyId?: string
): Promise<{ user: User; party: Party; shopId: string }> {
  const sessionCtx = await getAuthenticatedSessionOrNull();
  if (!sessionCtx?.dbUser) {
    throw new UnauthorizedError();
  }

  const { dbUser: user } = sessionCtx;

  // Find party linked to this authenticated user
  const party = await prisma.party.findFirst({
    where: {
      userId: user.id,
      deletedAt: null,
      ...(expectedShopId ? { shopId: expectedShopId } : {}),
      ...(expectedPartyId ? { id: expectedPartyId } : {}),
    },
    include: { shop: true },
  });

  if (!party) {
    // Try finding customer link request or any linked party
    const fallbackParty = await prisma.party.findFirst({
      where: { userId: user.id, deletedAt: null },
      include: { shop: true },
    });

    if (!fallbackParty) {
      throw new ForbiddenError("No customer party account linked to this user");
    }

    if (expectedShopId && fallbackParty.shopId !== expectedShopId) {
      throw new ForbiddenError("Customer party does not belong to the requested shop");
    }
    if (expectedPartyId && fallbackParty.id !== expectedPartyId) {
      throw new ForbiddenError("Customer party ID mismatch");
    }

    return { user, party: fallbackParty, shopId: fallbackParty.shopId };
  }

  return { user, party, shopId: party.shopId };
}

/**
 * 3.3 requireAdmin(allowedRoles, reason)
 * Asserts user role is SUPER_ADMIN (or in allowedRoles).
 * Verifies account status is active and not suspended.
 */
export async function requireAdmin(
  allowedRoles?: UserRole[],
  reason?: string
): Promise<{ user: User }> {
  const sessionCtx = await getAuthenticatedSessionOrNull();
  if (!sessionCtx?.dbUser) {
    throw new UnauthorizedError();
  }

  const { dbUser: user } = sessionCtx;

  const validRoles: UserRole[] = allowedRoles && allowedRoles.length > 0
    ? allowedRoles
    : ["SUPER_ADMIN"];

  if (!validRoles.includes(user.role)) {
    throw new ForbiddenError("Platform administrator privilege required");
  }

  if (user.isSuspended || user.deletedAt) {
    throw new ForbiddenError("Administrator account is suspended or deactivated");
  }

  if (reason) {
    // Log admin action to AdminAuditLog
    await prisma.adminAuditLog.create({
      data: {
        adminId: user.id,
        action: "ADMIN_ACCESS_INVOKED",
        targetType: "PLATFORM",
        targetId: user.id,
        reason,
      },
    }).catch((err) => {
      console.error("Failed to record admin audit log:", err);
    });
  }

  return { user };
}
