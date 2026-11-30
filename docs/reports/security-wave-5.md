# Comprehensive Security, Privacy, and Authorization Audit Report (Wave 5)

**Auditor:** `security-legal`  
**Date:** November 30, 2026  
**Status:** Completed  
**Applicability:** Full monorepo code review, server actions, queries, API endpoints, reminder engine, cryptography, and Pakistani statutory compliance.

---

## 1. Executive Summary

A comprehensive, zero-modification security, privacy, dependency, and statutory compliance audit was conducted across the KKGS Khata codebase. 

The audit focused on:
1. **Multi-Tenant & Role Isolation:** Scoping of `shopId`, customer `partyId`, and administrative authorization guards (`requireAdmin()`, `requireShopMember()`, `requireCustomerParty()`).
2. **Cryptographic Integrity:** Verification of SHA-256 Merkle audit chains across customer ledgers and administrative operations.
3. **API & Webhook Resilience:** Fail-safe authentication on background crons and third-party webhooks (Svix / Resend).
4. **Data Privacy & Insecure Storage:** Direct object storage exposure, PII masking, and customer profile linking.
5. **Reminder Ethics:** Enforcement of Asia/Karachi quiet hours (21:00–09:00), Friday Jumma prayer pauses (12:30–14:30), Islamic prayer window skips, and polite Nastaliq phrasing.
6. **Pakistani Statutory Framework:** Alignment with the Prevention of Electronic Crimes Act (PECA 2016), Provincial Sales Tax on Services retention rules (7-year statutory period), and data deletion rights.

A total of **12 vulnerabilities and compliance defects** were identified: **4 Critical**, **4 High**, **3 Medium**, and **1 Low**. Every finding is detailed below with exact file paths, line numbers, realistic exploit scenarios, concrete remediation code, and the responsible owning agent.

---

## 2. Findings Ranked by Severity

```
+---------------+-------+-------------------------------------------------------------+
| Severity      | Count | Primary Categories                                          |
+---------------+-------+-------------------------------------------------------------+
| CRITICAL      |   4   | Tenant privilege escalation, cron bypass, webhook forgery,  |
|               |       | plaintext credential leak in example configuration          |
| HIGH          |   4   | Missing action RBAC, broken Merkle chain, public attachment |
|               |       | URLs, insecure customer phone auto-linking                  |
| MEDIUM        |   3   | Unthrottled submissions, missing CSP header, unbounded      |
|               |       | rate and discount values                                    |
| LOW           |   1   | Proxy middleware customer route divergence                  |
+---------------+-------+-------------------------------------------------------------+
```

---

### 2.1 Critical Severity Findings

#### FINDING-CRIT-01: Automatic Staff Privilege Escalation and Cross-Tenant Infection
- **File:** `src/server/authz/index.ts` (Lines 257–276) and `src/lib/ledger/context.ts` (Lines 21–49)
- **Owning Agent:** `backend-core`
- **Exploit Scenario:** 
  When a newly registered user or a user with the `CUSTOMER` role invokes an action that calls `resolveUserShop()` without providing an owned shop ID, the function falls back to querying the first active shop in the database:
  ```typescript
  const defaultShop = await prisma.shop.findFirst({ where: { isActive: true } });
  ```
  In `src/server/authz/index.ts`, if no membership exists, it automatically executes:
  ```typescript
  member = await prisma.shopMember.create({
    data: { shopId: defaultShop.id, userId, role: "STAFF", isActive: true },
  });
  ```
  Simultaneously, `getCurrentShopForUser()` in `src/lib/ledger/context.ts` resolves any unassigned user directly to the first store (`kkgs`) without verifying whether the user has storekeeper privileges. Consequently, any ordinary consumer or malicious actor who creates an account is silently granted `STAFF` permissions over the store's confidential ledger, enabling unauthorized viewing of customer balances, POS operations, and debt creation.
- **Concrete Fix Recommendation:**
  Remove the automatic `ShopMember.create` fallback and throw a strict `ForbiddenError`. If an authenticated user has no explicit ownership or active membership in the requested store, immediately deny access:
  ```typescript
  // REMOVE the fallback to prisma.shop.findFirst() in resolveUserShop:
  throw new ForbiddenError("No authorized shop membership found for your account");
  ```

---

