import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { verify as verifyArgon2 } from "@node-rs/argon2";
import { headers } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { LoginSchema } from "@/lib/validators/auth";
import { checkRateLimit } from "@/lib/security/ratelimit";
import { generateOpaqueToken } from "@/lib/security/crypto";
import {
  isCurrentDeviceTrusted,
  parseDeviceLabel,
  recordAndNotifyLoginAlert,
} from "@/lib/auth/device";
import { issueVerificationOtp } from "@/lib/auth/otp";
import { OtpPurpose, UserRole } from "@/generated/prisma/client";

const baseAdapter = PrismaAdapter(prisma);

// Wrap PrismaAdapter so newly created OAuth users still require our 6-digit OTP verification
const adapter: typeof baseAdapter = {
  ...baseAdapter,
  createUser: async (data) => {
    const created = await prisma.user.create({
      data: {
        name: data.name ?? null,
        email: data.email.toLowerCase(),
        image: data.image ?? null,
        emailVerified: null, // Always require 6-digit OTP after signup (Google or Email)
        role: UserRole.CUSTOMER,
      },
    });
    return {
      ...created,
      emailVerified: created.emailVerified,
    };
  },
};

const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter,
  trustHost: true,
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "kkgs-local-dev-secret-replace-in-env"
      : undefined),
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            allowDangerousEmailAccountLinking: false,
          }),
        ]
      : []),
    Credentials({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = LoginSchema.safeParse({
          email: rawCredentials?.email,
          password: rawCredentials?.password,
          rememberDevice: true,
        });
        if (!parsed.success) return null;

        const email = parsed.data.email;
        const hdrs = await headers();
        const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

        const [ipLimit, emailLimit] = await Promise.all([
          checkRateLimit("login_ip", ip, 10, 900),
          checkRateLimit("login_email", email, 5, 900),
        ]);
        if (!ipLimit.allowed || !emailLimit.allowed) {
          throw new Error("RATE_LIMITED");
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash || user.isSuspended || user.deletedAt) {
          return null;
        }

        const validPassword = await verifyArgon2(user.passwordHash, parsed.data.password);
        if (!validPassword) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          emailVerified: user.emailVerified,
          preferredLang: user.preferredLang,
          urduFont: user.urduFont,
          tokenVersion: user.tokenVersion,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!user?.id || !user.email) return false;
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser || dbUser.isSuspended || dbUser.deletedAt) return false;

      const hdrs = await headers();
      const ipAddress = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
      const userAgent = hdrs.get("user-agent") || "Unknown";

      // If newly signed up or unverified (e.g., Google first signup), send SIGNUP_VERIFY OTP
      if (!dbUser.emailVerified) {
        try {
          await issueVerificationOtp({
            userId: dbUser.id,
            recipientName: dbUser.name,
            email: dbUser.email,
            purpose: OtpPurpose.SIGNUP_VERIFY,
            ipAddress,
          });
        } catch (err) {
          console.warn("OTP issuance on signIn:", err);
        }
      } else if (account?.provider === "credentials") {
        const trusted = await isCurrentDeviceTrusted(dbUser.id);
        if (!trusted) {
          try {
            await issueVerificationOtp({
              userId: dbUser.id,
              recipientName: dbUser.name,
              email: dbUser.email,
              purpose: OtpPurpose.NEW_DEVICE_LOGIN,
              ipAddress,
            });
          } catch (err) {
            console.warn("Device OTP issuance on signIn:", err);
          }
          await recordAndNotifyLoginAlert({
            userId: dbUser.id,
            email: dbUser.email,
            name: dbUser.name || dbUser.email,
            userAgent,
            ipAddress,
            isNewDevice: true,
          });
        }
      }
      return true;
    },

    async jwt({ token, user, account, trigger }) {
      // Initial sign-in: create DB Session row so active sessions & logout-all work uniformly
      if (user?.id) {
        const hdrs = await headers();
        const ipAddress = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
        const userAgent = hdrs.get("user-agent") || "Unknown";

        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          include: { totpSecret: true },
        });
        if (!dbUser) return token;

        const sessionToken = generateOpaqueToken(32);
        const dbSession = await prisma.session.create({
          data: {
            sessionToken,
            userId: dbUser.id,
            expires: new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000),
            deviceLabel: parseDeviceLabel(userAgent),
            userAgent: userAgent.slice(0, 500),
            ipAddress,
          },
        });

        let needsDeviceOtp = false;
        if (dbUser.emailVerified && account?.provider === "credentials") {
          needsDeviceOtp = !(await isCurrentDeviceTrusted(dbUser.id));
        }

        const isPrivileged2faRole =
          dbUser.role === UserRole.OWNER || dbUser.role === UserRole.SUPER_ADMIN;
        const needs2fa = Boolean(isPrivileged2faRole && dbUser.totpSecret?.enabled);

        token.sub = dbUser.id;
        token.email = dbUser.email;
        token.name = dbUser.name;
        token.role = dbUser.role;
        token.emailVerified = dbUser.emailVerified ? dbUser.emailVerified.toISOString() : null;
        token.preferredLang = dbUser.preferredLang;
        token.urduFont = dbUser.urduFont;
        token.tokenVersion = dbUser.tokenVersion;
        token.dbSessionId = dbSession.id;
        token.needsDeviceOtp = needsDeviceOtp;
        token.needs2fa = needs2fa;
        token.twoFactorVerifiedAt = null;
        return token;
      }

      // Sync live state from DB on explicit session.update() or periodic check
      if (token.sub && token.dbSessionId) {
        const [dbUser, dbSession] = await Promise.all([
          prisma.user.findUnique({
            where: { id: token.sub },
            include: { totpSecret: true },
          }),
          prisma.session.findUnique({
            where: { id: String(token.dbSessionId) },
          }),
        ]);

        if (
          !dbUser ||
          dbUser.isSuspended ||
          dbUser.deletedAt ||
          !dbSession ||
          dbSession.revokedAt ||
          dbSession.expires <= new Date() ||
          dbUser.tokenVersion !== token.tokenVersion
        ) {
          token.revoked = true;
          return token;
        }

        token.role = dbUser.role;
        token.name = dbUser.name;
        token.emailVerified = dbUser.emailVerified ? dbUser.emailVerified.toISOString() : null;
        token.preferredLang = dbUser.preferredLang;
        token.urduFont = dbUser.urduFont;

        if (trigger === "update") {
          const trusted = await isCurrentDeviceTrusted(dbUser.id);
          if (trusted) {
            token.needsDeviceOtp = false;
          }
          const isPrivileged2faRole =
            dbUser.role === UserRole.OWNER || dbUser.role === UserRole.SUPER_ADMIN;
          const totpEnabled = Boolean(isPrivileged2faRole && dbUser.totpSecret?.enabled);
          token.twoFactorVerifiedAt = dbSession.twoFactorVerifiedAt
            ? dbSession.twoFactorVerifiedAt.toISOString()
            : null;
          token.needs2fa = Boolean(totpEnabled && !dbSession.twoFactorVerifiedAt);
        }

        // Touch session activity (throttled to >5m)
        if (Date.now() - dbSession.lastActiveAt.getTime() > 5 * 60 * 1000) {
          await prisma.session.update({
            where: { id: dbSession.id },
            data: { lastActiveAt: new Date() },
          });
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (token.revoked) {
        return { ...session, user: { ...session.user, id: "" } };
      }
      session.user.id = String(token.sub ?? "");
      session.user.role = (token.role as UserRole) ?? UserRole.OWNER;
      session.user.emailVerifiedAt = (token.emailVerified as string | null) ?? null;
      session.user.preferredLang = String(token.preferredLang ?? "en");
      session.user.urduFont = String(token.urduFont ?? "noto_nastaliq");
      session.user.tokenVersion = Number(token.tokenVersion ?? 0);
      session.user.dbSessionId = String(token.dbSessionId ?? "");
      session.user.needsDeviceOtp = Boolean(token.needsDeviceOtp);
      session.user.needs2fa = Boolean(token.needs2fa);
      session.user.twoFactorVerifiedAt = (token.twoFactorVerifiedAt as string | null) ?? null;
      return session;
    },
  },
});
