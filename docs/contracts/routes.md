# KKGS Khata — Route Map & Navigation Contract
**Contract ID:** `CONTRACT-001-ROUTES`  
**Status:** Canonical  
**Applies to:** `auth-engineer`, `shell-engineer`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `admin-portal`, `landing`, `pwa-android`

---

## 1. Overview & Architectural Principles

KKGS Khata employs Next.js App Router route groups to enforce strict layout boundaries, security contexts, and presentation semantics:

1. **`apps/web/src/app/(auth)`**: Lightweight authentication layout. Custom Clerk/credentials auth flows with pixel/ASCII branding, OTP verification, and onboarding.
2. **`apps/web/src/app/(owner)`** (mapped to `/app`): Full owner/staff ERP shell featuring the 248px/72px collapsible sidebar, header top bar, mobile bottom tab bar, command palette, and quick entry sheet.
3. **`apps/web/src/app/(customer)`** (mapped to `/me`): Customer portal shell with simplified top bar, bottom navigation, friendly typography, and strict tenant isolation.
4. **`apps/web/src/app/(admin)`** (mapped to `/admin`): Super admin console with high-density data tables, support mode banner, and system management tooling.
5. **`apps/web/src/app/(public)`**: Public receipt viewers, share verification links, legal policies, and PWA manifest/offline fallback.
6. **`apps/landing`**: Standalone marketing site with APK download hub, bilingual hero, and interactive terminal demo.

---

## 2. Route Directory Map

### 2.1 Authentication & Onboarding Routes `(auth)`

| Path | Layout | Page Title (EN / UR) | Allowed Roles | Description & Primary Actions |
|---|---|---|---|---|
| `/sign-in` | `AuthLayout` | Sign in / لاگ اِن کریں | Public / Unauth | Email + Password, Google OAuth, "Forgot password" link, "Create account" link. |
| `/sign-up` | `AuthLayout` | Create account / اکاؤنٹ بنائیں | Public / Unauth | 3-step animated stepper (Account, Verify, Shop/Profile details). |
| `/verify` | `AuthLayout` | Verify OTP / کوڈ کی تصدیق | Public / Temp Auth | 6-digit OTP verification with auto-advance, 60s resend timer, lockout ring. |
| `/forgot-password` | `AuthLayout` | Forgot password / پاس ورڈ بھول گئے | Public / Unauth | Neutral email submission without user enumeration. |
| `/reset-password` | `AuthLayout` | Reset password / پاس ورڈ تبدیل کریں | Reset Token | Password strength meter, confirmation, redirect to sign-in. |
| `/link` | `AuthLayout` | Link Khata / کھاتہ منسلک کریں | `CUSTOMER` | Customer khata linking via invite code, phone number request, or QR scan. |
| `/welcome` | `AuthLayout` | Welcome to KKGS / خوش آمدید | `OWNER` | Shop onboarding stepper (shop name, phone, address, logo, payment methods). |

---

### 2.2 Owner & Staff ERP Routes `(owner)` -> `/app`

All routes under `/app` inherit `OwnerShellLayout`.

