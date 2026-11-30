# Third-Party Notices & Open Source Software Attributions

This document acknowledges third-party software packages, libraries, typography, and resources incorporated in or used to build **KKGS Khata**.

---

## 1. Production Dependencies

| Package | Version | SPDX License | Copyright & Maintainers | Purpose in KKGS Khata |
|---|---|---|---|---|
| `next` | 16.4.6 | MIT | Copyright (c) Vercel, Inc. | Full-stack web application framework |
| `react` | 19.3.0 | MIT | Copyright (c) Meta Platforms, Inc. | UI rendering engine |
| `react-dom` | 19.3.0 | MIT | Copyright (c) Meta Platforms, Inc. | DOM bindings for React |
| `next-auth` | 5.0.0-beta.32 | ISC | Copyright (c) Balázs Orbán & contributors | Multi-role session management |
| `@auth/prisma-adapter` | ^2.11.3 | ISC | Copyright (c) Balázs Orbán & contributors | Prisma database adapter for Auth.js |
| `@prisma/client` | ^7.10.1 | Apache-2.0 | Copyright (c) Prisma Data, Inc. | Type-safe database ORM client |
| `@prisma/adapter-pg` | ^7.10.1 | Apache-2.0 | Copyright (c) Prisma Data, Inc. | PostgreSQL driver adapter |
| `pg` | ^8.23.1 | MIT | Copyright (c) Brian Carlson | PostgreSQL client for Node.js |
| `@node-rs/argon2` | ^2.2.2 | MIT | Copyright (c) Brooooooklyn | High-performance password hashing |
| `zod` | ^4.6.7 | MIT | Copyright (c) Colin McDonnell | Runtime schema & input validation |
| `date-fns` | ^4.4.0 | MIT | Copyright (c) Sasha Koss & Lesha Koss | Date manipulation and formatting |
| `date-fns-tz` | ^3.2.0 | MIT | Copyright (c) Marnus Weststrate | Asia/Karachi timezone conversion |
| `lucide-react` | ^1.81.0 | ISC | Copyright (c) Lucide Contributors & Feather | Clean SVG UI icons |
| `motion` | ^14.14.0 | MIT | Copyright (c) Framer B.V. | Physics-based animations |
| `sonner` | ^2.0.8 | MIT | Copyright (c) Emil Kowalski | Responsive notification toasts |
| `cmdk` | ^1.1.1 | MIT | Copyright (c) Paco Coursey | Accessible command palette |
| `@tanstack/react-table` | ^9.3.1 | MIT | Copyright (c) Tanner Linsley | Virtualized data table logic |
| `@tanstack/react-query` | ^5.108.4 | MIT | Copyright (c) Tanner Linsley | Async server state cache |
| `recharts` | ^3.11.2 | MIT | Copyright (c) Recharts Group | Business analytics & charts |
| `resend` | ^6.41.0 | MIT | Copyright (c) Resend, Inc. | Transactional email dispatch |
| `@react-email/components` | ^1.0.12 | MIT | Copyright (c) Resend, Inc. | Responsive HTML email templates |
| `@react-email/render` | ^2.3.1 | MIT | Copyright (c) Resend, Inc. | Server-side email rendering |
| `nodemailer` | ^10.6.1 | MIT-0 | Copyright (c) Andris Reinman | SMTP fallback transport |
| `@upstash/ratelimit` | ^2.2.3 | MIT | Copyright (c) Upstash, Inc. | Sliding-window request throttling |
| `@upstash/redis` | ^1.41.1 | MIT | Copyright (c) Upstash, Inc. | Serverless Redis client |
| `qrcode` | ^1.5.4 | MIT | Copyright (c) Ryan Day | Offline QR code generator for receipts |
| `otplib` | ^13.6.0 | MIT | Copyright (c) Gerald Yeo | RFC 6238 TOTP two-factor auth |
| `web-push` | ^4.0.0 | MIT | Copyright (c) Marco Castelluccio | Web Push VAPID protocol |
| `clsx` | ^2.1.1 | MIT | Copyright (c) Luke Edwards | Conditional class names utility |
| `tailwind-merge` | ^3.7.1 | MIT | Copyright (c) Dany Castillo | Tailwind CSS class deduplication |
| `class-variance-authority` | ^0.7.1 | Apache-2.0 | Copyright (c) Joe Bell | UI component styling variants |
| `lenis` | ^1.3.29 | MIT | Copyright (c) Studio Freight / Darkroom | Smooth scroll behavior |
| `ogl` | ^1.0.11 | MIT | Copyright (c) Nathan Gordon | Minimal WebGL scene rendering |
| `react-hook-form` | ^7.92.0 | MIT | Copyright (c) Beier Luo | Form state management |
| `@hookform/resolvers` | ^7.0.9 | MIT | Copyright (c) Beier Luo | Zod resolver for form validation |
| `dotenv` | ^18.0.10 | BSD-2-Clause | Copyright (c) Mot Dotla | Environment variable loader |

