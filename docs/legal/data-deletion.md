<!-- TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING -->
# Data Deletion and Account Erasure Policy for KKGS Khata

**Effective Date:** January 1, 2026  
**Last Updated:** November 30, 2026  
**Entity:** Kamran Karyana General Store ("KKGS Khata", "we", "us")  
**Compliance Standard:** PECA 2016, Pakistan Digital Data Protection Principles, and Provincial Sales Tax Statutes

---

## 1. Overview & Data Subject Rights

KKGS Khata respects your fundamental right to personal data privacy and the right to request deletion (*"Right to be Forgotten"*) of your personal profile and account credentials.

This Policy explains the statutory boundaries, procedural steps, and technological mechanisms involved when a registered user (whether a customer or a store staff member) requests the deletion of their personal information from KKGS Khata.

---

## 2. Statutory Reconciliation: Privacy vs. Fiscal Recordkeeping

In reconciling consumer privacy rights with Pakistani statutory accounting law, KKGS Khata operates under two legal mandates:

1. **Personal Identity Data Erasure:** Under data protection principles, users have the right to have direct personal identifiers (name, personal phone number, family relations, personal email, and residential delivery notes) permanently erased or anonymized from active systems.
2. **Statutory 7-Year Accounting Retention:** Under Provincial Sales Tax on Services Acts (PRA, SRB, KPRA, BRA) and commercial bookkeeping law, financial journals, sales receipts, credit notes, and ledger balances must be maintained for a statutory period of **seven (7) years**. 

### How We Reconcile Both Mandates:
When an account deletion request is finalized:
- **Direct PII is Scrubbed:** Your user record, password hash, phone number, device tokens, and contact emails are permanently purged or anonymized.
- **Historical Transactions are Pseudonymized:** Past financial transactions, gapless receipt records, and audit hash chains are preserved for statutory audit purposes, but your name is replaced with a non-identifiable label (e.g., *"Archived Customer #C-0482"*).
- **No Marketing or Contact:** The telephone number is scrubbed from reminder queues, and all automated notifications immediately cease permanently.

---

## 3. Preconditions for Deletion: Outstanding Balance Rule

**No customer account with an active outstanding debt (*Udhaar*) or unfulfilled pending grocery order may be deleted.**

1. **Clearance of Ledger Balance:** If your Khata indicates an outstanding debit balance ($> \text{Rs } 0$), you must settle the account in full at the store counter or via digital payment transfer before a deletion request can be finalized.
2. **Outstanding Advances:** If you have an advance credit balance ($< \text{Rs } 0$), you are entitled to collect your refund from the storekeeper prior to account closure.
3. **Pending Disputes:** Any active transaction dispute must be resolved or formally withdrawn prior to processing account deletion.

---

## 4. Step-by-Step Procedure to Request Account Deletion

### Method A: Self-Service via Customer Portal (`/me`)
1. Log in to your customer portal at `/me`.
2. Navigate to **Settings** (`/me/settings`).
3. Scroll to the **"Privacy & Account"** section.
4. Select **"Request Account Deletion"** (`حساب اور ڈیٹا حذف کرنے کی درخواست`).
5. Confirm that your outstanding balance is zero and provide an optional reason for departure.
6. Submit the request. A confirmation receipt with a unique Tracking Reference ID will be generated.

### Method B: Formal Email Request
If you cannot access the portal, send a written request to:
- **To:** `kkgstore.official@gmail.com`
- **Subject:** "Formal Data Erasure Request - [Your Registered Phone Number]"
- **Contents:** Full name, registered telephone number, Khata number (if known), and a declaration that all outstanding store dues have been cleared.

---

## 5. Processing Timeline & The 30-Day Statutory SLA

1. **Receipt & Verification (Day 1 - 3):** The compliance officer verifies identity via OTP or phone confirmation to prevent malicious deletion of accounts by third parties.
2. **Storekeeper Clearance (Day 4 - 7):** The storekeeper confirms that physical ledger books match the zero-balance status and that no cash or goods remain unsettled.
3. **Automated Anonymization & Purge (within 30 Days):**
   - The compliance officer executes the statutory erasure command.
   - User credentials, sessions, trusted device records, and biometric/PIN hashes are permanently deleted from database tables.
   - Direct personal profile records are anonymized.
   - A final confirmation is logged to the immutable `AdminAuditLog` with a cryptographic SHA-256 seal recording compliance with the statutory SLA.

---

## 6. What Data is Permanently Deleted vs. What is Retained

| Data Category | Action Taken Upon Approved Erasure | Retention Mechanism |
|---|---|---|
| Password Hash & Credentials | **Permanently Deleted** | Erased from `User` table |
| Active Login Sessions & Tokens | **Permanently Revoked & Deleted** | Purged from `Session` table |
| Trusted Devices (`TrustedDevice`) | **Permanently Deleted** | Erased |
| Push Notification Subscriptions | **Permanently Deleted** | Erased from `WebPushSubscription` |
| Delivery Addresses & GPS Notes | **Permanently Deleted** | Erased |
| Customer Profile Name & Phone | **Anonymized** | Replaced with `"Archived Customer"` |
| Historical Financial Transactions | **Retained in Anonymized State** | Preserved for 7-year sales tax audit |
| Gapless Receipt Number Sequence | **Retained in Anonymized State** | Preserved to maintain sequential tax registry |
| Cryptographic Audit Hash Chain | **Retained (Tamper-Evident Seal)** | Mathematical SHA-256 integrity preserved |

---

## 7. Contact for Compliance & Escalations

If your deletion request is not processed within the 30-day statutory SLA or if you believe your personal data is being improperly retained, you may contact our Chief Compliance Officer:

**Compliance Directorate**  
Kamran Karyana General Store  
Main Bazar, Pakistan  
Email: `kkgstore.official@gmail.com`  
Escalation Officer: `notabdullahtechs@gmail.com`  
Subject Header: "Statutory Privacy Escalation"
