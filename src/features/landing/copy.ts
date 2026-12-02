import type { LandingLocale } from "./types";
import type { SpriteName } from "@/lib/art/sprites";

export interface LandingCopy {
  locale: LandingLocale;
  dir: "ltr" | "rtl";
  brandName: string;
  brandSubtitle: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  nav: {
    features: string;
    howItWorks: string;
    screens: string;
    download: string;
    faq: string;
    openWebApp: string;
    downloadApk: string;
    switchLangLabel: string;
    switchLangHref: string;
    menuLabel: string;
    closeMenuLabel: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    ctaDownload: string;
    ctaWebApp: string;
    trustChips: [string, string, string];
    previewShopName: string;
    previewCollectLabel: string;
    previewCollectAmount: string;
    previewPayableLabel: string;
    previewPayableAmount: string;
    previewTodayLabel: string;
    previewTodayAmount: string;
    previewRecentTitle: string;
    previewRow1Name: string;
    previewRow1Meta: string;
    previewRow1Amount: string;
    previewRow2Name: string;
    previewRow2Meta: string;
    previewRow2Amount: string;
  };
  terminal: {
    kicker: string;
    title: string;
    subtitle: string;
    skipButton: string;
    replayButton: string;
    skippedNotice: string;
  };
  problems: {
    kicker: string;
    title: string;
    subtitle: string;
    items: Array<{
      sprite: SpriteName;
      problemTitle: string;
      problemBody: string;
      promiseLabel: string;
      promiseBody: string;
    }>;
  };
  features: {
    kicker: string;
    title: string;
    subtitle: string;
    items: Array<{
      id: string;
      sprite: SpriteName;
      title: string;
      body: string;
      highlight?: boolean;
    }>;
  };
  howItWorks: {
    kicker: string;
    title: string;
    subtitle: string;
    steps: Array<{
      stepNumber: string;
      sprite: SpriteName;
      title: string;
      body: string;
    }>;
  };
  screens: {
    kicker: string;
    title: string;
    subtitle: string;
    ownerTab: string;
    customerTab: string;
    ownerCaption: string;
    customerCaption: string;
    ownerCards: Array<{ label: string; value: string; note: string }>;
    ownerListTitle: string;
    ownerRows: Array<{ name: string; status: string; amount: string }>;
    customerHeader: string;
    customerBalanceLabel: string;
    customerBalanceValue: string;
    customerConfirmLabel: string;
    customerConfirmNote: string;
    customerActions: [string, string, string];
  };
  customersSection: {
    kicker: string;
    title: string;
    subtitle: string;
    points: Array<{ title: string; body: string }>;
    ctaLabel: string;
  };
  securitySection: {
    kicker: string;
    title: string;
    subtitle: string;
    bullets: string[];
    privacyLinkLabel: string;
  };
  faq: {
    kicker: string;
    title: string;
    items: Array<{ q: string; a: string }>;
  };
  download: {
    kicker: string;
    title: string;
    subtitle: string;
    apkButton: string;
    apkPendingLabel: string;
    webAppButton: string;
    qrTitle: string;
    qrSubtitle: string;
    factsTitle: string;
    versionLabel: string;
    releaseDateLabel: string;
    sizeLabel: string;
    minAndroidLabel: string;
    shaLabel: string;
    copyShaLabel: string;
    copiedShaLabel: string;
    changelogTitle: string;
    directApkNoteTitle: string;
    directApkNoteBody: string;
    installTitle: string;
    installSteps: Array<{ title: string; body: string }>;
    iosTitle: string;
    iosSteps: string[];
    permissionsTitle: string;
    reportIssueLabel: string;
  };
  finalCta: {
    kicker: string;
    title: string;
    subtitle: string;
    ctaDownload: string;
    ctaWebApp: string;
  };
  footer: {
    shopName: string;
    tagline: string;
    privacy: string;
    terms: string;
    cookies: string;
    dataDeletion: string;
    contact: string;
    contactEmail: string;
    versionPrefix: string;
    legalNotice: string;
  };
  notFound: {
    kicker: string;
    title: string;
    body: string;
    backHome: string;
    downloadApk: string;
    openWebApp: string;
  };
  easterEgg: {
    label: string;
  };
}

