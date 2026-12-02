import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/LandingPage";
import { getLandingCopy } from "@/features/landing/copy";

const enCopy = getLandingCopy("en");
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://khata.kkgs.pk";

export const metadata: Metadata = {
  title: enCopy.seo.title,
  description: enCopy.seo.description,
  keywords: enCopy.seo.keywords,
  alternates: {
    canonical: `${baseUrl}/`,
    languages: {
      en: `${baseUrl}/`,
      ur: `${baseUrl}/ur`,
      "x-default": `${baseUrl}/`,
    },
  },
  openGraph: {
    title: enCopy.seo.title,
    description: enCopy.seo.description,
    url: `${baseUrl}/`,
    siteName: "KKGS Khata",
    locale: "en_PK",
    alternateLocale: ["ur_PK"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: enCopy.seo.title,
    description: enCopy.seo.description,
  },
};

export default function EnglishLandingPage() {
  return <LandingPage locale="en" />;
}