---

## 2. Developer & Tooling Dependencies

| Package | Version | SPDX License | Maintainer / Project |
|---|---|---|---|
| `typescript` | ^5 | Apache-2.0 | Microsoft Corporation |
| `prisma` | 7.10.1 | Apache-2.0 | Prisma Data, Inc. |
| `tailwindcss` | 4.3.3 | MIT | Tailwind Labs, Inc. |
| `@tailwindcss/turbopack` | 4.3.3 | MIT | Tailwind Labs, Inc. |
| `eslint` | ^9 | MIT | OpenJS Foundation |
| `eslint-config-next` | 16.4.6 | MIT | Vercel, Inc. |
| `tsx` | ^4.23.15 | MIT | Hiroki Osame |

---

## 3. Web Fonts & Typographic Licenses

The web fonts utilized in KKGS Khata are distributed under the **SIL Open Font License, Version 1.1 (OFL-1.1)**:

1. **Bricolage Grotesque**  
   - Author: Mathieu Triay  
   - License: SIL Open Font License 1.1  
   - Purpose: Display headlines, branding, and primary English headings.

2. **Onest**  
   - Author: Dmitry Rastvortsev, Denis Masharov  
   - License: SIL Open Font License 1.1  
   - Purpose: Clean, highly legible body text and numerical displays.

3. **Noto Nastaliq Urdu**  
   - Author: The Noto Project Authors / Google LLC  
   - License: SIL Open Font License 1.1  
   - Purpose: Natural Nastaliq typographic rendering for Urdu khata labels, receipts, and instructions.

4. **Noto Naskh Arabic**  
   - Author: The Noto Project Authors / Google LLC  
   - License: SIL Open Font License 1.1  
   - Purpose: Formal Arabic numerals and currency phrasing fallback.

5. **Pixelify Sans**  
   - Author: Stefie Justprince  
   - License: SIL Open Font License 1.1  
   - Purpose: Retro pixel accents, stamps, and header badges.

6. **JetBrains Mono**  
   - Author: JetBrains s.r.o.  
   - License: Apache 2.0 / SIL Open Font License 1.1  
   - Purpose: Fixed-width ASCII art, cryptographic hash displays, and receipt borders.

---

## 4. Proprietary Pixel Art & Visual Assets

All pixel sprites, icons, ASCII art, and animations within packages/tokens/pixel and packages/tokens/ascii are original creations authored specifically for Kamran Karyana General Store (KKGS Khata). 

- **Original Assets:** The K mark app icon, ledger sprite, coin animation, bell sprite, grocery street scene, and ASCII terminal borders are proprietary works of KKGS Khata and are not derived from any third-party copyrighted character, logo, or sprite pack.
- **Third-Party Logos:** KKGS Khata deliberately avoids using third-party financial logos (such as proprietary EasyPaisa, JazzCash, or bank emblems), utilizing clean typographic badges and standard unicode text labels in compliance with trademark fair-use standards.
