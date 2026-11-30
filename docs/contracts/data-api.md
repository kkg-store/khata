# KKGS Khata — Data API & Server Action Contract
**Contract ID:** `CONTRACT-004-DATA-API`  
**Status:** Canonical  
**Applies to:** `backend-core`, `backend-messaging`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `admin-portal`

---

## 1. Overview & Conventions

1. **Server Actions & Typed Queries**: Every mutation is an async Server Action validated with Zod. Every query returns strictly typed JSON-serializable payloads.
2. **BigInt Handling**: All `BigInt` monetary values are serialized as integer numbers or standard strings (`paisa: string` or `paisa: number`) when passed across the RSC/Client boundary to prevent JSON serialization errors.
3. **Uniform Error Structure**:
   ```typescript
   export type ApiResponse<T> =
     | { success: true; data: T }
     | { success: false; error: { code: string; message: string; details?: Record<string, string[]> } };
   ```

---

## 2. API Catalog by Page & Functional Area

### 2.1 Authentication & Onboarding

#### `signUpAction(input)`
- **Guard**: Public
- **Zod Input**:
  ```typescript
  z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(["OWNER", "CUSTOMER"]).default("CUSTOMER"),
    acceptedTerms: z.literal(true),
  })
  ```
- **Returns**: `{ success: true; userId: string; requiresOtp: true }`

#### `verifyOtpAction(input)`
- **Guard**: Public (Session pending verification)
- **Zod Input**:
  ```typescript
  z.object({
    email: z.string().email(),
    otp: z.string().length(6),
    purpose: z.enum(["SIGNUP_VERIFY", "NEW_DEVICE_LOGIN", "PASSWORD_RESET"]),
  })
  ```
- **Returns**: `{ success: true; user: UserDto; redirectUrl: string }`

#### `linkKhataAction(input)`
- **Guard**: `requireCustomerParty`
- **Zod Input**:
  ```typescript
  z.object({
    method: z.enum(["INVITE_CODE", "PHONE_REQUEST", "QR_CODE"]),
    inviteCode: z.string().optional(),
    shopSlug: z.string().optional(),
    customerPhone: z.string().optional(),
  })
  ```
- **Returns**: `{ success: true; status: "LINKED" | "PENDING_APPROVAL"; shopName: string }`

#### `onboardOwnerShopAction(input)`
- **Guard**: `requireRole("OWNER")`
- **Zod Input**:
  ```typescript
  z.object({
    shopName: z.string().min(2),
    fullName: z.string().min(3),
    phone: z.string().min(10),
    address: z.string().min(5),
    logoUrl: z.string().url().optional(),
    easypaisaTitle: z.string().optional(),
    easypaisaNumber: z.string().optional(),
    jazzcashTitle: z.string().optional(),
    jazzcashNumber: z.string().optional(),
  })
  ```
- **Returns**: `{ success: true; shopId: string; slug: string }`

---

### 2.2 Owner Home & Dashboard (`/app`)

#### `getOwnerHomeSummary()`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Input**: None (derives `shopId` from session)
- **Returns**:
  ```typescript
  {
    totalReceivablePaisa: string; // Lena hai
    totalPayablePaisa: string;    // Dena hai
    cashInHandPaisa: string;
    todaySalesPaisa: string;
    todayRecoveryPaisa: string;
    todayUdhaarPaisa: string;
    sparklineReceivable: number[]; // 30-day historical points
    onboardingChecklist: {
      isComplete: boolean;
      completedSteps: number;
      totalSteps: number;
      steps: Array<{ id: string; title: string; completed: boolean }>;
    };
  }
  ```

#### `getWhoOwesYouList(limit = 6)`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Returns**:
  ```typescript
  Array<{
    partyId: string;
    name: string;
    phone: string;
    balancePaisa: string;
    daysOverdue: number;
    trustScore: number;
    priorityScore: number;
  }>
  ```

#### `getFollowUpsDueToday()`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Returns**:
  ```typescript
  Array<{
    id: string;
    partyId: string;
    partyName: string;
    partyPhone: string;
    promiseDate: string;
    note: string;
    expectedAmountPaisa: string;
    isCompleted: boolean;
  }>
  ```

---

### 2.3 Khata & Customer Profile (`/app/khata`)

