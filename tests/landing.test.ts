import "./setup";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getLandingCopy } from "../src/features/landing/copy";
import sitemap from "../src/app/sitemap";
import robots from "../src/app/robots";

const ROOT_DIR = path.resolve(process.cwd());
const LANDING_DIR = path.join(ROOT_DIR, "src", "features", "landing");

// Match Unicode emoji ranges (Extended Pictographic + Regional Indicators + Variation Selectors)
const EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

// =========================================================================
// 1. APK Release Manifest (public/apk/latest.json)
// =========================================================================

test("Landing APK manifest: public/apk/latest.json is valid JSON with required fields and EN/UR changelog", () => {
  const manifestPath = path.join(ROOT_DIR, "public", "apk", "latest.json");
  assert.ok(fs.existsSync(manifestPath), "public/apk/latest.json must exist");

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    versionName?: unknown;
    versionCode?: unknown;
    releaseDate?: unknown;
    sha256?: unknown;
    apkPath?: unknown;
    permissions?: Array<{
      name?: unknown;
      reasonEn?: unknown;
      reasonUr?: unknown;
    }>;
    changelog?: {
      en?: unknown;
      ur?: unknown;
    };
  };

  assert.equal(typeof manifest.versionName, "string");
  assert.ok((manifest.versionName as string).length > 0, "versionName must be non-empty");

  assert.equal(typeof manifest.versionCode, "number");
  assert.ok((manifest.versionCode as number) >= 1, "versionCode must be >= 1");

  assert.equal(typeof manifest.releaseDate, "string");
  assert.match(manifest.releaseDate as string, /^\d{4}-\d{2}-\d{2}$/, "releaseDate must be YYYY-MM-DD");

  assert.equal(typeof manifest.sha256, "string");
  assert.match(manifest.sha256 as string, /^[0-9a-f]{64}$/i, "sha256 must be a 64-char hex digest");

  assert.equal(typeof manifest.apkPath, "string");
  assert.ok((manifest.apkPath as string).startsWith("/apk/"), "apkPath must start with /apk/");
  assert.ok((manifest.apkPath as string).endsWith(".apk"), "apkPath must end with .apk");

  assert.ok(Array.isArray(manifest.permissions) && manifest.permissions.length >= 1, "permissions must be non-empty");
  for (const perm of manifest.permissions) {
    assert.equal(typeof perm.name, "string");
    assert.ok((perm.name as string).length > 0, "permission name must be non-empty");
    assert.equal(typeof perm.reasonEn, "string");
    assert.ok((perm.reasonEn as string).length > 0, "permission reasonEn must be non-empty");
    assert.equal(typeof perm.reasonUr, "string");
    assert.ok((perm.reasonUr as string).length > 0, "permission reasonUr must be non-empty");
  }

  assert.ok(manifest.changelog, "changelog must exist");
  assert.ok(Array.isArray(manifest.changelog.en) && manifest.changelog.en.length >= 1, "EN changelog must be non-empty");
  assert.ok(Array.isArray(manifest.changelog.ur) && manifest.changelog.ur.length >= 1, "UR changelog must be non-empty");
  assert.equal(
    manifest.changelog.en.length,
    manifest.changelog.ur.length,
    "EN and UR changelogs must have matching item counts"
  );
});

// =========================================================================
// 2. Bilingual Copy (src/features/landing/copy.ts)
// =========================================================================

test("Landing copy: EN and UR copy are complete, have 0 emojis, and make no Google Play or invented stat claims", () => {
  const en = getLandingCopy("en");
  const ur = getLandingCopy("ur");

  assert.equal(en.locale, "en");
  assert.equal(en.dir, "ltr");
  assert.equal(ur.locale, "ur");
  assert.equal(ur.dir, "rtl");

  const enStrings = collectStrings(en);
  const urStrings = collectStrings(ur);

  assert.ok(enStrings.length > 50, "EN copy must be populated");
  assert.ok(urStrings.length > 50, "UR copy must be populated");
  assert.ok(en.seo.keywords.length >= 1, "EN seo.keywords must be non-empty");
  assert.ok(ur.seo.keywords.length >= 1, "UR seo.keywords must be non-empty");

  // Compare all UI copy sections excluding seo.keywords array length
  const { seo: _enSeo, ...enUi } = en;
  const { seo: _urSeo, ...urUi } = ur;
  assert.equal(
    collectStrings(enUi).length,
    collectStrings(urUi).length,
    "EN and UR UI copy must have identical structure/string counts"
  );

  for (const str of [...enStrings, ...urStrings]) {
    assert.ok(str.trim().length > 0, "Landing copy must not contain empty strings");
    assert.equal(EMOJI_RE.test(str), false, `Emoji found in landing copy: ${str}`);
  }

  const combinedEn = enStrings.join(" ").toLowerCase();
  assert.equal(
    /available on google play|download on google play|get it on google play/.test(combinedEn),
    false,
    "Must not claim a Google Play listing"
  );
  assert.equal(
    /bank-grade|100% secure|10,000\+|1000\+|trusted by \d+/.test(combinedEn),
    false,
    "Must not include invented statistics or exaggerated security claims"
  );
});

