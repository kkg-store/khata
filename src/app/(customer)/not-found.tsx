import type { Metadata } from "next";
import { getServerUiPrefs } from "@/lib/i18n/server";
import { NotFoundView } from "@/components/shell/NotFoundView";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CustomerNotFound() {
  const prefs = await getServerUiPrefs();
  return <NotFoundView variant="customer" lang={prefs.lang} />;
}
