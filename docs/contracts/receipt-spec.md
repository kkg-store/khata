# KKGS Khata — Receipt Specification & Delivery Contract
**Contract ID:** `CONTRACT-006-RECEIPT-SPEC`  
**Status:** Canonical  
**Applies to:** `backend-messaging`, `backend-core`, `owner-pages-a`, `owner-pages-b`, `customer-portal`

---

## 1. Numbering Architecture: Gapless Sequence

Pakistani accounting standards and tenant audit compliance mandate **strictly gapless, strictly sequential receipt numbers**.

### 1.1 Receipt Number Format
$$\text{KKGS}-\text{YYYY}-\text{NNNNNN}$$
- `KKGS`: Store prefix (configurable per shop in `ShopSettings`).
- `YYYY`: 4-digit calendar year (e.g. `2026`).
- `NNNNNN`: 6-digit zero-padded monotonic integer starting at `000001`.

### 1.2 Pessimistic Lock Sequence Generator
To guarantee no gaps occur during concurrent operations or failed transactions:
```sql
-- Atomic sequence allocation inside the ledger transaction
SELECT "currentNumber"
FROM "ReceiptSequence"
WHERE "shopId" = $1 AND "year" = $2
FOR UPDATE;

UPDATE "ReceiptSequence"
SET "currentNumber" = "currentNumber" + 1
WHERE "shopId" = $1 AND "year" = $2;
```
The resulting number is committed in the same database transaction as `Receipt` and `Transaction`. If the transaction rolls back, the sequence does not advance.

---

## 2. Integrity & Cryptographic Seal

### 2.1 Content Hash
Every receipt includes a SHA-256 seal of its canonical representation:
```typescript
const canonicalPayload = JSON.stringify({
  number: receipt.number,
  shopId: receipt.shopId,
  partyId: receipt.partyId,
  issuedAt: receipt.issuedAt.toISOString(),
  amountPaisa: receipt.amountPaisa.toString(),
  balanceBeforePaisa: receipt.balanceBeforePaisa?.toString() ?? null,
  balanceAfterPaisa: receipt.balanceAfterPaisa?.toString() ?? null,
  lines: receipt.lines.map(l => ({
    description: l.description,
    quantity: l.quantity,
    unit: l.unit,
    ratePaisa: l.ratePaisa.toString(),
    amountPaisa: l.amountPaisa.toString(),
  })),
});

const contentHash = crypto.createHash("sha256").update(canonicalPayload).digest("hex");
```

### 2.2 Public Token & Anti-Enumeration
- Public links use a 32-byte cryptographic random token: `/r/[token]`.
- The database stores only `publicTokenHash = SHA256(token)`.
- Prevents database leaks from exposing active receipt URLs and prevents sequential ID scraping.
- Rate-limited to 60 requests per minute per IP. Every access is logged to `ReceiptAccessLog`.

---

## 3. Thermal Slip Layout & ESC/POS Spec

The on-screen `ReceiptSlip` component and physical Bluetooth/USB thermal printers (58mm / 80mm) render the identical standard layout.

```
+--------------------------------+
|  KAMRAN KARYANA GENERAL STORE  |
|      Main Bazaar, Daska        |
|      Tel: +92 300 1234567      |
+--------------------------------+
Receipt: KKGS-2026-000142
Date:    30-Nov-2026 10:15 AM
Customer: Ahmed Ali (C-0042)
Cashier:  Staff (Usman)
----------------------------------
ITEM           QTY    RATE  AMOUNT
----------------------------------
Sugar           2 kg   160   Rs 320
Cooking Oil     1 ltr  450   Rs 450
Daal Chana      1 kg   240   Rs 240
----------------------------------
Subtotal:                   Rs 1,010
Discount:                   - Rs  10
----------------------------------
TOTAL:                     Rs 1,000
Cash Tendered:             Rs 1,000
Change Due:                Rs     0
----------------------------------
Previous Balance:          Rs 2,500
Amount Paid:               Rs 1,000
Remaining Udhaar:          Rs 1,500
----------------------------------
    خریداری کا شکریہ!
  برائے مہربانی اپنا کھاتہ چیک رکھیں
+--------------------------------+
```

### 3.1 Formatting Specifications
- **58mm Printer**: 32 characters per line. Font A (12x24).
- **80mm Printer**: 48 characters per line.
- **Urdu Shaping**: Native ESC/POS bitmap printing or UTF-8 raster rendering ensures Nastaliq/Naskh Urdu characters connect properly without disjointed glyphs.

---

## 4. PDF Statement & Delivery Contract

### 4.1 Headless Rendering
- Receipts and customer statements render using headless Chromium via `@react-pdf/renderer` or Next.js HTML-to-PDF pipeline.
- Requires embedded `@font-face` for **Noto Nastaliq Urdu** and **Noto Naskh Arabic** to guarantee correct RTL ligature formation.
- Standard palette: Paper background (`#F6F7F6`), Pine headings (`#2C423F`), Slate lines (`#DADFDD`).

### 4.2 Email Delivery Spec
- Provider: Resend (fallback: Nodemailer SMTP).
- Template: React Email bilingual component.
- Content requirements:
  - Header: KKGS Logo, Store Name, verified sender address.
  - Body: Itemized table with balance before and after.
  - Urdu words for amount: e.g. "ایک ہزار روپے (Rs 1,000)".
  - Action button: "View Digital Receipt" linking to `/r/[token]`.
  - Footer: Statutory unsubscribe and shop contact details.
  - **Zero marketing content, zero external ad trackers.**

---

## 5. Correction & Credit Note Flow

When an entry is modified or deleted after a receipt was issued:
1. The original `Receipt` row transitions to `status = SUPERSEDED`.
2. A new `Receipt` record is created with `type = CREDIT_NOTE` or `CORRECTION`.
3. The new receipt sets `supersedesId = originalReceipt.id`.
4. A prominent banner displays on the web viewer and PDF:  
   *"This receipt supersedes KKGS-YYYY-XXXXXX issued on DD-MM-YYYY."*