// =========================================================================
// 3. Landing 404 (src/app/ur/not-found.tsx, src/app/ur/[...slug]/page.tsx, LandingNotFound.tsx)
// =========================================================================

test("Landing 404: Urdu not-found and catch-all routes exist with notFound() and noindex, and LandingNotFound renders scene404 and 3 buttons", () => {
  const urNotFoundPath = path.join(ROOT_DIR, "src", "app", "ur", "not-found.tsx");
  const urCatchAllPath = path.join(ROOT_DIR, "src", "app", "ur", "[...slug]", "page.tsx");
  const landingNotFoundPath = path.join(LANDING_DIR, "LandingNotFound.tsx");

  assert.ok(fs.existsSync(urNotFoundPath), "src/app/ur/not-found.tsx must exist");
  assert.ok(fs.existsSync(urCatchAllPath), "src/app/ur/[...slug]/page.tsx must exist");
  assert.ok(fs.existsSync(landingNotFoundPath), "src/features/landing/LandingNotFound.tsx must exist");

  const urNotFoundSrc = fs.readFileSync(urNotFoundPath, "utf8");
  const urCatchAllSrc = fs.readFileSync(urCatchAllPath, "utf8");
  const landingNotFoundSrc = fs.readFileSync(landingNotFoundPath, "utf8");

  assert.match(urNotFoundSrc, /index:\s*false/, "ur/not-found.tsx must set robots index: false");
  assert.match(urNotFoundSrc, /LandingNotFound/, "ur/not-found.tsx must render LandingNotFound");

  assert.match(urCatchAllSrc, /index:\s*false/, "ur/[...slug]/page.tsx must set robots index: false");
  assert.match(urCatchAllSrc, /notFound\(\)/, "ur/[...slug]/page.tsx must call notFound()");

  assert.match(landingNotFoundSrc, /scene404/, "LandingNotFound must render scene404");
  assert.match(landingNotFoundSrc, /copy\.notFound\.backHome/, "LandingNotFound must render backHome button");
  assert.match(landingNotFoundSrc, /copy\.notFound\.downloadApk/, "LandingNotFound must render downloadApk button");
  assert.match(landingNotFoundSrc, /copy\.notFound\.openWebApp/, "LandingNotFound must render openWebApp button");

  const en = getLandingCopy("en");
  assert.equal(en.notFound.backHome, "Back to home");
  assert.equal(en.notFound.downloadApk, "Download APK");
  assert.equal(en.notFound.openWebApp, "Open web app");
});

// =========================================================================
// 4. SEO: sitemap.ts and robots.ts
// =========================================================================

test("Landing SEO: sitemap.ts and robots.ts export valid metadata routes", () => {
  const sitemapEntries = sitemap();
  assert.ok(Array.isArray(sitemapEntries) && sitemapEntries.length >= 2, "sitemap must return route entries");

  const urls = sitemapEntries.map((entry) => entry.url);
  assert.ok(urls.some((u) => u.endsWith("/")), "sitemap must include /");
  assert.ok(urls.some((u) => u.endsWith("/ur")), "sitemap must include /ur");

  const homeEntry = sitemapEntries.find((entry) => entry.url.endsWith("/"));
  assert.ok(homeEntry?.alternates?.languages?.en, "home sitemap entry must include EN hreflang");
  assert.ok(homeEntry?.alternates?.languages?.ur, "home sitemap entry must include UR hreflang");

  const robotsConfig = robots();
  assert.ok(robotsConfig.sitemap, "robots.ts must declare sitemap URL");
  const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
  assert.ok(rules.length >= 1, "robots.ts must define at least one rule");
  const disallow = rules[0]?.disallow ?? [];
  assert.ok(Array.isArray(disallow) && disallow.includes("/app/"), "robots.ts must disallow /app/");
  assert.ok(Array.isArray(disallow) && disallow.includes("/admin/"), "robots.ts must disallow /admin/");
});
