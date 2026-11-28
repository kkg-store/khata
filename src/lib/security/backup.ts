import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const BACKUP_SECRET = process.env.BACKUP_ENCRYPTION_KEY || "e2ac1511578a0818db7d7d8a7e2982144264672028bcd2477ab3f5f22d6b2284";

export interface BackupPayload {
  version: "1.0";
  timestamp: string;
  shopId: string;
  shopName: string;
  data: {
    settings: unknown;
    parties: unknown[];
    transactions: unknown[];
    products: unknown[];
    categories: unknown[];
    wallets: unknown[];
  };
}

export function encryptBackupPayload(payload: BackupPayload): {
  encryptedBase64: string;
  checksumSha256: string;
} {
  const json = JSON.stringify(payload);
  const checksumSha256 = crypto.createHash("sha256").update(json, "utf8").digest("hex");

  // Derive 32-byte key using PBKDF2 with salt
  const salt = crypto.randomBytes(16);
  const key = crypto.pbkdf2Sync(BACKUP_SECRET, salt, 100000, 32, "sha256");
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(json, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  // Pack: salt(16) + iv(12) + authTag(16) + ciphertext
  const packed = Buffer.concat([salt, iv, authTag, encrypted]);

  return {
    encryptedBase64: packed.toString("base64"),
    checksumSha256,
  };
}

export function decryptBackupPayload(encryptedBase64: string): BackupPayload {
  const packed = Buffer.from(encryptedBase64, "base64");

  if (packed.length < 44) {
    throw new Error("Invalid backup file: payload too short");
  }

  const salt = packed.subarray(0, 16);
  const iv = packed.subarray(16, 28);
  const authTag = packed.subarray(28, 44);
  const ciphertext = packed.subarray(44);

  const key = crypto.pbkdf2Sync(BACKUP_SECRET, salt, 100000, 32, "sha256");
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  const json = decrypted.toString("utf8");

  return JSON.parse(json) as BackupPayload;
}
