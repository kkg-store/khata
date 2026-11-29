import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const notoUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-noto-urdu",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getActiveShopBranding();
  return {
    title: {
      default: `${branding.name} Khata — ${branding.fullName}`,
      template: `%s | ${branding.name} Khata`,
    },
    description: `${branding.fullName} — Digital Khata, POS & Customer Ledger`,
    applicationName: `${branding.name} Khata`,
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: `${branding.name} Khata`,
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: "/icons/icon-192.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#1C1813",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [branding, uiPrefs] = await Promise.all([
    getActiveShopBranding(),
    getServerUiPrefs(),
  ]);

  const dir = uiPrefs.lang === "ur" ? "rtl" : "ltr";

  return (
    <html
      lang={uiPrefs.lang}
      dir={dir}
      data-urdu-font={uiPrefs.urduFont}
      className={`${dmSans.variable} ${fraunces.variable} ${notoUrdu.variable} ${uiPrefs.theme === "dark" ? "dark" : ""} h-full antialiased`}
      style={
        {
          "--kkgs-primary": branding.primaryColor,
          "--kkgs-accent": branding.accentColor,
        } as React.CSSProperties
      }
    >
      <body className="min-h-full bg-background text-foreground flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
