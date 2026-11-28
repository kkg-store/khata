import { strict as assert } from "node:assert";
import {
  computePhysicalCashPaisa,
  evaluateCashMismatch,
  DenominationCountMap,
} from "../src/lib/cashbook/denominations";
import {
  computePosCartTotals,
  computeChangePaisa,
  CartLineItem,
} from "../src/lib/pos/cart-math";
import { computeLineTotalPaisa } from "../src/lib/money";
import { buildAgeingReport } from "../src/lib/reports/ageing";
import { calculateShopZakat } from "../src/lib/reports/zakat";
import { generateCsv } from "../src/lib/reports/csv-export";
import { ItemUnit, RiskLevel } from "../src/generated/prisma/enums";

console.log("=== RUNNING PHASE 3 UNIT TESTS ===");

// 1. Test Denomination Calculations (Pakistani Notes)
console.log("1. Testing Denomination Math...");
const counts: DenominationCountMap = {
  "5000": 2, // 10,000
  "1000": 5, // 5,000
  "500": 4,  // 2,000
  "100": 10, // 1,000
  "50": 10,  // 500
  "20": 10,  // 200
  "10": 10,  // 100
  "coins": 50, // 50
};
// Total PKR = 18,850 => Paisa = 1,885,000
const denomTotalPaisa = computePhysicalCashPaisa(counts);
assert.equal(denomTotalPaisa, 1885000n, "Denomination total must match exact sum in paisa");

const systemExpectedPaisa = 1880000n; // 18,800 PKR
const discrepancy = evaluateCashMismatch(systemExpectedPaisa, denomTotalPaisa);
assert.equal(discrepancy.differencePaisa, 5000n, "Discrepancy should be +50 PKR (surplus)");
assert.equal(discrepancy.status, "SURPLUS");
assert.equal(discrepancy.isMismatch, true);
console.log("✓ Denomination calculations passed.");

// 2. Test POS Cart Math (Weight, liquids, discounts, and debt)
console.log("2. Testing POS Cart Math...");
const cart: CartLineItem[] = [
  // 1.5 kg Rice at PKR 340 / kg => 1500 milli * 34000 paisa / 1000 = 51000 paisa (PKR 510)
  {
    name: "Basmati Rice",
    quantityMilli: 1500,
    unit: ItemUnit.KG,
    ratePaisa: 34000n,
  },
  // 3 packs of Biscuits at PKR 50 each => 3000 milli * 5000 paisa / 1000 = 15000 paisa (PKR 150)
  {
    name: "Biscuits",
    quantityMilli: 3000,
    unit: ItemUnit.PIECE,
    ratePaisa: 5000n,
  },
];

const riceLine = computeLineTotalPaisa(cart[0].quantityMilli, cart[0].ratePaisa);
assert.equal(riceLine, 51000n, "1.5kg at 340/kg must be 51,000 paisa (PKR 510)");

const cartTotals = computePosCartTotals(
  cart,
  5000n // PKR 50 discount (5000 paisa)
);

// Subtotal = 51000 + 15000 = 66000 paisa (PKR 660)
assert.equal(cartTotals.subtotalPaisa, 66000n);
// Discount = 5000 paisa (PKR 50)
assert.equal(cartTotals.discountPaisa, 5000n);
// Total = 61000 paisa (PKR 610)
assert.equal(cartTotals.totalPaisa, 61000n);

const changeAndDebt = computeChangePaisa(
  cartTotals.totalPaisa,
  50000n // Customer tenders PKR 500 (50000 paisa)
);
// Remaining debt = 11000 paisa (PKR 110)
assert.equal(changeAndDebt.remainingDebtPaisa, 11000n);
assert.equal(changeAndDebt.changePaisa, 0n);
console.log("✓ POS cart math passed.");

// 3. Test Debt Ageing Matrix & WhatsApp Links
console.log("3. Testing Debt Ageing Matrix...");
const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