const EN_COPY: LandingCopy = {
  locale: "en",
  dir: "ltr",
  brandName: "KKGS Khata",
  brandSubtitle: "Kamran Karyana General Store",
  seo: {
    title: "KKGS Khata — Your shop's khata, finally in order",
    description:
      "Digital udhaar ledger, counter POS, automated reminders, and itemized receipts in English and Urdu. Works offline on Android and the web.",
    keywords: [
      "KKGS Khata",
      "digital khata",
      "udhaar app",
      "kirana POS",
      "Urdu khata",
      "receipts",
      "Kamran Karyana General Store",
    ],
  },
  nav: {
    features: "Features",
    howItWorks: "How it works",
    screens: "Screens",
    download: "Download",
    faq: "FAQ",
    openWebApp: "Open web app",
    downloadApk: "Download APK",
    switchLangLabel: "اردو",
    switchLangHref: "/ur",
    menuLabel: "Open navigation menu",
    closeMenuLabel: "Close navigation menu",
  },
  hero: {
    kicker: "KHATA, BUT BETTER",
    headline: "Your shop's khata, finally in order.",
    subheadline:
      "Udhaar tracked, receipts sent by email and WhatsApp, and a clear portal for your customers. Built for kirana stores, offline-ready, in English and Urdu.",
    ctaDownload: "Download for Android",
    ctaWebApp: "Open web app",
    trustChips: [
      "Works offline",
      "Urdu and English",
      "Receipts by email and WhatsApp",
    ],
    previewShopName: "Kamran Karyana",
    previewCollectLabel: "Lena hai (To collect)",
    previewCollectAmount: "Rs 48,250",
    previewPayableLabel: "Dena hai (Payable)",
    previewPayableAmount: "Rs 12,400",
    previewTodayLabel: "Today's recovery",
    previewTodayAmount: "Rs 6,500",
    previewRecentTitle: "Recent khata activity",
    previewRow1Name: "Ahmed Ali",
    previewRow1Meta: "Receipt #0142 · Udhaar",
    previewRow1Amount: "+Rs 2,500",
    previewRow2Name: "Bilal Traders",
    previewRow2Meta: "Cash received",
    previewRow2Amount: "-Rs 4,000",
  },
  terminal: {
    kicker: "LIVE DEMO",
    title: "One entry updates the balance and prepares the receipt.",
    subtitle:
      "Every udhaar or payment gets a numbered receipt and an updated running balance.",
    skipButton: "Skip animation",
    replayButton: "Replay demo",
    skippedNotice: "Showing full terminal output",
  },
  problems: {
    kicker: "WHY SWITCH",
    title: "Built to solve everyday register headaches.",
    subtitle:
      "Paper registers tear, get misplaced, and make follow-ups harder than they need to be.",
    items: [
      {
        sprite: "receipt",
        problemTitle: "Lost pages and smudged totals",
        problemBody:
          "Torn pages, coffee stains, or crossed-out numbers leave both shopkeeper and customer guessing.",
        promiseLabel: "How KKGS fixes it",
        promiseBody:
          "Every entry is saved with date, item details, running balance, and a numbered receipt.",
      },
      {
        sprite: "hourglass",
        problemTitle: "Forgotten dues at month-end",
        problemBody:
          "Small daily udhaar slips through the cracks when dozens of accounts are scattered across pages.",
        promiseLabel: "How KKGS fixes it",
        promiseBody:
          "See who owes what in seconds, sorted by overdue days and promised payment dates.",
      },
      {
        sprite: "bell",
        problemTitle: "Awkward reminder calls",
        problemBody:
          "Chasing overdue balances in person or over the phone takes time and strains regular relationships.",
        promiseLabel: "How KKGS fixes it",
        promiseBody:
          "Send polite, scheduled reminders in Urdu or English with a direct receipt link.",
      },
    ],
  },
  features: {
    kicker: "EVERYTHING IN ONE PLACE",
    title: "Tools your counter actually uses.",
    subtitle:
      "Nine focused modules designed for fast daily work on a phone or desktop.",
    items: [
      {
        id: "ledger",
        sprite: "ledger",
        title: "Digital Khata Ledger",
        body: "Track udhaar and cash received with running balances, installments, and full edit history.",
        highlight: true,
      },
      {
        id: "reminders",
        sprite: "bell",
        title: "Polite Reminders",
        body: "Schedule gentle reminders in Urdu or English with quiet hours and per-customer rules.",
      },
      {
        id: "receipts",
        sprite: "receipt",
        title: "Numbered Receipts",
        body: "Thermal-style digital slips with gapless numbering, PDF export, and shareable links.",
      },
      {
        id: "pos",
        sprite: "calculator",
        title: "Counter POS",
        body: "Fast billing with item search, barcode scan, cash change calculation, and udhaar checkout.",
      },
      {
        id: "orders",
        sprite: "truck",
        title: "Orders and Delivery",
        body: "Manage neighborhood grocery orders from packing to doorstep delivery and convert to khata.",
      },
      {
        id: "portal",
        sprite: "shield",
        title: "Customer Portal (/me)",
        body: "Customers view only their own balance, confirm entries, and upload payment proof.",
      },
      {
        id: "reports",
        sprite: "chart_bars",
        title: "Clear Reports",
        body: "Ageing buckets, recovery trends, daily cashbook, and accessible table exports.",
      },
      {
        id: "offline",
        sprite: "phone",
        title: "Offline Mode",
        body: "Keep recording entries when signal drops; queued updates sync automatically once online.",
      },
      {
        id: "urdu",
        sprite: "coin",
        title: "Urdu & English RTL",
        body: "Switch seamlessly between English and natural Urdu with proper right-to-left layout.",
      },
    ],
  },
  howItWorks: {
    kicker: "HOW IT WORKS",
    title: "Up and running in three simple steps.",
    subtitle: "No complex accounting jargon. Start with your regular customers.",
    steps: [
      {
        stepNumber: "01",
        sprite: "customer_list",
        title: "Add your customers",
        body: "Create customer profiles with phone numbers, credit limits, and preferred language.",
      },
      {
        stepNumber: "02",
        sprite: "ledger_coin",
        title: "Record udhaar and payments",
        body: "Log items or quick amounts in seconds. Balances and cashbook totals update together.",
      },
      {
        stepNumber: "03",
        sprite: "bell_envelope",
        title: "Share receipts and get paid",
        body: "Send digital receipts and polite reminders so customers always know their exact balance.",
      },
    ],
  },
  screens: {
    kicker: "INSIDE THE APP",
    title: "Clean screens for you and your customers.",
    subtitle:
      "Preview the owner workspace and the simplified customer portal side by side.",
    ownerTab: "Owner App (/app)",
    customerTab: "Customer Portal (/me)",
    ownerCaption:
      "Answer three questions in three seconds: what to collect, what you owe, and today's recovery.",
    customerCaption:
      "Customers see only their own account, confirm new entries, and submit online payments.",
    ownerCards: [
      { label: "Lena hai", value: "Rs 48,250", note: "14 active accounts" },
      { label: "Dena hai", value: "Rs 12,400", note: "3 suppliers" },
      { label: "Collected today", value: "Rs 6,500", note: "5 receipts issued" },
    ],
    ownerListTitle: "Priority follow-ups",
    ownerRows: [
      { name: "Ahmed Ali", status: "Due today", amount: "Rs 6,700" },
      { name: "Sadia Kirana", status: "7 days overdue", amount: "Rs 11,200" },
      { name: "Tariq Mehmood", status: "Settled", amount: "Rs 0" },
    ],
    customerHeader: "My Khata — Kamran Karyana",
    customerBalanceLabel: "Current balance to pay",
    customerBalanceValue: "Rs 6,700",
    customerConfirmLabel: "Entry #0142 awaiting confirmation",
    customerConfirmNote: "Atta 10kg + Cooking Oil · Rs 2,500",
    customerActions: ["Confirm entry", "Submit payment", "Download PDF"],
  },
  customersSection: {
    kicker: "FOR YOUR CUSTOMERS",
    title: "Transparency builds trust on both sides of the counter.",
    subtitle:
      "Give regular buyers a calm, read-only view of their own khata at /me without exposing anyone else's data.",
    points: [
      {
        title: "See exact running balance",
        body: "Customers check their current balance and itemized history anytime from their phone.",
      },
      {
        title: "Confirm or question entries",
        body: "One tap to confirm a new udhaar entry or flag a question before month-end.",
      },
      {
        title: "Pay with proof and receipts",
        body: "Upload a wallet transfer screenshot and transaction ID, then receive a verified receipt.",
      },
    ],
    ctaLabel: "Open customer portal",
  },
  securitySection: {
    kicker: "SECURITY & PRIVACY",
    title: "Plain-language protection for shop records.",
    subtitle:
      "No exaggerated promises—just straightforward safeguards built into the ledger.",
    bullets: [
      "Shop isolation: each shop's data is scoped to its verified owner and authorized staff.",
      "Customer isolation: linked customers can only read their own party balance and receipts.",
      "Audit trail: edits create traceable records with hash-chained integrity logs.",
      "Private attachments: payment proofs are served over short-lived authenticated links.",
      "Export & deletion: download backups anytime or submit an account deletion request.",
    ],
    privacyLinkLabel: "Read our Privacy Policy",
  },
  faq: {
    kicker: "QUESTIONS & ANSWERS",
    title: "Frequently asked questions",
    items: [
      {
        q: "Is KKGS Khata free to use?",
        a: "Yes, you can open the web app or install the Android APK and manage your shop khata, receipts, and customer portal at no cost.",
      },
      {
        q: "Does it work offline?",
        a: "Yes. You can record khata entries and counter sales while offline. They stay queued on your device and sync automatically when your internet returns.",
      },
      {
        q: "Is my data safe?",
        a: "Every shop account is isolated on the server, logins use email OTP verification, and every ledger edit is recorded in an audit log. You can also export backups from Settings.",
      },
      {
        q: "How do I install the Android APK?",
        a: "Download the APK from the section below, tap the file in your Downloads, allow installation from your browser when Android asks, and sign in with your account.",
      },
      {
        q: "Is KKGS Khata on Google Play?",
        a: "Not at this time. The Android app is distributed directly from this page as a signed APK built around our web app.",
      },
      {
        q: "Does it work on iPhone?",
        a: "Yes. Open the web app in Safari, tap the Share button, and choose 'Add to Home Screen' to use it like an app.",
      },
      {
        q: "Who can see my customers' data?",
        a: "Only you and the staff roles you explicitly authorize. Each linked customer can see only their own ledger and receipts—never another customer's account.",
      },
    ],
  },
  download: {
    kicker: "GET THE APP",
    title: "Download KKGS Khata for Android or open on the web.",
    subtitle:
      "Always up to date from our release manifest. Install the signed APK on Android or launch instantly in any browser.",
    apkButton: "Download APK",
    apkPendingLabel: "APK build pending",
    webAppButton: "Open web app",
    qrTitle: "Scan on your Android phone",
    qrSubtitle: "Point your phone camera here to open the download page directly.",
    factsTitle: "Release details",
    versionLabel: "Version",
    releaseDateLabel: "Release date",
    sizeLabel: "File size",
    minAndroidLabel: "Minimum Android",
    shaLabel: "SHA-256 checksum",
    copyShaLabel: "Copy checksum",
    copiedShaLabel: "Copied",
    changelogTitle: "What's in this release",
    directApkNoteTitle: "Direct APK install note",
    directApkNoteBody:
      "This app is distributed directly from our website rather than Google Play. Android will ask you once to allow installs from your browser—this is normal for direct APK installs.",
    installTitle: "3-step Android install guide",
    installSteps: [
      {
        title: "1. Download the APK",
        body: "Tap 'Download APK' above and wait for the file to finish saving.",
      },
      {
        title: "2. Allow install from this source",
        body: "Open the downloaded file. If prompted, enable 'Allow from this source' in Android Settings.",
      },
      {
        title: "3. Open and sign in",
        body: "Tap Install, open KKGS Khata from your home screen, and sign in to your shop.",
      },
    ],
    iosTitle: "Using an iPhone or iPad?",
    iosSteps: [
      "Open the web app (/app) in Safari.",
      "Tap the Share icon at the bottom of the screen.",
      "Select 'Add to Home Screen' and tap Add.",
    ],
    permissionsTitle: "App permissions explained",
    reportIssueLabel: "Report a problem or contact support",
  },
  finalCta: {
    kicker: "READY WHEN YOU ARE",
    title: "Bring calm order to your daily khata.",
    subtitle:
      "Start on the web in seconds or install the Android APK for your counter phone.",
    ctaDownload: "Download APK",
    ctaWebApp: "Open web app",
  },
  footer: {
    shopName: "KKGS Khata — Kamran Karyana General Store",
    tagline: "Paper, Pine, and Pixels. Built for neighborhood shops.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    cookies: "Cookie Notice",
    dataDeletion: "Data Deletion",
    contact: "Contact",
    contactEmail: "support@kkgs-khata.pk",
    versionPrefix: "Release",
    legalNotice: "Legal templates subject to counsel review before public launch.",
  },
  notFound: {
    kicker: "404 · PAGE NOT FOUND",
    title: "This page is not on our shelf.",
    body: "The link may have moved or the address might have a typo. Head back home, open the web app, or grab the Android APK.",
    backHome: "Back to home",
    downloadApk: "Download APK",
    openWebApp: "Open web app",
  },
  easterEgg: {
    label: "Pixel coin celebration",
  },
};