#### FINDING-CRIT-02: Fail-Open Authentication on Automated Reminder Cron Route
- **File:** `src/app/api/cron/reminders/route.ts` (Lines 11–21)
- **Owning Agent:** `backend-messaging`
- **Exploit Scenario:**
  The 15-minute automated reminder scheduler checks the `CRON_SECRET` using a truthy conditional:
  ```typescript
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret) {
    if (!authHeader || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
  }
  ```
  If `CRON_SECRET` is unset, empty, or fails to load from the environment during deployment, `if (cronSecret)` evaluates to `false`. The endpoint becomes completely unauthenticated. Any anonymous user on the public internet can repeatedly invoke `GET /api/cron/reminders` or `POST /api/cron/reminders`, triggering mass reminder generation, depleting email quotas, and flooding customers with notifications.
- **Concrete Fix Recommendation:**
  Enforce a fail-closed check that rejects requests if the secret is unconfigured or if the header does not match:
  ```typescript
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "UNAUTHORIZED: Invalid or unconfigured CRON_SECRET" },
      { status: 401 }
    );
  }
  ```

---

#### FINDING-CRIT-03: Fail-Open Signature Verification on Inbound Resend Delivery Webhook
- **File:** `src/app/api/webhooks/resend/route.ts` (Lines 57–77)
- **Owning Agent:** `backend-messaging`
- **Exploit Scenario:**
  Inbound delivery receipts from Resend are verified via Svix HMAC cryptographic signatures, but the verification block is wrapped in an optional condition:
  ```typescript
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (secret) {
    const isValid = verifySvixSignature(...);
    if (!isValid) return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }
  ```
  If `RESEND_WEBHOOK_SECRET` is omitted from deployment configuration, all signature checks are bypassed. An attacker can POST crafted JSON payloads representing `email.bounced` or `email.complained` events. This allows an attacker to corrupt store suppression lists, mark legitimate customer invoices as failed, or spoof delivery timestamps.
- **Concrete Fix Recommendation:**
  Require `RESEND_WEBHOOK_SECRET` to be present and return an HTTP 500 error if unconfigured, or HTTP 401 if the signature is missing:
  ```typescript
  if (!secret) {
    console.error("CRITICAL: RESEND_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ error: "Webhook verification unavailable" }, { status: 500 });
  }
  ```

---

#### FINDING-CRIT-04: Hardcoded Production Seed Passwords in Version-Controlled Configuration
- **File:** `.env.example` (Lines 22 & 27) and `docs/contracts/env.md` (Lines 28 & 32)
- **Owning Agent:** `architect`
- **Exploit Scenario:**
  The tracked `.env.example` template contains real seed passwords:
  ```env
  SUPER_ADMIN_PASSWORD="kkgstoreadmin123@#Ghost"
  SEED_OWNER_PASSWORD="kkgstoreadmin123@#Ghost"
  ```
  Any staging or production environment seeded using these values provides an attacker with immediate super-administrative access to the `/admin` portal, permitting full tenant tampering and data exfiltration.
- **Concrete Fix Recommendation:**
  Replace hardcoded credentials in `.env.example` and `docs/contracts/env.md` with explicit placeholder tokens:
  ```env
  SUPER_ADMIN_PASSWORD="replace-with-secure-32-char-random-password"
  SEED_OWNER_PASSWORD="replace-with-secure-32-char-random-password"
  ```

---

### 2.2 High Severity Findings

#### FINDING-HIGH-01: Missing Role & Permission Verification in Primary Server Actions Suite
- **Files:** 
  - `src/app/actions/staff.ts` (Line 85)
  - `src/app/actions/backup.ts` (Lines 81, 172, 216)
  - `src/app/actions/customer.ts` (Line 509)
  - `src/app/actions/ledger.ts` (Line 43)
- **Owning Agent:** `owner-pages-c` (Staff/Backup), `owner-pages-a` (Ledger/Customer), `backend-core`
- **Exploit Scenario:**
  Critical mutations in `src/app/actions/*` rely on `requireCurrentShop()`, which only verifies authentication (`requireVerifiedUser()`) without verifying user roles (`OWNER`, `MANAGER`, `STAFF`).
  - In `src/app/actions/staff.ts:addStaffMemberAction`, any user can add staff members, alter salaries, and assign roles.
  - In `src/app/actions/backup.ts:exportShopBackupAction`, any user can download unmasked tenant backups.
  - In `src/app/actions/backup.ts:restoreShopBackupAction`, any user can trigger system restore routines.
  - In `src/app/actions/customer.ts:rejectPaymentSubmissionAction`, any user can reject customer payment proofs.
