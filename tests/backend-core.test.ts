import "./setup";
import test from "node:test";
import assert from "node:assert/strict";
import {
  addPaisa,
  subtractPaisa,
  multiplyPaisa,
  percentagePaisa,
  pkrStringToPaisa,
  formatPaisaToRupees,
  paisaToUrduWords,
  paisaToRomanUrduWords,
  computeBalanceFromEntries,
  computeLineTotalPaisa,
} from "../src/server/money";
import {
  computeAuditHash,
  GENESIS_HASH,
} from "../src/server/audit";
import {
  checkRolePermission,
  UnauthorizedError,
  ForbiddenError,
} from "../src/server/authz";
import { TransactionType } from "../src/generated/prisma/client";

// =========================================================================
// 1. Integer Paisa Arithmetic & Formatting Tests
// =========================================================================

test("Money Math: string to integer paisa conversion", () => {
  assert.equal(pkrStringToPaisa("100"), 10000n);
  assert.equal(pkrStringToPaisa("100.50"), 10050n);
  assert.equal(pkrStringToPaisa("1,250.75"), 125075n);
  assert.equal(pkrStringToPaisa("0.05"), 5n);
  assert.equal(pkrStringToPaisa("-50.25"), -5025n);
  assert.throws(() => pkrStringToPaisa("invalid"), /Invalid PKR amount/);
  assert.throws(() => pkrStringToPaisa("10.999"), /Invalid PKR amount/);
});

test("Money Math: addition and subtraction in integer paisa", () => {
  const a = 150000n; // Rs 1500
  const b = 25050n;  // Rs 250.50

  assert.equal(addPaisa(a, b), 175050n);
  assert.equal(subtractPaisa(a, b), 124950n);
  assert.equal(addPaisa(a, -b), 124950n);
  assert.equal(subtractPaisa(b, a), -124950n);
});

test("Money Math: multiplication and percentage with integer rounding", () => {
  const base = 100000n; // Rs 1000

  // Multiplication by factor
  assert.equal(multiplyPaisa(base, 3), 300000n);
  assert.equal(multiplyPaisa(base, 0), 0n);

  // Percentage calculations
  assert.equal(percentagePaisa(base, 10), 10000n); // 10% of 1000 = 100
  assert.equal(percentagePaisa(base, 15), 15000n); // 15% of 1000 = 150

  // Half-up integer rounding
  // 33.333% of 100 paisa -> (100 * 33 + 50) / 100 = 3350 / 100 = 33
  assert.equal(percentagePaisa(100n, 33), 33n);

  // Basis points (100 bps = 1%)
  assert.equal(percentagePaisa(base, 250, true), 2500n); // 2.5% of Rs 1000 = Rs 25 (2500 paisa)
});

test("Money Math: computeLineTotalPaisa for fractional quantities", () => {
  // 500 grams (500 milli-units) at Rs 200/kg (20000 paisa)
  const lineTotal = computeLineTotalPaisa(500, 20000n);
  assert.equal(lineTotal, 10000n); // Rs 100 (10000 paisa)

  // 1250 grams at Rs 160/kg (16000 paisa)
  const lineTotal2 = computeLineTotalPaisa(1250, 16000n);
  assert.equal(lineTotal2, 20000n); // Rs 200 (20000 paisa)
});

test("Money Formatting: en-PK currency formatting", () => {
  assert.equal(formatPaisaToRupees(250050n), "Rs 2,500.50");
  assert.equal(formatPaisaToRupees(100000n), "Rs 1,000");
  assert.equal(formatPaisaToRupees(0n), "Rs 0");
  assert.equal(formatPaisaToRupees(-5000n), "-Rs 50");
  assert.equal(formatPaisaToRupees(123456789n), "Rs 1,234,567.89");
  assert.equal(formatPaisaToRupees(5000n, { showSign: true }), "+Rs 50");
});

test("Money Words: Urdu and Roman Urdu generation", () => {
  // Urdu script
  const urduWords = paisaToUrduWords(50000n); // Rs 500
  assert.ok(urduWords.includes("روپے فقط"), "Urdu words should contain روپے فقط");
  assert.ok(urduWords.includes("پانچ سو"), "Urdu words should contain پانچ سو");

  // Roman Urdu phrasing
  const romanWords = paisaToRomanUrduWords(50000n);
  assert.ok(romanWords.includes("Paanch sau rupay"), `Expected Roman Urdu phrasing, got: ${romanWords}`);
  assert.ok(romanWords.includes("(Rs 500)"), "Roman Urdu phrasing should contain formatted amount");
});

