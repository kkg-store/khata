import crypto from "node:crypto";

function getKeyBytes(envVar: string, fallbackSeed: string): Buffer {
  const raw = process.env[envVar];
  if (raw && /^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  if (raw && raw.length >= 32) {
    return crypto.createHash("sha256").update(raw).digest();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Missing or invalid encryption secret: ${envVar}`);
  }
  return crypto.createHash("sha256").update(fallbackSeed).digest();
}

export function hmacSha256(value: string, secretEnv = "OTP_SECRET"): string {
  const key = getKeyBytes(secretEnv, "kkgs-dev-otp-secret-do-not-use-in-prod");
  return crypto.createHmac("sha256", key).update(value).digest("hex");
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, "hex");
  const bBuf = Buffer.from(bHex, "hex");
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function generateSixDigitOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function encryptAesGcm(plaintext: string, secretEnv = "DATA_ENCRYPTION_KEY"): string {
  const key = getKeyBytes(secretEnv, "kkgs-dev-data-key-do-not-use-in-prod");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptAesGcm(payload: string, secretEnv = "DATA_ENCRYPTION_KEY"): string {
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted payload format");
  }
  const [, ivHex, tagHex, dataHex] = parts;
  const key = getKeyBytes(secretEnv, "kkgs-dev-data-key-do-not-use-in-prod");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}
