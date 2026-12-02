import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/LandingPage";
import { getLandingCopy } from "@/features/landing/copy";

const urCopy = getLandingCopy("ur");
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://khata.kkgs.pk";

export const metadata: Metadata = {
  title: urCopy.seo.title,
  description: urCopy.seo.description,
  keywords: urCopy.seo.keywords,
  alternates: {
    canonical: `${baseUrl}/ur`,
    languages: {
      en: `${baseUrl}/`,
      ur: `${baseUrl}/ur`,
      "x-default": `${baseUrl}/`,
    },
  },
  openGraph: {
    title: urCopy.seo.title,
    description: urCopy.seo.description,
    url: `${baseUrl}/ur`,
    siteName: "KKGS Khata",
    locale: "ur_PK",
    alternateLocale: ["en_PK"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: urCopy.seo.title,
    description: urCopy.seo.description,
  },
};

export default function UrduLandingPage() {
  return <LandingPage locale="ur" />;
}
