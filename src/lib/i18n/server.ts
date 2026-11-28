import { cookies } from "next/headers";
import type { LocaleCode, UrduFontChoice } from "./dictionaries";

export async function getServerUiPrefs(): Promise<{
  lang: LocaleCode;
  urduFont: UrduFontChoice;
  theme: "light" | "dark";
}> {
  const cookieStore = await cookies();
  const rawLang = cookieStore.get("kkgs_lang")?.value;
  const rawFont = cookieStore.get("kkgs_urdu_font")?.value;
  const rawTheme = cookieStore.get("kkgs_theme")?.value;

  return {
    lang: rawLang === "ur" ? "ur" : "en",
    urduFont: rawFont === "jameel_noori" ? "jameel_noori" : "noto_nastaliq",
    theme: rawTheme === "dark" ? "dark" : "light",
  };
}
