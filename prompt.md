# KKGS Khata: Full Build Prompt

Build a production-ready "Khata" (digital ledger / udhaar book) web app and PWA for KKGS (Kamran Karyana General Store), a general store in Pakistan. The app has three sides: (1) the shop owner/staff app, (2) a separate customer dashboard where KKGS customers view their own khata, and (3) a super admin dashboard. It must be mobile-first, fast on slow connections, offline-first, and usable by non-technical and low-literacy users. Build in phases (see BUILD PHASES) and fully finish each phase before starting the next.

## BRANDING (KKGS)
- App name "KKGS Khata", with the full name "Kamran Karyana General Store" shown on login pages, receipts, PDFs, and emails.
- Use the name and logo on: OTP email template, PDF statements, invoices, thermal receipt header, WhatsApp/SMS/email reminder messages, PWA name/icons/splash screen, and the customer share link page.
- Keep shop name, logo, phone, address, and tagline in a Shop settings record (not hard-coded) so multiple shops can be supported later.
- Clean, trustworthy look with large Urdu-friendly typography. Theme colors configurable from shop settings.

## TECH STACK
- Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- Auth.js (NextAuth v5) with Prisma adapter
- PostgreSQL (Neon or Supabase) + Prisma ORM
- Zod validation, React Hook Form, TanStack Query
- Nodemailer (Gmail SMTP app password) or Resend for email
- Background jobs and scheduling: Vercel Cron plus Upstash QStash (or Inngest) for queued, retryable jobs
- Web Push (VAPID) for push notifications
- Recharts for charts, @react-pdf/renderer (or similar) for PDFs
- PWA with a service worker + IndexedDB queue (offline entry, sync on reconnect)
- Package manager: pnpm
- Default timezone: Asia/Karachi. All stored timestamps in UTC.

## 1. AUTHENTICATION (build first)
- Sign up / login with Google, and with email + password (argon2 or bcrypt).
- Email OTP verification (6 digits) required after signup (Google or email) before the app is accessible.
- For email+password login, require OTP on each new device/browser; remember trusted devices for 30 days.
- OTP rules: hashed in DB, expires in 10 min, max 5 wrong attempts then 15 min lock, 60 sec resend cooldown, rate limit per IP and per email.
- Branded HTML OTP email.
- Forgot/reset password, change password, logout from all devices, active sessions list.
- New device login alerts by email.
- Optional authenticator-app (TOTP) 2FA for owner and admin accounts, with backup codes.
- Middleware protects all routes; unverified users go to the OTP page.
- Roles: SUPER_ADMIN, OWNER, MANAGER, STAFF, ACCOUNTANT, DELIVERY, CUSTOMER.

## 2. CORE LEDGER
- Customers and suppliers: name, phone, address, notes, photo, opening balance, credit limit, tags/groups (e.g. Mohalla A, Regular, Wholesale, Relatives, Risky).
- Guarantor/reference contact per customer.
- Transactions: "Udhaar diya / Maal diya" (credit given) and "Paise mile / Jama" (payment received); amount, date, item note, optional receipt photo, payment method (Cash, Easypaisa, JazzCash, Bank), and which cash/wallet account it went into.
- Quantity/weight/rate entries (kg, tola, meter, piece) so entries can show "2 kg sugar @ Rs 160".
- Running balance per customer: red = they owe you, green = you owe them.
- Edit/delete with soft delete, audit log (who, what, when), activity feed of the last 50 actions with an Undo button.
- Fuzzy search matching Roman and Urdu spellings (Ahmed / Ahmad / احمد), plus filters by date, amount, status, tag.
- All amounts in PKR stored as integer paisa. Never floats.
- Entry templates and quick buttons ("Monthly rashan", "Milk Rs 120/day") and recurring entries that auto-post on a schedule.
- Customer wallet / advance deposit: advance payments stored as a positive balance that later entries consume automatically.
- Discount/waiver on settlement ("Rs 50 maaf") so balances close cleanly.
- Partial payments and installment plans with automatic installment reminders.
- Bad debt write-off that closes the balance but keeps history.
- Dispute flag: mark an entry as disputed with a note/photo; disputed entries are excluded from reminders until resolved.
- Credit limit auto-block: a new entry that exceeds the limit shows a warning and needs the owner PIN to override.
- Customer trust score based on on-time payments, delay length, and balance vs limit; warn when adding udhaar to a risky customer.
- Duplicate customer merge tool and archive for inactive customers.
- Cheque tracking: bank, number, post-dated date, status (pending/cleared/bounced) with dashboard alerts.
- Monthly settlement ("hisaab kitaab") mode: one statement per month, cycle closes when paid.
- Harvest-based due dates ("after wheat harvest", "after cotton picking") with reminders paused until then.
- Optional late fee: DISABLED by default, flat fee only (no percentage interest), with a per-customer waiver.
- Sale returns and exchanges: a linked return entry reduces the balance (or goes to the advance wallet) and returns stock.

