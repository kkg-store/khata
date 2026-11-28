import crypto from "node:crypto";
import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";
import { prisma } from "@/lib/db/prisma";
import {
  decryptAesGcm,
  encryptAesGcm,
  hmacSha256,
} from "@/lib/security/crypto";

export async function beginTotpEnrollment(userId: string, email: string) {
  const secret = generateSecret();
  const encryptedSecret = encryptAesGcm(secret, "DATA_ENCRYPTION_KEY");
  const otpauthUri = generateURI({
    issuer: "KKGS Khata",
    label: email,
    secret,
  });
  const qrDataUrl = await QRCode.toDataURL(otpauthUri, { width: 240, margin: 1 });

  await prisma.totpSecret.upsert({
    where: { userId },
    update: { encryptedSecret, enabled: false, verifiedAt: null },
    create: { userId, encryptedSecret, enabled: false },
  });

  return { secret, otpauthUri, qrDataUrl };
}

export function generateBackupCodesList(count = 10): string[] {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    let raw = "";
    for (let j = 0; j < 8; j++) {
      raw += alphabet[crypto.randomInt(0, alphabet.length)];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4)}`);
  }
  return codes;
}

export async function confirmTotpEnrollment(userId: string, code: string) {
  const record = await prisma.totpSecret.findUnique({ where: { userId } });
  if (!record) {
    throw new Error("TOTP enrollment was not started.");
  }

  const secret = decryptAesGcm(record.encryptedSecret, "DATA_ENCRYPTION_KEY");
  const result = verifySync({ secret, token: code.trim(), epochTolerance: 30 });
  if (!result.valid) {
    throw new Error("Invalid 6-digit authenticator code.");
  }

  const plainBackupCodes = generateBackupCodesList(10);
  const hashedRows = plainBackupCodes.map((plain) => ({
    userId,
    codeHash: hmacSha256(`${userId}:${plain.replace(/-/g, "").toUpperCase()}`, "OTP_SECRET"),
  }));

  await prisma.$transaction([
    prisma.totpSecret.update({
      where: { userId },
      data: { enabled: true, verifiedAt: new Date() },
    }),
    prisma.backupCode.deleteMany({ where: { userId } }),
    prisma.backupCode.createMany({ data: hashedRows }),
  ]);

  return { backupCodes: plainBackupCodes };
}

export async function verifyUserTotpOrBackup(
  userId: string,
  code: string,
  isBackupCode: boolean
): Promise<boolean> {
  if (isBackupCode) {
    const normalized = code.replace(/-/g, "").trim().toUpperCase();
    const targetHash = hmacSha256(`${userId}:${normalized}`, "OTP_SECRET");
    const matched = await prisma.backupCode.findFirst({
      where: { userId, codeHash: targetHash, usedAt: null },
    });
    if (!matched) return false;
    await prisma.backupCode.update({
      where: { id: matched.id },
      data: { usedAt: new Date() },
    });
    return true;
  }

  const record = await prisma.totpSecret.findUnique({ where: { userId } });
  if (!record || !record.enabled) return false;

  const secret = decryptAesGcm(record.encryptedSecret, "DATA_ENCRYPTION_KEY");
  const result = verifySync({ secret, token: code.trim(), epochTolerance: 30 });
  return result.valid;
}