- **Concrete Fix Recommendation:**
  Refactor all server actions to enforce `requireShopMember()` with the required capability key:
  ```typescript
  // Example for addStaffMemberAction:
  const { user, shop } = await requireShopMember(undefined, "MANAGE_STAFF");
  
  // Example for exportShopBackupAction & restoreShopBackupAction:
  const { user, shop } = await requireShopMember(undefined, ["OWNER"]);
  ```

---

#### FINDING-HIGH-02: Broken Cryptographic Merkle Hash Chain in Ledger Actions
- **File:** `src/lib/ledger/audit.ts` (Lines 24–45)
- **Owning Agent:** `backend-core`
- **Exploit Scenario:**
  While `src/server/audit/index.ts` implements a full SHA-256 Merkle chain (`createAuditChainEntry`), the main UI actions in `src/app/actions/ledger.ts`, `src/app/actions/cashbook.ts`, `src/app/actions/customer.ts`, and `src/app/actions/security.ts` call `createAuditLog()` from `src/lib/ledger/audit.ts`.
  This function creates `AuditLog` rows without computing `prevHash` or `hash`, leaving both columns `null`. Consequently, ledger transactions created from the primary web application do not possess a verifiable cryptographic seal, breaking tamper-evident requirements for PECA 2016 and provincial sales tax audits.
- **Concrete Fix Recommendation:**
  Update `createAuditLog()` in `src/lib/ledger/audit.ts` to compute and record `prevHash` and `hash` forward-chained from the preceding shop audit entry, or unify all calls onto `createAuditChainEntry()` from `src/server/audit/index.ts`.

---

#### FINDING-HIGH-03: Insecure Direct Object Storage: Public URLs for Private Financial Attachments
- **File:** `src/lib/storage/supabase.ts` (Lines 62–68)
- **Owning Agent:** `backend-core`
- **Exploit Scenario:**
  `uploadToSupabaseStorage()` generates public URLs for all uploaded files:
  ```typescript
  const publicUrl = `${cleanBaseUrl}/storage/v1/object/public/${bucket}/${filePath}`;
  ```
  Customer transaction dispute proofs, signatures, and payment screenshots containing sensitive personal bank details and account balances are stored in a publicly accessible bucket. Anyone who obtains or guesses the file path can inspect these private financial records without authentication.
- **Concrete Fix Recommendation:**
  Store private documents in a private bucket and generate time-bounded signed URLs (expiring in 15 minutes) using Supabase's `createSignedUrl` API, as mandated by Section 13 of `PROMPT.md`.

---

#### FINDING-HIGH-04: Substring Phone Number Auto-Linking in Customer Context
- **File:** `src/features/customer/server/queries.ts` (Lines 68–105)
- **Owning Agent:** `customer-portal`
- **Exploit Scenario:**
  `getCustomerPartyContext()` attempts to link unlinked accounts using phone matching:
  ```typescript
  if (!party && cleanPhone && cleanPhone.length >= 7) {
    const matchedParty = await prisma.party.findFirst({
      where: { phone: { contains: cleanPhone }, deletedAt: null },
    });
    if (matchedParty) {
      party = await prisma.party.update({
        where: { id: matchedParty.id },
        data: { userId: user.id },
      });
    }
  }
  ```
  Using `contains` with as few as 7 digits allows an attacker whose phone shares 7 consecutive digits with an existing customer to hijack that customer's `Party` profile. Once linked, the attacker gains full access to the victim's debt ledger, order history, and payment slips. Furthermore, this auto-linking occurs without requiring phone OTP verification.
- **Concrete Fix Recommendation:**
  Require strict equality on normalized E.164 phone numbers (`phone: cleanPhone`), assert that `user.phoneVerified` is true, and require customer link confirmation via storekeeper invite or 6-digit verification code.

---

### 2.3 Medium Severity Findings

#### FINDING-MED-01: Unthrottled Customer Submissions and Offline Sync Endpoints
- **Files:** 
  - `src/features/customer/server/actions.ts` (Lines 53, 91, 120)
  - `src/app/api/offline/sync/route.ts` (Line 6)
- **Owning Agent:** `customer-portal` / `backend-core`
- **Exploit Scenario:**
  While login and OTP endpoints are protected via `checkRateLimit()`, customer actions (`submitCustomerPaymentProofAction`, `disputeCustomerEntryAction`, and `/api/offline/sync`) lack rate limiting. A malicious customer or automated script can flood a store with bogus disputes or fake payment submissions, causing operational disruption and storage exhaustion.
