"use server";

import crypto from "crypto";
import { z } from "zod";
import { hash } from "@node-rs/argon2";
import { prisma } from "@/lib/db/prisma";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { UserRole } from "@/generated/prisma/client";

export const SignUpInputSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["OWNER", "CUSTOMER"]).default("CUSTOMER"),
  acceptedTerms: z.literal(true),
});

export type SignUpInput = z.infer<typeof SignUpInputSchema>;

export interface UserDto {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
}

/**
 * 2.1 Auth: signUpAction(input)
 */
export async function signUpAction(
  rawInput: unknown
): Promise<{ success: true; userId: string; requiresOtp: true }> {
  const input = SignUpInputSchema.parse(rawInput);
  const normalizedEmail = input.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    throw new Error("Account with this email already exists");
  }

  const passwordHash = await hash(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: input.role as UserRole,
      preferredLang: "en",
    },
  });

  // Generate 6-digit OTP
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const otpHolder = crypto.createHash("sha256").update(otpCode).digest("hex");

  await prisma.verificationOtp.create({
    data: {
      userId: user.id,
      email: normalizedEmail,
      codeHash: otpHolder,
      purpose: "SIGNUP_VERIFY",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    },
  });

  return {
    success: true,
    userId: user.id,
    requiresOtp: true,
  };
}

export const VerifyOtpInputSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  purpose: z.enum(["SIGNUP_VERIFY", "NEW_DEVICE_LOGIN", "PASSWORD_RESET"]),
});

export type VerifyOtpInput = z.infer<typeof VerifyOtpInputSchema>;

/**
 * 2.1 Auth: verifyOtpAction(input)
 */
export async function verifyOtpAction(
  rawInput: unknown
): Promise<{ success: true; user: UserDto; redirectUrl: string }> {
  const input = VerifyOtpInputSchema.parse(rawInput);
  const normalizedEmail = input.email.toLowerCase().trim();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new Error("Invalid verification request");
  }

  const hashedInputOtp = crypto.createHash("sha256").update(input.otp).digest("hex");

  const validOtp = await prisma.verificationOtp.findFirst({
    where: {
      userId: user.id,
      codeHash: hashedInputOtp,
      purpose: input.purpose,
      expiresAt: { gt: new Date() },
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!validOtp) {
    throw new Error("Invalid or expired verification code");
  }

  // Consume OTP
  await prisma.verificationOtp.update({
    where: { id: validOtp.id },
    data: { consumedAt: new Date() },
  });

  // Mark verified
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: new Date() },
  });

  let redirectUrl = "/";
  if (user.role === "OWNER") redirectUrl = "/app";
  else if (user.role === "CUSTOMER") redirectUrl = "/me";
  else if (user.role === "SUPER_ADMIN") redirectUrl = "/admin";

  return {
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    redirectUrl,
  };
}

export const OnboardOwnerShopInputSchema = z.object({
  shopName: z.string().min(2),
  fullName: z.string().min(3),
  phone: z.string().min(10),
  address: z.string().min(5),
  logoUrl: z.string().url().optional(),
  easypaisaTitle: z.string().optional(),
  easypaisaNumber: z.string().optional(),
  jazzcashTitle: z.string().optional(),
  jazzcashNumber: z.string().optional(),
});

export type OnboardOwnerShopInput = z.infer<typeof OnboardOwnerShopInputSchema>;

/**
 * 2.1 Auth: onboardOwnerShopAction(input)
 */
export async function onboardOwnerShopAction(
  rawInput: unknown
): Promise<{ success: true; shopId: string; slug: string }> {
  const sessionCtx = await getAuthenticatedSessionOrNull();
  if (!sessionCtx?.dbUser) {
    throw new Error("Unauthorized: Please log in to complete store setup");
  }

  const { dbUser: user } = sessionCtx;
  const input = OnboardOwnerShopInputSchema.parse(rawInput);

  const slug = input.shopName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const shop = await prisma.shop.create({
    data: {
      slug: `${slug}-${Math.floor(100 + Math.random() * 900)}`,
      ownerId: user.id,
      isActive: true,
      settings: {
        create: {
          name: input.shopName,
          fullName: input.fullName,
          phone: input.phone,
          address: input.address,
          logoUrl: input.logoUrl ?? null,
          paymentDetails: {
            easypaisaTitle: input.easypaisaTitle ?? null,
            easypaisaNumber: input.easypaisaNumber ?? null,
            jazzcashTitle: input.jazzcashTitle ?? null,
            jazzcashNumber: input.jazzcashNumber ?? null,
          },
        },
      },
      members: {
        create: {
          userId: user.id,
          role: "OWNER",
          isActive: true,
        },
      },
    },
  });

  return {
    success: true,
    shopId: shop.id,
    slug: shop.slug,
  };
}
