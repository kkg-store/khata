const fs = require('fs');
const path = require('path');

const en = JSON.parse(fs.readFileSync('src/lib/i18n/dictionaries/en.json', 'utf8'));
const ur = JSON.parse(fs.readFileSync('src/lib/i18n/dictionaries/ur.json', 'utf8'));

fs.mkdirSync('docs/reports', { recursive: true });

let md = `# KKGS Khata — Urdu Translation Copy Deck & Native Review Registry
**Document ID:** \`REPORT-I18N-URDU-REVIEW\`  
**Status:** Ready for Native Speaker Review  
**Author:** \`i18n-copy\` agent  
**Standard Followed:** MASTER.md section 4 (Voice, Tone and Copy Deck) & CONTRACT-007-I18N-KEYS

---

## 1. Executive Summary & Voice Principles

All Urdu translations adhere strictly to the KKGS Khata voice guidelines:
1. **Calm, respectful, and authoritative tone**: Avoids high-pressure financial language, shaming, or accusatory words.
2. **Traditional vernacular maintained**: Customary terms recognized by Pakistani kirana shopkeepers and customers are preserved:
   - "لینا ہے" (Lena hai / Receivable)
   - "دینا ہے" (Dena hai / Payable)
   - "ادھار دیا" (Udhaar diya / Credit extended)
   - "پیسے ملے" (Paise mile / Cash received)
   - "روزنامچہ" (Roznamcha / Cashbook)
   - "کھاتہ" (Khata / Ledger account)
   - "بے باق" (Be-baaq / Fully settled balance)
3. **Verb-first button labels**: All action buttons lead with verbs (e.g. "محفوظ کریں", "رسید بھیجیں", "تصدیق کریں").
4. **Zero emojis**: In compliance with Rule #1, emojis are strictly omitted from all text, prompts, toasts, and receipts.
5. **Polite escalation in reminders**: Reminder templates transition gently from courteous notifications to formal business calls without threats or humiliation.

---

## 2. Review Table Grouped by Page and Namespace

`;

const namespaces = [
  { key: "nav", title: "Navigation (`nav`)" },
  { key: "action", title: "Universal Actions (`action` / `actions`)" },
  { key: "label", title: "Universal Form Labels & Financial Descriptors (`label` / `labels`)" },
  { key: "auth", title: "Authentication, Sign-in, Sign-up & OTP (`auth`)" },
  { key: "home", title: "Owner Dashboard & Quick Actions (`home`)" },
  { key: "khata", title: "Khata Directory & Bulk Actions (`khata`)" },
  { key: "customerProfile", title: "Customer Profile & Debt Write-off (`customerProfile`)" },
  { key: "quickEntry", title: "Quick Entry Sheet & Balance Preview (`quickEntry`)" },
  { key: "pos", title: "Counter POS & Cash Tendered (`pos`)" },
  { key: "orders", title: "Orders Management & Kanban Columns (`orders`)" },
  { key: "inventory", title: "Stock & Inventory Management (`inventory` / `stock`)" },
  { key: "cashbook", title: "Cashbook & Day-end Closing (`cashbook`)" },
  { key: "transactions", title: "Transactions Ledger Table (`transactions`)" },
  { key: "receipts", title: "Thermal Slips & Delivery Receipts (`receipts`)" },
  { key: "reminders", title: "Payment Reminders & Automation Stages (`reminders`)" },
  { key: "reports", title: "Financial Reports & Ageing Buckets (`reports`)" },
  { key: "staff", title: "Staff Roles & Attendance (`staff`)" },
  { key: "storefront", title: "Online Storefront & QR Posters (`storefront`)" },
  { key: "settings", title: "Store & Application Settings (`settings`)" },
  { key: "backup", title: "Data Backup & Disaster Recovery (`backup`)" },
  { key: "security", title: "Account Security, 2FA & Privacy Mode (`security`)" },
  { key: "activity", title: "Activity Timeline & Hash Chain Audit (`activity`)" },
  { key: "help", title: "Help Center & Tutorials (`help`)" },
  { key: "customer", title: "Customer Portal `/me` (`customer` / `customerPortal`)" },
  { key: "admin", title: "Super Admin Platform Controls (`admin`)" },
  { key: "empty", title: "Pixel Art Empty State Microcopy (`empty` / `emptyStates`)" },
  { key: "error", title: "ASCII Error Pages & Network Fallbacks (`error` / `errors`)" },
  { key: "toasts", title: "Toast Notifications & Feedback (`toasts`)" },
  { key: "dialogs", title: "Confirmation Modals & Dangerous Actions (`dialogs`)" },
  { key: "landing", title: "Public Marketing Site & APK Hub (`landing`)" },
];

for (const ns of namespaces) {
  md += `### 2.${namespaces.indexOf(ns) + 1} ${ns.title}\n\n`;
  md += `| Translation Key | English Text | Urdu Translation | Reviewer Status |\n`;
  md += `|---|---|---|---|\n`;

  const enObj = en[ns.key] || {};
  const urObj = ur[ns.key] || {};

  for (const [k, enVal] of Object.entries(enObj)) {
    const urVal = urObj[k] || "";
    const cleanEn = String(enVal).replace(/\|/g, '\\|');
    const cleanUr = String(urVal).replace(/\|/g, '\\|');
    md += `| \`${ns.key}.${k}\` | ${cleanEn} | ${cleanUr} | Pending Native Review |\n`;
  }
  md += `\n`;
}

md += `---

## 3. Native Speaker Sign-off Protocol

When conducting the native Urdu review, please verify:
1. **Pronunciation & Terminology**: Ensure all terms reflect standard Pakistani Punjabi-Urdu commercial vernacular (e.g. "روزنامچہ", "کھاتہ", "لینا ہے", "دینا ہے").
2. **Grammar & Verb Conjugations**: Verify gender neutrality and polite second-person imperatives (e.g., "کریں", "فرمائیں").
3. **Nastaliq & Naskh Shaping**: Confirm no disconnected ligatures or broken typography when rendered inside UI buttons and headers.
`;

fs.writeFileSync('docs/reports/urdu-review.md', md, 'utf8');
console.log('Successfully generated docs/reports/urdu-review.md');
