# KKGS Khata — Data Model & Schema Specification
**Contract ID:** `CONTRACT-003-DATA-MODEL`  
**Status:** Canonical  
**Applies to:** `architect`, `backend-core`, `backend-messaging`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `admin-portal`

---

## 1. Core Architectural Standards

### 1.1 Integer Paisa Standard
- **Zero Floating-Point Numbers**: Floating point representation (`Float`, `Double`) is strictly prohibited for monetary calculations.
- **Paisa Representation**: All financial values are stored in integer paisa as `BigInt` (1 PKR = 100 paisa; Rs 2,500.50 is stored as `250050n`).
- **Standardized Field Naming**: Every monetary column must bear the `Paisa` suffix:
  - `amountPaisa`
  - `balancePaisa`
  - `openingBalancePaisa`
  - `creditLimitPaisa`
  - `costPaisa`
  - `retailPricePaisa`
  - `wholesalePricePaisa`
  - `subtotalPaisa`
  - `deliveryFeePaisa`
  - `discountPaisa`
  - `totalPaisa`
  - `ratePaisa`
  - `balanceBeforePaisa`
  - `balanceAfterPaisa`
- **Arithmetic Rules**: Division and rounding take place exclusively at presentation time. In calculations, paisa is conserved without fractional loss.

### 1.2 Multi-Tenant Isolation & `shopId` Scoping
- Every operational entity belongs to a single store tenant and contains a foreign key `shopId` pointing to `Shop(id)`.
- Tenant tables enforce database-level composite indexes on `[shopId, createdAt]` or `[shopId, id]`.
- All database queries executed on behalf of store operations must supply `where: { shopId }` derived from the verified user session, never trusting client parameters.

### 1.3 Soft Delete Architecture
- Destructive actions on operational records must not drop rows immediately.
- Tables (`User`, `Party`, `Transaction`, `Product`) implement `deletedAt DateTime?`.
- Normal application queries must append `where: { deletedAt: null }`.
- Restorations (e.g., 10-second Undo action) clear `deletedAt` back to `null` and log the reversal in `AuditLog`.

### 1.4 Cryptographic Audit Hash Chains
All mutations in `AuditLog` and `AdminAuditLog` form a forward-linked, tamper-evident Merkle hash chain:
- Each row contains `prevHash String?` and `hash String?`.
- For the genesis log of a shop: `prevHash = "0".repeat(64)`.
- For subsequent rows:
  $$\text{hash} = \text{SHA256}(\text{prevHash} \parallel \text{createdAt.toISOString()} \parallel \text{shopId} \parallel \text{actorId} \parallel \text{action} \parallel \text{entityType} \parallel \text{entityId} \parallel \text{payloadJson})$$
- An integrity check function periodically verifies $\text{row}_n.\text{prevHash} == \text{row}_{n-1}.\text{hash}$.

---

## 2. Entity Groupings & Schema Topology

```
+--------------------------------------------------------------------------+
|                            PLATFORM & TENANCY                            |
|  +--------------------+         1:N         +-------------------------+  |
|  |        User        |-------------------->|       ShopMember        |  |
|  +--------------------+                     +-------------------------+  |
|            | 1:1                                         | N:1           |
|            v                                             v               |
|  +--------------------+         1:N         +-------------------------+  |
|  |     ConsentRecord  |                     |          Shop           |  |
|  +--------------------+                     +-------------------------+  |
|                                                          | 1:1           |
|                                                          v               |
|                                             +-------------------------+  |
|                                             |      ShopSettings       |  |
|                                             +-------------------------+  |
+--------------------------------------------------------------------------+
                               |
                               | 1:N
                               v
+--------------------------------------------------------------------------+
|                          CORE LEDGER & PARTIES                           |
|  +--------------------+         1:N         +-------------------------+  |
|  |       Party        |-------------------->|       Transaction       |  |
|  |  (Customer/Supply) |                     |    (Udhaar/Jama/Return) |  |
|  +--------------------+                     +-------------------------+  |
|      | 1:N            | 1:N                              | 1:1           |
|      v                v                                  v               |
|  +----------------+ +--------------------+  +-------------------------+  |
|  |InstallmentPlan | | CustomerLinkRequest|  |         Receipt         |  |
|  +----------------+ +--------------------+  | (Number, Hash, Token)   |  |
|      | 1:N            | 1:N                 +-------------------------+  |
|      v                v                                  | 1:N           |
|  +----------------+ +--------------------+               v               |
|  |  Installment   | | PaymentSubmission  |  +-------------------------+  |
|  +----------------+ +--------------------+  |       ReceiptLine       |  |
+---------------------------------------------+-------------------------+--+
                               |
                               | 1:N
                               v
+--------------------------------------------------------------------------+
|                         OPERATIONS & COMMERCE                            |
|  +--------------------+         1:N         +-------------------------+  |
|  |      Product       |-------------------->|        OrderItem        |  |
|  +--------------------+                     +-------------------------+  |
|            |                                             ^               |
|            | 1:N                                     1:N |               |
|            v                                +-------------------------+  |
|  +--------------------+                     |          Order          |  |
|  |    PosSaleItem     |                     +-------------------------+  |
|  +--------------------+                                                  |
|            ^                                                             |
|        1:N |                                                             |
|  +--------------------+                                                  |
|  |      PosSale       |                                                  |
|  +--------------------+                                                  |
+--------------------------------------------------------------------------+
                               |
                               | 1:N
                               v
+--------------------------------------------------------------------------+
|                         REMINDERS & AUTOMATION                           |
|  +--------------------+         1:N         +-------------------------+  |
|  |    ReminderRule    |-------------------->|       ReminderJob       |  |
|  +--------------------+                     | (IdempotencyKey, Stage) |  |
|            ^                                +-------------------------+  |
|        1:N |                                                             |
|  +--------------------+                                                  |
|  |  ReminderTemplate  |                                                  |
|  +--------------------+                                                  |
+--------------------------------------------------------------------------+
```

