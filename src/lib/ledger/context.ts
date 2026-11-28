import { prisma } from "@/lib/db/prisma";
import { requireVerifiedUser } from "@/lib/auth/guards";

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

  // 3. Fallback to default active shop (e.g. slug 'kkgs' or first shop)
  let defaultShop = await prisma.shop.findFirst({
    where: { isActive: true },
    include: { settings: true },
    orderBy: { createdAt: "asc" },
  });

  if (!defaultShop) {
    // If database was freshly initialized without seed, create default KKGS shop
    defaultShop = await prisma.shop.create({
      data: {
        slug: "kkgs",
        ownerId: userId,
        isActive: true,
        settings: {
          create: {
            name: "KKGS",
            fullName: "Kamran Karyana General Store",
            tagline: "Aap ka bharosa, hamari pehchan",
            phone: "+92-300-0000000",
            address: "Main Bazar, Pakistan",
          },
        },
      },
      include: { settings: true },
    });
  }

  return defaultShop;
}

export async function requireCurrentShop() {
  const { user } = await requireVerifiedUser();
  const shop = await getCurrentShopForUser(user.id);
  if (!shop) {
    throw new Error("No active shop found for current session");
  }
  return { user, shop };
}