const UR_COPY: LandingCopy = {
  locale: "ur",
  dir: "rtl",
  brandName: "کے کے جی ایس کھاتہ",
  brandSubtitle: "کامران کریانہ جنرل اسٹور",
  seo: {
    title: "کے کے جی ایس کھاتہ — آپ کی دکان کا کھاتہ، اب مکمل ترتیب میں",
    description:
      "اردو اور انگریزی میں ڈیجیٹل ادھار کھاتہ، کاؤنٹر پوائنٹ آف سیل، خودکار یاددہانیاں اور نمبر شدہ رسیدیں۔ اینڈرائیڈ اور ویب پر آف لائن بھی کام کرتا ہے۔",
    keywords: [
      "کے کے جی ایس کھاتہ",
      "ڈیجیٹل کھاتہ",
      "ادھار ایپ",
      "کریانہ پی او ایس",
      "اردو کھاتہ",
      "رسیدیں",
      "کامران کریانہ جنرل اسٹور",
    ],
  },
  nav: {
    features: "خصوصیات",
    howItWorks: "طریقہ کار",
    screens: "اسکرینز",
    download: "ڈاؤن لوڈ",
    faq: "سوالات",
    openWebApp: "ویب ایپ کھولیں",
    downloadApk: "APK ڈاؤن لوڈ کریں",
    switchLangLabel: "English",
    switchLangHref: "/",
    menuLabel: "نیویگیشن مینو کھولیں",
    closeMenuLabel: "نیویگیشن مینو بند کریں",
  },
  hero: {
    kicker: "کھاتہ، مگر بہتر انداز میں",
    headline: "آپ کی دکان کا کھاتہ، اب مکمل ترتیب میں۔",
    subheadline:
      "ادھار کا مکمل حساب، ای میل اور واٹس ایپ کے ذریعے رسیدیں، اور گاہکوں کے لیے صاف پورٹل۔ کریانہ دکانوں کے لیے تیار، آف لائن سہولت کے ساتھ، اردو اور انگریزی میں۔",
    ctaDownload: "اینڈرائیڈ کے لیے ڈاؤن لوڈ",
    ctaWebApp: "ویب ایپ کھولیں",
    trustChips: [
      "آف لائن کام کرتا ہے",
      "اردو اور انگریزی",
      "ای میل اور واٹس ایپ رسیدیں",
    ],
    previewShopName: "کامران کریانہ",
    previewCollectLabel: "لینا ہے (وصولی)",
    previewCollectAmount: "Rs 48,250",
    previewPayableLabel: "دینا ہے (ادائیگی)",
    previewPayableAmount: "Rs 12,400",
    previewTodayLabel: "آج کی وصولی",
    previewTodayAmount: "Rs 6,500",
    previewRecentTitle: "حالیہ کھاتہ سرگرمی",
    previewRow1Name: "احمد علی",
    previewRow1Meta: "رسید #0142 · ادھار",
    previewRow1Amount: "+Rs 2,500",
    previewRow2Name: "بلال ٹریڈرز",
    previewRow2Meta: "نقد وصولی",
    previewRow2Amount: "-Rs 4,000",
  },
  terminal: {
    kicker: "لائیو ڈیمو",
    title: "ایک انٹری سے بیلنس اپڈیٹ اور رسید تیار۔",
    subtitle:
      "ہر ادھار یا وصولی پر نمبر شدہ رسید اور تازہ ترین بیلنس فوری بنتا ہے۔",
    skipButton: "اینیمیشن چھوڑیں",
    replayButton: "دوبارہ چلائیں",
    skippedNotice: "مکمل ٹرمینل آؤٹ پٹ دکھایا جا رہا ہے",
  },
  problems: {
    kicker: "کیوں بدلیں",
    title: "روزمرہ رجسٹر کی پریشانیوں کا آسان حل۔",
    subtitle:
      "کاغذ کے رجسٹر پھٹ جاتے ہیں، گم ہو جاتے ہیں، اور حساب کتاب میں الجھن پیدا کرتے ہیں۔",
    items: [
      {
        sprite: "receipt",
        problemTitle: "پھٹے ہوئے صفحات اور مٹے ہوئے نمبر",
        problemBody:
          "رجسٹر کے صفحات خراب ہونے یا کٹنگ کی وجہ سے دکاندار اور گاہک دونوں تذبذب میں رہتے ہیں۔",
        promiseLabel: "ہمارا حل",
        promiseBody:
          "ہر انٹری تاریخ، سامان کی تفصیل، بیلنس اور نمبر شدہ رسید کے ساتھ محفوظ رہتی ہے۔",
      },
      {
        sprite: "hourglass",
        problemTitle: "مہینے کے آخر میں بھولے ہوئے بقایاجات",
        problemBody:
          "درجنوں صفحات پر پھیلے کھاتوں میں روزانہ کا چھوٹا ادھار اکثر نظر سے اوجھل ہو جاتا ہے۔",
        promiseLabel: "ہمارا حل",
        promiseBody:
          "سیکنڈوں میں دیکھیں کس گاہک سے کتنے پیسے لینے ہیں، واجب الادا دنوں کی ترتیب کے ساتھ۔",
      },
      {
        sprite: "bell",
        problemTitle: "تقاضا کرنے میں جھجک",
        problemBody:
          "بار بار فون کر کے یا دکان پر پیسے مانگنا وقت طلب بھی ہے اور تعلقات پر بھی اثر ڈالتا ہے۔",
        promiseLabel: "ہمارا حل",
        promiseBody:
          "اردو یا انگریزی میں شائستہ اور مقررہ وقت پر یاددہانی بھیجیں، رسید کے لنک کے ساتھ۔",
      },
    ],
  },
  features: {
    kicker: "سب کچھ ایک جگہ",
    title: "وہ سہولیات جو کاؤنٹر پر واقعی کام آئیں۔",
    subtitle:
      "فون اور کمپیوٹر پر تیز روزمرہ کام کے لیے نو اہم حصے۔",
    items: [
      {
        id: "ledger",
        sprite: "ledger",
        title: "ڈیجیٹل کھاتہ لیجر",
        body: "ادھار اور نقد وصولی کا مکمل ریکارڈ، جاری بیلنس، اقساط اور ترمیم کی مکمل ہسٹری۔",
        highlight: true,
      },
      {
        id: "reminders",
        sprite: "bell",
        title: "شائستہ یاددہانیاں",
        body: "اردو یا انگریزی میں مقررہ وقت پر یاددہانیاں، آرام کے اوقات کی پابندی کے ساتھ۔",
      },
      {
        id: "receipts",
        sprite: "receipt",
        title: "نمبر شدہ رسیدیں",
        body: "بغیر کسی وقفے کے نمبر والی تھرمل رسیدیں، PDF ڈاؤن لوڈ اور شیئر لنکس۔",
      },
      {
        id: "pos",
        sprite: "calculator",
        title: "کاؤنٹر POS",
        body: "سامان کی تلاش، بارکوڈ اسکین، بقایا رقم کا حساب اور ادھار بلنگ۔",
      },
      {
        id: "orders",
        sprite: "truck",
        title: "آرڈرز اور ڈیلیوری",
        body: "محلے کے گاہکوں کے آرڈرز پیکنگ سے ڈیلیوری تک منظم کریں اور کھاتہ میں شامل کریں۔",
      },
      {
        id: "portal",
        sprite: "shield",
        title: "کسٹمر پورٹل (/me)",
        body: "گاہک صرف اپنا بیلنس دیکھیں، انٹری کی تصدیق کریں اور ادائیگی کا ثبوت بھیجیں۔",
      },
      {
        id: "reports",
        sprite: "chart_bars",
        title: "واضح رپورٹس",
        body: "بقایاجات کی مدت، وصولی کا رجحان، روزنامچہ اور آسان ٹیبل ایکسپورٹ۔",
      },
      {
        id: "offline",
        sprite: "phone",
        title: "آف لائن موڈ",
        body: "انٹرنیٹ بند ہونے پر بھی انٹری کریں؛ نیٹ آتے ہی تمام ریکارڈ خودکار سنک ہو جائے گا۔",
      },
      {
        id: "urdu",
        sprite: "coin",
        title: "اردو اور انگریزی RTL",
        body: "اردو اور انگریزی کے درمیان فوری تبدیلی، درست دائیں سے بائیں لے آؤٹ کے ساتھ۔",
      },
    ],
  },
  howItWorks: {
    kicker: "طریقہ کار",
    title: "تین آسان مراحل میں آغاز کریں۔",
    subtitle: "کوئی پیچیدہ اکاؤنٹنگ نہیں۔ اپنے مستقل گاہکوں سے شروع کریں۔",
    steps: [
      {
        stepNumber: "01",
        sprite: "customer_list",
        title: "گاہک شامل کریں",
        body: "گاہک کا نام، فون نمبر، ادھار کی حد اور پسندیدہ زبان درج کریں۔",
      },
      {
        stepNumber: "02",
        sprite: "ledger_coin",
        title: "ادھار اور وصولی درج کریں",
        body: "سیکنڈوں میں سامان یا رقم درج کریں۔ کھاتہ بیلنس اور روزنامچہ خود اپڈیٹ ہوں گے۔",
      },
      {
        stepNumber: "03",
        sprite: "bell_envelope",
        title: "رسید بھیجیں اور وقت پر وصولی پائیں",
        body: "ڈیجیٹل رسید اور شائستہ یاددہانی بھیجیں تاکہ گاہک کو اپنا درست بیلنس معلوم رہے۔",
      },
    ],
  },
  screens: {
    kicker: "ایپ کا جائزہ",
    title: "آپ اور آپ کے گاہکوں کے لیے صاف اسکرینز۔",
    subtitle:
      "دکاندار کے ورک اسپیس اور گاہک کے سادہ پورٹل کا عملی نمونہ دیکھیں۔",
    ownerTab: "دکاندار ایپ (/app)",
    customerTab: "کسٹمر پورٹل (/me)",
    ownerCaption:
      "تین سیکنڈ میں تین سوالوں کے جواب: کتنا لینا ہے، کتنا دینا ہے، اور آج کی وصولی۔",
    customerCaption:
      "گاہک صرف اپنا کھاتہ دیکھتا ہے، نئی انٹری کی تصدیق کرتا ہے اور آن لائن ادائیگی بھیجتا ہے۔",
    ownerCards: [
      { label: "لینا ہے", value: "Rs 48,250", note: "14 فعال کھاتے" },
      { label: "دینا ہے", value: "Rs 12,400", note: "3 سپلائرز" },
      { label: "آج کی وصولی", value: "Rs 6,500", note: "5 رسیدیں جاری" },
    ],
    ownerListTitle: "اہم فالو اپس",
    ownerRows: [
      { name: "احمد علی", status: "آج واجب الادا", amount: "Rs 6,700" },
      { name: "سعدیہ کریانہ", status: "7 دن تاخیر", amount: "Rs 11,200" },
      { name: "طارق محمود", status: "حساب برابر", amount: "Rs 0" },
    ],
    customerHeader: "میرا کھاتہ — کامران کریانہ",
    customerBalanceLabel: "موجودہ واجب الادا بیلنس",
    customerBalanceValue: "Rs 6,700",
    customerConfirmLabel: "انٹری #0142 تصدیق کی منتظر",
    customerConfirmNote: "آٹا 10 کلو + کوکنگ آئل · Rs 2,500",
    customerActions: ["انٹری کی تصدیق", "ادائیگی بھیجیں", "PDF ڈاؤن لوڈ"],
  },
  customersSection: {
    kicker: "گاہکوں کے لیے",
    title: "شفافیت سے کاؤنٹر کے دونوں طرف اعتماد بڑھتا ہے۔",
    subtitle:
      "اپنے مستقل گاہکوں کو /me پر صرف ان کے اپنے کھاتہ تک صاف رسائی دیں، کسی دوسرے کا ریکارڈ دکھائے بغیر۔",
    points: [
      {
        title: "درست جاری بیلنس دیکھیں",
        body: "گاہک کسی بھی وقت اپنے فون پر موجودہ بیلنس اور تفصیلی تاریخ دیکھ سکتے ہیں۔",
      },
      {
        title: "انٹری کی تصدیق یا سوال کریں",
        body: "مہینے کے آخر کا انتظار کیے بغیر ایک ٹچ میں نئی انٹری کی تصدیق یا سوال درج کریں۔",
      },
      {
        title: "ثبوت اور رسید کے ساتھ ادائیگی",
        body: "والٹ ٹرانسفر کا اسکرین شاٹ اور ٹرانزیکشن آئی ڈی اپلوڈ کر کے تصدیق شدہ رسید حاصل کریں۔",
      },
    ],
    ctaLabel: "کسٹمر پورٹل کھولیں",
  },
  securitySection: {
    kicker: "حفاظت اور رازداری",
    title: "دکان کے ریکارڈ کے لیے واضح حفاظتی انتظامات۔",
    subtitle:
      "بغیر کسی مبالغہ آرائی کے—کھاتہ کے اندر شامل عملی حفاظتی اقدامات۔",
    bullets: [
      "دکان کی علیحدگی: ہر دکان کا ڈیٹا صرف اس کے تصدیق شدہ مالک اور مجاز عملے تک محدود رہتا ہے۔",
      "گاہک کی علیحدگی: منسلک گاہک صرف اپنا بیلنس اور رسیدیں دیکھ سکتے ہیں۔",
      "آڈٹ ریکارڈ: ہر تبدیلی تاریخ اور ہیش چینڈ لاگ کے ساتھ محفوظ رہتی ہے۔",
      "نجی اسکرین شاٹس: ادائیگی کے ثبوت محفوظ اور محدود وقت کے لنکس سے کھلتے ہیں۔",
      "بیک اپ اور حذف: کسی بھی وقت بیک اپ ڈاؤن لوڈ کریں یا ڈیٹا حذف کرنے کی درخواست دیں۔",
    ],
    privacyLinkLabel: "پرائیویسی پالیسی پڑھیں",
  },
  faq: {
    kicker: "عام سوالات",
    title: "اکثر پوچھے جانے والے سوالات",
    items: [
      {
        q: "کیا کے کے جی ایس کھاتہ مفت ہے؟",
        a: "جی ہاں، آپ ویب ایپ کھول کر یا اینڈرائیڈ APK انسٹال کر کے اپنی دکان کا کھاتہ، رسیدیں اور کسٹمر پورٹل بغیر فیس کے استعمال کر سکتے ہیں۔",
      },
      {
        q: "کیا یہ آف لائن کام کرتا ہے؟",
        a: "جی ہاں۔ انٹرنیٹ نہ ہونے پر بھی آپ کھاتہ انٹری اور کاؤنٹر بل بنا سکتے ہیں۔ نیٹ بحال ہوتے ہی تمام ڈیٹا خودکار سنک ہو جاتا ہے۔",
      },
      {
        q: "کیا میرا ڈیٹا محفوظ ہے؟",
        a: "ہر دکان کا ڈیٹا سرور پر الگ رکھا جاتا ہے، لاگ ان ای میل OTP سے ہوتا ہے، اور ہر تبدیلی کا آڈٹ لاگ بنتا ہے۔ آپ ترتیبات سے بیک اپ بھی لے سکتے ہیں۔",
      },
      {
        q: "اینڈرائیڈ APK کیسے انسٹال کریں؟",
        a: "نیچے دیے گئے ڈاؤن لوڈ بٹن سے APK فائل حاصل کریں، ڈاؤن لوڈز میں جا کر فائل کھولیں، براؤزر سے انسٹالیشن کی اجازت دیں اور اپنے اکاؤنٹ میں لاگ ان کریں۔",
      },
      {
        q: "کیا یہ ایپ گوگل پلے اسٹور پر موجود ہے؟",
        a: "فی الحال نہیں۔ اینڈرائیڈ ایپ براہِ راست اسی صفحے سے دستخط شدہ APK کے طور پر فراہم کی جا رہی ہے۔",
      },
      {
        q: "کیا یہ آئی فون پر کام کرتی ہے؟",
        a: "جی ہاں۔ سفاری (Safari) میں ویب ایپ کھولیں، شیئر بٹن دبائیں اور 'Add to Home Screen' منتخب کریں۔",
      },
      {
        q: "میرے گاہکوں کا ڈیٹا کون دیکھ سکتا ہے؟",
        a: "صرف آپ اور وہ عملہ جسے آپ خود اجازت دیں۔ ہر گاہک صرف اپنا کھاتہ اور رسیدیں دیکھ سکتا ہے، کسی دوسرے کا نہیں۔",
      },
    ],
  },
  download: {
    kicker: "ایپ حاصل کریں",
    title: "اینڈرائیڈ APK ڈاؤن لوڈ کریں یا ویب پر کھولیں۔",
    subtitle:
      "ہماری ریلیز فائل سے براہِ راست اپڈیٹ شدہ معلومات۔ اینڈرائیڈ پر APK انسٹال کریں یا کسی بھی براؤزر میں فوراً شروع کریں۔",
    apkButton: "APK ڈاؤن لوڈ کریں",
    apkPendingLabel: "APK جلد دستیاب ہوگا",
    webAppButton: "ویب ایپ کھولیں",
    qrTitle: "اینڈرائیڈ فون سے اسکین کریں",
    qrSubtitle: "ڈاؤن لوڈ صفحہ براہِ راست کھولنے کے لیے فون کیمرہ اس طرف کریں۔",
    factsTitle: "ریلیز کی تفصیلات",
    versionLabel: "ورژن",
    releaseDateLabel: "ریلیز کی تاریخ",
    sizeLabel: "فائل سائز",
    minAndroidLabel: "کم از کم اینڈرائیڈ",
    shaLabel: "SHA-256 چیک سم",
    copyShaLabel: "چیک سم کاپی کریں",
    copiedShaLabel: "کاپی ہو گیا",
    changelogTitle: "اس ورژن میں نیا کیا ہے",
    directApkNoteTitle: "براہِ راست APK انسٹال نوٹ",
    directApkNoteBody:
      "یہ ایپ گوگل پلے کے بجائے براہِ راست ہماری ویب سائٹ سے فراہم کی جا رہی ہے۔ اینڈرائیڈ ایک بار آپ کے براؤزر سے انسٹال کرنے کی اجازت مانگے گا—یہ بالکل معمول کی بات ہے۔",
    installTitle: "اینڈرائیڈ پر انسٹال کرنے کے 3 آسان مراحل",
    installSteps: [
      {
        title: "1. APK ڈاؤن لوڈ کریں",
        body: "اوپر 'APK ڈاؤن لوڈ کریں' بٹن دبائیں اور فائل مکمل محفوظ ہونے کا انتظار کریں۔",
      },
      {
        title: "2. اس ذریعے سے انسٹال کی اجازت دیں",
        body: "ڈاؤن لوڈ شدہ فائل کھولیں۔ اگر فون پوچھے تو Settings میں 'Allow from this source' آن کریں۔",
      },
      {
        title: "3. ایپ کھولیں اور لاگ ان کریں",
        body: "Install دبائیں، ہوم اسکرین سے کے کے جی ایس کھاتہ کھولیں اور اپنی دکان میں سائن ان کریں۔",
      },
    ],
    iosTitle: "آئی فون یا آئی پیڈ استعمال کر رہے ہیں؟",
    iosSteps: [
      "سفاری میں ویب ایپ (/app) کھولیں۔",
      "اسکرین کے نیچے موجود Share آئیکن دبائیں۔",
      "'Add to Home Screen' منتخب کر کے Add دبائیں۔",
    ],
    permissionsTitle: "ایپ اجازتوں کی وضاحت",
    reportIssueLabel: "مسئلہ رپورٹ کریں یا سپورٹ سے رابطہ کریں",
  },
  finalCta: {
    kicker: "ابھی شروع کریں",
    title: "اپنے روزمرہ کھاتے کو پرسکون ترتیب میں لائیں۔",
    subtitle:
      "ویب پر سیکنڈوں میں آغاز کریں یا کاؤنٹر فون کے لیے اینڈرائیڈ APK انسٹال کریں۔",
    ctaDownload: "APK ڈاؤن لوڈ کریں",
    ctaWebApp: "ویب ایپ کھولیں",
  },
  footer: {
    shopName: "کے کے جی ایس کھاتہ — کامران کریانہ جنرل اسٹور",
    tagline: "کاغذ، پائن اور پکسلز۔ محلے کی دکانوں کے لیے تیار۔",
    privacy: "پرائیویسی پالیسی",
    terms: "شرائطِ استعمال",
    cookies: "کوکی نوٹس",
    dataDeletion: "ڈیٹا حذف کرنے کا طریقہ",
    contact: "رابطہ",
    contactEmail: "support@kkgs-khata.pk",
    versionPrefix: "ورژن",
    legalNotice: "عوامی اشاعت سے قبل قانونی عبارت کا وکیل سے جائزہ ضروری ہے۔",
  },
  notFound: {
    kicker: "404 · صفحہ نہیں ملا",
    title: "یہ صفحہ ہماری شیلف پر موجود نہیں ہے۔",
    body: "ممکن ہے لنک تبدیل ہو گیا ہو یا پتہ غلط درج ہوا ہو۔ ہوم پیج پر واپس جائیں، ویب ایپ کھولیں یا اینڈرائیڈ APK ڈاؤن لوڈ کریں۔",
    backHome: "ہوم پیج پر جائیں",
    downloadApk: "APK ڈاؤن لوڈ کریں",
    openWebApp: "ویب ایپ کھولیں",
  },
  easterEgg: {
    label: "پکسل سکوں کی برسات",
  },
};

export function getLandingCopy(locale: LandingLocale): LandingCopy {
  return locale === "ur" ? UR_COPY : EN_COPY;
}
