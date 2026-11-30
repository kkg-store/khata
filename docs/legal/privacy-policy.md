<!-- TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING -->
# Privacy Policy for KKGS Khata (Kamran Karyana General Store)

**Effective Date:** January 1, 2026  
**Last Updated:** November 30, 2026  
**Entity:** Kamran Karyana General Store ("KKGS", "we", "our", or "us")  
**Application:** KKGS Khata Web Application, Mobile Portal, and Android Trusted Web Activity (TWA)

---

## 1. Introduction & Statutory Framework

Kamran Karyana General Store operates KKGS Khata, a dual-purpose digital ledger (*Khata*), inventory management, and customer grocery portal. We take data privacy and confidentiality with the utmost seriousness.

This Privacy Policy explains how we collect, process, store, disclose, and protect personal and financial data when you access KKGS Khata at `/app` (storekeeper and staff ledger), `/me` (customer portal), or via our Android application.

This policy has been designed in compliance with applicable laws of the Islamic Republic of Pakistan, including:
1. **The Prevention of Electronic Crimes Act, 2016 (PECA 2016)**, specifically protecting against unauthorized access, electronic fraud, identity theft, and safeguarding natural persons' dignity.
2. **The Pakistan Digital Personal Data Protection Principles & Guidelines**.
3. **Provincial Sales Tax on Services Acts** (governing statutory financial ledger and invoice retention schedules).

---

## 2. Information We Collect

We collect information necessary to maintain accurate bookkeeping, process grocery orders, record credit (*udhaar*), verify digital receipts, and protect ledger integrity.

### 2.1 Information Collected from Store Owners & Staff
- **Identification & Account Data:** Full name, phone number, business title, store address, email address, password hash (Argon2id), role designation (`OWNER`, `MANAGER`, `STAFF`, `ACCOUNTANT`, `DELIVERY`).
- **Store Configuration & Payout Details:** Store name, legal trade name, tax registration number (NTN/STRN if registered), local wallet accounts (EasyPaisa, JazzCash, Meezan Bank / Bank Alfalah account numbers), store geolocation, and receipt customization settings.
- **Operational & Audit Telemetry:** IP addresses, login timestamps, device user-agents, trusted device fingerprints, and SHA-256 cryptographic audit logs of all ledger mutations.

### 2.2 Information Collected from Customers (*Parties*)
- **Customer Profile Data:** Customer name, Urdu display name, primary mobile telephone number, secondary family contact numbers, physical home or delivery address, customer account number (*Khata Number* e.g., `C-0001`), and customer tags (e.g., household, neighborhood segment).
- **Financial Ledger & Transaction Data:** Running ledger balance (*Baqaya / Udhaar*), entry history (dates, amounts in integer Paisa, goods purchased, unit rates, quantities in milligrams/grams/kilograms, item notes), settlement payments, and repayment promises.
- **Verification & Dispute Artifacts:** Customer-submitted bank transfer transaction IDs (TIDs), digital signatures, transaction dispute notes, and uploaded payment receipt screenshots.
- **Delivery & Grocery Orders:** Shopping cart line items, selected delivery time slots, delivery address instructions, order cancellation reasons, and feedback.

### 2.3 Information Collected Automatically
- **System Logs & Session Data:** Authenticated session identifiers, session expiration dates, IP addresses, client HTTP headers, error traces, and offline synchronization timestamps.
- **Security & Integrity Data:** Cryptographic SHA-256 Merkle hashes chaining ledger transactions and administrative access events.

---

## 3. Lawful Basis and Purpose of Processing

We process personal and financial data strictly for the following legitimate commercial and statutory purposes:

| Category of Data | Purpose of Processing | Lawful Basis |
|---|---|---|
| Customer Name, Phone, Balance | Maintaining store ledger (*Udhaar Khata*), balance calculation, and receipt generation | Contractual necessity & legitimate business interest |
| Transaction History & Audit Chains | Ensuring mathematical auditability, preventing fraud, and resolving transaction disputes | PECA 2016 compliance & fiscal statutory obligations |
| Payment Screenshots & TIDs | Verifying manual bank, EasyPaisa, or JazzCash customer settlements | Fulfillment of financial transaction |
| Mobile Phone & Email Address | Automated payment reminders, electronic receipts, security OTP alerts | Explicit consent & customer relationship |
| Delivery Address & Location | Fulfillment and dispatch of grocery store orders | Contractual performance |
| System & Audit Logs | Fraud detection, security incident response, cryptographic chain verification | Legal obligation under PECA Section 32 |

---

## 4. Sub-processors and Third-Party Disclosures

We do not sell, rent, lease, or commercialize customer debtor lists, phone numbers, or purchasing habits to any advertising network, third-party broker, or commercial aggregator. 

To deliver KKGS Khata, we engage the following sub-processors under strict confidentiality and security terms:

| Sub-Processor | Role / Function | Corporate Headquarters | Processing Location |
|---|---|---|---|
| **Vercel Inc.** | Serverless application hosting, edge proxy, and asset delivery | San Francisco, CA, USA | Global Edge / USA |
| **Neon / Supabase Inc.** | Managed PostgreSQL relational database & object storage (encrypted backups, vouchers) | San Francisco, CA, USA | AWS US-East-1 / Frankfurt |
| **Resend Inc.** | Transactional email dispatch for OTP codes, invoices, and digital receipts | San Francisco, CA, USA | USA |
| **Google LLC** | Google Workspace OAuth authentication and Google Drive backup synchronization | Mountain View, CA, USA | USA / Global |
| **Upstash Inc.** | Serverless Redis sliding-window rate limiting & QStash asynchronous cron queue | San Francisco, CA, USA | USA |