## 3. CUSTOMER TRUST AND CONFIRMATION
- Customer confirmation: after an entry, send a WhatsApp/SMS link; the customer confirms with one tap and the entry gets a "verified" badge.
- Digital signature/thumbprint capture on the phone screen for large amounts, stored with the entry.
- Customer-facing read-only share link ("view my khata") with expiry.
- Supplier sync: if both parties use the app, link accounts and show one shared balance.

## 4. COMMUNICATION CHANNELS
- One-tap WhatsApp reminders via wa.me with a pre-filled Urdu/English message including the balance.
- Optional SMS provider (pluggable) and optional WhatsApp Cloud API (behind a feature flag).
- Bulk reminder campaigns: select customers or a tag, send in a queue, each with its own balance.
- Promise-to-pay dates and follow-up tasks ("Said he'll pay Friday") that appear as "Follow up today" with a one-tap call button.
- Birthday and Eid greeting messages with one tap.
- Easypaisa/JazzCash "Pay now" link or QR on reminders and statements (manual confirmation is fine).
- Nightly summary to the owner by email or WhatsApp: sales, recovered, new udhaar, top 3 overdue, cash in hand.
- Automatic sending of all of the above is handled by section 14 (Automatic Reminder Engine).

## 5. INPUT, LANGUAGE AND ACCESSIBILITY
- Urdu + English toggle with full RTL support (Noto Nastaliq Urdu / Jameel Noori option). Optional Sindhi, Pashto, and Punjabi (Shahmukhi) UI languages.
- Voice entry in Urdu ("Ahmed ko 500 udhaar") using the Web Speech API, with a confirmation screen before saving.
- Low-literacy mode: large icons, minimal text, and a button that reads a balance aloud in Urdu.
- Amount in Urdu words on receipts and statements ("Paanch sau rupay (Rs 500)").
- Privacy mode: one tap blurs all balances; reveal with PIN or long press.
- App lock with 4-digit PIN or biometric. Dark mode, big readable numbers, large tap targets.
- Natural-language query ("Who owes me more than 10,000?") using the Claude or Gemini API. Send only the current shop's summarized data and enforce shop scoping on the server.
- In-app onboarding tour in Urdu and a Help page.

## 6. SHOP OPERATIONS
- Cash book (rozana hisaab): income and expenses beyond customer credit.
- Multiple cash/wallet accounts (Cash drawer, Easypaisa, JazzCash, each bank) with transfers between them.
- Day-end closing report: expected cash vs actual cash entered, difference flagged.
- Recurring shop bills (rent, electricity, gas, internet, committee) with reminders; paying one auto-creates an expense.
- Staff salary, advances, and deductions with net payable at month end, kept separate from customer udhaar.
- Staff roles with a permission matrix: the owner ticks exactly which actions each role can do (view balances, edit entries, delete, give discounts, export data, view profit). Accountant role is read-only with a yearly sales/expense export. Optional recovery commission for collection staff.
- Staff attendance and shift handover (check in/out, handover note, cash count).
- Suspicious activity alerts to the owner: deleted entries, edits to old transactions, unusually large amounts, many entries in a short time.
- Inventory: item catalog with categories, unit sizes, barcode, purchase price, sale price, stock; barcode scanning (camera); low-stock alerts; a "to buy" list shareable to suppliers on WhatsApp; bulk import from Excel.
- Counter mode (POS): fast full-screen cart. Scan or tap items, then pay by Cash, Udhaar (pick customer), Easypaisa/JazzCash, or Split. Prints a thermal receipt in one tap and works offline.
- Expiry date tracking per batch with 7/30 day alerts and suggested discounts.
- Bulk price update by category or whole catalog (percentage or fixed), with preview. Past entries keep their original price and a price history is stored per item.
- Bundles and seasonal packages (e.g. "Ramadan Rashan Pack", "Eid Pack").
- Supplier purchase entries (quantity, cost price, invoice photo) that update stock and supplier payable balance, plus supplier price comparison per item.
- WhatsApp order intake: paste a customer's grocery list, parse it into a pending order, and convert it to an udhaar or cash entry when delivered.
- Customer location pin and a recovery route listing overdue customers in a sensible visiting order with Google Maps links.
- Bill/invoice generation with shop logo and name. Thermal receipt printing (58mm Bluetooth/USB, ESC/POS) with shop name and an Urdu footer line.
- Multiple shops/books per account.

