# KKGS Khata — Events, Cron Jobs & Background Workers Contract
**Contract ID:** `CONTRACT-005-EVENTS-JOBS`  
**Status:** Canonical  
**Applies to:** `backend-core`, `backend-messaging`, `admin-portal`

---

## 1. Scheduler Topology & Infrastructure

Background processing in KKGS Khata utilizes a hybrid architecture:
1. **Orchestrator**: Vercel Cron invokes endpoints on scheduled intervals.
2. **Queue & Dispatch**: Upstash QStash (with local database fallback) manages retryable, rate-limited message queues.
3. **Target Timezone**: All cron schedules and quiet hour calculations operate strictly in **`Asia/Karachi`** (UTC+5). Database timestamps remain in UTC.

---

## 2. Cron Schedules

| Endpoint | Schedule (Asia/Karachi) | Purpose | Protection |
|---|---|---|---|
| `/api/cron/reminders` | `*/15 * * * *` (Every 15 min) | Runs the Reminder Planner and dispatches queued eligible jobs. | `Authorization: Bearer CRON_SECRET` |
| `/api/cron/nightly-digest` | `0 22 * * *` (Daily at 10:00 PM) | Generates and sends daily store summaries (sales, recoveries, cash in hand) to owners. | `Authorization: Bearer CRON_SECRET` |
| `/api/cron/cleanup` | `0 3 * * *` (Daily at 3:00 AM) | Archives expired OTP tokens, old session records, and purges unreferenced drafts. | `Authorization: Bearer CRON_SECRET` |
| `/api/cron/ageing-snapshot`| `0 1 * * 1` (Mondays at 1:00 AM) | Computes and snapshots weekly debtor ageing buckets (0-30, 31-60, 61-90, 90+). | `Authorization: Bearer CRON_SECRET` |

---

## 3. Automated Reminder Engine Contract

```
+---------------------------------------------------------------------------------+
|                                 15-MINUTE CYCLE                                 |
|                                                                                 |
|  [Vercel Cron / QStash]                                                         |
|           |                                                                     |
|           v                                                                     |
|  +---------------------------------+                                            |
|  |       1. Planner Phase          |  Iterates enabled shops & active rules     |
|  +---------------------------------+                                            |
|           |                                                                     |
|           v                                                                     |
|  +---------------------------------+                                            |
|  |     2. Smart Rules & Filter     |  Check: Quiet hours, Prayers, Disputes,   |
|  +---------------------------------+  Harvest dates, Frequency caps             |
|           |                                                                     |
|           v                                                                     |
|  +---------------------------------+                                            |
|  | 3. Create ReminderJob Records   |  Compute Idempotency Key:                  |
|  +---------------------------------+  SHA256(partyId:ruleId:dueDate:stage)      |
|           |                                                                     |
|           v                                                                     |
|  +---------------------------------+                                            |
|  |      4. Queue Worker Phase      |  Row-level lock (atomic lease)             |
|  +---------------------------------+                                            |
|           |                                                                     |
|           v                                                                     |
|  +---------------------------------+                                            |
|  |  5. Send-Time Recomputation     |  Fetch latest balance:                     |
|  +---------------------------------+  If balance <= 0 -> Mark SKIPPED          |
|           |                                                                     |
|           v                                                                     |
|  +---------------------------------+                                            |
|  |     6. Channel Dispatcher       |  Fallback chain:                           |
|  +---------------------------------+  In-App/Push -> Email -> WhatsApp -> SMS   |
+---------------------------------------------------------------------------------+
```

### 3.1 Idempotency Key Specification
To prevent duplicate customer communications, every generated `ReminderJob` is assigned a deterministic key:
$$\text{idempotencyKey} = \text{SHA256}(\text{partyId} \parallel \text{":"} \parallel \text{ruleId} \parallel \text{":"} \parallel \text{dueDate.toISOString().slice(0,10)} \parallel \text{":"} \parallel \text{stage})$$
A unique constraint on `[shopId, idempotencyKey]` ensures no duplicate job can be inserted within the same billing or staging cycle.

### 3.2 Smart Rules & Blackout Windows
Dispatches are suppressed and rescheduled under the following mandatory conditions:
1. **Quiet Hours**: Default window from **21:00 to 09:00 PKT**.
2. **Five Daily Prayer Windows**: Dispatch pauses during Islamic prayer times in Pakistan:
   - Fajr: Dawn to Sunrise ($\approx 05:00 - 06:30$)
   - Dhuhr: Midday ($\approx 12:30 - 13:45$)
   - Asr: Late afternoon ($\approx 16:00 - 17:15$)
   - Maghrib: Sunset ($\approx 18:00 - 19:15$)
   - Isha: Night ($\approx 19:45 - 21:00$)
3. **Friday Jumma Pause**: Fridays from **12:30 to 14:30 PKT**.
4. **Ramadan Mode**: Automatically shifts reminder dispatches to the evening post-Iftar window.

### 3.3 Send-Time Balance Recomputation
Immediately prior to invoking the messaging transport:
- The worker executes an atomic transaction to recalculate `Party.balancePaisa`.
- If `balancePaisa <= 0`, job status is set to `SKIPPED` with reason `BALANCE_CLEARED`.
- If the party has an unresolved `Transaction.isDisputed == true`, job is marked `SKIPPED` with reason `DISPUTED_TRANSACTION`.
- If `Party.harvestDueDate > now()`, job is marked `SKIPPED` with reason `HARVEST_PAUSE`.
- If `PromiseToPay.promiseDate > now()`, job is marked `SKIPPED` with reason `ACTIVE_PAYMENT_PROMISE`.

### 3.4 Retry Strategy & Dead-Letter Handling
- **Attempt Schedule**: Maximum 4 retries with exponential backoff:
  1. Retry 1: 5 minutes
  2. Retry 2: 15 minutes
  3. Retry 3: 60 minutes
  4. Retry 4: 240 minutes
- On the 5th consecutive failure, job status transitions to `DEAD_LETTER`.
- Dead-letter records appear on `/admin/messaging` and `/app/reminders` with a manual "Retry" or "Discard" action.

---

## 4. Webhook Contracts

### 4.1 Resend Email Webhook (`/api/webhooks/resend`)
- **Verification**: Headers `svix-id`, `svix-timestamp`, `svix-signature` verified against `RESEND_WEBHOOK_SECRET`.
- **Handled Events**:
  - `email.delivered`: Updates `ReceiptDelivery.status = DELIVERED`, logs timestamp.
  - `email.bounced`: Updates `ReceiptDelivery.status = BOUNCED`, adds email address to `EmailSuppression` table.
  - `email.complained`: Adds email to `EmailSuppression`, deactivates email delivery for customer.

### 4.2 Clerk / Auth Webhook (`/api/webhooks/clerk`)
- **Verification**: Svix signature verified against `CLERK_WEBHOOK_SECRET`.
- **Handled Events**:
  - `user.created`: Mirrors user account to PostgreSQL `User` record with `email` and `name`.
  - `user.updated`: Updates profile metadata.
  - `user.deleted`: Sets `User.deletedAt = now()` to maintain foreign key integrity.
