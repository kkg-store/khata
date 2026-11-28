import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/generated/prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      emailVerifiedAt: string | null;
      preferredLang: string;
      urduFont: string;
      tokenVersion: number;
      dbSessionId: string;
      needsDeviceOtp: boolean;
      needs2fa: boolean;
      twoFactorVerifiedAt: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    emailVerified?: Date | null;
    preferredLang?: string;
    urduFont?: string;
    tokenVersion?: number;
  }
}
