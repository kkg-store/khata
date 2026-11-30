# KKGS Khata — Internationalization (i18n) & Copy Deck Contract
**Contract ID:** `CONTRACT-007-I18N-KEYS`  
**Status:** Canonical  
**Applies to:** `i18n-copy`, `shell-engineer`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `admin-portal`, `landing`

---

## 1. Localization Philosophy & Voice Standards

1. **Zero Hardcoded Text**: No user-facing text, button label, tooltip, table header, or error message may be written as a static string in JSX. Everything resolves via `useTranslations()` or server translation helpers.
2. **First-Class Urdu (RTL)**: Urdu is a primary design target, not a secondary translation. When Urdu is active, the layout flips direction (`dir="rtl"`), typography shifts to `Noto Nastaliq Urdu` (prose) or `Noto Naskh Arabic` (compact UI), and numbers format with Pakistani currency groupings (`en-PK`).
3. **Voice Guidelines**:
   - Short, calm, respectful, and authoritative.
   - Verb-first button labels ("محفوظ کریں" / "Save", "رسید بھیجیں" / "Send receipt").
   - Respectful financial tone: Avoid shaming language for debts; use standard vernacular: "لینا ہے" (Lena hai / Receivable) and "دینا ہے" (Dena hai / Payable).
   - No exclamation mark spam (maximum 1 on initial setup milestones).
   - **Zero Emojis**: Emojis are strictly banned in UI, emails, PDFs, and system logs.

---

## 2. Dictionaries & Namespace Taxonomy

Translations reside in `packages/tokens/i18n/` under two mirrored JSON trees:
- `packages/tokens/i18n/en.json`
- `packages/tokens/i18n/ur.json`

### 2.1 Standard Namespace Hierarchy

| Namespace | Scope | Example Keys |
|---|---|---|
| `nav` | Sidebar, TopBar, and Mobile Tab Bar navigation items | `nav.home`, `nav.khata`, `nav.pos`, `nav.cashbook` |
| `action` | Global verb buttons, menu triggers, and modals | `action.newEntry`, `action.save`, `action.delete`, `action.undo` |
| `label` | Universal financial and form field descriptors | `label.receivable`, `label.payable`, `label.balance`, `label.cash` |
| `auth` | Sign in, sign up, OTP verification, password reset | `auth.signInTitle`, `auth.otpInstruction`, `auth.resendTimer` |
| `home` | Owner dashboard metrics, quick actions, and alerts | `home.greeting`, `home.whoOwesYou`, `home.todaySummary` |
| `khata` | Customer directory, balance cards, and tabs | `khata.customerTitle`, `khata.trustScore`, `khata.addCustomer` |
| `quickEntry` | Quick entry sheet, template buttons, balance preview | `quickEntry.title`, `quickEntry.previewBalance`, `quickEntry.saved` |
| `pos` | Counter screen, item scanner, cart, payments | `pos.searchPlaceholder`, `pos.cashTendered`, `pos.changeDue` |
| `orders` | Kanban columns, order drawer, delivery dispatch | `orders.new`, `orders.packing`, `orders.outForDelivery`, `orders.delivered`|
| `inventory` | Stock list, bulk price update, low-stock warnings | `inventory.items`, `inventory.lowStockAlert`, `inventory.bulkUpdate` |
| `cashbook` | Daily cash in/out, account transfers, day-end closing| `cashbook.cashIn`, `cashbook.cashOut`, `cashbook.dayEndClose` |
| `transactions` | Ledger audit table, filters, CSV exports | `transactions.filterType`, `transactions.exportSuccess` |
| `receipts` | Thermal receipt slips, delivery logs, PDF actions | `receipts.slipTitle`, `receipts.supersededNotice`, `receipts.resend`|
| `reminders` | Automation rules, stages 1-4, quiet hours, queue | `reminders.queueToday`, `reminders.dryRunNotice`, `reminders.killSwitch`|
| `reports` | Ageing buckets, P&L, cash flow forecasting | `reports.ageing0to30`, `reports.recoveryRate`, `reports.profitLoss` |
| `staff` | Employee list, role permissions matrix, payroll | `staff.inviteStaff`, `staff.permissionMatrix`, `staff.payrollRun` |
| `storefront` | Online shop status, delivery slots, QR poster | `storefront.shopStatus`, `storefront.downloadPoster` |
| `settings` | Shop settings, language, motion level, payments | `settings.shopName`, `settings.motionLevel`, `settings.easypaisa` |
| `backup` | Auto-backups, manual downloads, Google Drive | `backup.backupNow`, `backup.confirmRestoreHold` |
| `security` | Password, 2FA, app lock PIN, privacy mode | `security.twoFactor`, `security.appLockPin`, `security.privacyMode` |
| `activity` | Audit timeline, undo action, hash chain status | `activity.last50Actions`, `activity.undoSuccess` |
| `customer` | Customer portal `/me` pages and actions | `customer.myBalance`, `customer.confirmEntry`, `customer.dispute` |
| `admin` | Super admin `/admin` metrics, shops, and health | `admin.totalShops`, `admin.revealPii`, `admin.globalKillSwitch` |
| `empty` | Pixel art empty state titles and calls to action | `empty.noCustomers`, `empty.noTransactions`, `empty.noOrders` |
| `error` | ASCII error state titles, messages, and retry | `error.pageNotFound`, `error.serverError`, `error.offline` |
| `landing` | Public marketing site, hero, bento, and APK hub | `landing.heroHeadline`, `landing.apkDownload`, `landing.sha256` |

