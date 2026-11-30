# KKGS Khata — Permissions & Role-Based Access Control (RBAC) Contract
**Contract ID:** `CONTRACT-002-PERMISSIONS`  
**Status:** Canonical  
**Applies to:** `auth-engineer`, `backend-core`, `shell-engineer`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `admin-portal`

---

## 1. Role Definitions

KKGS Khata recognizes seven distinct system roles defined in `UserRole`:

| Role | Domain Scope | Description |
|---|---|---|
| `SUPER_ADMIN` | Global Platform | Platform operator. Manages tenants, infrastructure, compliance, system announcements, and health. No direct access to customer financial ledgers without explicit, time-bounded support grants. |
| `OWNER` | Shop Tenant | Ultimate tenant authority. Full read/write access to all financial data, staff management, shop settings, backups, write-offs, and billing. |
| `MANAGER` | Shop Tenant | Senior store operator. Manages daily inventory, orders, customer ledger entries, staff attendance, and reminders. Cannot delete tenant, change bank payouts, or revoke owner. |
| `STAFF` | Shop Tenant | Counter staff. Operates POS counter, records cash payments and customer udhaar, checks stock, and updates order states. Cannot delete entries, give unauthorized discounts, or view profit/loss. |
| `ACCOUNTANT` | Shop Tenant | Financial auditor. Read-only access to ledger, transactions, cashbook, tax summaries, and reports. Can export sales and expenses to CSV. Cannot create or alter operational records. |
| `DELIVERY` | Shop Tenant | Delivery personnel. Access limited to assigned orders, customer delivery addresses, map navigation links, and collection of payment upon delivery. |
| `CUSTOMER` | Customer Party | End consumer. Strictly isolated to their own customer profile (`Party`). Can view personal ledger, confirm/dispute entries, submit online payments, and place grocery delivery orders. |

---

## 2. Master Permission Matrix

The table below defines default capabilities by role. Shop owners may fine-tune operational staff permissions via `RolePermission` overrides in `/app/staff`.

| Action / Permission Key | `SUPER_ADMIN` | `OWNER` | `MANAGER` | `STAFF` | `ACCOUNTANT` | `DELIVERY` | `CUSTOMER` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Ledger & Transactions** | | | | | | | |
| `VIEW_BALANCES` (Shop-wide) | No* | Yes | Yes | Yes | Yes | No | No |
| `CREATE_ENTRIES` (Udhaar / Jama) | No | Yes | Yes | Yes | No | No | No |
| `EDIT_ENTRIES` (Modify note/amount) | No | Yes | Yes | Override | No | No | No |
| `DELETE_ENTRIES` (Soft-delete & Undo) | No | Yes | No | No | No | No | No |
| `GIVE_DISCOUNTS` (Waivers / Maf) | No | Yes | Yes | No | No | No | No |
| `OVERRIDE_CREDIT_LIMIT` (PIN required) | No | Yes | Yes | No | No | No | No |
| `DISPUTE_ENTRY` (Flag transaction) | No | Yes | Yes | Yes | No | No | Yes (Own) |
| `BAD_DEBT_WRITEOFF` | No | Yes | No | No | No | No | No |
| `EXPORT_DATA` (CSV / Excel) | No | Yes | Yes | No | Yes | No | No |
| **Cashbook & Accounts** | | | | | | | |
| `VIEW_CASHBOOK` | No | Yes | Yes | Yes | Yes | No | No |
| `RECORD_EXPENSE` | No | Yes | Yes | Yes | No | No | No |
| `TRANSFER_ACCOUNTS` (Bank / Drawer) | No | Yes | Yes | No | No | No | No |
| `CLOSE_DAY_END` | No | Yes | Yes | No | No | No | No |
| **Inventory & Counter (POS)** | | | | | | | |
| `OPERATE_POS` (Counter sales) | No | Yes | Yes | Yes | No | No | No |
| `MANAGE_INVENTORY` (Add/Edit items) | No | Yes | Yes | No | No | No | No |
| `BULK_PRICE_UPDATE` | No | Yes | Yes | No | No | No | No |
| `MANAGE_PURCHASES` (Supplier bills) | No | Yes | Yes | No | Yes | No | No |
| **Orders & Delivery** | | | | | | | |
| `MANAGE_ORDERS` (Kanban management) | No | Yes | Yes | Yes | No | No | No |
| `ASSIGN_DELIVERY` | No | Yes | Yes | Yes | No | No | No |
| `RECONCILE_DELIVERY` (Collect cash) | No | Yes | Yes | Yes | No | Yes (Assigned) | No |
| **Messaging, Receipts & Reminders**| | | | | | | |
| `MANAGE_REMINDERS` (Rules / Queue) | No | Yes | Yes | No | No | No | No |
| `SEND_MANUAL_REMINDER` (wa.me) | No | Yes | Yes | Yes | No | No | No |
| `RESEND_RECEIPTS` | No | Yes | Yes | Yes | No | No | No |
| `TRIGGER_REMINDER_KILL_SWITCH` | No | Yes | No | No | No | No | No |
| **Reports & Profit Analysis** | | | | | | | |
| `VIEW_REPORTS` (General summaries) | No | Yes | Yes | No | Yes | No | No |
| `VIEW_PROFIT` (P&L, Margins, Cost) | No | Yes | No | No | Yes | No | No |
| **Staff & Administration** | | | | | | | |
| `MANAGE_STAFF` (Invite, Payroll) | No | Yes | No | No | No | No | No |
| `CONFIGURE_SETTINGS` (Shop, Theme) | No | Yes | No | No | No | No | No |
| `MANAGE_BACKUPS` (Drive, Restore) | No | Yes | No | No | No | No | No |
| **Customer Portal Specific** | | | | | | | |
| `VIEW_OWN_LEDGER` | No | No | No | No | No | No | Yes |
| `CONFIRM_OWN_ENTRY` | No | No | No | No | No | No | Yes |
| `SUBMIT_PAYMENT_PROOF` | No | No | No | No | No | No | Yes |
| `REQUEST_GROCERY_ORDER` | No | No | No | No | No | No | Yes |
| `PROMISE_TO_PAY` | No | No | No | No | No | No | Yes |
| `REQUEST_CREDIT_LIMIT_INCREASE` | No | No | No | No | No | No | Yes |
| `MANAGE_HOUSEHOLD_MEMBERS` | No | No | No | No | No | No | Yes |
| `REQUEST_OWN_DATA_DELETION` | No | No | No | No | No | No | Yes |
| **Platform Administration (Admin)**| | | | | | | |
| `MANAGE_TENANTS` (Shops, Plans) | Yes | No | No | No | No | No | No |
| `MANAGE_USERS` (Suspend, Verify) | Yes | No | No | No | No | No | No |
| `REQUEST_SUPPORT_ACCESS` | Yes | No | No | No | No | No | No |
| `MANAGE_FEATURE_FLAGS` | Yes | No | No | No | No | No | No |
| `BROADCAST_SYSTEM_ANNOUNCEMENT`| Yes | No | No | No | No | No | No |
| `VIEW_PLATFORM_AUDIT` | Yes | No | No | No | No | No | No |
| `GLOBAL_MESSAGING_KILL_SWITCH` | Yes | No | No | No | No | No | No |

