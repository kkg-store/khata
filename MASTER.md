# KKGS KHATA V3: MASTER BUILD PROMPT
# Full redesign (owner, customer, admin), then Android APK, then landing site

## 0. HOW THIS PROMPT WORKS
- This file is the master specification for look, feel, structure, stack, every page, the APK, and the landing site.
- Business rules (ledger math, reminders engine, receipts by email, roles, legal hardening) stay in prompt.md.
- Where this file disagrees with any older file about UI, stack, fonts, colors, or layout, THIS file wins.
- Build strictly in the PHASE order in section 3. Finish and verify one phase before starting the next.
- Never leave placeholders, lorem ipsum, TODO comments, fake numbers, or demo data in normal use.
- Never use emojis anywhere (UI, emails, PDFs, toasts, seed data, logs, commit messages).
- Functional icons are lucide-react. Illustrations are pixel art or ASCII art (section 6).
- Every visible string comes from i18n dictionaries (en.json and ur.json). No hard-coded UI text.
- If a template component conflicts with this spec, rewrite the component. The starter's default look must not survive.
- After each phase, report: what changed, screenshots at 1440 and 390 widths, tests run, and known gaps.
- If something in this spec is impossible or unclear, say so and propose the closest alternative. Do not silently skip it.
- Keep a CHANGELOG.md and update docs/ as you go.

## 1. ART DIRECTION
Name: "Paper, Pine and Pixels".
- Feeling: a trustworthy, modern ledger. Calm, confident, a little playful. It must look like a real product, not a template.
- Base: light paper surfaces, deep pine text, slate secondary text, sage and mist for structure.
- Personality comes from three things: a distinctive heading font, small pixel-art illustrations, and ASCII details.
- Pixel and ASCII art is seasoning, not the meal. In the app it appears in preloaders, empty states, success moments, error pages, and receipts.
- On the landing page it can be bolder, but text stays readable and the page stays fast.
- Layout is spacious and aligned to an 8px grid. One clear focus per screen.
- The dashboard answers three questions in 3 seconds: who owes me, who do I chase today, how much cash came in.
- Cards are quiet: 1px borders, tiny shadows, large radius, no heavy fills.
- Color is meaning, not decoration. Green means received or receivable. Brick means given or payable. Everything else is pine, slate, and neutrals.
- Dark mode does not exist. Everything is light.
- Motion is purposeful and short. It explains change; it never delays work.
- Every screen needs a designed loading state, empty state, error state, and offline state.
- The site must feel equally good on a 360px low-end Android phone and a 1440px desktop.
- Urdu is a first-class language, not a translation afterthought. Every screen is designed and tested in RTL.
- Quality bar: if a screen looks like a stock admin template, redo it.
- Quality bar: no text clipped, no overlapping elements, no unexplained empty gaps, no inconsistent spacing.
- Quality bar: no screen without a clear primary action.
- Do not imitate any existing product's layout, logo, illustrations, mascot, or copy. All art is original.

## 2. REPOSITORY, TEMPLATES AND LIBRARIES

### 2.1 Structure (pnpm workspace + Turborepo)
```
kkgs/
  apps/
    web/        Owner app, customer portal, admin, auth (dashboard starter base)
    landing/    Separate marketing site with APK download (landing template base)
  packages/
    tokens/     theme.css, fonts config, i18n dictionaries, pixel sprites, ASCII art, brand assets
    ui/         Shared components that both apps use (PixelSprite, AsciiArt, Logo, Button wrappers)
    db/         Prisma schema and client (used by apps/web)
  android/      Bubblewrap TWA project (keystore never committed)
  docs/         release-runbook.md, keystore-backup.md, legal-checklist.md, tone-guide.md, THIRD_PARTY_NOTICES.md
```
- apps/web and apps/landing deploy as two separate Vercel projects.
- packages/tokens and packages/ui are the only shared code between them.

### 2.2 Templates
- apps/web base: Kiranism next-shadcn-dashboard-starter (MIT).
- Run the starter's cleanup script first, then remove demo modules that are not needed.
- Keep and reuse: layout, sidebar, header, data-table pattern, form pattern, Kanban board (for Orders).
- Replace all mock data with PostgreSQL (Neon) and Prisma.
- If a finished view helps (finance overview, e-commerce orders, CRM list), borrow structure from Studio Admin (MIT).
- apps/landing base: Startup Next.js (verify LICENSE before use). Do not use the SaaS Starter for the landing page.
- Keep every LICENSE file and list all third-party code in docs/THIRD_PARTY_NOTICES.md.
- Replace every default name, logo, metadata, favicon, link, and sample image from the templates.

### 2.3 Libraries (one library per job)
- UI: shadcn/ui copied into the repo, Tailwind v4, Radix primitives as shipped by shadcn.
- Icons: lucide-react only (stroke 1.75). No emoji, no other icon packs.
- Animation: Motion (import from "motion/react"). GSAP only if Motion truly cannot do it.
- Landing blocks: Magic UI (install through the shadcn CLI per its docs). Use sparingly and restyle to the palette.
- Tables: TanStack Table via the shadcn data-table pattern. Long lists: @tanstack/react-virtual.
- Forms: React Hook Form + Zod, with schemas shared between client and server.
- Toasts: Sonner. Drawers and bottom sheets: shadcn Drawer (vaul). Command palette: one library (cmdk).
- Charts: shadcn Chart (Recharts). Do not add Tremor.
- Dates: date-fns. QR: qrcode (server) and qrcode.react (client).
- Email: Resend + React Email. Jobs: Vercel Cron + QStash. Package manager: pnpm.
- Auth: Clerk (as shipped by the starter) with fully custom screens (section 9).

### 2.4 Rules for using the starter
- Do not ship any starter page that the product does not need.
- Rename routes to this spec: /app for owner, /me for customer, /admin for admin.
- Route groups: (marketing-free app), (auth), (owner), (customer), (admin). Each group has its own layout.
- Middleware enforces role-based access. Server queries enforce shop and customer scoping again.
- Every page exports metadata (title, description) from i18n.
- Every page has a loading.tsx, error.tsx, and not-found.tsx where relevant.

## 3. BUILD ORDER (PHASES)
The order is: (A) whole-site redesign, (B) APK, (C) landing page.

### PART A: WHOLE-SITE REDESIGN
- Phase A0: Scaffold monorepo, bring in templates, run cleanup, rename packages (web, landing, tokens, ui, db), deploy both apps empty.
- Phase A1: Tokens package: theme.css, fonts, spacing, motion config, i18n skeleton, copy deck, PixelSprite and AsciiArt components, Logo.
- Phase A2: Component library (section 7) built and shown on /admin/design-system with every state.
- Phase A3: App shell for all three roles (section 8): sidebar, top bar, mobile tab bar, command palette, notifications, global states (section 13).
- Phase A4: Auth screens (section 9) with Clerk custom flows and the animated OTP experience.
- Phase A5: Owner pages part 1: Home, Khata list, customer profile, quick entry sheet, Transactions, Cashbook.
- Phase A6: Owner pages part 2: POS, Orders, Inventory, Receipts, Reminders, Reports.
- Phase A7: Owner pages part 3: Staff, Storefront, Settings, Backup, Security, Activity, Help.
- Phase A8: Customer portal pages (section 11).
- Phase A9: Admin pages (section 12).
- Phase A10: Pixel and ASCII pass across the app (preloader, empty states, success, errors, receipts).
- Phase A11: Accessibility, performance, RTL, and the full layout audit (section 16).
### PART B: ANDROID APK
- Phase B1: PWA hardening. Phase B2: TWA build, signing, assetlinks. Phase B3: native-feel polish, pixel splash, icons. Phase B4: release runbook and verification registration.
### PART C: LANDING SITE
- Phase C1: Landing scaffold, tokens, fonts, layout. Phase C2: Hero, ASCII and pixel scene. Phase C3: Features, how-it-works, screenshots. Phase C4: Download section and release data. Phase C5: Legal pages, SEO, performance, final polish.

## 4. VOICE, TONE AND COPY DECK