---

## 3. Canonical Translation Reference Deck

```json
{
  "nav": {
    "home": "Home",
    "khata": "Khata",
    "pos": "Counter",
    "orders": "Orders",
    "cashbook": "Cashbook",
    "transactions": "Transactions",
    "reminders": "Reminders",
    "receipts": "Receipts",
    "reports": "Reports",
    "inventory": "Stock",
    "storefront": "Online shop",
    "staff": "Staff",
    "settings": "Settings",
    "backup": "Backup",
    "security": "Security",
    "activity": "Activity and undo",
    "help": "Help"
  },
  "action": {
    "newEntry": "New entry",
    "udhaarDiya": "Udhaar diya",
    "paiseMile": "Paise mile",
    "expense": "Expense",
    "voice": "Voice entry",
    "save": "Save",
    "cancel": "Cancel",
    "edit": "Edit",
    "delete": "Delete",
    "undo": "Undo",
    "search": "Search",
    "call": "Call",
    "remind": "Send reminder",
    "sendReceipt": "Send receipt",
    "downloadPdf": "Download PDF",
    "confirm": "Confirm",
    "dispute": "Dispute",
    "payNow": "Pay now",
    "resendCode": "Resend code",
    "signIn": "Sign in",
    "signUp": "Create account",
    "signOut": "Sign out"
  },
  "label": {
    "receivable": "Lena hai",
    "payable": "Dena hai",
    "balance": "Balance",
    "cashInHand": "Cash in hand",
    "today": "Today",
    "overdue": "Overdue",
    "customer": "Customer",
    "supplier": "Supplier",
    "amount": "Amount",
    "date": "Date",
    "dueDate": "Due date",
    "note": "Note",
    "method": "Payment method",
    "cash": "Cash"
  }
}
```

Urdu Mirror (`packages/tokens/i18n/ur.json`):
```json
{
  "nav": {
    "home": "ہوم",
    "khata": "کھاتہ",
    "pos": "کاؤنٹر",
    "orders": "آرڈرز",
    "cashbook": "روزنامچہ",
    "transactions": "لین دین",
    "reminders": "یاددہانیاں",
    "receipts": "رسیدیں",
    "reports": "رپورٹس",
    "inventory": "اسٹاک",
    "storefront": "آن لائن دکان",
    "staff": "عملہ",
    "settings": "ترتیبات",
    "backup": "بیک اپ",
    "security": "حفاظت",
    "activity": "سرگرمی اور واپسی",
    "help": "مدد"
  },
  "action": {
    "newEntry": "نیا اندراج",
    "udhaarDiya": "ادھار دیا",
    "paiseMile": "پیسے ملے",
    "expense": "خرچہ",
    "voice": "آواز سے اندراج",
    "save": "محفوظ کریں",
    "cancel": "منسوخ کریں",
    "edit": "ترمیم کریں",
    "delete": "حذف کریں",
    "undo": "واپس کریں",
    "search": "تلاش کریں",
    "call": "کال کریں",
    "remind": "یاددہانی بھیجیں",
    "sendReceipt": "رسید بھیجیں",
    "downloadPdf": "پی ڈی ایف ڈاؤن لوڈ کریں",
    "confirm": "تصدیق کریں",
    "dispute": "اعتراض کریں",
    "payNow": "ابھی ادائیگی کریں",
    "resendCode": "کوڈ دوبارہ بھیجیں",
    "signIn": "لاگ اِن کریں",
    "signUp": "اکاؤنٹ بنائیں",
    "signOut": "لاگ آؤٹ کریں"
  },
  "label": {
    "receivable": "لینا ہے",
    "payable": "دینا ہے",
    "balance": "بقایا",
    "cashInHand": "نقد رقم",
    "today": "آج",
    "overdue": "تاخیر کا شکار",
    "customer": "گاہک",
    "supplier": "سپلائر",
    "amount": "رقم",
    "date": "تاریخ",
    "dueDate": "آخری تاریخ",
    "note": "نوٹ",
    "method": "ادائیگی کا طریقہ",
    "cash": "نقد"
  }
}
```

---

## 4. Key Parity Check & Automation Tooling

The build pipeline enforces 100% key parity between `en.json` and `ur.json`:
- Script `pnpm i18n:check` executes in CI.
- Detects missing keys, orphaned keys, and hardcoded JSX strings.
- Builds fail if any key present in `en.json` is missing in `ur.json`.