- **Concrete Fix Recommendation:**
  Apply `checkRateLimit("customer_submission", user.id, 10, 60)` to all customer mutation handlers.

---

#### FINDING-MED-02: Missing Content-Security-Policy (CSP) in HTTP Security Headers
- **File:** `next.config.ts` (Lines 13–37)
- **Owning Agent:** `architect`
- **Exploit Scenario:**
  `nextConfig.headers()` configures HSTS, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy, but does not define a `Content-Security-Policy`. The lack of a strict CSP increases exposure to cross-site scripting (XSS), script injection via compromised npm dependencies, and unauthorized data exfiltration.
- **Concrete Fix Recommendation:**
  Add a strict CSP to `next.config.ts`:
  ```typescript
  {
    key: "Content-Security-Policy",
    value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self'; connect-src 'self' https:; frame-ancestors 'none';"
  }
  ```

---

#### FINDING-MED-03: Absence of Positive Bounds Validation on Unit Rates and Discounts
- **Files:** `src/app/actions/ledger.ts` (Line 51) and `src/app/actions/pos.ts` (Line 57)
- **Owning Agent:** `owner-pages-a` / `owner-pages-b`
- **Exploit Scenario:**
  `ratePkr` and `discountPkr` are parsed using `pkrStringToPaisa()`, which permits negative values (`/^-?\d+(\.\d{1,2})?$/`). If an operator or compromised client inputs a negative discount (e.g., `-500`), the cart total artificially inflates, or if a negative unit rate is provided, ledger debit calculations can be inverted.
- **Concrete Fix Recommendation:**
  Enforce explicit positive bounds checks:
  ```typescript
  if (discountPaisa < 0n) throw new Error("Discount cannot be negative");
  if (ratePaisa !== null && ratePaisa <= 0n) throw new Error("Rate must be positive");
  ```

---

### 2.4 Low Severity Findings

#### FINDING-LOW-01: Route Redirection Divergence for Customer Portal in Proxy Middleware
- **File:** `src/proxy.ts` (Lines 245–257)
- **Owning Agent:** `auth-engineer`
- **Exploit Scenario:**
  `src/proxy.ts` enforces role isolation by checking whether a customer path starts with `/customer`. If a customer navigates to `/me` (the canonical path specified in `docs/contracts/routes.md`), the proxy marks it as unauthorized and redirects the user to `/customer`.
- **Concrete Fix Recommendation:**
  Add `/me` and `/me/**` to the allowed path prefix array for the `CUSTOMER` role in `src/proxy.ts`:
  ```typescript
  if (role === "CUSTOMER") {
    const allowed =
      pathname.startsWith("/customer") ||
      pathname.startsWith("/me") ||
      pathname.startsWith("/api/customer") ||
      pathname.startsWith("/settings/security") ||
      pathname.startsWith("/link");
  ```

---

## 3. Reminder & Messaging Conduct Compliance Audit

The reminder engine (`src/lib/reminders/quiet-hours.ts`, `src/lib/reminders/engine.ts`, `src/server/reminders/planner.ts`, and `src/server/reminders/dispatcher.ts`) was audited against Islamic and Pakistani consumer conduct guidelines:

### 3.1 Quiet Hours & Prayer Protection Verification
- **Asia/Karachi Night Hours (21:00–09:00 PKT):** Fully implemented in `isNightQuietHour()`. Messages scheduled during these hours are automatically deferred.
- **Friday Jumma Pause (12:30–14:30 PKT):** Fully verified in `isFridayJummaPause()` (`day === 5 && timeDecimal >= 12.5 && timeDecimal <= 14.5`).
- **Five Daily Prayer Windows:** Fully verified in `isPrayerWindow()`. The engine skips dispatch during Fajr (05:00–06:30), Dhuhr (12:30–13:45), Asr (16:00–17:15), Maghrib (18:00–19:15), and Isha (19:45–21:00).
- **Ramadan Post-Iftar Shift:** Configurable flag present in `QuietHoursConfig`.

### 3.2 Tone & Anti-Shaming Conduct Verification
- **Tone Analysis:** Templates in `REMINDER_TEMPLATES` utilize courteous Urdu Nastaliq (`السلام علیکم {customerName} صاحب!`, `محترم {customerName} صاحب!`) and professional English.
- **Dignity & Privacy:** Reminders are transmitted privately to the customer. No broadcast lists, social sharing, or public disclosure mechanisms exist.
- **Dispute & Balance Safety:** At dispatch time, balances are recomputed in real time. Reminders are skipped if the balance is cleared ($\le 0$), if an active dispute exists, or if a promise to pay is pending.