*\*`SUPER_ADMIN` can only view individual customer ledgers when granted explicit, active, time-bounded Support Access by the shop owner.*

---

## 3. Server-Side Enforcement Helpers

Authorization must be verified on the server in every Server Action and Route Handler. Never rely on client UI concealment alone.

### 3.1 `requireShopMember(shopId: string, permission?: PermissionKey)`
```typescript
export async function requireShopMember(
  requiredShopId?: string,
  permission?: PermissionKey
): Promise<{ user: User; member: ShopMember; shopId: string }>
```
- Retrieves authenticated user from session.
- Resolves active `shopId` from session context or URL route parameter.
- Ensures membership exists in `ShopMember` where `shopId == activeShopId` and `isActive == true`.
- If user is `OWNER`, permission check passes unconditionally.
- If user is `MANAGER` or `STAFF`, checks `RolePermission` table for granted permission override.
- Throws `UnauthorizedError` (HTTP 403) on violation and records suspicious attempts to `AuditLog`.

### 3.2 `requireCustomerParty()`
```typescript
export async function requireCustomerParty(): Promise<{ user: User; party: Party; shopId: string }>
```
- Asserts user role is `CUSTOMER`.
- Resolves `partyId` strictly from `Party.userId == session.user.id` or `CustomerAccount` link record.
- **Never accepts `partyId` from client POST body or query parameter.**
- Throws `UnauthorizedError` if no linked party exists.

### 3.3 `requireAdmin()`
```typescript
export async function requireAdmin(): Promise<{ user: User }>
```
- Asserts user role is `SUPER_ADMIN`.
- Verifies account status is active and not suspended.
- Requires action reason parameter (`reason: string`) for any mutating operation.
- Automatically writes entry to `AdminAuditLog` with actor ID, target entity, reason, and SHA-256 hash.

---

## 4. Privacy & Data Masking Contracts

### 4.1 Admin Portal Masking
1. **PII Masking**: By default, `/admin` lists mask sensitive customer and owner details:
   - Phone numbers: `+92 300 ••••123`
   - Email addresses: `k••••••@gmail.com`
   - Financial balances: `Rs •••••`
2. **Logged Reveal**: Clicking "Reveal PII" sends a request to `/api/admin/audit/reveal` requiring an administrative reason, which logs the unmasking event to `AdminAuditLog`.

### 4.2 Shopkeeper Privacy Mode
- In `/app`, shop owners can activate "Privacy Mode" (Header Eye Icon or PIN lock).
- When active, all financial figures on screen are blurred with CSS `filter: blur(8px)`.
- Re-revealing requires entering the shop's 4-digit security PIN or long-pressing the header toggle.