### 4.1 Cross-Border Processing Disclosure
By utilizing KKGS Khata, you explicitly acknowledge and consent that your encrypted personal and bookkeeping data will be hosted, processed, and backed up in enterprise data centers located outside Pakistan (principally in the United States and European Union). All data transmitted across national borders is protected using Transport Layer Security (TLS 1.3 / HTTPS) and industry-standard AES-256 encryption.

---

## 5. Polite Communication, Debt Reminders & Dignity Protection

In strict alignment with the dignity provisions of **PECA 2016** and Islamic business ethics:
1. **Zero Third-Party Shaming:** Reminder messages and balance summaries are dispatched exclusively to the direct contact coordinates of the debtor customer. Under no circumstances are customer balances publicized, broadcast to neighborhood groups, or shared with third parties.
2. **Quiet Hours & Prayer Times Protection:** Automated reminders are strictly restricted to respectful daytime hours (between 09:00 AM and 09:00 PM Asia/Karachi time). The reminder engine automatically pauses message dispatch during:
   - Friday Jumma prayer hours (12:30 PM to 02:30 PM PKT).
   - Daily prayer windows (Fajr, Dhuhr, Asr, Maghrib, Isha).
   - Pre-Iftar fasting hours during the Holy month of Ramadan.
3. **Respectful Language:** All automated reminders utilize polite, culturally sensitive Urdu (*Nastaliq*) and English wording. Coercive, harassing, or defamatory language is strictly barred from all system templates.
4. **Immediate Pause on Disputes:** If a customer marks a ledger entry as disputed or records an active promise to pay, all automated notifications are immediately halted pending human storekeeper review.

---

## 6. Data Retention & Statutory Fiscal Requirements

1. **Active Ledger Records:** Financial ledger entries, customer profiles, and transaction records remain active for as long as the store maintains its account on KKGS Khata.
2. **7-Year Statutory Accounting Retention:** Under Pakistani commercial practice and provincial Sales Tax on Services regulations, books of account, sales tax invoices, credit notes, and ledger journals must be maintained for a statutory period of **seven (7) years**. Even if a customer account is soft-deleted, underlying transaction records are preserved in immutable, soft-deleted state to satisfy tax, audit, and legal defense requirements.
3. **Authentication Logs & Session Tokens:** Ephemeral session cookies, OTP tokens, and temporary login attempts are automatically purged or rotated within 10 to 30 days.

---

## 7. Data Subject Rights & Data Deletion Requests

Subject to applicable laws and our statutory record-keeping duties, customers and store users have the following rights:

1. **Right of Access & Inspection:** Customers may inspect their complete ledger, payment history, and receipt archive at any time via the `/me` portal.
2. **Right to Rectification & Dispute:** Customers may submit formal dispute requests directly against any contested transaction with accompanying notes and photographic proof.
3. **Right to Opt-Out of Marketing:** Electronic receipts contain zero advertising material. Reminder communications can be paused by storekeepers upon request.
4. **Right to Request Account Deletion:** 
   - A customer may submit a data erasure request via `/me/settings` or by contacting `kkgstore.official@gmail.com`.
   - In accordance with our **Data Deletion Policy**, upon receiving a verified erasure request:
     - Direct identity markers (name, phone number, household details, email) will be anonymized or scrubbed.
     - Active ledger balances must be settled prior to account deactivation.
     - Historical transaction records will be retained in anonymized format (*"Archived Customer #XXXX"*) to maintain mathematical ledger integrity and satisfy 7-year fiscal obligations.

---

## 8. Security & Cryptographic Safeguards

We implement defense-in-depth technical and organizational controls:
- **Argon2id Password Hashing:** Passwords are never stored in plaintext and are salted and hashed using Argon2id.
- **Cryptographic Merkle Chains:** Ledger transactions and administrative actions are sealed with sequential SHA-256 cryptographic hashes (`prevHash` $\rightarrow$ `hash`), creating a tamper-evident audit trail that exposes any unauthorized database tampering.
- **Integer Paisa Precision:** All monetary amounts are computed strictly in integer Paisa ($1\text{ PKR} = 100\text{ Paisa}$) to eliminate floating-point discrepancies.
- **Privacy Mode:** Storekeepers can activate header Privacy Mode to blur financial balances on counter screens when customers or visitors are nearby.
- **Two-Factor Authentication (TOTP):** Store owners and administrators may configure time-based one-time password (TOTP) apps (Google Authenticator) for account security.

---

## 9. Contact & Data Protection Officer

For privacy inquiries, statutory notifications under PECA 2016, or data erasure requests, please contact:

**Data Protection & Compliance Officer**  
Kamran Karyana General Store (KKGS Khata)  
Main Bazar, Pakistan  
Email: `kkgstore.official@gmail.com`  
Support Contact: `notabdullahtechs@gmail.com`  
Phone: `+92-300-0000000`