// =========================================================================
// 2. Balance Invariant Tests: sum(CREDIT) - sum(PAYMENT + WAIVER)
// =========================================================================

test("Balance Invariant: sum(CREDIT) - sum(PAYMENT + WAIVER) exact arithmetic", () => {
  const openingBalance = 50000n; // Rs 500 opening debt

  const entries = [
    { type: TransactionType.UDHAAR_GIVEN, amountPaisa: 150000n }, // +1500
    { type: TransactionType.UDHAAR_GIVEN, amountPaisa: 50000n },  // +500
    { type: TransactionType.PAYMENT_RECEIVED, amountPaisa: 100000n }, // -1000
    { type: TransactionType.DISCOUNT_WAIVER, amountPaisa: 10000n },   // -100 (maaf)
    { type: TransactionType.RETURN_CREDIT, amountPaisa: 20000n },     // -200 (return)
    { type: TransactionType.LATE_FEE, amountPaisa: 5000n },           // +50
  ];

  // Expected balance:
  // Credits: 150000 + 50000 + 5000 = 205000
  // Payments: 100000 + 20000 = 120000
  // Waivers: 10000
  // Net from entries = 205000 - (120000 + 10000) = 75000
  // Net with opening = 75000 + 50000 = 125000n (Rs 1250)

  const computed = computeBalanceFromEntries(entries, openingBalance);
  assert.equal(computed, 125000n);
});

test("Balance Invariant: ignores soft-deleted entries", () => {
  const entries = [
    { type: TransactionType.UDHAAR_GIVEN, amountPaisa: 100000n },
    {
      type: TransactionType.UDHAAR_GIVEN,
      amountPaisa: 50000n,
      deletedAt: new Date(), // Soft deleted
    },
    { type: TransactionType.PAYMENT_RECEIVED, amountPaisa: 40000n },
  ];

  // 100000 - 40000 = 60000n
  const balance = computeBalanceFromEntries(entries, 0n);
  assert.equal(balance, 60000n);
});

test("Balance Invariant: handles advance deposits (negative balances) correctly", () => {
  // Customer deposits Rs 2,000 in advance (-200000n)
  const entries = [
    { type: TransactionType.PAYMENT_RECEIVED, amountPaisa: 200000n }, // -2000
    { type: TransactionType.UDHAAR_GIVEN, amountPaisa: 50000n },      // +500 (consumed from advance)
    { type: TransactionType.UDHAAR_GIVEN, amountPaisa: 30000n },      // +300 (consumed from advance)
  ];

  // Balance = 80000 - 200000 = -120000n (Shop owes customer Rs 1,200)
  const balance = computeBalanceFromEntries(entries, 0n);
  assert.equal(balance, -120000n);

  const formatted = formatPaisaToRupees(balance);
  assert.equal(formatted, "-Rs 1,200");
});

// =========================================================================
// 3. Merkle Audit Hash Chain Integrity Tests
// =========================================================================

test("Audit Hash Chain: genesis hash is 64 zeros", () => {
  assert.equal(GENESIS_HASH, "0".repeat(64));
});

test("Audit Hash Chain: computeAuditHash produces deterministic SHA-256 seal", () => {
  const date = new Date("2026-11-30T10:00:00.000Z");
  const hash1 = computeAuditHash({
    prevHash: GENESIS_HASH,
    createdAt: date,
    shopId: "shop_123",
    actorId: "user_owner",
    action: "CREATE_TRANSACTION",
    entityType: "TRANSACTION",
    entityId: "tx_001",
    payloadJson: { amountPaisa: "150000" },
  });

  const hash2 = computeAuditHash({
    prevHash: GENESIS_HASH,
    createdAt: date,
    shopId: "shop_123",
    actorId: "user_owner",
    action: "CREATE_TRANSACTION",
    entityType: "TRANSACTION",
    entityId: "tx_001",
    payloadJson: { amountPaisa: "150000" },
  });

  assert.equal(hash1, hash2, "Identical inputs must yield identical hash");
  assert.equal(hash1.length, 64, "SHA-256 hex string must be 64 characters");
});

