<!-- TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING -->
# Terms of Service for KKGS Khata

**Effective Date:** January 1, 2026  
**Last Updated:** November 30, 2026  
**Entity:** Kamran Karyana General Store ("KKGS", "the Store", "we", "us")  
**Target Users:** Store Owners, Store Managers, Counter Staff, Delivery Personnel, and Registered Customers

---

## 1. Acceptance of Terms

By accessing, registering for, or using the KKGS Khata software application, whether via web browser (`/app`, `/me`, `/admin`) or via the Android Trusted Web Activity (TWA) application, you agree to be legally bound by these Terms of Service ("Terms") and our Privacy Policy.

If you are entering into these Terms on behalf of an enterprise or store partnership, you warrant that you possess the full legal authority to bind that entity. If you do not agree to these Terms, you must immediately terminate use of the service.

---

## 2. Platform Architecture & Service Descriptions

KKGS Khata is a proprietary commercial and accounting software platform that facilitates:
1. **Storekeeper Ledger & Counter POS (`/app`):** Recording cash sales, counter inventory, credit purchases (*udhaar*), debt settlements (*jama*), expenses, digital receipts, staff attendance, and financial reporting.
2. **Customer Self-Service Portal (`/me`):** Real-time ledger balance reviews, invoice and digital receipt downloads, submission of payment references (EasyPaisa, JazzCash, Bank Transfer), dispute lodging, and neighborhood grocery ordering.
3. **Delivery Management (`/delivery`):** Order fulfillment dispatch, transit routing, and cash-on-delivery reconciliation.
4. **Administrative Oversight (`/admin`):** Platform tenant health monitoring, cryptographic audit inspection, and statutory compliance controls.

---

## 3. Account Registration, Identity & Security

### 3.1 Account Creation & Roles
Users must register with an authentic identity and valid mobile telephone number or email address. User privileges are governed strictly by assigned system roles:
- `OWNER`: Store proprietor with ultimate financial and administrative authority.
- `MANAGER`: Senior operator authorized to manage inventory, customer ledgers, and staff attendance.
- `STAFF`: Counter personnel authorized to ring POS sales and log payments.
- `ACCOUNTANT`: Read-only financial auditor authorized to inspect balances and export tax records.
- `DELIVERY`: Logistics personnel restricted to assigned delivery manifests and cash collection.
- `CUSTOMER`: Store customer restricted strictly to their own personal Khata profile.

### 3.2 Credential Protection & App Lock PIN
Users are responsible for safeguarding their login credentials, passwords, and 4-digit App Lock PINs. Any operation authenticated via your verified session or PIN will be deemed executed by you. You must immediately notify KKGS of any unauthorized account compromise or session anomaly.

---

## 4. Financial Records, Integer Paisa & Ledger Integrity

1. **Integer Paisa Mathematical Rule:** All currency amounts across KKGS Khata are computed, settled, and recorded in integer Paisa ($1\text{ PKR} = 100\text{ Paisa}$). Decimal fractions are rounded using statutory half-up rounding to prevent cumulative floating-point calculation errors.
2. **Tamper-Evident Audit Chains:** All ledger transactions and administrative interventions are sealed using SHA-256 Merkle hash chains. Any unauthorized modification, deletion, or back-dating of transactions is mathematically detectable and will be treated as an evidentiary violation under Section 13 (Electronic Forgery) of PECA 2016.
3. **Soft Deletions & Undo Windows:** To preserve audit integrity, financial entries are never erased from the database; deletions are executed via timestamped soft-deletion with mandatory operational justification.

---

## 5. Credit Terms, Credit Limits & Repayment Obligations

1. **Store-Customer Credit Relationship:** KKGS Khata provides the digital recording mechanism for credit (*udhaar*); the underlying credit contract exists directly between Kamran Karyana General Store and the named customer.
2. **Credit Limit Enforcement:** The store may designate a credit ceiling (*Credit Limit*) for any customer. When an entry breaches this limit, transaction recording is halted unless overridden with the store owner's verified security PIN.
3. **Customer Repayment Promises & Harvest Dates:** Customers may record promises to pay or link repayments to seasonal harvests (*Fasli Udhaar*). Recording a promise postpones automated reminder notifications until the agreed due date.
4. **Disputes:** If a customer contests an item or amount in their Khata, they must lodge a dispute via the `/me` portal within fourteen (14) calendar days of entry creation. Filing a dispute suspends reminder dispatches while the storekeeper reviews the recorded transaction.

---

## 6. Reminders, Messaging & Conduct Ethics

1. **Authorized Reminder Channels:** KKGS Khata may dispatch transactional payment notifications and receipts via Email, Web Push, and direct WhatsApp links.
2. **Quiet Hours & Prayer Restrictions:** Automated messages will not be transmitted during night hours (21:00 to 09:00 PKT), Friday Jumma prayers (12:30 to 14:30 PKT), or during the five daily Islamic prayer times.
3. **Zero Third-Party Shaming:** All communication is strictly private between the store and customer. Any attempt by a store operator to use the platform to publicize, defame, or disclose customer debt to third parties is a material breach of these Terms and a violation of Section 18 of PECA 2016.

---

## 7. Fees, Subscriptions & Taxes

1. **Subscription Tiers:** Store owners may subscribe to platform tiers (`FREE_TRIAL`, `KARYANA_PRO`, `ENTERPRISE`). Tier benefits, tenant limits, and pricing are published in the Admin portal and settings.
2. **Taxes & Invoicing:** Fees are quoted in Pakistani Rupees (PKR) and are exclusive of applicable Provincial Sales Tax on Services (PSTS), which will be collected where required by law.
3. **Non-Refundable Subscription Fees:** Software subscription fees are billed monthly or annually in advance and are non-refundable except where required by law.

---

## 8. Intellectual Property & Originality

All software interfaces, pixel artwork, ASCII typography, component libraries (`@kkgs/ui`), tokens (`@kkgs/tokens`), databases, and documentation are the exclusive intellectual property of Kamran Karyana General Store and its development architects. No reverse-engineering, decompilation, scraping, or unauthorized redistribution of our source code or assets is permitted.

---

## 9. Disclaimer of Warranties & Limitation of Liability

1. **"As Is" Basis:** KKGS Khata is provided on an "as is" and "as available" basis without warranties of any kind, whether express, implied, or statutory.
2. **Limitation of Liability:** In no event shall KKGS, its developers, or sub-processors be liable for indirect, incidental, punitive, or consequential damages, including loss of profits, loss of data, hardware malfunction, or telecommunication failures. Our aggregate liability arising under these Terms shall not exceed the amount actually paid by you for the service during the preceding three (3) months.

---

## 10. Governing Law & Dispute Resolution

These Terms shall be governed by and construed in accordance with the substantive laws of the **Islamic Republic of Pakistan**. Any dispute, claim, or controversy arising out of or relating to these Terms or the breach thereof shall be subject to the exclusive jurisdiction of the competent civil courts located in Punjab, Pakistan.

---

## 11. Modifications to Terms

We reserve the right to revise these Terms periodically. Registered store owners and customers will be notified via in-app banner announcements and must accept updated terms upon authentication. Continued use of KKGS Khata following notification constitutes full acceptance of the revised Terms.