#### `getKhataList(params)`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Zod Input**:
  ```typescript
  z.object({
    query: z.string().optional(),
    filter: z.enum(["ALL", "OVERDUE", "DUE_THIS_WEEK", "ADVANCE", "ARCHIVED"]).default("ALL"),
    tagId: z.string().optional(),
    sortBy: z.enum(["NAME", "BALANCE_DESC", "OVERDUE_DAYS", "RECENT"]).default("BALANCE_DESC"),
    cursor: z.string().optional(),
    limit: z.number().max(100).default(50),
  })
  ```
- **Returns**: `{ customers: PartySummaryDto[]; nextCursor: string | null; totalCount: number }`

#### `createCustomerAction(input)`
- **Guard**: `requireShopMember(CREATE_ENTRIES)`
- **Zod Input**:
  ```typescript
  z.object({
    name: z.string().min(2),
    urduName: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    openingBalancePaisa: z.number().int().default(0),
    creditLimitPaisa: z.number().int().optional(),
    tagIds: z.array(z.string()).default([]),
    notes: z.string().optional(),
    email: z.string().email().optional(),
  })
  ```
- **Returns**: `{ success: true; party: PartyDetailDto }`

#### `getCustomerProfile(partyId)`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Returns**: Complete `PartyDetailDto` with balances, credit limit, trust score, and tabs metadata.

#### `getCustomerLedger(partyId, params)`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Zod Input**:
  ```typescript
  z.object({
    partyId: z.string(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    cursor: z.string().optional(),
    limit: z.number().default(30),
  })
  ```
- **Returns**: `{ entries: TransactionItemDto[]; runningBalancePaisa: string }`

#### `createLedgerEntryAction(input)`
- **Guard**: `requireShopMember(CREATE_ENTRIES)`
- **Zod Input**:
  ```typescript
  z.object({
    partyId: z.string(),
    type: z.enum(["UDHAAR_GIVEN", "PAYMENT_RECEIVED", "DISCOUNT_WAIVER"]),
    amountPaisa: z.number().int().positive(),
    note: z.string().optional(),
    quantity: z.number().optional(),
    unit: z.string().optional(),
    ratePaisa: z.number().int().optional(),
    paymentMethod: z.enum(["CASH", "EASYPAISA", "JAZZCASH", "BANK"]).default("CASH"),
    accountId: z.string().optional(),
    dueDate: z.string().optional(),
    receiptPhotoUrl: z.string().optional(),
    sendReceiptEmail: z.boolean().default(true),
  })
  ```
- **Returns**:
  ```typescript
  {
    success: true;
    transactionId: string;
    newBalancePaisa: string;
    receipt: { id: string; number: string; publicUrl: string };
  }
  ```

#### `deleteLedgerEntryAction(transactionId, reason)`
- **Guard**: `requireShopMember(DELETE_ENTRIES)`
- **Returns**: `{ success: true; undoToken: string; expiresAt: string }`

#### `undoAction(undoToken)`
- **Guard**: `requireShopMember(CREATE_ENTRIES)`
- **Returns**: `{ success: true; restoredEntityId: string }`

---

### 2.4 Quick Entry Sheet (`Host Shell`)

#### `quickEntryAction(input)`
- **Guard**: `requireShopMember(CREATE_ENTRIES)`
- **Zod Input**: Unified payload supporting `UDHAAR_GIVEN`, `PAYMENT_RECEIVED`, or `EXPENSE`.
- **Returns**: `{ success: true; entryId: string; balanceAfterPaisa: string; receiptUrl: string }`

---

### 2.5 Cashbook & Day-End Closing (`/app/cashbook`)

#### `getCashbookSummary(date)`
- **Guard**: `requireShopMember(VIEW_BALANCES)`
- **Returns**:
  ```typescript
  {
    openingBalancePaisa: string;
    cashInPaisa: string;
    cashOutPaisa: string;
    closingBalancePaisa: string;
    accounts: Array<{ id: string; name: string; type: string; balancePaisa: string }>;
    transactions: CashbookEntryDto[];
  }
  ```

#### `closeDayEndAction(input)`
- **Guard**: `requireShopMember(CLOSE_DAY_END)`
- **Zod Input**:
  ```typescript
  z.object({
    actualCashCountPaisa: z.number().int(),
    closingNotes: z.string().optional(),
  })
  ```
- **Returns**: `{ success: true; differencePaisa: string; status: "MATCHED" | "DISCREPANCY" }`

---

### 2.6 Counter / POS & Inventory (`/app/pos`, `/app/inventory`)