test("Audit Hash Chain: detects payload tampering and breaks chain", () => {
  const date1 = new Date("2026-11-30T10:00:00.000Z");
  const date2 = new Date("2026-11-30T10:05:00.000Z");

  // Row 1 (Genesis child)
  const hash1 = computeAuditHash({
    prevHash: GENESIS_HASH,
    createdAt: date1,
    shopId: "shop_1",
    actorId: "user_1",
    action: "CREATE_CUSTOMER",
    entityType: "PARTY",
    entityId: "party_1",
    payloadJson: { name: "Ahmed" },
  });

  // Row 2 (Points to Row 1)
  const hash2 = computeAuditHash({
    prevHash: hash1,
    createdAt: date2,
    shopId: "shop_1",
    actorId: "user_1",
    action: "CREATE_TRANSACTION",
    entityType: "TRANSACTION",
    entityId: "tx_1",
    payloadJson: { amountPaisa: "50000" },
  });

  // Verify honest chain
  assert.notEqual(hash1, hash2);

  // Simulate an attacker modifying Row 1's payload (e.g. changing name or amount)
  const tamperedHash1 = computeAuditHash({
    prevHash: GENESIS_HASH,
    createdAt: date1,
    shopId: "shop_1",
    actorId: "user_1",
    action: "CREATE_CUSTOMER",
    entityType: "PARTY",
    entityId: "party_1",
    payloadJson: { name: "Ahmed Tampered" },
  });

  assert.notEqual(tamperedHash1, hash1, "Altered payload produces different hash");

  // Row 2 prevHash now fails to match the recomputed hash of Row 1
  assert.notEqual(hash2, computeAuditHash({
    prevHash: tamperedHash1,
    createdAt: date2,
    shopId: "shop_1",
    actorId: "user_1",
    action: "CREATE_TRANSACTION",
    entityType: "TRANSACTION",
    entityId: "tx_1",
    payloadJson: { amountPaisa: "50000" },
  }), "Chain link is mathematically broken upon tamper");
});

// =========================================================================
// 4. Role Authorization & Scoping Helper Tests
// =========================================================================

test("Authorization: Error hierarchy and status codes", () => {
  const unauth = new UnauthorizedError();
  assert.equal(unauth.statusCode, 401);
  assert.equal(unauth.name, "UnauthorizedError");

  const forbidden = new ForbiddenError();
  assert.equal(forbidden.statusCode, 403);
  assert.equal(forbidden.name, "ForbiddenError");
});

test("Authorization: role capabilities matrix logic", async () => {
  // OWNER has all permissions
  const ownerCanDelete = await checkRolePermission("shop_demo", "OWNER", "DELETE_ENTRIES");
  assert.equal(ownerCanDelete, true);

  const ownerCanViewProfit = await checkRolePermission("shop_demo", "OWNER", "VIEW_PROFIT");
  assert.equal(ownerCanViewProfit, true);

  // STAFF cannot delete entries or view profit by default
  const staffCanDelete = await checkRolePermission("shop_demo", "STAFF", "DELETE_ENTRIES");
  assert.equal(staffCanDelete, false);

  const staffCanViewProfit = await checkRolePermission("shop_demo", "STAFF", "VIEW_PROFIT");
  assert.equal(staffCanViewProfit, false);

  // STAFF can operate POS counter and create entries
  const staffCanPOS = await checkRolePermission("shop_demo", "STAFF", "OPERATE_POS");
  assert.equal(staffCanPOS, true);

  const staffCanCreate = await checkRolePermission("shop_demo", "STAFF", "CREATE_ENTRIES");
  assert.equal(staffCanCreate, true);

  // ACCOUNTANT can view profit and export data, but cannot operate POS
  const acctCanViewProfit = await checkRolePermission("shop_demo", "ACCOUNTANT", "VIEW_PROFIT");
  assert.equal(acctCanViewProfit, true);

  const acctCanPOS = await checkRolePermission("shop_demo", "ACCOUNTANT", "OPERATE_POS");
  assert.equal(acctCanPOS, false);

  // CUSTOMER can view own ledger and confirm entries, cannot create shop entries
  const custCanViewLedger = await checkRolePermission("shop_demo", "CUSTOMER", "VIEW_OWN_LEDGER");
  assert.equal(custCanViewLedger, true);

  const custCanCreateEntries = await checkRolePermission("shop_demo", "CUSTOMER", "CREATE_ENTRIES");
  assert.equal(custCanCreateEntries, false);
});