| Path | Page Title (EN / UR) | Required Permission | Primary Purpose & Core Actions |
|---|---|---|---|
| `/app` | Home / ہوم | `VIEW_BALANCES` | Dashboard answering 3 questions in 3 seconds: Lena hai, Dena hai, Today's recovery. Quick action row, onboarding checklist, who-owes-you list, follow-ups. |
| `/app/khata` | Khata / کھاتہ | `VIEW_BALANCES` | Split view (desktop) / virtualized customer list. Filters (Overdue, Due this week, Advance, Archived). Bulk reminder trigger, Add customer sheet. |
| `/app/khata/[id]` | Customer Profile / گاہک پروفائل | `VIEW_BALANCES` | Customer header with trust score, credit limit ring, tabs: Ledger, Installments, Receipts, Orders, Notes/Tasks, Details. PAID stamp on zero balance. |
| `/app/transactions` | Transactions / لین دین | `VIEW_BALANCES` | Master transaction audit table with filter presets, date range, export CSV, row menu (View receipt, Resend, Edit, Dispute, Delete). |
| `/app/cashbook` | Cashbook / روزنامچہ | `VIEW_BALANCES` | Daily cash journal (Cash in, Cash out, Closing balance), account transfers (Drawer, Easypaisa, JazzCash, Bank), Day-end closing reconciliation. |
| `/app/pos` | Counter / کاؤنٹر | `CREATE_ENTRIES` | Fast full-screen POS: item search, barcode scanner, cart with discounts, payment flows (Cash with change, Udhaar, Wallets, Split), receipt print. |
| `/app/orders` | Orders / آرڈرز | `MANAGE_ORDERS` | Kanban board (New, Packing, Out for delivery, Delivered, Cancelled). Order detail sheet, driver assignment, convert to khata/cash entry. |
| `/app/inventory` | Stock / اسٹاک | `MANAGE_INVENTORY` | Tabs: Items, Categories, Purchases, Suppliers, Expiry. Low-stock panel, bulk price updater with preview, barcode generator/scanner. |
| `/app/receipts` | Receipts / رسیدیں | `VIEW_REPORTS` | Issued receipts ledger with delivery status (Sent, Delivered, Bounced). ReceiptSlip thermal viewer, bulk resend, PDF download. |
| `/app/reminders` | Reminders / یاددہانیاں | `MANAGE_REMINDERS` | Tabs: Queue (today/tomorrow), History, Rules, Templates (stages 1-4 editor with live preview). Dry-run preview banner, kill switch. |
| `/app/reports` | Reports / رپورٹس | `VIEW_REPORTS` | Tabs: Summary, Ageing (0-30, 31-60, 61-90, 90+ days), Recovery, Cash flow forecast, Sales, P&L, Top debtors, Win-back. Chart + accessible table toggle. |
| `/app/staff` | Staff / عملہ | `MANAGE_STAFF` | Tabs: Team, Permissions matrix, Attendance, Payroll & advances. Invite staff modal, role assigner. |
| `/app/storefront` | Online shop / آن لائن دکان | `OWNER` or `MANAGER` | Catalog visibility, store status (Open/Closed), delivery zones and slots, WhatsApp order intake setup, printable QR poster download. |
| `/app/settings` | Settings / ترتیبات | `OWNER` | Tabs: Shop profile, Receipts, Reminders, Language & display (RTL, motion, decorative art), Notifications, Payment accounts, Integrations. |
| `/app/backup` | Backup / بیک اپ | `OWNER` | Daily auto-backup status, manual backup download, restore with confirm-hold protection, Google Drive integration. |
| `/app/security` | Security / حفاظت | `OWNER` or `MANAGER` | Two-factor TOTP setup, active device/session manager, 4-digit app lock PIN, privacy mode blur toggle, security event alerts. |
| `/app/activity` | Activity and undo / سرگرمی اور واپسی | `VIEW_BALANCES` | Reverse-chronological timeline of last 50 actions with 10-second undo trigger, actor attribution, tamper-evident hash inspection. |
| `/app/help` | Help / مدد | Any shop role | Urdu/English video guides, getting-started checklist, interactive guided tour replay, keyboard shortcuts cheatsheet, support ticket form. |

---

### 2.3 Customer Portal Routes `(customer)` -> `/me`

All routes under `/me` inherit `CustomerShellLayout`. Restricted strictly to `CUSTOMER` role. Data access scoped exclusively to the session-linked `Party` record.

| Path | Page Title (EN / UR) | Access Condition | Primary Actions & Workflow |
|---|---|---|---|
| `/me` | My Khata / میرا کھاتہ | Linked Party | Large balance card with Urdu wording, next payment due date, pending entry confirmation cards, active installment progress, shop notice board. |
| `/me/ledger` | Ledger History / کھاتہ کی تفصیل | Linked Party | Chronological entry timeline with quantity/rate, receipt link, and inline Confirm / Dispute actions. |
| `/me/pay` | Pay Online / ادائیگی کریں | Linked Party | 4-step payment submission: Amount selection, shop account details & QR, transaction ID + screenshot upload, status tracker. |
| `/me/orders` | My Orders / میرے آرڈرز | Linked Party | Active and past grocery delivery orders, status stepper (Received, Packing, Out for delivery, Delivered), reorder button. |
| `/me/shop` | Shop Catalog / دکان کا سامان | Linked Party | Browse groceries, categories, live stock availability, promotional bundles, grocery request list builder. |
| `/me/receipts` | Digital Receipts / رسیدیں | Linked Party | Digital receipt vault with thermal view, PDF statement download, and resend-to-email trigger. |
| `/me/statements` | Statements / اسٹیٹمنٹ | Linked Party | Custom date range statement generator with PDF download and WhatsApp sharing link. |
| `/me/notifications`| Notifications / اطلاعات | Linked Party | Communication center, reminder preferences (email, in-app, WhatsApp), frequency cap controls. |
| `/me/household` | Family Members / گھریلو ارکان | Linked Party | Household access manager (allow family members to view ledger and request orders without editing privileges). |
| `/me/settings` | Profile & Security / ترتیبات | Linked Party | Contact details, language toggle, large-text mode, app lock PIN, consent history, "Delete my data" request. |
| `/me/help` | Customer Help / رہنمائی | Linked Party | FAQ (how khata works, dispute guidelines, payment approval process), WhatsApp shopkeeper hotline. |

---

### 2.4 Admin Console Routes `(admin)` -> `/admin`

All routes under `/admin` inherit `AdminShellLayout`. Restricted strictly to `SUPER_ADMIN` role. Sensitive personal data (phones, emails, balances) masked by default.

