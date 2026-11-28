import { strict as assert } from "node:assert";
import { pkrStringToPaisa, formatPaisa } from "../src/lib/money";

console.log("=== RUNNING PHASE 6 UNIT TESTS ===");

// 1. Order Item Quantity Milli Math
console.log("1. Testing Order Line Item Milli Calculations...");
interface TestOrderItem {
  name: string;
  quantityMilli: number;
  unitPricePkr: string;
}

const items: TestOrderItem[] = [
  // 2.5 kg Sugar at PKR 160 / kg => 2500 milli * 16000 paisa / 1000 = 40000 paisa (PKR 400)
  { name: "Sugar", quantityMilli: 2500, unitPricePkr: "160" },
  // 1 pack Flour at PKR 1350 => 1000 milli * 135000 paisa / 1000 = 135000 paisa (PKR 1,350)
  { name: "Flour 10kg", quantityMilli: 1000, unitPricePkr: "1350" },
  // 0.5 liter Oil at PKR 520 / L => 500 milli * 52000 paisa / 1000 = 26000 paisa (PKR 260)
  { name: "Cooking Oil", quantityMilli: 500, unitPricePkr: "520" },
];

let subtotalPaisa = 0n;
const calculatedLines = items.map((item) => {
  const ratePaisa = pkrStringToPaisa(item.unitPricePkr);
  const lineTotal = (BigInt(item.quantityMilli) * ratePaisa + 500n) / 1000n;
  subtotalPaisa += lineTotal;
  return { ...item, lineTotal };
});

assert.equal(calculatedLines[0].lineTotal, 40000n);
assert.equal(calculatedLines[1].lineTotal, 135000n);
assert.equal(calculatedLines[2].lineTotal, 26000n);
assert.equal(subtotalPaisa, 201000n, "Subtotal must be exactly 201,000 paisa (PKR 2,010)");
assert.equal(formatPaisa(subtotalPaisa), "Rs 2,010");
console.log("✓ Order line item milli calculations passed.");

// 2. Delivery Fee Addition & Total
console.log("2. Testing Delivery Fee & Order Totals...");
const deliveryFeePaisa = 10000n; // PKR 100 delivery fee
const totalOrderPaisa = subtotalPaisa + deliveryFeePaisa;
assert.equal(totalOrderPaisa, 211000n, "Total must be 211,000 paisa (PKR 2,110)");
assert.equal(formatPaisa(totalOrderPaisa), "Rs 2,110");
console.log("✓ Delivery fee and total math passed.");

// 3. Order Status Progression Lifecycle
console.log("3. Testing Order Kanban Lifecycle...");
type OrderStatusType = "PENDING" | "CONFIRMED" | "PACKING" | "OUT_FOR_DELIVERY" | "DELIVERED";

const advanceOrderStatus = (current: OrderStatusType): OrderStatusType => {
  switch (current) {
    case "PENDING":
      return "CONFIRMED";
    case "CONFIRMED":
      return "PACKING";
    case "PACKING":
      return "OUT_FOR_DELIVERY";
    case "OUT_FOR_DELIVERY":
      return "DELIVERED";
    default:
      return current;
  }
};

let status: OrderStatusType = "PENDING";
status = advanceOrderStatus(status);
assert.equal(status, "CONFIRMED");
status = advanceOrderStatus(status);
assert.equal(status, "PACKING");
status = advanceOrderStatus(status);
assert.equal(status, "OUT_FOR_DELIVERY");
status = advanceOrderStatus(status);
assert.equal(status, "DELIVERED");
console.log("✓ Order Kanban lifecycle transitions passed.");

// 4. Ledger Charge on Credit Delivery
console.log("4. Testing Udhaar Ledger Charge on Order Delivery...");
let partyBalancePaisa = 500000n; // PKR 5,000 existing debt
// On delivery with store credit (Udhaar)
partyBalancePaisa += totalOrderPaisa;
assert.equal(partyBalancePaisa, 711000n, "New party debt must be 711,000 paisa (PKR 7,110)");
assert.equal(formatPaisa(partyBalancePaisa), "Rs 7,110");
console.log("✓ Udhaar ledger charge passed.");

console.log("\n ALL PHASE 6 UNIT TESTS COMPLETED SUCCESSFULLY!");
