# KKGS Khata — Environment Variable & Configuration Contract
**Contract ID:** `CONTRACT-010-ENV`  
**Status:** Canonical  
**Applies to:** `architect`, `auth-engineer`, `backend-core`, `backend-messaging`, `pwa-android`

---

## 1. Specification & Classification Matrix

All runtime configuration is validated via a centralized Zod schema at application boot. Secrets must never be exposed to the client bundle (`NEXT_PUBLIC_` prefix is strictly reserved for safe browser assets).

| Variable Name | Required | Target Environment | Default / Example Value | Description & Security Notes |
|---|:---:|:---:|---|---|
| **App & Localization** | | | | |
| `NEXT_PUBLIC_APP_URL` | Yes | Client & Server | `http://localhost:3000` | Canonical origin for auth redirects, receipt links, and QR codes. |
| `NEXT_PUBLIC_APP_NAME`| Yes | Client & Server | `KKGS Khata` | Application brand name displayed in headers and PWA manifest. |
| `DEFAULT_TIMEZONE` | Yes | Server | `Asia/Karachi` | Target operational timezone for cron schedules, quiet hours, and receipts. |
| **PostgreSQL Database** | | | | |
| `DATABASE_URL` | Yes | Server | `postgresql://...pooler...?sslmode=require` | Connection pool URL (Neon / Supabase) used by Prisma Client. |
| `DIRECT_URL` | Yes | Server | `postgresql://...direct...?sslmode=require` | Unpooled direct connection URL used for Prisma migrations. |
| **Authentication & Auth.js** | | | | |
| `AUTH_SECRET` | Yes | Server | `openssl rand -base64 32` | Master session encryption secret. |
| `AUTH_URL` | Yes | Server | `http://localhost:3000` | Canonical Auth.js callback root. |
| `AUTH_GOOGLE_ID` | Optional | Server | `...apps.googleusercontent.com` | Google OAuth Client ID for social sign-in. |
| `AUTH_GOOGLE_SECRET` | Optional | Server | `...` | Google OAuth Client Secret. |
| **Bootstrap Super Admin** | | | | |
| `SUPER_ADMIN_EMAIL` | Yes | Server | `notabdullahtechs@gmail.com` | Root system operator email for initial database seeding. |
| `SUPER_ADMIN_PASSWORD` | Yes | Server | `replace-with-secure-32-char-random-password` | Initial password for the super administrator account. |
| `SUPER_ADMIN_NAME` | Yes | Server | `KKGS Super Admin` | Display name of the initial platform operator. |
| **Bootstrap Owner Seed** | | | | |
| `SEED_OWNER_EMAIL` | Optional | Server | `kkgstore.official@gmail.com` | Pre-configured store owner email for development/staging seed. |
| `SEED_OWNER_PASSWORD` | Optional | Server | `replace-with-secure-32-char-random-password` | Store owner initial seed password. |
| `SEED_OWNER_NAME` | Optional | Server | `Kamran (KKGS Owner)` | Store owner display name. |
| **Email Transports** | | | | |
| `EMAIL_PROVIDER` | Yes | Server | `resend` (or `smtp`, `console`) | Active outbound email driver. |
| `EMAIL_FROM` | Yes | Server | `KKGS Khata <kkgstore.official@gmail.com>` | Sender header address for OTP and receipts. |
| `RESEND_API_KEY` | Conditional | Server | `re_...` | API key for Resend email dispatch. Required if `EMAIL_PROVIDER=resend`. |
| `RESEND_WEBHOOK_SECRET`| Optional | Server | `whsec_...` | Svix signature secret for Resend delivery event webhooks. |
| `SMTP_HOST` | Conditional | Server | `smtp.gmail.com` | Hostname for SMTP fallback. |
| `SMTP_PORT` | Conditional | Server | `465` | Port for SMTP fallback (SSL). |
| `SMTP_USER` | Conditional | Server | `...` | SMTP username / address. |
| `SMTP_PASS` | Conditional | Server | `...` | 16-character SMTP application password. |
| **Queues & Rate Limiting** | | | | |
| `UPSTASH_REDIS_REST_URL` | Optional | Server | `https://...upstash.io` | Upstash Redis URL for sliding-window rate limiters. |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Server | `...` | Upstash Redis authentication token. |
| `QSTASH_URL` | Optional | Server | `https://qstash.upstash.io` | Upstash QStash REST endpoint. |
| `QSTASH_TOKEN` | Optional | Server | `...` | QStash publishing bearer token. |
| `QSTASH_CURRENT_SIGNING_KEY`| Optional| Server | `sig_...` | Verification key for incoming QStash webhook dispatches. |
| `QSTASH_NEXT_SIGNING_KEY` | Optional| Server | `sig_...` | Secondary rotation verification key for QStash. |
| **Secrets & Field Encryption**| | | | |
| `CRON_SECRET` | Yes | Server | `openssl rand -hex 32` | Bearer token protecting `/api/cron/*` endpoints. |
| `OTP_SECRET` | Yes | Server | `openssl rand -hex 32` | HMAC secret for hashing 6-digit verification tokens. |
| `DATA_ENCRYPTION_KEY` | Yes | Server | 64 hex characters (32 bytes) | AES-256-GCM key for encrypting private ledger fields & signatures. |
| `BACKUP_ENCRYPTION_KEY`| Yes | Server | 64 hex characters (32 bytes) | AES-256-GCM key for encrypting database export bundles. |
| **Web Push (VAPID)** | | | | |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`| Optional | Client & Server | `...` | Base64 URL-encoded VAPID public key for browser push subscriptions. |
| `VAPID_PRIVATE_KEY` | Optional | Server | `...` | VAPID private signing key. |
| `VAPID_SUBJECT` | Optional | Server | `mailto:kkgstore.official@gmail.com` | Contact email header for Web Push service workers. |
| **Object Storage (Supabase)**| | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Client & Server | `https://...supabase.co` | Supabase root endpoint for file uploads. |
| `SUPABASE_SERVICE_ROLE_KEY`| Optional | Server | `...` | Service role key for generating signed, expiring file URLs. |
| `SUPABASE_STORAGE_BUCKET` | Optional | Server | `kkgs-attachments` | Target S3 bucket for receipts, signatures, and slips. |
| **AI Integrations** | | | | |
| `AI_PROVIDER` | Optional | Server | `gemini` (or `anthropic`) | Natural language query and OCR parsing provider. |
| `GEMINI_API_KEY` | Optional | Server | `AIza...` | Google Gemini API key. |
| `ANTHROPIC_API_KEY` | Optional | Server | `sk-ant-...` | Anthropic Claude API key. |
| **SMS & WhatsApp (Flags)** | | | | |
| `WHATSAPP_CLOUD_ACCESS_TOKEN`| Optional| Server | `...` | Meta Graph API access token for WhatsApp Cloud API. |
| `WHATSAPP_PHONE_NUMBER_ID` | Optional| Server | `...` | Meta sender phone number ID. |
| `SMS_PROVIDER` | Optional | Server | `none` (or `twilio`, `veevotech`) | Outbound SMS gateway driver. |
| `SMS_API_KEY` | Optional | Server | `...` | SMS provider credentials. |
| `SMS_SENDER_ID` | Optional | Server | `KKGS` | Alpha-numeric sender brand identifier. |

---

## 2. Runtime Validation Schema (`src/lib/env.ts`)

```typescript
import { z } from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("KKGS Khata"),
  DEFAULT_TIMEZONE: z.string().default("Asia/Karachi"),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(16),
  CRON_SECRET: z.string().min(16),
  OTP_SECRET: z.string().min(16),
  DATA_ENCRYPTION_KEY: z.string().length(64),
  BACKUP_ENCRYPTION_KEY: z.string().length(64),
  EMAIL_PROVIDER: z.enum(["smtp", "resend", "console"]).default("resend"),
  RESEND_API_KEY: z.string().optional(),
});
```