### 4.1 Voice
- Short, clear, respectful. Write like a helpful shop assistant, not a bank and not a meme.
- Say what happened and what to do next. Avoid jargon and blame.
- No exclamation spam. At most one exclamation mark on first-time success moments.
- Never use shaming language about customers who owe money.
- Reminders and customer-facing text must stay polite and factual.
- Numbers always come with units (Rs) and clear direction (owes you, you owe).
- Button labels are verbs: Save, Send receipt, Add payment. Never "Submit" or "OK" when a specific verb fits.
- Errors say what went wrong and how to fix it. Never show raw error codes to users.
- Placeholders show an example, not an instruction.
- Write the English first, then the Urdu. Urdu must be reviewed by a native speaker before launch.

### 4.2 Core copy deck (English | Urdu). Extend this deck for every string in the app.
| Key | English | Urdu |
|---|---|---|
| nav.home | Home | ہوم |
| nav.khata | Khata | کھاتہ |
| nav.pos | Counter | کاؤنٹر |
| nav.orders | Orders | آرڈرز |
| nav.cashbook | Cashbook | روزنامچہ |
| nav.transactions | Transactions | لین دین |
| nav.reminders | Reminders | یاددہانیاں |
| nav.receipts | Receipts | رسیدیں |
| nav.reports | Reports | رپورٹس |
| nav.inventory | Stock | اسٹاک |
| nav.storefront | Online shop | آن لائن دکان |
| nav.staff | Staff | عملہ |
| nav.settings | Settings | ترتیبات |
| nav.backup | Backup | بیک اپ |
| nav.security | Security | حفاظت |
| nav.activity | Activity and undo | سرگرمی اور واپسی |
| action.newEntry | New entry | نیا اندراج |
| action.udhaarDiya | Udhaar diya | ادھار دیا |
| action.paiseMile | Paise mile | پیسے ملے |
| action.expense | Expense | خرچہ |
| action.voice | Voice entry | آواز سے اندراج |
| action.save | Save | محفوظ کریں |
| action.cancel | Cancel | منسوخ کریں |
| action.edit | Edit | ترمیم کریں |
| action.delete | Delete | حذف کریں |
| action.undo | Undo | واپس کریں |
| action.search | Search | تلاش کریں |
| action.call | Call | کال کریں |
| action.remind | Send reminder | یاددہانی بھیجیں |
| action.sendReceipt | Send receipt | رسید بھیجیں |
| action.downloadPdf | Download PDF | پی ڈی ایف ڈاؤن لوڈ کریں |
| action.confirm | Confirm | تصدیق کریں |
| action.dispute | Dispute | اعتراض کریں |
| action.payNow | Pay now | ابھی ادائیگی کریں |
| action.resendCode | Resend code | کوڈ دوبارہ بھیجیں |
| action.signIn | Sign in | لاگ اِن کریں |
| action.signUp | Create account | اکاؤنٹ بنائیں |
| action.signOut | Sign out | لاگ آؤٹ کریں |
| label.receivable | Lena hai | لینا ہے |
| label.payable | Dena hai | دینا ہے |
| label.balance | Balance | بقایا |
| label.cashInHand | Cash in hand | نقد رقم |
| label.today | Today | آج |
| label.overdue | Overdue | تاخیر کا شکار |
| label.customer | Customer | گاہک |
| label.supplier | Supplier | سپلائر |
| label.amount | Amount | رقم |
| label.date | Date | تاریخ |
| label.dueDate | Due date | آخری تاریخ |
| label.note | Note | نوٹ |
| label.method | Payment method | ادائیگی کا طریقہ |
| label.cash | Cash | نقد |
| landing.cta.android | Download for Android | اینڈرائیڈ کے لیے ڈاؤن لوڈ کریں |
| landing.cta.web | Open web app | ویب ایپ کھولیں |

### 4.3 Microcopy rules per component
- Empty state: title (what is empty), one sentence (why it matters), one primary button.
- Error state: title (what failed), one sentence (what to try), Retry button, and Contact support link.
- Success toast: past tense, specific ("Payment of Rs 2,500 recorded").
- Confirm dialog: title states the action and the object ("Delete this entry?"), body states the consequence, buttons are specific ("Delete entry", "Keep it").
- Destructive actions always offer Undo for 10 seconds where possible.
- Loading text: never "Loading...". Use specific text ("Opening ledger", "Sending receipt").

## 5. DESIGN TOKENS AND FONTS

### 5.1 Color tokens (packages/tokens/theme.css). Light theme only.
```css
:root {
  color-scheme: light;

  --kkgs-pine:  #2C423F;
  --kkgs-slate: #4C5B61;
  --kkgs-sage:  #829191;
  --kkgs-stone: #949B96;
  --kkgs-mist:  #C5C5C5;

  --paper:        #F6F7F6;
  --card:         #FFFFFF;
  --muted-bg:     #EEF1F0;
  --accent-soft:  #E3E9E7;
  --line:         #DADFDD;
  --line-strong:  #C5C5C5;

  --text-strong:  #2C423F;
  --text-muted:   #4C5B61;

  --primary:        #2C423F;
  --primary-hover:  #243835;
  --primary-active: #1D2E2B;
  --primary-fg:     #FFFFFF;
  --ring:           #4C5B61;

  --success: #2F7A5C;  --success-bg: #E4F1EA;
  --danger:  #A4473A;  --danger-bg:  #F6E3DF;
  --warning: #8A6012;  --warning-bg: #F5EBCF;
  --info:    #4C5B61;  --info-bg:    #E6EBEC;

  --brass:      #B8923A;  /* art-only accent for coins */
  --brass-dark: #7A5A1E;
  --brass-light:#E8D08A;

  --chart-1: #2C423F; --chart-2: #4C5B61; --chart-3: #829191;
  --chart-4: #C5C5C5; --chart-5: #2F7A5C;

  --background: var(--paper);
  --foreground: var(--text-strong);
  --popover: #FFFFFF;
  --primary-foreground: var(--primary-fg);
  --secondary: var(--muted-bg);
  --secondary-foreground: var(--text-strong);
  --muted: var(--muted-bg);
  --muted-foreground: var(--text-muted);
  --accent: var(--accent-soft);
  --accent-foreground: var(--text-strong);
  --destructive: var(--danger);
  --border: var(--line);
  --input: var(--line-strong);
  --radius: 0.75rem;
  --sidebar: #FBFCFB;
  --sidebar-foreground: var(--text-strong);
  --sidebar-primary: var(--primary);
  --sidebar-accent: var(--accent-soft);
  --sidebar-border: var(--line);

  --shadow-sm: 0 1px 2px rgba(44, 66, 63, 0.06);
  --shadow-md: 0 8px 24px rgba(44, 66, 63, 0.10);
  --shadow-pixel: 3px 3px 0 0 var(--kkgs-pine);  /* hard pixel shadow for pixel-style badges */
}
```
- Pine is for headings, body text, primary buttons. Slate is for secondary text and focus rings.
- Sage, stone, mist are for borders, icons, fills, and chart series only. Never for text under 18px.
- Brass is only used inside pixel art (coins). It is never a UI color.
- Run an automated contrast check on every text and background pair. Adjust shades if any fail WCAG AA.

### 5.2 Font families (distinctive, all open license, self-hosted through next/font)
- Display and headings: Bricolage Grotesque. Distinctive, warm, modern. Used for page titles, KPI numbers, section headings.
- Interface and body: Onest. Clean and highly legible. Used for labels, tables, forms, paragraphs.
- Pixel accent: Pixelify Sans. Used ONLY for small kickers, badges, the wordmark, empty-state titles, and landing headings. Minimum 14px. Never for body text, money, or long text.
- ASCII and code: JetBrains Mono. Used ONLY inside AsciiArt blocks, receipt IDs, and code. Never for money.
- Urdu headings and prose: Noto Nastaliq Urdu. Urdu dense UI (buttons, tables, chips): Noto Naskh Arabic, because Nastaliq needs tall line height and wastes space in compact controls.
- Money and numerals: use Bricolage Grotesque or Onest with font-variant-numeric: tabular-nums. Create a test page that proves tabular figures work. If they do not, use Onest for all numerals.
- No serif fonts. No default system font look. No monospace for money.
- Load pixel and mono fonts only on routes that use them. Subset fonts. Use font-display: swap and preload only the fonts needed above the fold.
```tsx
// packages/tokens/fonts.ts
import {
  Bricolage_Grotesque, Onest, Pixelify_Sans, JetBrains_Mono,
  Noto_Nastaliq_Urdu, Noto_Naskh_Arabic,
} from "next/font/google";

export const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
export const ui = Onest({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
export const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixel", display: "swap", preload: false });
export const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });
export const urduProse = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-urdu-prose", display: "swap", preload: false });
export const urduUi = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-urdu-ui", display: "swap", preload: false });
```
- Verify each font's real weights and axes in the installed next/font version and load only the weights used.