---

## 3. Detailed Model Specifications

### 3.1 Tenancy & Authentication
- **`User`**: System identity (Email, Phone, PasswordHash, Role, Verification status).
- **`Shop`**: Tenant root. Owns all ledger, staff, inventory, and reminder data.
- **`ShopSettings`**: Store parameters (legal name, phone, address, payment accounts, brand colors).
- **`ShopMember`**: Associates a `User` with a `Shop` under a designated `UserRole`.
- **`RolePermission`**: Fine-grained capability matrix toggling actions per role.
- **`VerificationOtp`**: 6-digit hashed verification tokens with 10-minute expiry and attempt tracking.
- **`TrustedDevice`**: Remembered browser hardware fingerprints for 30-day bypass of OTP challenge.
- **`ConsentRecord`**: Timestamped GDPR/PECA compliant privacy policy and terms acceptance log.

### 3.2 Ledger & Customer Portal
- **`Party`**: Customers and suppliers.
  - `khataNumber`: Gapless human-readable account number per shop (`C-0001`).
  - `balancePaisa`: Cached balance (Receivable if $>0$, Advance if $<0$).
  - `creditLimitPaisa`: Hard cap on udhaar.
  - `trustScore`: Calculated reliability metric (0-100).
  - `settlementMode`: `RUNNING` or `MONTHLY_HISAAB`.
  - `harvestDueDate`: Agricultural grace period pausing automated reminders.
- **`Transaction`**: Financial mutations.
  - `type`: `UDHAAR_GIVEN`, `PAYMENT_RECEIVED`, `DISCOUNT_WAIVER`, `BAD_DEBT_WRITEOFF`, `RETURN_CREDIT`.
  - `amountPaisa`: Positive integer value of transaction.
  - `quantity`, `unit`, `ratePaisa`: Physical units sold ("2 kg sugar @ Rs 160").
  - `isDisputed`: Boolean flag. While true, pauses reminder engine for this item.
  - `deletedAt`: Supports soft delete and instant undo.
- **`PaymentSubmission`**: Customer-initiated online payment records with screenshot proof awaiting owner review.
- **`CustomerLinkRequest`**: Pairing requests between authenticated `CUSTOMER` users and store `Party` records.
- **`InstallmentPlan` & `Installment`**: Structured amortization schedules for large credit debts.

### 3.3 Receipts & Gapless Sequences
- **`ReceiptSequence`**: Pessimistic locked transactional counter ensuring gapless sequential numbering per shop and calendar year (`KKGS-2026-000001`).
- **`Receipt`**:
  - `number`: Formatted sequence string.
  - `contentHash`: Cryptographic SHA-256 seal of items and amounts.
  - `publicTokenHash`: SHA-256 hash of the secure public viewing token.
  - `status`: `ISSUED`, `VOID`, `SUPERSEDED`.
  - `supersedesId`: Traceability pointer when an altered transaction supersedes a previous receipt.
- **`ReceiptLine`**: Itemized lines on the digital and thermal receipt.
- **`ReceiptDelivery`**: Dispatch log tracking email / WhatsApp notification states.
- **`ReceiptAccessLog`**: IP and User-Agent audit of every public token access.

### 3.4 Reminders & Smart Rules
- **`ReminderRule`**: Trigger configuration (e.g. 3 days before due, on due, 3 days overdue).
- **`ReminderTemplate`**: Multi-stage multilingual copy (Urdu, Roman Urdu, English).
- **`ReminderJob`**:
  - `idempotencyKey`: Unique composite `SHA256(partyId:ruleId:dueDate:stage)`. Prevents duplicate dispatches.
  - `status`: `QUEUED`, `PROCESSING`, `SENT`, `DELIVERED`, `SKIPPED`, `FAILED`, `DEAD_LETTER`.
  - `scheduledAt`: Execution target in `Asia/Karachi` time.
- **`QuietHours`**: Shop-configured dispatch blackout windows (9 PM to 9 AM, 5 daily prayer times, Jumma, Iftar).

### 3.5 POS, Inventory & Orders
- **`Category` & `Product`**: SKU, barcode, unit cost, retail price, stock tracking in milli-units (grams/milliliters), expiry dates.
- **`PosSale` & `PosSaleItem`**: Fast counter checkout receipts with change calculation and split payment tracking.
- **`Order` & `OrderItem`**: Delivery orders with Kanban progression (`PENDING`, `CONFIRMED`, `PACKING`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`).
- **`StaffAttendance` & `StaffSalaryPayment`**: Worker shifts, salary advances, and monthly payroll records.