---

## 4. Cryptographic Hash Chain Audit

### 4.1 Administrative Audit Log (`AdminAuditLog`)
- **Status:** PASS.
- Implemented in `src/features/admin/audit/audit-helper.ts`.
- Uses deterministic forward chaining: `hash = SHA256(prevHash || date || adminId || action || targetType || targetId || reason || metadata)`.
- Verification function `verifyAdminAuditChain()` traverses records from the genesis hash (`0000...0000`) and correctly detects record tampering or deletions.

### 4.2 Customer Ledger Audit Log (`AuditLog`)
- **Status:** DEFECT IDENTIFIED (See `FINDING-HIGH-02`).
- The calculation engine `createAuditChainEntry()` in `src/server/audit/index.ts` is mathematically sound, but primary UI server actions bypass it in favor of `createAuditLog()` in `src/lib/ledger/audit.ts`, resulting in null hashes.

---

## 5. Third-Party Notices & Legal Policy Templates

All required statutory templates and attribution documents have been generated:
1. `docs/THIRD_PARTY_NOTICES.md`: Complete audit of all 36 production dependencies, 7 development dependencies, and 6 open-source web fonts with SPDX identifiers.
2. `docs/legal/privacy-policy.md`: Comprehensive privacy policy under PECA 2016 and sales tax retention rules, disclosing all 5 sub-processors (Vercel, Neon/Supabase, Resend, Google, Upstash) and cross-border processing.
3. `docs/legal/terms-of-service.md`: Complete commercial and software usage terms.
4. `docs/legal/acceptable-use.md`: Anti-shaming, anti-fraud, and anti-harassment rules citing PECA Section 18.
5. `docs/legal/cookie-policy.md`: Disclosure of essential session and local storage mechanisms, with zero advertising trackers.
6. `docs/legal/refund-and-delivery.md`: Retail grocery delivery, inspection, return windows, and SaaS terms.
7. `docs/legal/data-deletion.md`: Statutory 30-day erasure SLA and 7-year accounting retention reconciliation.

---

## 6. Actionable Remediation Matrix by Owning Agent

| Agent | Finding ID | Severity | File & Component | Action Required |
|---|---|:---:|---|---|
| `backend-core` | `FINDING-CRIT-01` | **CRITICAL** | `src/server/authz/index.ts:257` | Remove auto-staff fallback in `resolveUserShop` |
| `backend-messaging` | `FINDING-CRIT-02` | **CRITICAL** | `src/app/api/cron/reminders/route.ts:14` | Make cron authentication fail-closed |
| `backend-messaging` | `FINDING-CRIT-03` | **CRITICAL** | `src/app/api/webhooks/resend/route.ts:65` | Make Svix webhook verification mandatory |
| `architect` | `FINDING-CRIT-04` | **CRITICAL** | `.env.example:22` | Replace plaintext seed passwords with placeholders |
| `owner-pages-c` | `FINDING-HIGH-01` | **HIGH** | `src/app/actions/staff.ts:85`, `backup.ts:81` | Add `requireShopMember()` checks on sensitive actions |
| `backend-core` | `FINDING-HIGH-02` | **HIGH** | `src/lib/ledger/audit.ts:24` | Populate `prevHash` and `hash` in `createAuditLog` |
| `backend-core` | `FINDING-HIGH-03` | **HIGH** | `src/lib/storage/supabase.ts:62` | Use private bucket with 15-minute signed URLs |
| `customer-portal` | `FINDING-HIGH-04` | **HIGH** | `src/features/customer/server/queries.ts:70` | Enforce strict phone matching & verification |
| `customer-portal` | `FINDING-MED-01` | **MEDIUM** | `src/features/customer/server/actions.ts:53` | Add rate limiting to customer submission actions |
| `architect` | `FINDING-MED-02` | **MEDIUM** | `next.config.ts:13` | Configure Content-Security-Policy header |
| `owner-pages-a` | `FINDING-MED-03` | **MEDIUM** | `src/app/actions/ledger.ts:51`, `pos.ts:57` | Enforce positive bounds on rates and discounts |
| `auth-engineer` | `FINDING-LOW-01` | **LOW** | `src/proxy.ts:247` | Add `/me` to allowed customer paths in proxy |
