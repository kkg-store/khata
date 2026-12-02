import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { AppProviders } from "@/components/providers/AppProviders";
import { getActiveShopBranding } from "@/lib/auth/branding";
import { getServerUiPrefs } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getActiveShopBranding();
  return {
    title: {
      default: `${branding.name} Khata — ${branding.fullName}`,
      template: `%s | ${branding.name} Khata`,
    },
    description: `${branding.fullName} — Digital Khata, POS & Customer Ledger`,
    applicationName: `${branding.name} Khata`,
    manifest: "/manifest.webmanifest",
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
  themeColor: "#F6F7F6",
  colorScheme: "light",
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
      className={`${fontVariables} h-full antialiased`}
      style={{ colorScheme: "light" }}
    >
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-full bg-[var(--paper)] text-[var(--text-strong)] flex flex-col font-ui">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