#### `completePosSaleAction(input)`
- **Guard**: `requireShopMember(OPERATE_POS)`
- **Zod Input**:
  ```typescript
  z.object({
    items: z.array(z.object({
      productId: z.string(),
      quantity: z.number().int().positive(),
      discountPaisa: z.number().int().default(0),
    })),
    paymentType: z.enum(["CASH", "UDHAAR", "EASYPAISA", "JAZZCASH", "BANK", "SPLIT"]),
    partyId: z.string().optional(), // Required if UDHAAR
    cashTenderedPaisa: z.number().int().optional(),
    customerPhone: z.string().optional(),
  })
  ```
- **Returns**: `{ success: true; receiptNumber: string; changePaisa: string; receiptUrl: string }`

#### `bulkPriceUpdateAction(input)`
- **Guard**: `requireShopMember(BULK_PRICE_UPDATE)`
- **Zod Input**:
  ```typescript
  z.object({
    categoryId: z.string().optional(),
    adjustmentType: z.enum(["PERCENTAGE", "FIXED"]),
    adjustmentValue: z.number(), // e.g. +10 for +10%
    previewOnly: z.boolean().default(false),
  })
  ```
- **Returns**: `{ success: true; updatedCount: number; previewItems?: PriceUpdatePreviewDto[] }`

---

### 2.7 Reminders & Receipts (`/app/reminders`, `/app/receipts`)

#### `getRemindersQueue()`
- **Guard**: `requireShopMember(MANAGE_REMINDERS)`
- **Returns**: `{ queue: ReminderJobDto[]; dryRunEnabled: boolean; globalKillSwitch: boolean }`

#### `resendReceiptAction(receiptId, channel, targetAddress)`
- **Guard**: `requireShopMember(RESEND_RECEIPTS)`
- **Zod Input**:
  ```typescript
  z.object({
    receiptId: z.string(),
    channel: z.enum(["EMAIL", "WHATSAPP"]),
    targetAddress: z.string(),
  })
  ```
- **Returns**: `{ success: true; deliveryId: string }`

---

### 2.8 Customer Portal Actions (`/me`)

#### `getCustomerPortalHome()`
- **Guard**: `requireCustomerParty`
- **Returns**:
  ```typescript
  {
    customerName: string;
    balancePaisa: string;
    balanceInWordsUrdu: string;
    nextDueDate: string | null;
    shop: { name: string; fullName: string; phone: string; address: string; logoUrl: string | null };
    pendingConfirmations: Array<{ id: string; date: string; amountPaisa: string; note: string }>;
    activeOrders: OrderSummaryDto[];
  }
  ```

#### `confirmLedgerEntryAction(transactionId)`
- **Guard**: `requireCustomerParty`
- **Returns**: `{ success: true; verifiedAt: string }`

#### `disputeLedgerEntryAction(input)`
- **Guard**: `requireCustomerParty`
- **Zod Input**:
  ```typescript
  z.object({
    transactionId: z.string(),
    disputeReason: z.string().min(5),
    photoUrl: z.string().optional(),
  })
  ```
- **Returns**: `{ success: true; isDisputed: true }`

#### `submitPaymentProofAction(input)`
- **Guard**: `requireCustomerParty`
- **Zod Input**:
  ```typescript
  z.object({
    amountPaisa: z.number().int().positive(),
    paymentMethod: z.enum(["EASYPAISA", "JAZZCASH", "BANK"]),
    transactionReference: z.string().min(4),
    screenshotUrl: z.string().url(),
  })
  ```
- **Returns**: `{ success: true; submissionId: string; status: "PENDING_APPROVAL" }`

---

### 2.9 Super Admin Actions (`/admin`)

#### `getAdminOverviewMetrics()`
- **Guard**: `requireAdmin`
- **Returns**:
  ```typescript
  {
    totalUsers: number;
    totalShops: number;
    activeShops7d: number;
    activeShops30d: number;
    totalEntriesRecorded: number;
    messagingHealth: { sent: number; failed: number; bounceRate: number };
  }
  ```

#### `revealUserPiiAction(userId, reason)`
- **Guard**: `requireAdmin`
- **Zod Input**: z.object({ userId: z.string(), reason: z.string().min(10) })
- **Returns**: `{ success: true; unmaskedPhone: string; unmaskedEmail: string }`

#### `toggleGlobalKillSwitchAction(reason)`
- **Guard**: `requireAdmin`
- **Zod Input**: z.object({ enabled: z.boolean(), reason: z.string().min(10) })
- **Returns**: `{ success: true; killSwitchActive: boolean }`