## 7. REPORTS AND EXPORTS
- Daily/weekly/monthly summaries, top debtors, recovery rate, cash in vs cash out charts.
- Ageing report: balances grouped 0-30, 31-60, 61-90, 90+ days, with totals and one-tap reminders per group.
- Cash flow forecast: a 30-day estimate of expected recoveries (due dates, installments, cheques, promises) against upcoming bills and supplier payments.
- Win-back list: customers who stopped buying for 30+ days, with a one-tap message or offer.
- Profit and loss summary combining credit sales, cash sales, and expenses. Product-wise sales and best-selling items.
- Zakat and tax helper: total receivables, stock value, and a yearly sales summary.
- PDF statement per customer (shareable on WhatsApp), Excel/CSV export of everything.

## 8. DATA SAFETY AND IMPORT
- Offline-first: entries save to the device immediately and sync later, with conflict handling.
- Automatic daily database backup, manual backup/restore (JSON/Excel).
- Encrypted backup to the owner's own Google Drive with one-tap restore on a new phone.
- Onboarding import from Excel/CSV and from photos of a handwritten register using OCR.

## 9. SHOP OWNER DASHBOARD (home screen)
- Cards: total Lena hai (receivable), total Dena hai (payable), cash in hand, today's sales, today's recovery, today's new udhaar.
- Overdue customers list with call/WhatsApp buttons; "Follow up today" tasks; upcoming cheques and bills.
- Inbox: customer link requests, payment approvals, credit limit requests, disputes, new orders, complaints.
- Reminder panel: today's queued reminders, sent/failed counts, and recovery after reminders.
- Charts: 30-day cash in vs out, recovery trend, top 5 debtors, udhaar by tag/group.
- Trust-score alerts, low-stock alerts, expiry alerts, suspicious activity alerts.
- Quick-add button (entry, payment, expense) always visible, a date-range filter, and a shop switcher.
- Privacy-mode toggle in the header. Printable A4 shop QR poster that customers scan to join or pay.

## 10. SUPER ADMIN DASHBOARD (platform owner only, separate /admin route)
- Role SUPER_ADMIN protected by middleware and a server-side check on every query; first admin set through an env variable.
- Overview: total users, shops, active shops (7/30 days), signups per day, total entries recorded, OTP emails sent/failed.
- User management: search, view, suspend/reactivate, force logout, resend verification, delete account on request.
- Shop management: usage stats (not individual customer ledgers unless the owner grants time-limited, logged support access).
- System health: failed jobs, email delivery errors, reminder queue status and global reminder kill switch, backup status, error log.
- Feature flags and plan settings (enable/disable features per shop). Optional trial/subscription support with manual Easypaisa/JazzCash payment approval.
- Announcements banner to all users. Admin audit log for every admin action.

## 11. CUSTOMER DASHBOARD (separate portal at /customer)
Role CUSTOMER, fully separate layout and navigation. Customers can only ever see their own data.

Access and linking:
- Sign up/login with Google or email + password, with the same email OTP verification and a consent checkbox.
- A customer account is linked to a Party record by (a) shopkeeper invite link via WhatsApp/SMS, (b) phone number entry approved by the shopkeeper, or (c) scanning the KKGS shop QR and requesting a link. Never auto-link by phone number alone.

Screens:
- Home: current balance with Urdu and English labels, amount in Urdu words, next due date, last payment, and a trust badge for good payment history.
- Transaction history with item notes, quantity/rate, receipt photo, payment method, and "verified" status; filter and search.
- Confirm or dispute new entries ("Pending confirmation"). Disputes notify the shopkeeper and pause reminders for that entry.
- Make a payment: shows KKGS Easypaisa/JazzCash/bank details and QR. The customer submits amount, transaction ID, and screenshot; the entry stays "Pending approval" until the shopkeeper approves.
- Installment plan view with progress bar.
- PDF statements with KKGS branding for any date range.
- Payment promise ("I will pay Rs 2,000 on Friday") that creates a promise-to-pay date and follow-up task.
- Request a higher credit limit with a reason; shopkeeper approves or declines.
- Notifications center and reminder preferences (channel, language, mute).
- App lock PIN, privacy mode, logout from all devices, language toggle (RTL), dark mode, large text, voice readout of balance.
- Customers can view but never edit or delete shop entries. "Delete my account/data" request flow.