### 5.3 Type scale
- Display XL (landing only): 56 to 72px, line-height 1.02, Bricolage 700, letter-spacing -0.02em.
- Page title: 28px, Bricolage 650 to 700. Section title: 18px, Bricolage 600.
- Card title: 16px, Onest 600. Body: 15px (14px in dense tables). Secondary: 13px. Caption: 12px minimum.
- KPI number: 36 to 44px desktop (30px mobile), Bricolage 700, tabular-nums.
- Pixel kicker: 12 to 14px uppercase tracking 0.08em in Pixelify Sans.
- Urdu text: +1 to +2px over the Latin size. Nastaliq line-height 1.9 to 2.1. Naskh line-height 1.7.
- Nothing below 12px anywhere.

### 5.4 Spacing, radius, elevation, layout
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. No arbitrary pixel values in components.
- Gutters: 16px mobile, 24px tablet, 32px desktop. App max width 1280px. Auth card width 440px. Form width 640px.
- Card padding: 16px mobile, 24px desktop. Card gap: 16px mobile, 24px desktop.
- Radius: card 16px, control 10px, chip 999px, dialog 20px, pixel elements 0px (square corners).
- Borders first: 1px var(--line). Shadows are tiny. Pixel shadow is a hard offset, no blur.
- Control height: 40px desktop, 44px mobile. Icon button: 40px square (44px mobile). Row height in lists: 56px minimum.
- z-index scale: base 0, sticky 10, header 20, drawer 30, modal 40, toast 50, command palette 60.

### 5.5 Motion tokens
- Durations: instant 80ms, fast 150ms, base 250ms, slow 400ms, page 500ms.
- Easing: out = cubic-bezier(0.22, 1, 0.36, 1). In-out = cubic-bezier(0.65, 0, 0.35, 1).
- Springs: snappy { stiffness: 380, damping: 32 }, gentle { stiffness: 180, damping: 24 }.
- Pixel steps: use steps(n) timing for sprite animation so motion looks truly pixelated.
- Stagger: 40ms between siblings, max 8 staggered items.

## 6. PIXEL ART AND ASCII ART SYSTEM

### 6.1 Principles
- All art is original. Do not copy existing sprites, characters, games, logos, or ASCII art from anywhere.
- Pixel art uses the brand palette plus brass for coins. Square pixels, no anti-aliasing, integer scaling only.
- Pixel art is decorative and aria-hidden unless it carries meaning, in which case it gets an accessible label.
- ASCII art is always aria-hidden with a visually hidden text equivalent when it carries meaning.
- Art never blocks content, never moves when the user has reduced motion on, and never causes layout shift.
- App budget: at most one art element per screen. Landing page: more, within performance budgets.
- Functional icons (nav, buttons, table actions) stay Lucide. Pixel art is for illustration only.

