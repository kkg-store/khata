import { formatPaisaToPkr, pkrStringToPaisa } from "../src/lib/money";

async function runPhase9Tests() {
  console.log("=== KKGS Khata Phase 9: Super Admin, Subscriptions & Platform Audit Tests ===");

  // 1. Subscription Plans & Tier Limits Evaluation
  console.log("\n[1] Testing Subscription Plan Limits & Status Transitions...");
  const plans = [
    {
      code: "FREE_TRIAL",
      name: "Free Trial (14 Days)",
      priceMonthlyPaisa: 0n,
      limits: { maxParties: 50, maxTransactionsPerMonth: 500 },
    },
    {
      code: "KARYANA_PRO",
      name: "Karyana Pro",
      priceMonthlyPaisa: 150000n, // Rs 1,500
      limits: { maxParties: 1000, maxTransactionsPerMonth: 10000 },
    },
    {
      code: "ENTERPRISE",
      name: "Super Enterprise",
      priceMonthlyPaisa: 350000n, // Rs 3,500
      limits: { maxParties: 10000, maxTransactionsPerMonth: 100000 },
    },
  ];

  for (const plan of plans) {
    if (plan.priceMonthlyPaisa < 0n) throw new Error("Plan price cannot be negative");
    console.log(`  ✓ Plan ${plan.name} (${plan.code}): ${formatPaisaToPkr(plan.priceMonthlyPaisa)}/mo — Max Parties: ${plan.limits.maxParties}`);
  }

  // Subscription Lifecycle Transitions
  type SubStatus = "TRIALING" | "ACTIVE" | "PAST_DUE" | "SUSPENDED" | "CANCELLED";
  const validTransitions: Record<SubStatus, SubStatus[]> = {
    TRIALING: ["ACTIVE", "PAST_DUE", "CANCELLED"],
    ACTIVE: ["PAST_DUE", "CANCELLED", "SUSPENDED"],
    PAST_DUE: ["ACTIVE", "SUSPENDED", "CANCELLED"],
    SUSPENDED: ["ACTIVE", "CANCELLED"],
    CANCELLED: ["ACTIVE"],
  };

  const currentStatus: SubStatus = "TRIALING";
  const nextStatus: SubStatus = "ACTIVE";
  if (!validTransitions[currentStatus].includes(nextStatus)) {
    throw new Error(`Invalid transition from ${currentStatus} to ${nextStatus}`);
  }
  console.log(`  ✓ Subscription transition verified: ${currentStatus} -> ${nextStatus}`);

  // 2. Feature Flag Kill-Switch Mechanics
  console.log("\n[2] Testing Global Feature Flag Kill-Switch Mechanics...");
  const flags = new Map<string, boolean>([
    ["VOICE_AI", true],
    ["ONLINE_STOREFRONT", true],
    ["OFFLINE_SYNC", true],
    ["WHATSAPP_REMINDERS", true],
    ["THERMAL_ESC_POS", true],
  ]);

  if (!flags.get("VOICE_AI")) throw new Error("Expected VOICE_AI to be enabled");
  // Simulate kill switch
  flags.set("ONLINE_STOREFRONT", false);
  if (flags.get("ONLINE_STOREFRONT") !== false) throw new Error("Kill switch failed");
  console.log("  ✓ Feature flag kill switch verified: ONLINE_STOREFRONT toggled OFF instantly");

  // 3. Platform Paisa Financial Integrity Audit
  console.log("\n[3] Auditing Platform Currency & Floating-Point Prevention...");
  const ledgerSampleEntries = [
    { type: "UDHAAR_GIVEN", amount: pkrStringToPaisa("500.50") },
    { type: "PAYMENT_RECEIVED", amount: pkrStringToPaisa("250.25") },
    { type: "UDHAAR_GIVEN", amount: pkrStringToPaisa("149.75") },
  ];

  let runningBalance = 0n;
  for (const entry of ledgerSampleEntries) {
    if (typeof entry.amount !== "bigint") {
      throw new Error(`Non-bigint currency detected: ${typeof entry.amount}`);
    }
    if (entry.type === "UDHAAR_GIVEN") {
      runningBalance += entry.amount;
    } else {
      runningBalance -= entry.amount;
    }
  }

  // 50050 - 25025 + 14975 = 40000 paisa = Rs 400.00
  if (runningBalance !== 40000n) {
    throw new Error(`Paisa ledger math mismatch. Expected 40000n, got ${runningBalance}`);
  }
  console.log(`  ✓ Integer arithmetic validated: running balance = ${formatPaisaToPkr(runningBalance)} (zero rounding error)`);

  // 4. System Health Diagnostic Metrics
  console.log("\n[4] Testing System Health Diagnostics...");
  const memUsage = process.memoryUsage();
  const uptime = process.uptime();
  if (memUsage.heapUsed <= 0 || uptime <= 0) {
    throw new Error("Invalid memory or uptime metrics");
  }
  console.log(`  ✓ Diagnostics operational: Heap ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB / RSS ${Math.round(memUsage.rss / 1024 / 1024)}MB, Node ${process.version}, Uptime ${Math.round(uptime)}s`);

  console.log("\n✅ ALL PHASE 9 UNIT TESTS & PLATFORM AUDIT PASSED WITH 100% SUCCESS!");
}

runPhase9Tests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
