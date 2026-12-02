import fs from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import { getLandingCopy } from "./copy";
import type { ApkReleaseManifest, LandingLocale } from "./types";
import { LandingNavbar } from "./LandingNavbar";
import { HeroSection } from "./HeroSection";
import { TerminalDemoSection } from "./TerminalDemoSection";
import { ProblemPromiseSection } from "./ProblemPromiseSection";
import { FeaturesBentoSection } from "./FeaturesBentoSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { ScreensShowcaseSection } from "./ScreensShowcaseSection";
import { CustomerAndSecuritySection } from "./CustomerAndSecuritySection";
import { FaqSection } from "./FaqSection";
import { DownloadSection } from "./DownloadSection";
import { FinalCtaAndFooter } from "./FinalCtaAndFooter";
import { CoinShowerEasterEgg } from "./CoinShowerEasterEgg";

const FALLBACK_MANIFEST: ApkReleaseManifest = {
  versionName: "1.0.0",
  versionCode: 1,
  releaseDate: "2026-12-02",
  isPlaceholder: true,
  fileSizeBytes: 8642560,
  fileSizeLabel: "8.2 MB",
  minAndroid: "Android 8.0 (Oreo)",
  packageId: "pk.kkgs.khata",
  apkPath: "/apk/kkgs-khata-v1.0.0.apk",
  sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  changelog: {
    en: ["Initial Android release."],
    ur: ["اینڈرائیڈ کے لیے پہلا ریلیز۔"],
  },
  permissions: [],
};

async function loadApkManifest(): Promise<ApkReleaseManifest> {
  try {
    const filePath = path.join(process.cwd(), "public", "apk", "latest.json");
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as ApkReleaseManifest;
  } catch {
    return FALLBACK_MANIFEST;
  }
}

export async function LandingPage({ locale }: { locale: LandingLocale }) {
  const copy = getLandingCopy(locale);
  const manifest = await loadApkManifest();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://khata.kkgs.pk";
  const downloadPageUrl = `${baseUrl}${locale === "ur" ? "/ur" : ""}#download`;

  const qrSvg = await QRCode.toString(downloadPageUrl, {
    type: "svg",
    margin: 1,
    width: 160,
    color: {
      dark: "#2C423F",
      light: "#FFFFFF",
    },
  });

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: copy.brandName,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Android, Web",
    softwareVersion: manifest.versionName,
    inLanguage: locale === "ur" ? "ur" : "en",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "PKR",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div
      dir={copy.dir}
      lang={locale}
      className="min-h-screen bg-[var(--paper)] text-[var(--kkgs-pine)] [background-image:radial-gradient(var(--line)_1px,transparent_1px)] [background-size:24px_24px]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <LandingNavbar copy={copy} />

      <main id="main-content">
        <HeroSection copy={copy} />
        <TerminalDemoSection copy={copy} />
        <ProblemPromiseSection copy={copy} />
        <FeaturesBentoSection copy={copy} />
        <HowItWorksSection copy={copy} />
        <ScreensShowcaseSection copy={copy} />
        <CustomerAndSecuritySection copy={copy} />
        <FaqSection copy={copy} />
        <DownloadSection copy={copy} manifest={manifest} qrSvg={qrSvg} />
      </main>

      <FinalCtaAndFooter copy={copy} versionName={manifest.versionName} />
      <CoinShowerEasterEgg label={copy.easterEgg.label} />
    </div>
  );
}
