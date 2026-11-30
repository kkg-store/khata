import * as fs from "fs";
import * as path from "path";

interface CheckResult {
  valid: boolean;
  totalNamespaces: number;
  totalKeysEn: number;
  totalKeysUr: number;
  missingInUr: string[];
  missingInEn: string[];
  missingRequiredNamespaces: string[];
}

const REQUIRED_NAMESPACES = [
  "nav",
  "action",
  "actions",
  "label",
  "labels",
  "auth",
  "home",
  "khata",
  "customerProfile",
  "quickEntry",
  "pos",
  "orders",
  "inventory",
  "stock",
  "cashbook",
  "transactions",
  "receipts",
  "reminders",
  "reports",
  "staff",
  "storefront",
  "settings",
  "backup",
  "security",
  "activity",
  "help",
  "customer",
  "customerPortal",
  "admin",
  "empty",
  "emptyStates",
  "error",
  "errors",
  "toasts",
  "dialogs",
  "landing",
];

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  let keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullPath = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      keys = keys.concat(flattenKeys(value as Record<string, unknown>, fullPath));
    } else {
      keys.push(fullPath);
    }
  }
  return keys;
}

export function checkI18nParity(
  enPath: string,
  urPath: string
): CheckResult {
  if (!fs.existsSync(enPath)) {
    throw new Error(`English dictionary not found at ${enPath}`);
  }
  if (!fs.existsSync(urPath)) {
    throw new Error(`Urdu dictionary not found at ${urPath}`);
  }

  const en = JSON.parse(fs.readFileSync(enPath, "utf8"));
  const ur = JSON.parse(fs.readFileSync(urPath, "utf8"));

  const enNamespaces = Object.keys(en);
  const urNamespaces = Object.keys(ur);

  const missingRequired = REQUIRED_NAMESPACES.filter(
    (ns) => !enNamespaces.includes(ns) || !urNamespaces.includes(ns)
  );

  const enFlat = flattenKeys(en);
  const urFlat = flattenKeys(ur);

  const enKeySet = new Set(enFlat);
  const urKeySet = new Set(urFlat);

  const missingInUr = enFlat.filter((k) => !urKeySet.has(k));
  const missingInEn = urFlat.filter((k) => !enKeySet.has(k));

  const valid =
    missingInUr.length === 0 &&
    missingInEn.length === 0 &&
    missingRequired.length === 0;

  return {
    valid,
    totalNamespaces: enNamespaces.length,
    totalKeysEn: enFlat.length,
    totalKeysUr: urFlat.length,
    missingInUr,
    missingInEn,
    missingRequiredNamespaces: missingRequired,
  };
}

function run() {
  console.log("=== KKGS Khata i18n Key Parity Check ===");

  const targets = [
    {
      label: "src/lib/i18n/dictionaries",
      en: path.resolve(process.cwd(), "src/lib/i18n/dictionaries/en.json"),
      ur: path.resolve(process.cwd(), "src/lib/i18n/dictionaries/ur.json"),
    },
    {
      label: "packages/tokens/i18n",
      en: path.resolve(process.cwd(), "packages/tokens/i18n/en.json"),
      ur: path.resolve(process.cwd(), "packages/tokens/i18n/ur.json"),
    },
  ];

  let allValid = true;

  for (const target of targets) {
    console.log(`\nChecking target: ${target.label}`);
    try {
      const res = checkI18nParity(target.en, target.ur);
      console.log(`  Namespaces verified: ${res.totalNamespaces}`);
      console.log(`  Keys in EN: ${res.totalKeysEn}`);
      console.log(`  Keys in UR: ${res.totalKeysUr}`);

      if (res.missingRequiredNamespaces.length > 0) {
        console.error(
          `  [ERROR] Missing required namespaces: ${res.missingRequiredNamespaces.join(", ")}`
        );
        allValid = false;
      }

      if (res.missingInUr.length > 0) {
        console.error(
          `  [ERROR] Keys present in EN but missing in UR (${res.missingInUr.length}):`
        );
        res.missingInUr.forEach((k) => console.error(`    - ${k}`));
        allValid = false;
      }

      if (res.missingInEn.length > 0) {
        console.error(
          `  [ERROR] Keys present in UR but missing in EN (${res.missingInEn.length}):`
        );
        res.missingInEn.forEach((k) => console.error(`    - ${k}`));
        allValid = false;
      }

      if (res.valid) {
        console.log(`  [PASS] 100% key parity between en.json and ur.json.`);
      }
    } catch (err: unknown) {
      console.error(`  [FAILED] ${(err as Error).message}`);
      allValid = false;
    }
  }

  if (!allValid) {
    console.error("\n[FAIL] i18n key parity check failed.");
    process.exit(1);
  } else {
    console.log("\n[SUCCESS] All dictionaries have 100% key parity.");
    process.exit(0);
  }
}

if (require.main === module) {
  run();
}
