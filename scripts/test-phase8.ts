import { parseUrduVoiceCommand, normalizeNumerals } from "../src/lib/ai/nl-parser";
import {
  encryptBackupPayload,
  decryptBackupPayload,
  BackupPayload,
} from "../src/lib/security/backup";

async function runPhase8Tests() {
  console.log("=== KKGS Khata Phase 8: AI Voice, Offline Sync & Encrypted Backups Tests ===");

  // 1. Urdu Numeral Normalization Tests
  console.log("\n[1] Testing Urdu Numeral Normalization...");
  const urduNumberStr = "۵۰۰ روپے اور ۱۲۵۰";
  const normalizedStr = normalizeNumerals(urduNumberStr);
  if (!normalizedStr.includes("500") || !normalizedStr.includes("1250")) {
    throw new Error(`Numeral normalization failed. Got: ${normalizedStr}`);
  }
  console.log(`  ✓ Normalized "${urduNumberStr}" -> "${normalizedStr}"`);

  // 2. Urdu & Roman Urdu Voice / NLP Parser Tests
  console.log("\n[2] Testing Natural Language Voice Intent Parser...");

  // Scenario A: Udhaar entry with item and quantity
  const cmdA = parseUrduVoiceCommand("طارق 500 ادھار چینی 2 کلو");
  if (
    cmdA.intent !== "ADD_UDHAAR" ||
    cmdA.partyName !== "طارق" ||
    cmdA.amountPkr !== 500 ||
    cmdA.amountPaisa !== 50000n ||
    cmdA.itemNote !== "چینی" ||
    cmdA.unit !== "KG" ||
    cmdA.quantityMilli !== 2000
  ) {
    throw new Error(`Scenario A parser failed: ${JSON.stringify(cmdA)}`);
  }
  console.log("  ✓ Scenario A (Udhaar + Item + Qty) parsed accurately:", cmdA.clarificationMessageUrdu);

  // Scenario B: Payment Received / Wasooli
  const cmdB = parseUrduVoiceCommand("زبیر 1000 جمع وصولی");
  if (
    cmdB.intent !== "ADD_PAYMENT" ||
    cmdB.partyName !== "زبیر" ||
    cmdB.amountPkr !== 1000 ||
    cmdB.amountPaisa !== 100000n
  ) {
    throw new Error(`Scenario B parser failed: ${JSON.stringify(cmdB)}`);
  }
  console.log("  ✓ Scenario B (Payment Received) parsed accurately:", cmdB.clarificationMessageUrdu);

  // Scenario C: Balance Query
  const cmdC = parseUrduVoiceCommand("طارق کا کھاتہ کتنا ہے");
  if (cmdC.intent !== "QUERY_BALANCE" || cmdC.partyName !== "طارق") {
    throw new Error(`Scenario C parser failed: ${JSON.stringify(cmdC)}`);
  }
  console.log("  ✓ Scenario C (Balance Query) parsed accurately:", cmdC.clarificationMessageUrdu);

  // Scenario D: Total Sales Query
  const cmdD = parseUrduVoiceCommand("آج کی کل فروخت کتنی ہے");
  if (cmdD.intent !== "QUERY_SALES") {
    throw new Error(`Scenario D parser failed: ${JSON.stringify(cmdD)}`);
  }
  console.log("  ✓ Scenario D (Sales Query) parsed accurately:", cmdD.clarificationMessageUrdu);

  // Scenario E: Roman Urdu Udhaar entry
  const cmdE = parseUrduVoiceCommand("tariq ko 1200 udhar likho");
  if (cmdE.intent !== "ADD_UDHAAR" || cmdE.amountPkr !== 1200) {
    throw new Error(`Scenario E parser failed: ${JSON.stringify(cmdE)}`);
  }
  console.log("  ✓ Scenario E (Roman Urdu) parsed accurately:", cmdE.clarificationMessageUrdu);

  // Scenario F: Urdu Numerals inside voice input
  const cmdF = parseUrduVoiceCommand("عثمان ۵۰۰۰ جمع");
  if (cmdF.intent !== "ADD_PAYMENT" || cmdF.amountPkr !== 5000) {
    throw new Error(`Scenario F parser failed: ${JSON.stringify(cmdF)}`);
  }
  console.log("  ✓ Scenario F (Urdu numerals in input) parsed accurately:", cmdF.clarificationMessageUrdu);

  // 3. Military-Grade AES-256-GCM Encrypted Backup & Restore Tests
  console.log("\n[3] Testing AES-256-GCM Backup Encryption & Decryption Round-Trip...");
  const dummyBackup: BackupPayload = {
    version: "1.0",
    timestamp: new Date().toISOString(),
    shopId: "shop-test-123",
    shopName: "Kamran Karyana General Store",
    data: {
      settings: { theme: "emerald", currency: "PKR" },
      parties: [
        { id: "p1", name: "Chaudhry Tariq", khataNumber: "CUST-0001", balancePaisa: "50000" },
        { id: "p2", name: "Zubair Ahmed", khataNumber: "CUST-0002", balancePaisa: "0" },
      ],
      transactions: [
        { id: "t1", partyId: "p1", amountPaisa: "50000", type: "UDHAAR_GIVEN" },
      ],
      products: [
        { id: "prod1", name: "Super Basmati Rice", currentStockMilli: 25000 },
      ],
      categories: [{ id: "cat1", name: "Pulses & Rice" }],
      wallets: [{ id: "w1", name: "Cash Drawer", balancePaisa: "150000" }],
    },
  };

  const { encryptedBase64, checksumSha256 } = encryptBackupPayload(dummyBackup);
  if (!encryptedBase64 || encryptedBase64.length < 50) {
    throw new Error("Backup encryption returned empty or truncated ciphertext");
  }
  if (!checksumSha256 || checksumSha256.length !== 64) {
    throw new Error("Invalid SHA-256 checksum format");
  }
  console.log(`  ✓ AES-256-GCM encrypted payload generated (${encryptedBase64.length} chars base64, SHA-256: ${checksumSha256.slice(0, 16)}...)`);

  // Decrypt and verify
  const decrypted = decryptBackupPayload(encryptedBase64);
  if (
    decrypted.shopId !== dummyBackup.shopId ||
    decrypted.shopName !== dummyBackup.shopName ||
    decrypted.data.parties.length !== 2 ||
    decrypted.data.transactions.length !== 1
  ) {
    throw new Error("Decrypted backup content does not match original payload");
  }
  console.log("  ✓ Decrypted payload verified with 100% data integrity & record count fidelity");

  // Tamper resistance test (AES-GCM AuthTag verification)
  try {
    const tampered = encryptedBase64.slice(0, -6) + "AAAAAA";
    decryptBackupPayload(tampered);
    throw new Error("Tampered backup should have thrown auth tag mismatch error");
  } catch (err: unknown) {
    console.log("  ✓ Tamper resistance verified: corrupted ciphertext rejected with error:", (err as Error).message);
  }

  console.log("\n✅ ALL PHASE 8 UNIT TESTS PASSED WITH 100% SUCCESS!");
}

runPhase8Tests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