Customer-facing extras:
- Grocery order requests from the KKGS catalog or free text; "Repeat last order" and saved lists ("Monthly rashan").
- Home delivery or pickup, delivery area and time slot, and delivery status (Received, Packing, Out for delivery, Delivered).
- Catalog and price list with availability and offers; notice board for discounts, new stock, Eid/Ramadan packages; shop status banner (Open / Closed / Back at 5 PM).
- Loyalty points (configurable, can be disabled), family/household access (view and order only), digital receipt vault, monthly spending insights, feedback/complaints with reply tracking, and a refer-a-neighbor invite link/QR.

## 12. ORDERS AND DELIVERY (shop side)
- Order board (Kanban: New, Packing, Out for delivery, Delivered, Cancelled) with price editing and conversion to khata or cash entry.
- Delivery areas with their own charge and minimum order, time slots, and delivery boy accounts with a simple screen (assigned orders, address, map link, "Collected payment" button).
- Customer segments for targeted WhatsApp offers; complaint inbox with reply templates.
- If an online KKGS store exists, share one catalog and stock count and bring its orders into the same board.
- Optional WhatsApp "balance" bot (customer sends "balance" from their linked number) via WhatsApp Cloud API behind a feature flag.

## 13. PRIVACY AND LEGAL
- Public privacy policy and terms pages, customer data consent record, and deletion request handling by owner and admin.
- Signed, expiring URLs for private files (signatures, payment screenshots, backups).

## 14. AUTOMATIC REMINDER ENGINE
Reminders must go out on their own, with no one pressing a button, and the shopkeeper stays in control.

Triggers (rules engine, per shop, with sensible defaults):
- Before due date: 3 days and 1 day before.
- On due date.
- After due date: 1, 3, 7 days, then weekly, up to a maximum count per entry (default 6).
- Installment due and overdue; cheque date approaching or bounced; missed promise-to-pay date.
- Balance above credit limit; monthly statement day for settlement-mode customers; win-back for inactive customers.
- Owner-side automatic alerts: nightly digest, bills due, low stock, expiring items, failed backup, suspicious activity.

Escalating tone (templates in Urdu, Roman Urdu, and English, editable by the owner):
- Stage 1 friendly, stage 2 polite follow-up, stage 3 firm, stage 4 final notice. Variables: {name}, {balance}, {dueDate}, {shopName}, {payLink}.
- Each message includes the KKGS name and a payment details/link. Keep messages respectful and never include other customers' data.

Channels, in order of fallback per customer preference:
1. In-app notification and web push to the customer dashboard (free, fully automatic).
2. Email (free, fully automatic).
3. WhatsApp Cloud API template messages (fully automatic, needs a Meta Business account, approved templates, and customer opt-in; behind a feature flag).
4. SMS via a pluggable provider (paid, fully automatic).
5. "Ready to send" queue: if no automatic channel is enabled for a customer, the app prepares the message and shows a one-tap wa.me button on the shopkeeper dashboard (semi-automatic).

Smart rules and safety:
- Quiet hours (default 9 PM to 9 AM), skip the five prayer windows, shift to after Iftar in Ramadan, and optional Friday Jumma pause.
- Maximum messages per customer per week and a minimum gap between reminders.
- Recompute the balance at send time. Skip if the balance is zero, an advance, written off, archived, disputed, paused, under a promise-to-pay date, or under a harvest-based due date.
- Stop automatically as soon as payment is recorded or approved.
- Per-customer overrides: pause reminders, custom schedule, preferred channel and language, "do not remind".
- Customer opt-out from the customer dashboard (and a STOP keyword on WhatsApp/SMS where supported); honor it immediately.
- Daily message limit and cost guard per shop, with an alert when nearing the limit.

Scheduler and reliability:
- Cron triggers a planner every 15 minutes in Asia/Karachi time. The planner creates ReminderJob rows, and a queue worker sends them.
- Idempotency key per (partyId, ruleId, dueDate, stage) so nothing is sent twice. Row-level locking to prevent double processing.
- Retries with exponential backoff, a dead-letter state, and delivery status tracking: queued, sent, delivered, read (where available), failed, skipped (with a reason).
- Dry-run/preview mode: show exactly who would be reminded tomorrow and with what message before turning automation on. "Send test to me" button. Global and per-shop kill switch.

Reminder dashboard (owner):
- Upcoming queue for today and tomorrow with Edit/Skip per item, history with filters, success and failure rates, and recovery attribution (payments received within 7 days of a reminder).
- Settings page for rules, templates, quiet hours, channels, and limits.

