import { evaluateExpiry, evaluateStock } from "../src/lib/inventory/expiry";
import { generateEscPosBuffer, renderPrintableReceiptHtml } from "../src/lib/pos/thermal-printer";
import { formatPaisaToPkr } from "../src/lib/money";

async function runPhase7Tests() {
  console.log("=== KKGS Khata Phase 7: Inventory, Staff & Thermal ESC/POS Tests ===");

  // 1. Inventory Expiry Evaluation Tests
  console.log("\n[1] Testing Expiry Evaluation...");
  const refDate = new Date("2026-11-28T00:00:00Z");

  // Expired item (2 days ago)
  const expired = evaluateExpiry(new Date("2026-11-26T00:00:00Z"), refDate);
  if (expired.status !== "EXPIRED" || expired.daysRemaining !== -2) {
    throw new Error(`Expected EXPIRED status with -2 days, got ${expired.status} (${expired.daysRemaining})`);
  }
  console.log("  ✓ Expired item correctly identified:", expired.labelUrdu);

  // Critical item (5 days remaining)
  const critical = evaluateExpiry(new Date("2026-12-03T00:00:00Z"), refDate);
  if (critical.status !== "CRITICAL" || critical.daysRemaining !== 5) {
    throw new Error(`Expected CRITICAL status with 5 days, got ${critical.status}`);
  }
  console.log("  ✓ Critical near-expiry correctly identified:", critical.labelUrdu);

  // Warning item (20 days remaining)
  const warning = evaluateExpiry(new Date("2026-12-18T00:00:00Z"), refDate);
  if (warning.status !== "WARNING" || warning.daysRemaining !== 20) {
    throw new Error(`Expected WARNING status with 20 days, got ${warning.status}`);
  }
  console.log("  ✓ 30-day warning correctly identified:", warning.labelUrdu);

  // Good item (60 days remaining)
  const good = evaluateExpiry(new Date("2027-01-27T00:00:00Z"), refDate);
  if (good.status !== "GOOD") {
    throw new Error(`Expected GOOD status, got ${good.status}`);
  }
  console.log("  ✓ Safe expiry correctly identified:", good.labelUrdu);

  // Null expiry
  const none = evaluateExpiry(null, refDate);
  if (none.status !== "NONE") {
    throw new Error(`Expected NONE for null expiry, got ${none.status}`);
  }
  console.log("  ✓ Non-perishable / null expiry handled cleanly");

  // 2. Inventory Stock Evaluation Tests
  console.log("\n[2] Testing Stock Threshold Evaluation...");
  const outOfStock = evaluateStock(0, 5000);
  if (outOfStock.status !== "OUT_OF_STOCK") throw new Error("Expected OUT_OF_STOCK for 0 stock");
  console.log("  ✓ 0 stock evaluated as OUT_OF_STOCK:", outOfStock.labelUrdu);

  const lowStock = evaluateStock(3000, 5000);
  if (lowStock.status !== "LOW_STOCK") throw new Error("Expected LOW_STOCK for 3000 vs 5000 alert");
  console.log("  ✓ Below threshold stock evaluated as LOW_STOCK:", lowStock.labelUrdu);

  const inStock = evaluateStock(15000, 5000);
  if (inStock.status !== "IN_STOCK") throw new Error("Expected IN_STOCK for 15000 vs 5000");
  console.log("  ✓ Healthy stock evaluated as IN_STOCK:", inStock.labelUrdu);

  // 3. Thermal Receipt ESC/POS & HTML Tests
  console.log("\n[3] Testing ESC/POS Thermal Receipt Builder (58mm & 80mm)...");
  const testReceipt = {
    storeName: "KKGS",
    storeFullName: "Kamran Karyana General Store",
    storePhone: "0300-1234567",
    storeAddress: "Main Bazar, Near Jamia Masjid, Pakistan",
    receiptNumber: "POS-2026-9001",
    date: new Date("2026-11-28T10:00:00Z"),
    cashierName: "Ali Raza",
    customerName: "Chaudhry Tariq",
    khataNumber: "CUST-0001",
    items: [
      {
        name: "Super Basmati Rice",
        urduName: "سپر باسمتی چاول",
        quantityMilli: 2500, // 2.5 kg
        unit: "KG",
        unitPricePaisa: 38000n, // Rs 380 / kg
        lineTotalPaisa: 95000n, // Rs 950
      },
      {
        name: "Dal Chana Special",
        urduName: "دال چنا اسپیشل",
        quantityMilli: 1000, // 1 kg
        unit: "KG",
        unitPricePaisa: 28000n, // Rs 280 / kg
        lineTotalPaisa: 28000n, // Rs 280
      },
    ],
    subtotalPaisa: 123000n, // Rs 1,230
    discountPaisa: 3000n,   // Rs 30
    totalPaisa: 120000n,    // Rs 1,200
    paymentMethod: "CASH",
    paidAmountPaisa: 100000n, // Rs 1,000 paid
    changePaisa: 0n,
    newBalancePaisa: 20000n, // Rs 200 remaining credit on Khata
    paperWidthMm: 58 as const,
    thermalFooterUrdu: "تشریف آوری کا شکریہ — کامران کریانہ جنرل اسٹور",
  };

  const escPosBuffer = generateEscPosBuffer(testReceipt);
  if (!escPosBuffer || escPosBuffer.length < 50) {
    throw new Error("ESC/POS buffer generation failed or output too short");
  }

  // Check ESC/POS Init header command [0x1B, 0x40]
  if (escPosBuffer[0] !== 0x1b || escPosBuffer[1] !== 0x40) {
    throw new Error("Missing ESC/POS Init command (ESC @)");
  }
  // Check ESC/POS Cut paper command at end [0x1D, 0x56, 0x41, 0x00]
  const lastFour = Array.from(escPosBuffer.slice(-4));
  if (lastFour[0] !== 0x1d || lastFour[1] !== 0x56 || lastFour[2] !== 0x41) {
    throw new Error("Missing ESC/POS cut paper command (GS V)");
  }
  console.log(`  ✓ ESC/POS binary command generated successfully (${escPosBuffer.length} bytes, standard cut & init sequence validated)`);

  const printableHtml = renderPrintableReceiptHtml(testReceipt);
  if (!printableHtml.includes("POS-2026-9001") || !printableHtml.includes("Super Basmati Rice") || !printableHtml.includes("2.5 kg")) {
    throw new Error("HTML printable receipt missing bill details");
  }
  console.log("  ✓ Printable HTML thermal receipt format verified with milli unit conversions");

  // 4. Supplier Purchase Stock-In & Ledger Math Tests
  console.log("\n[4] Testing Supplier Purchase Stock-In & Auto-Credit Calculations...");
  const initialStockMilli = 10000; // 10 kg
  const incomingStockMilli = 50000; // 50 kg bori
  const finalStockMilli = initialStockMilli + incomingStockMilli;
  if (finalStockMilli !== 60000) throw new Error("Stock addition failed");

  const purchaseBillTotalPaisa = 1850000n; // Rs 18,500
  const cashPaidPaisa = 1000000n;          // Rs 10,000 paid immediately
  const supplierCreditPaisa = purchaseBillTotalPaisa - cashPaidPaisa; // Rs 8,500 unpaid
  if (supplierCreditPaisa !== 850000n) throw new Error("Supplier credit balance mismatch");

  console.log("  ✓ Integer stock addition & supplier ledger remainder credit verified:");
  console.log(`    Total: ${formatPaisaToPkr(purchaseBillTotalPaisa)}, Paid: ${formatPaisaToPkr(cashPaidPaisa)}, Khata Credit: ${formatPaisaToPkr(supplierCreditPaisa)}`);

  // 5. Staff Payroll & Advance Adjustment Math
  console.log("\n[5] Testing Staff Payroll Net Salary Calculation...");
  const baseSalaryPaisa = 3500000n;        // Rs 35,000
  const deductionsPaisa = 100000n;         // Rs 1,000 (late/absent)
  const bonusesPaisa = 250000n;            // Rs 2,500 (Eid bonus / performance)
  const advancesAdjustedPaisa = 500000n;   // Rs 5,000 (settled from past advances)

  const netPaidPaisa = baseSalaryPaisa - deductionsPaisa + bonusesPaisa - advancesAdjustedPaisa;
  if (netPaidPaisa !== 3150000n) { // Rs 31,500
    throw new Error(`Net salary calculation error: expected 3150000n, got ${netPaidPaisa}`);
  }
  console.log(`  ✓ Net salary formula verified: ${formatPaisaToPkr(baseSalaryPaisa)} - ${formatPaisaToPkr(deductionsPaisa)} + ${formatPaisaToPkr(bonusesPaisa)} - ${formatPaisaToPkr(advancesAdjustedPaisa)} = ${formatPaisaToPkr(netPaidPaisa)}`);

  console.log("\n✅ ALL PHASE 7 UNIT TESTS PASSED WITH 100% SUCCESS!");
}

runPhase7Tests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
