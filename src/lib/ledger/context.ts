import { prisma } from "@/lib/db/prisma";
import { requireVerifiedUser } from "@/lib/auth/guards";
import { ForbiddenError } from "@/server/authz";

export async function getCurrentShopForUser(userId: string) {
  // 1. Check if user is owner of a shop
  const ownedShop = await prisma.shop.findFirst({
    where: { ownerId: userId, isActive: true },
    include: { settings: true },
  });
  if (ownedShop) return ownedShop;

  // 2. Check if user is member of a shop
  const membership = await prisma.shopMember.findFirst({
    where: { userId, isActive: true },
    include: { shop: { include: { settings: true } } },
  });
  if (membership?.shop && membership.shop.isActive) {
    return membership.shop;
  }

  throw new ForbiddenError("No authorized shop membership found for your account");
}

export async function requireCurrentShop() {
  const { user } = await requireVerifiedUser();
  const shop = await getCurrentShopForUser(user.id);
  if (!shop) {
    throw new Error("No active shop found for current session");
  }
  return { user, shop };
}