| Path | Page Title (EN / UR) | Required Role | Functionality |
|---|---|---|---|
| `/admin` | Overview / جائزہ | `SUPER_ADMIN` | Platform KPIs (shops, active users, GMV, messages sent, bounce rates), sign-up spikes, anomaly alerts, global broadcast composer. |
| `/admin/users` | User Directory / صارفین | `SUPER_ADMIN` | Filterable user database with masked PII, session revocation, suspension, force verification, logged "Reveal" action. |
| `/admin/shops` | Shop Registry / دکانیں | `SUPER_ADMIN` | Tenant registry, usage metrics, feature flag overrides, support access request with time-bounded owner authorization. |
| `/admin/messaging` | Messaging & Deliverability / پیغامات | `SUPER_ADMIN` | Channels health (Resend, QStash, WhatsApp Cloud, SMS), queue depth, bounce/complaint metrics, dead-letter queue, global kill switch. |
| `/admin/compliance`| Compliance & Privacy / قانونی تعمیل | `SUPER_ADMIN` | Consent log viewer, privacy policy version publisher with re-consent trigger, deletion request queue with statutory SLA countdown. |
| `/admin/support` | Support Desk / کسٹمر سپورٹ | `SUPER_ADMIN` | Support ticket inbox, internal notes, linked shop diagnostic view (active only with approved support grant). |
| `/admin/flags` | Feature Flags / فیچر فلیگز | `SUPER_ADMIN` | Per-shop feature toggles, percentage canary rollouts (5%, 25%, 100%), instant rollback mechanism. |
| `/admin/announcements` | System Announcements / اعلانات | `SUPER_ADMIN` | Global banner broadcaster with scheduled expiry, target audience filters, maintenance window banner. |
| `/admin/audit` | Admin Audit Log / آڈٹ لاگ | `SUPER_ADMIN` | Comprehensive immutable log of all administrative actions with cryptographic SHA-256 hash verification column. |
| `/admin/health` | System Health / سسٹم کی صورتحال | `SUPER_ADMIN` | Database latency, Vercel Cron status, backup health, Redis cache hits, release version inspection. |
| `/admin/design-system`| Design System Gallery / ڈیزائن سسٹم | `SUPER_ADMIN` / Dev | Comprehensive component gallery showing every UI component in every state, RTL switcher, pixel sprite catalog, ASCII tests. |

---

### 2.5 Public & Utility Routes `(public)`

| Path | Layout | Access | Description |
|---|---|---|---|
| `/r/[token]` | `PublicSlipLayout` | Public (Rate-limited) | Secure, unguessable digital receipt view. Displays thermal slip with print and PDF actions. Logs IP and user agent in `ReceiptAccessLog`. |
| `/verify/[code]` | `PublicSlipLayout` | Public (Rate-limited) | Public ledger entry or customer invite verification landing page. |
| `/privacy` | `LegalLayout` | Public | Comprehensive privacy policy with consent tracking and deletion instructions. |
| `/terms` | `LegalLayout` | Public | Terms of service covering digital ledger records and payment representations. |
| `/offline` | `StandaloneLayout` | Public | PWA offline fallback screen with ASCII plug art and queued sync status. |
| `/api/version` | API Route | Public | Returns semantic `versionName`, `versionCode`, and release timestamp for PWA update checks. |
| `/api/cron/reminders` | API Route | Secret Header | 15-minute cron trigger for Asia/Karachi reminder engine dispatch. |
| `/api/cron/nightly-digest` | API Route | Secret Header | Nightly owner summary generation and email dispatch. |
| `/api/webhooks/resend` | API Route | Svix Signature | Webhook receiver for email delivery, bounce, and complaint events. |
| `/api/webhooks/clerk` | API Route | Svix Signature | Webhook receiver for user synchronization into PostgreSQL. |

---

### 2.6 Global Error & Exception Pages

| State | Trigger | Presentation & Art | Actions |
|---|---|---|---|
| `not-found.tsx` (404) | Missing route or resource | ASCII closed shop sign: "This page is not on our shelf." | "Go to Home", "Search Khata" |
| `error.tsx` (500) | Unhandled runtime exception | ASCII broken scale: "Something went wrong on our side." | "Try again", "Contact support" |
| `offline.tsx` | Navigator disconnected | ASCII plug: "You are offline. Your entries are saved locally." | "Check sync queue", "Retry" |
| `maintenance.tsx` | Global maintenance flag active | ASCII shutter: "KKGS Khata is undergoing scheduled maintenance." | Countdown timer, status link |
| `unauthorized.tsx` (403) | Insufficient role or cross-tenant attempt | Shield sprite: "You do not have permission to view this page." | "Return to dashboard" |
| `suspended.tsx` | Account suspended by Admin | Closed padlock: "Account suspended. Contact support." | Support email link |

---

## 3. Server-Side Protection Architecture

Every page and API route must execute server-side guards:
1. **Middleware Layer (`src/middleware.ts`)**:
   - Validates session token / JWT.
   - Redirects unverified users to `/verify`.
   - Restricts `/admin/*` to `SUPER_ADMIN`.
   - Restricts `/me/*` to `CUSTOMER`.
   - Restricts `/app/*` to `OWNER`, `MANAGER`, `STAFF`, `ACCOUNTANT`, `DELIVERY`.
2. **Server Component / Action Layer**:
   - `requireShopMember(role)` extracts `shopId` from session and asserts permission.
   - `requireCustomerParty()` extracts linked `partyId` from session; refuses any client-supplied party ID.
   - `requireAdmin()` asserts super-admin credential and logs action to `AdminAuditLog`.
