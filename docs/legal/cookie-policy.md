<!-- TEMPLATE: REVIEW BY A LAWYER BEFORE PUBLISHING -->
# Cookie Policy for KKGS Khata

**Effective Date:** January 1, 2026  
**Last Updated:** November 30, 2026  
**Entity:** Kamran Karyana General Store ("KKGS Khata", "we", "us")

---

## 1. What Are Cookies and Local Storage?

Cookies and browser storage mechanisms (such as `localStorage` and `IndexedDB`) are small text or data files placed on your computer, smartphone, or mobile device when you access web applications. They allow websites to remember your device, keep you securely authenticated across page transitions, store offline transactions, and preserve your language preferences.

---

## 2. Our Core Principle: Zero Advertising Trackers

**KKGS Khata contains zero advertising trackers, zero behavior surveillance pixels, and zero third-party commercial analytics scripts.**

We do not use Google Analytics, Meta Pixel, TikTok Pixel, or any third-party behavioral profiling cookies. Every cookie and storage item utilized by KKGS Khata is strictly essential for security, authentication, system state, or offline bookkeeping.

---

## 3. Categories of Cookies & Storage We Use

### 3.1 Strictly Necessary Security & Session Cookies

These cookies are indispensable for the operation and security of the platform. They cannot be disabled without rendering the application non-functional:

| Cookie Name | Provider | Purpose & Lifecycle | Security Attributes |
|---|---|---|---|
| `next-auth.session-token` / `__Secure-next-auth.session-token` | KKGS Khata | Encrypted JSON Web Token (JWT) maintaining your authenticated session and role privileges. Expires in 30 days. | `HttpOnly`, `SameSite=Lax`, `Secure` |
| `next-auth.callback-url` / `__Secure-next-auth.callback-url` | KKGS Khata | Stores the target URL to redirect you back after successful login or OTP verification. Ephemeral. | `SameSite=Lax`, `Secure` |
| `next-auth.csrf-token` / `__Host-next-auth.csrf-token` | KKGS Khata | Cryptographic token protecting against Cross-Site Request Forgery (CSRF) attacks during authentication. Session lifetime. | `HttpOnly`, `SameSite=Lax`, `Secure` |
| `kkgs_td` | KKGS Khata | Trusted device identifier token. Verifies whether your browser or phone has previously completed OTP device verification. Expires in 90 days. | `HttpOnly`, `SameSite=Lax`, `Secure` |

### 3.2 Functional & User Preference Storage

These items store your interface selections locally on your device:

| Key / Cookie Name | Storage Medium | Purpose | Duration |
|---|---|---|---|
| `kkgs_lang` | Cookie / LocalStorage | Remembers your preferred interface language: English (`en`) or Urdu (`ur` with RTL shaping). | Persistent (1 year) |
| `kkgs_privacy_mode` | LocalStorage | Stores the toggle state of Storekeeper Privacy Mode (blurs balances when counter customers are nearby). | Persistent |
| `kkgs_motion_pref` | LocalStorage | Remembers your animation preferences: `Full`, `Reduced`, or `Off` to accommodate motion sensitivities. | Persistent |
| `kkgs_app_theme` | LocalStorage | Preserves the visual presentation settings (light theme token defaults). | Persistent |

### 3.3 Offline Storage & Progressive Web App (PWA) Cache

To enable storekeepers to record grocery sales and credit entries when internet access is degraded or severed:

| Storage Type | Mechanism | Contents & Purpose |
|---|---|---|
| **Service Worker Cache** | Cache Storage API (`kkgs-shell-v1`) | Caches the application shell, fonts, icons, and static assets for instant offline load. |
| **Offline Mutation Queue** | `IndexedDB` (`kkgs-offline-db`) | Queues offline ledger entries, POS sales, and receipt drafts. Automatically synchronizes with the server once connectivity is restored. |

---

## 4. How to Manage or Disable Cookies

Most modern web browsers allow you to manage your cookie preferences through their settings:
- You can block or delete cookies in your browser settings (Chrome, Safari, Firefox, Edge).
- **Please Note:** If you block strictly necessary cookies (such as `next-auth.session-token` or `csrf-token`), you will be unable to log in, operate your ledger, or access your customer portal.

---

## 5. Contact Information

If you have questions regarding our use of cookies or local storage, please reach out to:

**Kamran Karyana General Store**  
Email: `kkgstore.official@gmail.com`  
Subject: "Cookie & Storage Query"