## DATABASE SCHEMA (Prisma)
Design models for: User, Account, Session, VerificationOtp, TrustedDevice, TotpSecret, BackupCode, LoginAlert, Shop, ShopSettings (name "KKGS", fullName "Kamran Karyana General Store", logoUrl, phone, address, tagline, paymentDetails, themeColors), ShopMember (role), RolePermission, Party (customer/supplier, tags, guarantor, location, trustScore), PartyTag, Transaction (type, amountPaisa, quantity, unit, rate, method, accountId, dueDate, dueNote, status, disputed, verifiedAt, signatureUrl, attachmentUrl, deletedAt), InstallmentPlan, Installment, Cheque, WalletAccount, AccountTransfer, PromiseToPay, FollowUpTask, AuditLog, AdminAuditLog, Expense, RecurringExpense, RecurringEntry, StaffSalary, StaffAdvance, StaffAttendance, ShiftHandover, SaleReturn, SaleReturnItem, CatalogItem, Category, ItemBatch, PriceHistory, Bundle, BundleItem, PurchaseEntry, PurchaseItem, SupplierPrice, StockMovement, Order, OrderItem, OrderStatusHistory, DeliveryArea, DeliverySlot, DeliveryAssignment, ShopStatus, Offer, LoyaltyAccount, LoyaltyTransaction, HouseholdMember, Feedback, CustomerAccount, CustomerInvite, LinkRequest, PaymentSubmission, CreditLimitRequest, NotificationPreference, ConsentRecord, DeletionRequest, ReminderRule, ReminderTemplate, ReminderJob (idempotencyKey, status, scheduledAt, channel, attempts), ReminderLog, ReminderOverride, ReminderChannelConfig, QuietHours, AgeingSnapshot, ForecastEntry, Backup, ShareLink, Announcement, FeatureFlag, Plan, Subscription, ManualPaymentApproval, OnboardingProgress. Add indexes on shopId, partyId, createdAt, phone, dueDate, and ReminderJob(status, scheduledAt).

## SECURITY
- Zod validation on every server action/API route.
- Rate limiting on auth, OTP, natural-language query, and customer submissions (payments, disputes, orders, link requests).
- Shop membership check on every query so no one can read another shop's data.
- Customer role isolation: every customer query is filtered by the linked partyId from the session, never from a client-supplied ID. Customers cannot create, edit, or delete ledger entries; they can only confirm, dispute, submit payments for approval, or place orders.
- CSRF protection, secure cookies, no secrets in the client, input sanitization, encrypted signatures/backups/attachments.
- Cron and queue endpoints verified with a secret or signature. Provide a .env.example with every variable.

## BUILD PHASES
1. Auth + OTP + new device alerts + owner TOTP 2FA + KKGS branding + base layout + Urdu/English + PWA shell.
2. Shop settings, customers/suppliers, transactions, running balances, soft delete, audit log, undo, search.
3. Shop owner dashboard, cash book, wallet accounts, day-end closing, Counter mode (POS), returns, ageing report, reports and exports.
4. Customer dashboard: invites/linking, balance and history, confirm/dispute, payment submission and approval, statements, promise-to-pay, credit limit requests, notifications, privacy/consent pages, deletion requests.
5. Automatic Reminder Engine (section 14): rules, templates, scheduler, queue, email/push/in-app channels, quiet hours, overrides, reminder dashboard, dry-run mode, kill switch. Then add WhatsApp Cloud API and SMS channels behind feature flags. Also installments, cheques, disputes, signatures.
6. Catalog, orders, delivery slots/areas, delivery boy accounts, shop status banner, offers, bundles, loyalty, household access, feedback.
7. Staff roles and permission matrix, salary/advances, attendance/handover, recurring bills, suspicious activity alerts, inventory, barcode, expiry tracking, bulk price update, purchase entries, supplier price comparison, thermal printing.
8. Voice entry, natural-language query, low-literacy mode, privacy mode, offline sync, Drive backup, OCR import, supplier sync, cash flow forecast, win-back list, WhatsApp balance bot.
9. Super admin dashboard, feature flags, announcements, system health, subscription support.

## DELIVERABLES
1. Full folder structure.
2. Complete working code for each phase, no placeholders, copy-paste ready in the reply.
3. Prisma schema + seed script (seed the KKGS shop settings and default reminder rules/templates).
4. .env.example.
5. Windows setup: scaffold with Git Bash, then PowerShell commands using pnpm.
6. Deployment guide (Vercel + Neon + Upstash), plus how to get a Google OAuth client ID, a Gmail app password, and VAPID keys.
7. At the end of each phase: what to test manually before moving on.