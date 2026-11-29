import { requireRole } from "@/lib/auth/guards";
import { UserRole } from "@/generated/prisma/client";
import { DesignSystemClient } from "./DesignSystemClient";

export default async function DesignSystemPage() {
  await requireRole([UserRole.SUPER_ADMIN]);

  return <DesignSystemClient />;
}