const testParties = [
  {
    id: "p1",
    name: "Ahmed Ali",
    urduName: "احمد علی",
    khataNumber: "101",
    phone: "03001234567",
    whatsappPhone: "03001234567",
    balancePaisa: 500000n, // PKR 5,000
    oldestUnpaidDate: daysAgo(15), // 15 days => 0-30 bucket
    createdAt: daysAgo(100),
    riskLevel: RiskLevel.LOW,
  },
  {
    id: "p2",
    name: "Bilal Khan",
    urduName: "بلال خان",
    khataNumber: "102",
    phone: "03129876543",
    whatsappPhone: "03129876543",
    balancePaisa: 1200000n, // PKR 12,000
    oldestUnpaidDate: daysAgo(45), // 45 days => 31-60 bucket
    createdAt: daysAgo(200),
    riskLevel: RiskLevel.NORMAL,
  },
  {
    id: "p3",
    name: "Chaudhry Tariq",
    urduName: "چوہدری طارق",
    khataNumber: "103",
    phone: "03335554433",
    whatsappPhone: "03335554433",
    balancePaisa: 3000000n, // PKR 30,000
    oldestUnpaidDate: daysAgo(75), // 75 days => 61-90 bucket
    createdAt: daysAgo(300),
    riskLevel: RiskLevel.HIGH,
  },
  {
    id: "p4",
    name: "Zafar Iqbal",
    urduName: "ظفر اقبال",
    khataNumber: "104",
    phone: "03451112233",
    whatsappPhone: "03451112233",
    balancePaisa: 8000000n, // PKR 80,000
    oldestUnpaidDate: daysAgo(110), // 110 days => 90+ bucket
    createdAt: daysAgo(400),
    riskLevel: RiskLevel.BLOCKED,
  },
];

const ageingReport = buildAgeingReport({
  parties: testParties,
  shopName: "Kamran Karyana",
});

assert.equal(ageingReport.summary.grandTotalReceivablePaisa, 12700000n);
assert.equal(ageingReport.summary.total0_30Paisa, 500000n);
assert.equal(ageingReport.summary.total31_60Paisa, 1200000n);
assert.equal(ageingReport.summary.total61_90Paisa, 3000000n);
assert.equal(ageingReport.summary.total90PlusPaisa, 8000000n);

// Parties sorted descending by days: p4 (110d), p3 (75d), p2 (45d), p1 (15d)
assert.equal(ageingReport.parties[0].id, "p4");
assert.equal(ageingReport.parties[0].bucket, "90_PLUS");
assert.equal(ageingReport.parties[1].id, "p3");
assert.equal(ageingReport.parties[1].bucket, "61_90");
assert.equal(ageingReport.parties[2].id, "p2");
assert.equal(ageingReport.parties[2].bucket, "31_60");
assert.equal(ageingReport.parties[3].id, "p1");
assert.equal(ageingReport.parties[3].bucket, "0_30");

// Check WhatsApp reminder URL is populated
assert.ok(ageingReport.parties[3].whatsappReminderUrl?.includes("https://wa.me/923001234567"));
console.log("✓ Debt Ageing Matrix passed.");

// 4. Test Islamic Zakat Calculation (2.5%)
console.log("4. Testing Islamic Zakat Calculation...");
const zakatResult = calculateShopZakat({
  cashInWalletsPaisa: 50000000n,      // PKR 500,000 in cash & bank
  recoverableReceivablesPaisa: 30000000n, // PKR 300,000 recoverable from good customers
  shortTermPayablesPaisa: 20000000n,  // PKR 200,000 owed to suppliers
});

// Net Zakatable = 500k + 300k - 200k = PKR 600,000 => 60,000,000 paisa
assert.equal(zakatResult.netZakatablePaisa, 60000000n);
// 2.5% of 60,000,000 = 60,000,000 * 25 / 1000 = 1,500,000 paisa (PKR 15,000)
assert.equal(zakatResult.zakatDuePaisa, 1500000n);
console.log("✓ Islamic Zakat math passed.");

// 5. Test CSV Formula Injection Sanitization
console.log("5. Testing CSV Export & Formula Protection...");
const csv = generateCsv(
  ["Date", "Customer", "Amount"],
  [
    ["2026-11-27", "Safe Customer", "1000.00"],
    ["2026-11-27", "=CMD|' /C calc'!A0", "500.00"], // CSV injection attempt
    ["2026-11-27", "+cmd|' /C calc'!A0", "300.00"], // CSV injection attempt
  ]
);

// Should prepend single quote to prevent spreadsheet execution
assert.ok(csv.includes("Safe Customer"));
assert.ok(csv.includes("'=CMD|' /C calc'!A0") || csv.includes("\"'=CMD|' /C calc'!A0\""));
console.log("✓ CSV formula injection protection passed.");

console.log("\n ALL PHASE 3 UNIT TESTS COMPLETED SUCCESSFULLY!");