### 6.2 PixelSprite component (packages/ui)
- Props: grid (string array), palette (letter to color map), scale (integer), frames (optional array of grids), fps, label.
- Renders inline SVG with shape-rendering="crispEdges". Merge horizontal runs of the same color into one rect to keep the DOM small.
- Alternative renderer: canvas with image-rendering: pixelated for large scenes. Choose by size.
- Transparent pixels use "." in grids. Letters map to palette colors.
- Animation uses frame swapping with steps timing. Pause when off-screen (IntersectionObserver) and when reduced motion is set.
- Scale snaps to integers (1x, 2x, 3x, 4x) based on container width. No fractional scaling.
- Sprites live in packages/tokens/pixel/*.ts as typed objects and are tree-shakable.

### 6.3 Starter palette map for sprites
```
P = #2C423F pine      S = #4C5B61 slate     G = #829191 sage
T = #949B96 stone     M = #C5C5C5 mist      W = #FFFFFF white
B = #F6F7F6 paper     g = #2F7A5C green     r = #A4473A brick
y = #B8923A brass     o = #7A5A1E brass dark  h = #E8D08A brass light
. = transparent
```

### 6.4 Starter sprites (author the rest in the same style)
Open ledger book, 16 by 11:
```
PPPPPPPPPPPPPPPP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PPPPPPPPPPPPPPPP
```
Coin, 8 by 8:
```
..oooo..
.ohhyyo.
ohhyyyyo
ohyyyyyo
oyyyyyyo
oyyyyyyo
.oyyyyo.
..oooo..
```
Check mark, 8 by 8 (use green):
```
........
......gg
.....ggg
g...ggg.
gg.ggg..
ggggg...
.ggg....
..g.....
```
- Also author these sprites in the same style, each under 24 by 24 pixels: shop front with awning, sack of rice, scale, calculator, receipt, envelope, bell, shield, truck, box, chart bars, phone, key, QR frame, hourglass, magnifier, pencil, flag, and a small shopkeeper character with a plain, respectful design (no caricature).
- Animated sets (2 to 4 frames): ledger page flip, coin spin, envelope fly, bell ring, truck wheels, loading dots.
- App icon: a pixel-art letter K made from a 16 by 16 grid in pine on a paper tile, exported at all required Android sizes with image-rendering preserved.

### 6.5 ASCII art component (packages/ui)
- AsciiArt renders pre-formatted text in JetBrains Mono with white-space: pre, fixed line-height 1.1, aria-hidden, user-select: none.
- Props: lines (string array), animate ("none" | "type" | "frames"), speed, align, label (for screen readers).
- Scale text with clamp() so the art never wraps or overflows. Contain with overflow hidden.
- Typing animation reveals characters in order using requestAnimationFrame. Disable under reduced motion.
- All art is built from plain ASCII characters so it renders identically everywhere (braille spinner frames are allowed as the one exception).
- Wordmark (use as the logo-adjacent decorative element, not as the logo itself):
```
#   #  #   #   ###    ####
#  #   #  #   #      #    
###    ###    # ###   ### 
#  #   #  #   #   #      #
#   #  #   #   ###   #### 
```
- Spinner frames: "|", "/", "-", "\". Braille frames: "⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏".
- Progress bar: "[##########----------] 50%". Build it from props, with tabular width.
- Receipt edge: "+------------------------------+" top and bottom, "| ITEM            QTY   AMOUNT |" rows.
- Dividers: "-- -- -- -- --" and "=== === ===" in muted color, used between landing sections.
- Terminal block: a typed ASCII "demo" that shows a sample khata entry being created (landing page).
- Generate larger ASCII scenes (shop front, scales, ledger) as arrays of fixed-width lines, verified to be rectangular.

### 6.6 Where art appears in the product
- Preloader: pixel ledger opening (frames), ASCII progress bar underneath, then the app fades in. Plays once per session, 600 to 1800ms, tied to real readiness.
- Empty states: one pixel illustration each (customers: shop front, transactions: coin, receipts: receipt, orders: box, reminders: bell, reports: chart bars, inventory: sack, staff: shopkeeper).
- Success moments: pixel check, a pixel "PAID" stamp pressing onto a customer card when balance reaches zero.
- Receipts: on-screen receipt looks like a thermal slip with dashed edges and an ASCII-style border.
- Error pages: ASCII art for 404 (a closed shop sign), 500 (a broken scale), offline (a plug), maintenance (a shutter).
- Onboarding: five pixel badges that unlock as steps complete.
- Cashbook: a small pixel coin stack that grows with the day's collection (decorative only).
- Command palette footer: a tiny ASCII hint line of shortcuts.
- Sidebar footer: app version in Pixelify Sans, nothing else.
- Admin: pixel art only on empty states and the design-system page. Admin stays sober.
- APK: pixel splash animation, pixel app icon, monochrome pixel notification icon.
- Landing page: full treatment (section 18).
- Never use pixel or ASCII art in places where it reduces clarity: money tables, forms, and legal pages.

### 6.7 Art performance and accessibility
- Each sprite under 2 KB of source. Preload nothing. Lazy-load below-the-fold art.
- Animated art pauses off-screen and under reduced motion. No flashing.
- Pixel art has accessible names only when meaningful (for example the PAID stamp: "Balance cleared").
- Provide a Settings toggle "Show decorative art" (default on) that hides all pixel and ASCII decoration except what carries meaning.

## 7. COMPONENT LIBRARY (build all, show every state on /admin/design-system)

### 7.1 Buttons
- Variants: primary (pine), secondary (muted-bg with border), ghost, destructive (brick), link, and pixel (square corners, pixel shadow, Pixelify Sans label, used sparingly).
- Sizes: sm 36px, md 40px, lg 48px; icon-only 40px. Mobile minimum 44px.
- States: default, hover, pressed (scale 0.98), focus-visible (slate ring), loading (spinner replaces icon, label stays), success (check morph), disabled.
- Never let a label wrap or clip. If space is tight, the button collapses to icon plus tooltip.
- Button groups share borders and radius. Split buttons for actions with menus.

### 7.2 Inputs
- Text, number (large numeric variant for amounts with Rs prefix and live Urdu words), phone, email, password (show/hide), search, textarea, OTP (6 boxes), date, date range, time, select, combobox, multi-select, checkbox, radio, switch, slider, file/photo upload, signature pad.
- Labels sit above fields. Helper text below. Errors replace helper text with an icon and message.
- Focus ring is slate 2px with 2px offset. Error state uses brick border and icon, never color alone.
- Numeric fields show tabular figures and format with en-PK grouping as the user types.
- Phone fields validate Pakistani formats and accept pasted numbers with spaces or dashes.
- All inputs support autofill hints and correct inputMode on mobile.

### 7.3 Data display
- Card, StatTile, HeroBalanceCard, KpiDelta chip, Badge, Chip, Avatar (initials with deterministic pastel from palette), Tag, Progress bar, Progress ring, Timeline, Stepper, Divider, Kbd, Tooltip, Popover, HoverCard.
- DataTable: sticky header, sortable columns, column visibility menu, filters, bulk select bar, row actions menu, pagination or virtual scroll, density toggle (comfortable, compact), CSV export, empty and error states, and card-list mode on mobile.
- Charts: line, bar, stacked bar, donut, sparkline, with palette colors, accessible tables underneath (toggle "View as table"), and tooltips.
- Money component: renders Rs amount, direction icon, color token, and screen-reader text ("Rs 2,500, customer owes you").
- Status chips: Paid, Partial, Overdue, Disputed, Pending approval, Verified, Draft, Sent, Failed, each with icon and label.

### 7.4 Overlays and feedback
- Dialog, AlertDialog, Sheet (side), Drawer (bottom sheet on mobile), Popover, DropdownMenu, ContextMenu (long-press on mobile), Command palette, Toast (Sonner), Banner (info, warning, error, success), Inline alert.
- Dialogs trap focus, close on Escape, restore focus, and animate with spring scale.
- Bottom sheets support drag handle, snap points, and keyboard avoidance.
- Toasts stack, auto-dismiss in 5 seconds, include an Undo action when relevant, and never cover primary actions.

### 7.5 Navigation
- Sidebar (expanded, rail, mobile sheet), TopBar, Breadcrumbs, Tabs (sliding underline), SegmentedControl, Pagination, BottomTabBar, FAB cluster, Stepper, Back button.
- Active nav item: accent-soft background, pine text, 3px pine bar on the inline-start edge.

### 7.6 Loading, empty, error
- Skeletons match the real layout (stat tile, list row, table row, chart, profile header).
- Shimmer is a soft sweep, disabled under reduced motion.
- Empty state component: PixelSprite, title (Pixelify Sans), description, primary and secondary action.
- Error state component: ASCII or pixel art, title, description, Retry, Contact support.
- Inline loading uses Lucide spinner; page-level loading uses the preloader or skeletons.

### 7.7 Specialty components
- AmountInput with Urdu words, CustomerPicker (fuzzy Urdu and Roman search, recent first), PaymentMethodChips, TrustScoreBadge, CreditLimitRing, ReceiptSlip (on-screen thermal slip), PaidStamp (pixel), QrCard, VoiceButton, OtpInput, PasswordStrengthMeter, LanguageToggle, ShopStatusChip, SyncStatusPill, OfflineBanner, InstallPrompt, UpdateBanner, CopyField, ConfirmHold button (press and hold for dangerous actions).

### 7.8 Component quality rules
- Every component supports keyboard use, visible focus, RTL, and all states.
- Every component has a story or example on the design-system page.
- Every component uses tokens only. No hard-coded colors or sizes.
- Every interactive component has a minimum 44px touch target on mobile.

## 8. APP SHELL (all three roles)

### 8.1 Owner sidebar (248px, collapsible to 72px rail)
- Header: logo mark and "KKGS Khata" in Bricolage. A collapse button inside the header.
- Group "Daily": Home, Khata, Counter, Orders.
- Group "Money": Cashbook, Transactions, Reminders, Receipts, Reports.
- Group "Shop": Stock, Online shop, Staff.
- Group "System" (collapsed by default): Settings, Backup, Security, Activity and undo, Help.
- Icons (verify names exist): House, BookOpenText, ScanBarcode, ClipboardList, Wallet, ArrowLeftRight, BellRing, Receipt, ChartNoAxesCombined, Boxes, Store, Users, Settings, DatabaseBackup, ShieldCheck, History, CircleHelp.
- Count badges on Orders, Reminders (failed), Receipts (failed delivery).
- Footer: user avatar, name, role chip, language toggle, sign out, version in Pixelify Sans.
- Rail mode shows tooltips on hover and focus. Collapse state persists per user.
- Labels are always visible at 1280px and wider. No icon-only sidebar on desktop.

### 8.2 Top bar (64px, sticky)
- Left: page title (Bricolage 20px) and optional breadcrumb.
- Center-right: search field opening the command palette (Ctrl+K), ShopStatusChip, SyncStatusPill.
- Right: LanguageToggle, notification bell with count, avatar menu (Profile, Shop settings, Switch shop, Sign out).
- Mobile: title, search icon, bell, avatar. Menu button opens the full sheet.

### 8.3 Mobile navigation
- Bottom tab bar with 5 items: Home, Khata, Add (center, raised), Orders, More.
- Add opens the quick entry sheet. More opens a bottom sheet with the grouped items.
- Safe-area insets respected. The tab bar hides on scroll down and returns on scroll up.
- A FAB appears only on pages without the center Add button and expands to Udhaar diya, Paise mile, Expense, Voice entry.
- Pages have bottom padding so nothing is covered.

### 8.4 Command palette
- Opens with Ctrl+K or the search field. Groups: Customers, Actions, Pages, Settings, Help.
- Fuzzy search in English, Roman Urdu, and Urdu. Recent items first.
- Actions: new entry, add payment, create receipt, open customer, toggle language, change motion level.
- Footer shows keyboard hints as an ASCII line.

### 8.5 Notifications drawer
- Groups: Needs action (approvals, disputes, link requests), Money (payments received), System (backups, failures).
- Each item has icon, title, one line, time, and a primary action. Mark all read. Settings link.
- Empty state: pixel bell, "You are all caught up".

### 8.6 Customer shell
- Simpler layout: top bar with shop name and language toggle, bottom tab bar (Home, Ledger, Pay, Orders, More). Desktop uses a slim left rail.
- Friendly, larger type. The shop's logo and name always visible.

### 8.7 Admin shell
- Collapsible sidebar with sections: Overview, People, Operations, Compliance, Platform. Top bar with command palette, environment badge, and admin avatar.
- Denser tables, same tokens. Persistent banner when support access is active.

## 9. AUTH SCREENS (Clerk with custom flows)
- Layout: split screen on desktop. Left: pixel and ASCII brand scene on paper with soft pine gradient. Right: form card. Mobile: single card with a small scene above.
- /sign-in: fields Email, Password. Buttons: "Sign in", "Continue with Google" (Google's official button guidelines), links "Forgot password?" and "Create account".
- Sign-in states: validating, wrong credentials (card shakes once, aria-live message), locked (countdown), success (button morphs to check, redirect).
- /sign-up: steps (1 Account, 2 Verify, 3 Your shop or Your details). Animated stepper, direction-aware slides.
- Sign-up fields: Name, Email, Password with strength meter, consent checkbox for Terms and Privacy (unchecked by default).
- /verify: six OTP boxes with autofocus, auto-advance, paste support, auto-submit, and one-time-code autofill.
- Verify states: sending (envelope sprite flying, "Sending code to a***@mail.com"), ready, verifying (wave across boxes), success (pixel check, boxes turn green), error (shake, clear, refocus), locked (countdown ring).
- Resend: disabled with a 60-second circular countdown. "Change email" link. Remaining attempts text.
- /forgot: email field, neutral confirmation message that never reveals whether the email exists.
- /reset: new password with strength meter, then success state.
- /link (customer): "Link your khata" with three options (invite code, phone number request, scan shop QR). Shows pending state until the shopkeeper approves.
- /welcome (owner onboarding): shop name, address, phone, logo upload, language, payment details, then lands on Home with the checklist.
- New device sign-in shows an inline notice and sends an alert email.
- All auth pages: no email enumeration, rate-limit messages are friendly, every state is announced to screen readers.
- All auth pages work with keyboard only and in RTL.

## 10. OWNER APP PAGES (/app)
For every page: loading skeleton, empty state, error state, offline state, mobile layout, RTL check, and keyboard support are required in addition to what is listed.

### 10.1 Home (/app)
- Purpose: answer who owes me, who to chase, how much cash today.
- Header: "Assalam-o-Alaikum, [name]" (Bricolage 28px, one line), date and shop name in one muted line.
- Quick actions row: "New entry" (primary), "Udhaar diya", "Paise mile", "Expense", "Voice entry". Never wraps or clips; scrolls horizontally on narrow screens.
- Onboarding checklist (new shops only): progress bar, five rows with status icon, full title, description, and "Start" button, dismissible after three steps. Pixel badges unlock.
- Hero card: "Lena hai" total with real 30-day sparkline, change versus last week, "View ageing" link. With no data: empty state with "Add first udhaar" and no fake chart.
- Stat tiles (equal height to hero): "Dena hai", "Cash in hand", "Today's recovery".
- "Who owes you" list: top 6 by priority score. Row: avatar, name, overdue chip, balance. Actions: "Call", "Send reminder", "Add payment". "View all" link.
- "Today" card: cash in versus cash out bar with two numbers and net. "Open cashbook" link.
- "Follow-ups due today": checklist with customer, promise date, note.
- "Recent activity": last 8 transactions with receipt status and a "Send receipt" action.
- Alerts strip (only if needed): low stock, cheques due, bills due, failed reminders, failed receipts.
- Empty and first-run: pixel shop front, "Your khata is ready. Add your first customer."
- Mobile order: greeting, quick actions, hero, stat grid, who owes you, today, activity.

### 10.2 Khata list (/app/khata)
- Desktop: split view. Left list (360px), right customer profile. Mobile: list, then pushed profile.
- Toolbar: search, filter chips (All, Overdue, Due this week, Advance, Archived), tag filter, sort menu, "Add customer" button, import button.
- Rows: avatar, name, phone, balance with direction icon and label, overdue chip. Virtualized.
- Bulk select: "Send reminders", "Add tag", "Export", "Archive".
- Empty: pixel shop front, "No customers yet", buttons "Add customer" and "Import from Excel".
- Add customer sheet: name, phone, address, tags, opening balance, credit limit, notes, photo, email (optional, verified later).
- Duplicate detection warning when a similar name or phone exists, with "Merge" option.

### 10.3 Customer profile (/app/khata/[id])
- Header: avatar, name, phone, tags, trust score badge with explainer popover. Buttons: "Call", "WhatsApp", "Send statement", "Send reminder", and a "More" menu (Edit, Archive, Merge, Write off).
- Balance card: balance (large), credit limit ring, last payment, next due date. Buttons: "Add payment", "Add udhaar".
- Tabs: Ledger, Installments, Receipts, Orders, Notes and tasks, Details.
- Ledger: grouped by month with running balance. Row: type icon, date, item note with quantity and rate, method chip, amount, verified badge, receipt status. Row menu: View receipt, Resend receipt, Edit, Dispute, Delete.
- Installments: plan summary, progress bar, upcoming list, "Create plan" button.
- Receipts: list with number, date, amount, delivery status, "Open", "Download PDF", "Resend".
- Orders: customer's orders with status chips.
- Notes and tasks: notes timeline, follow-up tasks, promise-to-pay dates, "Add note" and "Add task" buttons.
- Details: contact info, guarantor (reference only, never contacted), location pin (optional), email status, consent, share link controls.
- When balance reaches zero, the pixel PAID stamp plays once.
- Delete shows Undo toast. Write-off requires confirmation hold.

### 10.4 Quick entry (sheet, opened from anywhere)
- Right drawer on desktop, bottom sheet on mobile.
- Segmented control: "Udhaar diya", "Paise mile", "Expense".
- Fields in order: customer picker, amount (large, with Urdu words below), item note with templates, date, payment method chips, optional photo.
- Live preview: "Balance after saving: Rs X".
- Buttons: "Save" (primary), "Save and add another", "Cancel".
- Success state: pixel check, "Receipt ready", buttons "Send by email", "Share on WhatsApp", "Print", "Done".
- Offline: saves locally, shows "Will sync when you are online".
- Validation: amount required and positive, credit limit warnings with PIN override.

### 10.5 Transactions (/app/transactions)
- Data table: Date, Customer, Type, Method, Note, Amount, Receipt, Status.
- Filters: date range, type, method, customer, status, amount range. Saved views.
- Row actions: View, Resend receipt, Edit, Dispute, Delete.
- Toolbar buttons: "Export CSV", "Add entry", column visibility, density toggle.
- Footer totals row for the filtered set. Mobile: card list.
- Empty: pixel coin, "No transactions match these filters", "Clear filters".

### 10.6 Cashbook (/app/cashbook)
- Top: date picker, opening balance, cash in, cash out, closing balance.
- Accounts strip: Cash drawer, Easypaisa, JazzCash, each bank, with "Transfer" button.
- Table of income and expenses with category chips. Buttons: "Add income", "Add expense", "Transfer".
- Day-end closing panel: expected cash, "Enter counted cash", difference highlighted, "Close day" button.
- Decorative pixel coin stack grows with the day's total (hidden when art is off).
- Empty: "No entries for this day".

### 10.7 Counter / POS (/app/pos)
- Layout: item grid and search on the left, cart on the right (stacked on mobile with a cart drawer).
- Search with barcode scan button ("Scan item"). Category chips. Item tiles with price and stock.
- Cart: quantity steppers, per-line discount, subtotal, delivery charge, total.
- Payment step buttons: "Cash", "Udhaar", "Easypaisa or JazzCash", "Bank", "Split".
- Cash: amount tendered, change due. Udhaar: customer picker and credit limit check.
- Success screen: pixel check, receipt number, buttons "Email receipt", "Print receipt", "WhatsApp link", "New sale".
- Works offline. Hold and resume carts. Keyboard shortcuts shown in a collapsible hint.

### 10.8 Orders (/app/orders)
- Kanban columns: New, Packing, Out for delivery, Delivered, Cancelled. Drag with keyboard alternative.
- Card: customer, items count, total, area, time slot, age chip.
- Order detail sheet: items (editable prices), customer note, address, delivery assignment, payment status.
- Buttons: "Accept", "Mark ready", "Assign delivery", "Mark delivered", "Convert to khata entry", "Cancel order".
- Toolbar: search, filters, view toggle (board or list), "New order".
- Empty: pixel box, "No orders yet", "Share your shop link".

### 10.9 Stock (/app/inventory)
- Table: Item, Category, Barcode, Cost, Price, Stock, Status (In stock, Low, Out, Expiring).
- Tabs: Items, Categories, Purchases, Suppliers, Expiry.
- Buttons: "Add item", "Scan to add", "Import Excel", "Bulk price update", "Record purchase".
- Bulk price update: preview table with old and new prices before applying.
- Low-stock panel with "Create to-buy list" and "Send to supplier".
- Item sheet: name, unit, barcode, prices, stock, reorder level, expiry batches, photo, online visibility.
- Empty: pixel sack, "No items yet".

### 10.10 Receipts (/app/receipts)
- Table: Number, Date, Customer, Type, Amount, Email status, Actions.
- Filters: date, customer, type, delivery status. Bulk: "Resend selected", "Export".
- Receipt detail: on-screen ReceiptSlip (thermal style), delivery log, "Download PDF", "Resend by email", "Share link", "Print".
- Settings panel link: auto-send toggles, footer note, return policy, logo.
- Failed deliveries tab with "Fix email" and "Retry".

### 10.11 Reminders (/app/reminders)
- Tabs: Queue, History, Rules, Templates.
- Queue: today and tomorrow, with "Edit", "Skip", "Send now" per item and a "Pause all" switch.
- History: filters and delivery status chips, recovery attribution.
- Rules: trigger list with toggles, timing editor, quiet hours, channel order.
- Templates: stage 1 to 4 editor in English, Roman Urdu, Urdu with variable chips and live preview, "Send test to me".
- Dry-run banner when automation is off: "Preview who would be reminded tomorrow".
- Empty: pixel bell, "No reminders scheduled".

### 10.12 Reports (/app/reports)
- Tabs: Summary, Ageing, Recovery, Cash flow, Sales, Profit and loss, Top debtors, Win-back.
- Date range presets (Today, 7 days, 30 days, This month, Custom). Compare toggle.
- Each report: chart, table, and "View as table" toggle. Buttons: "Export CSV", "Export PDF", "Share".
- Ageing: buckets 0-30, 31-60, 61-90, 90+, with "Remind this group" action.
- Empty: pixel chart bars, "Not enough data yet".

### 10.13 Staff (/app/staff)
- Table: Name, Role, Last active, Status. Tabs: Team, Permissions, Attendance, Payroll.
- Buttons: "Invite staff", "Edit permissions", "Check in", "Check out", "Record advance", "Run payroll".
- Permission matrix with checkboxes by role. Activity log per person.
- Invite sheet: email, role, permissions preview.

### 10.14 Online shop (/app/storefront)
- Settings: shop status (Open, Closed, Back at), delivery areas and charges, time slots, minimum order, visible items, offers, bundles.
- Buttons: "Publish changes", "Preview as customer", "Copy shop link", "Download shop QR poster".
- Offers editor with start and end dates.

### 10.15 Settings (/app/settings)
- Tabs: Shop, Receipts, Reminders, Language and display, Notifications, Payments, Integrations.
- Shop: name, logo, address, phone, tax number (optional), hours.
- Language and display: language, number format, motion level (Full, Reduced, Off), decorative art toggle, density.
- Payments: Easypaisa, JazzCash, bank details shown to customers (text names only, no logos).
- Every change shows a "Saved" toast and supports "Discard changes".

### 10.16 Backup (/app/backup)
- Cards: Automatic backups (last run, status), Manual backup ("Back up now"), Restore ("Restore from file"), Google Drive (connect, last sync).
- Restore shows a warning dialog with a confirm hold.
- Empty and error states with plain explanations.

### 10.17 Security (/app/security)
- Sections: Password, Two-factor (authenticator), Active sessions and devices, App lock PIN, Privacy mode, Login alerts.
- Buttons: "Change password", "Set up two-factor", "Sign out everywhere", "Revoke device".

### 10.18 Activity and undo (/app/activity)
- Timeline of the last 50 actions with actor, time, and "Undo" for reversible ones.
- Filters by person and type. Audit export for owners.

### 10.19 Help (/app/help)
- Search, getting-started guides, short videos (links), Urdu and English articles, "Contact support" button, keyboard shortcuts sheet, "Replay tour" button.

## 11. CUSTOMER PORTAL (/me)
Larger type, friendly tone, fewer controls. Customers can only see their own data and can never edit shop entries.

### 11.1 Customer home (/me)
- Greeting, shop name and logo, status chip (Open, Closed).
- Balance card (large) with direction label, Urdu words, next due date, last payment.
- Buttons: "Pay now", "View statement", "Request order".
- Pending confirmations list (new entries to confirm or dispute).
- Active installment progress (if any).
- Shop notice board (offers, closing notices).
- Empty: pixel shop front, "Your khata with KKGS is up to date".

### 11.2 Ledger (/me/ledger)
- Timeline of entries with date, items, amount, status chip, verified badge.
- Filters: date, type. Search.
- Entry detail sheet: items, receipt link, "Confirm" and "Dispute" buttons.
- Dispute flow: reason picker, optional note and photo, "Send dispute".

### 11.3 Pay (/me/pay)
- Step 1: choose amount (full, partial, custom). Step 2: choose method with shop details and QR. Step 3: submit transaction ID and screenshot. Step 4: confirmation "Waiting for the shop to approve".
- Buttons: "Copy account number", "Upload screenshot", "Submit payment".
- Status tracker: Submitted, Approved or Declined, with reason.
- "Promise to pay" form: amount and date, "Send promise".

### 11.4 Orders (/me/orders)
- Tabs: Active, Past. Order card with status stepper (Received, Packing, Out for delivery, Delivered).
- Buttons: "Repeat order", "Track", "Report a problem".
- New order: list builder with free text or catalog search, address, time slot, pickup or delivery, "Place order".

### 11.5 Shop catalog (/me/shop)
- Search, categories, item tiles with price and availability, offers section, bundles.
- Buttons: "Add to list". Floating "View list" button with count.

### 11.6 Receipts (/me/receipts)
- Vault list with number, date, amount. Buttons: "Open", "Download PDF", "Send to my email".
- Email preferences link.

### 11.7 Statements (/me/statements)
- Date range picker, "Generate statement" button, list of past statements, "Download PDF", "Share on WhatsApp".

### 11.8 Notifications (/me/notifications)
- Grouped list. Settings: channels (in-app, email, WhatsApp link), language, mute reminders, "Stop receipt emails".

### 11.9 Household (/me/household)
- Members list with roles (view and order only). Buttons: "Invite member", "Remove".
- Explains what members can and cannot do.

### 11.10 Settings (/me/settings)
- Profile (name, phone, email with verification), language, large text, motion level, app lock PIN, privacy mode, "Sign out everywhere", "Delete my data" request flow, consent history.

### 11.11 Help (/me/help)
- FAQ, how disputes work, how payments are approved, contact the shop (call, WhatsApp), report a problem.

## 12. ADMIN APP (/admin)
Sober, dense, fast. Pixel art only on empty states. Mask phone numbers and balances by default with a logged "Reveal" action.

### 12.1 Overview (/admin)
- KPI tiles: users, shops, active shops (7 and 30 days), signups today, entries recorded, messages sent, failure rate.
- Charts: signups, active shops, message volume and failures, cohort retention.
- Live activity feed and anomaly widgets (failed logins, OTP spikes, mass deletions).
- Incident banner area. Buttons: "Create announcement", "Open health".

### 12.2 Users (/admin/users)
- Table: Name, Email (masked), Role, Shops, Status, Last active.
- Filters and saved views. Row actions: View, Suspend, Reactivate, Force sign-out, Resend verification.
- User drawer: sessions, devices, linked shops, consent records, deletion requests. Every action asks for a reason and writes to the admin audit log.

### 12.3 Shops (/admin/shops)
- Table: Shop, Owner, Plan, Health score, Last active, Reminder success rate.
- Shop detail: usage stats, feature flags, support access request ("Request access") with owner approval and expiry, notes and tags, timeline.
- Health score reasons listed in plain language.

### 12.4 Messaging (/admin/messaging)
- Channels status (email, push, WhatsApp, SMS), queue depth, delivery and bounce rates, cost per shop, daily limits.
- Dead-letter viewer with "Retry" and "Discard". Global kill switch with confirm hold.
- Email deliverability checklist: SPF, DKIM, DMARC status. Suppression list manager.

### 12.5 Compliance (/admin/compliance)
- Consent records, policy versions and acceptance counts, deletion and export request queue with due-date timers.
- Incident log and breach runbook link. Retention job viewer.
- "Publish new policy version" flow with diff and re-consent trigger.

### 12.6 Support (/admin/support)
- Ticket inbox with status, priority, SLA timers, canned replies, internal notes.
- Linked shop context only with approved support access, shown in a persistent banner while active.

### 12.7 Feature flags and plans (/admin/flags)
- Flags list with per-shop overrides and percentage rollout (5, 25, 100) and one-click rollback.
- Plans and limits editor. Manual payment approval queue.

### 12.8 Announcements (/admin/announcements)
- Composer with preview, audience selector, schedule, maintenance window countdown banner.

### 12.9 Audit log (/admin/audit)
- Filterable log with actor, action, target, reason, time. Tamper-evident hash column. Export (itself audited).

### 12.10 System health (/admin/health)
- Jobs, cron status, error log, backup status, email provider status, database latency, build and release version.

### 12.11 Design system (/admin/design-system)
- Tokens, typography, every component in every state, pixel sprite gallery, ASCII gallery, motion presets, RTL toggle.

## 13. GLOBAL STATES
- Preloader: pixel ledger and ASCII progress bar (section 6.6).
- Route loading: top progress bar plus skeletons.
- 404: ASCII closed-shop sign, "This page is not on our shelf", buttons "Go home", "Search".
- 500: ASCII broken scale, "Something went wrong on our side", "Try again", "Contact support".
- Offline: ASCII plug, "You are offline. Your entries are saved and will sync later.", shows queued count.
- Maintenance: ASCII shutter, expected return time, status link.
- Unauthorized: "You do not have access to this page", button back.
- Suspended account: calm explanation and support contact.
- Session expired: sign-in modal that keeps unsaved work.
- Update available: banner "A new version is ready", button "Refresh".
- Install prompt: bottom sheet with "Install KKGS Khata" and iOS instructions.

## 13A. NOT-FOUND PAGES (ADDITIONS)
- Every app has a designed 404: apps/web (one per route group: auth, owner, customer, admin, public) and apps/landing.
- Return a real HTTP 404 status with noindex. Never show a stack trace, route list, or internal ID.
- Owner, customer, and admin 404s render inside their own shell (sidebar and top bar stay), with a primary button "Go home" that goes to that role's home, a search field or command palette button, and 3 role-appropriate links (owner: Khata, Transactions, Counter; customer: Ledger, Pay, Receipts; admin: Users, Shops, Health).
- Signed-out and public 404s are standalone: logo, art, "Go home", and "Sign in".
- Landing 404: standalone page in the landing style with the ASCII closed-shop sign, a short line, and buttons "Back to home", "Download APK", and "Open web app". Fully Urdu and English (RTL).
- Security: if a signed-in user requests another shop's or another customer's record by ID, return the same 404 as for a record that does not exist. Never reveal that it exists.
- The art uses the ASCII 404 scene from the art catalog (aria-hidden, with a visually hidden text equivalent).
- Log 404 paths (without personal data) to a counter that appears on /admin/health as a "Broken links" panel.
- i18n keys: errors.notFound.title, errors.notFound.body, errors.notFound.home, errors.notFound.search, errors.notFound.signIn, plus a landing set. English and Urdu both required.
- QA checks: visit /this-page-does-not-exist in every app at 320 to 1536 px wide, in English and Urdu, signed in and signed out, and confirm the status code is 404, the shell renders correctly, and there is no horizontal overflow.

## 14. MOTION SPEC
- Respect OS reduced motion by default and add a user setting: Full, Reduced, Off. Show a gentle notice when reduced motion is detected, with a "Use full animations" button.
- Page enter: fade and 12px rise, 250ms, using a client template.tsx (not AnimatePresence in layout).
- Lists: stagger 40ms, max 8 items.
- Cards: hover lift 2px with shadow change. Buttons: press scale 0.98.
- Numbers: count-up once on load, odometer on change.
- Charts: draw-in 600ms.
- Sidebar collapse: width spring, labels fade.
- Active nav pill: layoutId slide.
- Sheets: spring from edge. Dialogs: scale 0.96 to 1 with fade.
- Toasts: slide and stack, swipe to dismiss.
- OTP boxes: pop on fill, shake on error, wave on verify.
- Pixel art: steps() frame animation, 6 to 12 fps.
- Never animate layout properties other than through Motion layout animations. Animate transform and opacity.
- No parallax that causes motion sickness. No flashing.
- Low-end devices: automatically downgrade (no heavy effects) only on Save-Data or very low memory, and always tell the user with a "Use full effects" button.

## 15. LANGUAGES AND RTL
- Languages: English and Urdu at launch. Architecture allows Sindhi, Pashto, Punjabi later.
- One language at a time. Optional "Show Urdu labels" adds small Urdu lines under key titles.
- RTL mirrors layout, icons with direction (arrows, chevrons), animations (slide directions), and sparklines remain left-to-right in time.
- Use logical CSS properties everywhere (ms, me, ps, pe, start, end).
- Numbers: Western digits by default with an option for Eastern Arabic digits. Currency "Rs" prefix, en-PK grouping.
- Never split Urdu text by character for animation.
- Dates: show Gregorian with weekday names in the chosen language.
- Test every page in both languages at 360 and 1440 widths.

## 16. ACCESSIBILITY, PERFORMANCE, SECURITY, LEGAL
- WCAG 2.2 AA. Focus-visible everywhere, skip link, landmarks, aria-live for async states, accessible names for icon buttons, reduced motion support.
- Minimum touch target 44px. Text never below 12px. Support 200% zoom and 130% Android font scale without breaking.
- Performance budgets: initial JS per route 170 KB gzipped or less, LCP under 2.5s on Slow 4G mid-range phone, CLS under 0.1, INP under 200ms.
- Dynamic import heavy code: charts, shader, PDF, barcode, OCR, voice, command palette, pixel scenes.
- Virtualize long lists. Debounce search. Use optimistic updates.
- Playwright overflow tests at 320, 360, 390, 412, 768, 1024, 1280, 1536 widths. axe tests. Lighthouse CI.
- Security: server-side authorization on every query, Zod validation on all inputs, rate limits, secure headers and CSP, no secrets in the client.
- Legal carry-over from prompt.md: privacy policy, terms, consent records, deletion requests, no marketing in receipts, polite reminder conduct, no use of third-party logos, license audit. Legal text is marked "REVIEW BY A LAWYER BEFORE PUBLISHING".
- Every art asset and font is original or openly licensed. Keep THIRD_PARTY_NOTICES current.

## 17. PART B: ANDROID APK
Approach: PWA hardening plus a Trusted Web Activity built with Bubblewrap (PWABuilder is an acceptable alternative).

### 17.1 PWA requirements (apps/web)
- Manifest: name "KKGS Khata", short_name "KKGS", start_url "/app" (with a role-aware redirect), scope "/", display standalone, theme_color and background_color from tokens (paper and pine), orientation any.
- Icons: 192 and 512 (any and maskable) from the pixel K icon, crisp edges preserved. Monochrome icon for themed icons.
- Screenshots in the manifest (phone, 1080 by 1920) using real app screens.
- Shortcuts: "New entry", "Paise mile", "Scan item", "Customers".
- Service worker: app-shell caching, offline fallback page, background sync queue for entries and receipts, versioned cache cleanup. Use Serwist or a hand-written worker verified with the installed Next.js version.
- Offline: every owner action that creates data works offline and syncs later with conflict handling and a visible queue count.
- Web push: reminders and orders, with permission requested in context (not on first load).
- Install prompt: bottom sheet on Android, instructions for iOS.
- "Update available" banner reads the version from /api/version.

### 17.2 TWA build (android/)
- Package name: a stable reverse-domain id (for example pk.kkgs.khata). Choose once and never change it.
- Serve /.well-known/assetlinks.json from the production domain with the package name and signing key SHA-256 fingerprint so the app opens full screen without an address bar.
- Use a custom production domain, not a vercel.app URL.
- Generate one release keystore. Store it and its passwords in a password manager and two offline backups. Never commit it. Document in docs/keystore-backup.md.
- Build outputs: signed release APK (direct download) and AAB (future Google Play).
- Versioning: versionName semantic (1.0.0), versionCode always increasing integer.
- Splash screen: paper background with the pixel ledger animation (short, under 1.2s), pine status bar, navigation bar color matched.
- Notification icon: monochrome pixel bell. App icon: pixel K.
- Android back button: closes sheets first, then navigates back, then exits.
- Handle deep links for receipts (/r/[token]) and customer invites.
- Enable safe-area and display cutout handling. Disable cleartext traffic. Scope limited to the production domain.

### 17.3 APK in-app art and polish
- Pixel splash, pixel empty states, ASCII offline and error screens, same as the web app.
- Haptic feedback (optional setting) on confirm and error.
- App shortcuts on long-press of the launcher icon.
- A "Share" target so users can share a photo or text into a new entry note (optional, if time allows).

### 17.4 Distribution and verification
- Register as a developer in the Android Developer Console (or Play Console) and register the package name with the signing key. Re-check Google's current guidance before every release because the verification rules are being rolled out in stages.
- Host the APK in a public releases repository or file storage. Publish latest.json (version, versionCode, date, sizeBytes, sha256, minAndroid, downloadUrl, changelog) for the landing page.
- Compute and display the SHA-256 checksum for every release.
- Write install instructions (Urdu and English) that explain "install from this source" and Play Protect prompts honestly.
- Test on at least two real devices (one low-end Android) over slow mobile data.
- Optional later: Google Play listing with the AAB.
- Optional later phase: Capacitor shell for native printing, camera scanning, biometrics, and screenshot blocking, only if the web version cannot do the job reliably.

## 18. PART C: LANDING SITE (apps/landing)
Goal: a memorable, professional page that makes a shopkeeper want to try KKGS Khata, with two clear actions: download the APK or open the web app.

### 18.1 Style
- Same tokens and fonts as the app, pushed further: bigger Bricolage headlines, Pixelify Sans kickers, JetBrains Mono ASCII blocks.
- The page is paper-colored with a subtle grid, pine text, and pixel art scenes. Sections are separated by ASCII dividers.
- Hero background: a calm pixel-art kirana street scene built from sprites, with slow parallax layers (disabled for reduced motion).
- Readability always wins. Pixel and ASCII never sit behind body text.

### 18.2 Structure (top to bottom)
- Navbar: logo, links (Features, How it works, Screens, Download, FAQ), language toggle, buttons "Open web app" (secondary) and "Download APK" (primary). Sticky with blur that falls back to solid on weak devices.
- Hero: pixel kicker ("KHATA, BUT BETTER"), headline, subheadline, two equal buttons (Download for Android, Open web app), trust chips (Works offline, Urdu and English, Receipts by email and WhatsApp), phone mockup with real screenshots, and the pixel street scene.
- Hero headline options (pick the best, keep them short): "Your shop's khata, finally in order." / "Udhaar tracked. Payments received. Peace of mind." Urdu versions reviewed by a native speaker.
- ASCII terminal strip: a typed demo that creates a sample entry ("ahmed ali + Rs 2,500 udhaar") and prints a receipt, looping slowly. Provide a "Skip animation" button and a static fallback.
- Problem and promise: three short cards with pixel icons (lost pages, forgotten dues, awkward reminders) and how KKGS fixes each.
- Features bento grid: Ledger, Reminders, Receipts, Counter (POS), Orders and delivery, Customer portal, Reports, Offline mode, Urdu support. Each card has a pixel icon and a micro-animation on hover.
- How it works: three steps with pixel scenes (Add customers, Record udhaar and payments, Get paid on time).
- Screens: carousel or tabbed gallery with real owner and customer screenshots inside device frames.
- For customers: a section that explains the customer portal (see your balance, confirm entries, pay with receipts).
- Security and privacy: plain-language bullets with no exaggerated claims, link to the privacy policy.
- Numbers strip: number tickers for real, verifiable facts only (never invented statistics). If there are no real numbers yet, omit this section.
- FAQ: Is it free? Does it work offline? Is my data safe? How do I install the APK? Is it on Google Play? Does it work on iPhone? (Yes as a web app, with Add to Home Screen steps.) Who can see my customers' data?
- Download section (anchor #download): see 18.3.
- Final call to action: pixel shop front with the two buttons again.
- Footer: Privacy Policy, Terms, Contact, shop name, language toggle, ASCII divider, version.

### 18.3 Download section details
- Left: pixel phone illustration with an animated progress bar made of ASCII characters.
- Right: "Download APK" button, QR code to the download URL for desktop visitors, and "Open web app" secondary button.
- Facts table: version, release date, file size, minimum Android version, SHA-256 checksum with a "Copy" button, changelog accordion.
- Install guide: three numbered steps (Download, Allow install from this source, Open and sign in) with screenshots in English and Urdu.
- A short honest note that the app is installed directly and not from Google Play, and what the install prompt means.
- Device detection: Android shows the APK button first. iPhone and desktop show "Open web app" first, plus "Add to Home Screen" steps for iOS.
- All values come from public/apk/latest.json so the page never shows stale data.
- Link to "Report a problem" and support contact. List of app permissions and why each is needed.

### 18.4 Pixel and ASCII art on the landing page
- Pixel street scene (hero): shop front with awning, sacks, scales, a cat on a crate, a small shopkeeper, a bicycle, and a sunset gradient built from palette colors. Layered for parallax.
- Pixel features icons: ledger, bell, receipt, calculator, truck, shield, chart, phone, coin (brass).
- Pixel step illustrations: customer list, ledger page with coin, bell with envelope.
- ASCII elements: terminal demo, section dividers, feature card corner brackets, footer banner using the KKGS wordmark, and an ASCII "loading" bar while screenshots load.
- Pixel cursor trail (desktop only, optional, off by default, respects reduced motion).
- Scroll-linked pixel animation: the ledger pages flip as the user scrolls the "How it works" section.
- Easter egg: typing "khata" on the page triggers a tiny pixel coin shower (respects reduced motion, never on mobile).
- All art assets are original and are generated from the sprite format in section 6.

### 18.5 Landing motion and performance
- Use Motion for reveals (blur-fade, rise), Magic UI blocks where they fit, and CSS for simple effects.
- Pixel scene renders to a single canvas, paused off-screen. Total landing JS under 150 KB gzipped on first load.
- Static rendering or ISR. Images in AVIF or WebP. No layout shift.
- Lighthouse 95+ for performance, accessibility, best practices, and SEO on mobile.

### 18.6 SEO and content
- Metadata, Open Graph and Twitter images (with the pixel scene), sitemap, robots, canonical URLs.
- JSON-LD SoftwareApplication (FinanceApplication, Android) and an FAQPage schema.
- hreflang for English and Urdu. Urdu route is fully RTL and translated, not just flipped.
- Do not claim a Google Play listing, bank-grade security, guaranteed results, or invented testimonials.
- Privacy-friendly analytics only, counting APK downloads without personal data. Cookie notice only if non-essential cookies are used.
- Legal pages: Privacy Policy, Terms of Service, marked for lawyer review.

## 19. ACCEPTANCE CHECKS AND DELIVERABLES

### 19.1 Visual acceptance
- Screenshots at 1440 and 390 widths for every page in sections 9 to 13, the APK splash and home, and the full landing page.
- No clipped text, overlaps, horizontal overflow, empty unexplained gaps, or inconsistent spacing.
- No serif fonts, no monospace money, no emojis, no dark colors, no starter branding left.
- Every page has a designed loading, empty, error, and offline state.
- Every button has a verb label, visible focus, hover, pressed, loading, and disabled state.
- Urdu and English both verified in RTL and LTR.

### 19.2 Functional acceptance
- All totals agree across cards, tables, and reports (automated test).
- Role isolation tests: customer cannot access owner or admin data; staff limited by permissions.
- OTP and auth flows tested: wrong code, expired code, resend cooldown, lockout.
- Offline entry and sync tested on a real phone.
- Receipts: email, PDF, secure page, correction flow tested end to end.
- APK installs, opens full screen, passes the assetlinks check, and survives an update.

### 19.3 Automated checks
- Playwright overflow test at all widths, axe accessibility, Lighthouse CI, unit tests for money math, license check.

### 19.4 Deliverables per phase
- Complete code as copy-paste blocks, no placeholders.
- Updated .env.example for both apps.
- Setup steps for Windows: Git Bash for scaffolding, then PowerShell with pnpm.
- Updated docs: release runbook, keystore backup, legal checklist, tone guide, THIRD_PARTY_NOTICES.
- A short list of anything not finished and why.