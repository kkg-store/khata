import { strict as assert } from "node:assert";
import { formatPaisa, pkrStringToPaisa } from "../src/lib/money";

console.log("=== RUNNING PHASE 4 UNIT TESTS ===");

// 1. Phone number sanitization and matching logic
console.log("1. Testing Customer Phone Sanitization...");
const sanitizePhone = (raw: string) => raw.replace(/\D/g, "");
const normalizePakistaniPhone = (phone: string) => {
  const digits = sanitizePhone(phone);
  if (digits.startsWith("0")) return "92" + digits.slice(1);
  if (digits.startsWith("92")) return digits;
  return digits;
};

assert.equal(sanitizePhone("+92 300 1234567"), "923001234567");
assert.equal(normalizePakistaniPhone("0300-1234567"), "923001234567");
assert.equal(normalizePakistaniPhone("+92 312 9876543"), "923129876543");
console.log("✓ Phone sanitization passed.");

// 2. Dispute State Machine Validation
console.log("2. Testing Transaction Dispute Transitions...");
interface MockTx {
  id: string;
  disputed: boolean;
  disputeReason: string | null;
  disputeStatus: "NONE" | "PENDING" | "RESOLVED" | "REJECTED";
  verifiedAt: Date | null;
}

const tx: MockTx = {
  id: "tx-1",
  disputed: false,
  disputeReason: null,
  disputeStatus: "NONE",
  verifiedAt: null,
};

// Customer confirms transaction
const confirmTx = (t: MockTx): MockTx => {
  if (t.disputed) throw new Error("Cannot confirm a disputed transaction");
  return { ...t, verifiedAt: new Date() };
};

const confirmed = confirmTx(tx);
assert.ok(confirmed.verifiedAt !== null, "Confirmed tx must have verifiedAt");

// Customer raises dispute
const raiseDispute = (t: MockTx, reason: string): MockTx => {
  return {
    ...t,
    disputed: true,
    disputeReason: reason,
    disputeStatus: "PENDING",
    verifiedAt: null,
  };
};

const disputed = raiseDispute(tx, "Rate difference");
assert.equal(disputed.disputed, true);
assert.equal(disputed.disputeStatus, "PENDING");
assert.equal(disputed.disputeReason, "Rate difference");

// Shopkeeper resolves dispute
const resolveDispute = (t: MockTx, status: "RESOLVED" | "REJECTED"): MockTx => {
  return {
    ...t,
    disputed: status === "RESOLVED" ? false : t.disputed,
    disputeStatus: status,
  };
};

const resolved = resolveDispute(disputed, "RESOLVED");
assert.equal(resolved.disputed, false);
assert.equal(resolved.disputeStatus, "RESOLVED");
console.log("✓ Dispute state transitions passed.");

// 3. Customer Payment Submission & Paisa Conversion
console.log("3. Testing Customer Payment Submission Math...");
const tenderPkr = "1250.50";
const amountPaisa = pkrStringToPaisa(tenderPkr);
assert.equal(amountPaisa, 125050n, "PKR 1250.50 must convert exactly to 125,050 paisa");

const partyBalancePaisa = 500000n; // PKR 5,000 due
const newBalancePaisa = partyBalancePaisa - amountPaisa;
assert.equal(newBalancePaisa, 374950n, "New balance must be exactly 374,950 paisa (PKR 3,749.50)");
assert.equal(formatPaisa(newBalancePaisa), "Rs 3,749.50");
console.log("✓ Payment submission math passed.");

// 4. Statement Running Balance Continuity
console.log("4. Testing Customer Statement Ledger Continuity...");
interface LedgerEntry {
  type: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED";
  amountPaisa: bigint;
}

const entries: LedgerEntry[] = [
  { type: "UDHAAR_GIVEN", amountPaisa: 100000n }, // +1000 PKR (Balance: 1000)
  { type: "UDHAAR_GIVEN", amountPaisa: 50000n },  // +500 PKR  (Balance: 1500)
  { type: "PAYMENT_RECEIVED", amountPaisa: 80000n }, // -800 PKR (Balance: 700)
  { type: "PAYMENT_RECEIVED", amountPaisa: 100000n }, // -1000 PKR (Balance: -300 Advance)
];

let runningBal = 0n;
const statementRows = entries.map((e) => {
  if (e.type === "UDHAAR_GIVEN") {
    runningBal += e.amountPaisa;
  } else {
    runningBal -= e.amountPaisa;
  }
  return {
    ...e,
    runningBalPaisa: runningBal,
    formatted: formatPaisa(runningBal < 0n ? -runningBal : runningBal),
    isAdvance: runningBal < 0n,
  };
});

assert.equal(statementRows[0].runningBalPaisa, 100000n);
assert.equal(statementRows[1].runningBalPaisa, 150000n);
assert.equal(statementRows[2].runningBalPaisa, 70000n);
assert.equal(statementRows[3].runningBalPaisa, -30000n);
assert.equal(statementRows[3].isAdvance, true);
assert.equal(statementRows[3].formatted, "Rs 300");
console.log("✓ Statement ledger continuity passed.");

console.log("\n ALL PHASE 4 UNIT TESTS COMPLETED SUCCESSFULLY!");
