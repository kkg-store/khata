import { prisma } from "@/lib/db/prisma";

export interface ActiveShopBranding {
  shopId: string | null;
  name: string;
  fullName: string;
  logoUrl: string | null;
  phone: string;
  address: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
}

export const FALLBACK_KKGS_BRANDING: ActiveShopBranding = {
  shopId: null,
  name: "KKGS",
  fullName: "Kamran Karyana General Store",
  logoUrl: "/icons/kkgs-logo.svg",
  phone: "+92-300-0000000",
  address: "Main Bazaar, Pakistan",
  tagline: "Aap ka bharosa, hamari pehchan",
  primaryColor: "#15803d",
  accentColor: "#0f766e",
};

export async function getActiveShopBranding(shopId?: string | null): Promise<ActiveShopBranding> {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl || dbUrl.includes("johndoe:randompassword")) {
    return FALLBACK_KKGS_BRANDING;
  }

  try {
    const settings = shopId
      ? await prisma.shopSettings.findUnique({ where: { shopId } })
      : await prisma.shopSettings.findFirst({
          where: { shop: { slug: "kkgs", isActive: true } },
        }) ?? (await prisma.shopSettings.findFirst({ orderBy: { createdAt: "asc" } }));

    if (!settings) return FALLBACK_KKGS_BRANDING;

    const colors = (settings.themeColors ?? {}) as { primary?: string; accent?: string };
    return {
      shopId: settings.shopId,
      name: settings.name,
      fullName: settings.fullName,
      logoUrl: settings.logoUrl || "/icons/kkgs-logo.svg",
      phone: settings.phone,
      address: settings.address,
      tagline: settings.tagline,
      primaryColor:
        typeof colors.primary === "string" && /^#[0-9a-fA-F]{6}$/.test(colors.primary)
          ? colors.primary
          : FALLBACK_KKGS_BRANDING.primaryColor,
      accentColor:
        typeof colors.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(colors.accent)
          ? colors.accent
          : FALLBACK_KKGS_BRANDING.accentColor,
    };
  } catch {
    // Graceful fallback before initial migration or when DB is unreachable during build
    return FALLBACK_KKGS_BRANDING;
  }
}
