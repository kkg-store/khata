import "./setup";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { GET as getVersion } from "../src/app/api/version/route";

const ROOT_DIR = path.resolve(process.cwd());
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

// =========================================================================
// 1. Web App Manifest (public/manifest.webmanifest) & Shadowing Check
// =========================================================================

test("PWA Manifest: public/manifest.webmanifest is valid JSON with required fields", () => {
  const manifestPath = path.join(PUBLIC_DIR, "manifest.webmanifest");
  assert.ok(fs.existsSync(manifestPath), "public/manifest.webmanifest must exist");

  const raw = fs.readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(raw) as {
    name?: string;
    short_name?: string;
    start_url?: string;
    display?: string;
    background_color?: string;
    theme_color?: string;
    icons?: Array<{ src?: string; sizes?: string; type?: string; purpose?: string }>;
    shortcuts?: Array<{
      name?: string;
      url?: string;
      icons?: Array<{ src?: string }>;
    }>;
  };

  assert.equal(typeof manifest.name, "string");
  assert.ok(manifest.name && manifest.name.length > 0, "name must be non-empty");
  assert.equal(typeof manifest.short_name, "string");
  assert.ok(manifest.short_name && manifest.short_name.length > 0, "short_name must be non-empty");
  assert.equal(manifest.start_url, "/app");
  assert.equal(manifest.display, "standalone");
  assert.match(manifest.background_color ?? "", /^#[0-9A-Fa-f]{6}$/);
  assert.match(manifest.theme_color ?? "", /^#[0-9A-Fa-f]{6}$/);

  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3, "manifest must declare icons");

  const referencedIconPaths = new Set<string>();
  for (const icon of manifest.icons) {
    assert.ok(icon.src, "each icon entry must have a src");
    referencedIconPaths.add(icon.src);
  }
  for (const shortcut of manifest.shortcuts ?? []) {
    for (const icon of shortcut.icons ?? []) {
      if (icon.src) referencedIconPaths.add(icon.src);
    }
  }

  for (const iconSrc of referencedIconPaths) {
    const relative = iconSrc.replace(/^\//, "");
    const diskPath = path.join(PUBLIC_DIR, relative);
    assert.ok(
      fs.existsSync(diskPath),
      `Referenced manifest icon ${iconSrc} must exist on disk at ${diskPath}`
    );
  }
});

test("PWA Manifest: src/app/manifest.ts does not exist (no route shadowing)", () => {
  const shadowedManifestPath = path.join(ROOT_DIR, "src", "app", "manifest.ts");
  assert.equal(
    fs.existsSync(shadowedManifestPath),
    false,
    "src/app/manifest.ts must not exist so public/manifest.webmanifest is served without shadowing"
  );
});

// =========================================================================
// 2. Service Worker (public/sw.js)
// =========================================================================

test("Service Worker: public/sw.js handles lifecycle, sync, SKIP_WAITING, and /offline fallback", () => {
  const swPath = path.join(PUBLIC_DIR, "sw.js");
  assert.ok(fs.existsSync(swPath), "public/sw.js must exist");

  const sw = fs.readFileSync(swPath, "utf8");

  assert.match(sw, /addEventListener\(["']install["']/, "must handle install event");
  assert.match(sw, /addEventListener\(["']activate["']/, "must handle activate event");
  assert.match(sw, /addEventListener\(["']fetch["']/, "must handle fetch event");
  assert.match(sw, /addEventListener\(["']sync["']/, "must handle background sync event");
  assert.ok(sw.includes("kkgs-offline-sync"), "must handle kkgs-offline-sync tag");
  assert.ok(sw.includes("SKIP_WAITING"), "must handle SKIP_WAITING message");
  assert.ok(sw.includes("/offline"), "must include /offline fallback URL");
});

// =========================================================================
// 3. Version API Route (src/app/api/version/route.ts)
// =========================================================================

test("Version API: GET /api/version returns valid version metadata with no-store header", async () => {
  const response = await getVersion();
  assert.equal(response.status, 200);

  const cacheControl = response.headers.get("cache-control") ?? "";
  assert.ok(cacheControl.includes("no-store"), "Cache-Control must include no-store");

  const body = (await response.json()) as {
    versionName?: unknown;
    versionCode?: unknown;
    releasedAt?: unknown;
    minSupportedCode?: unknown;
  };

  assert.equal(typeof body.versionName, "string");
  assert.ok((body.versionName as string).length > 0);
  assert.equal(typeof body.versionCode, "number");
  assert.ok(Number.isInteger(body.versionCode) && (body.versionCode as number) >= 1);
  assert.equal(typeof body.releasedAt, "string");
  assert.ok(!Number.isNaN(Date.parse(body.releasedAt as string)), "releasedAt must be a valid ISO date");
  assert.equal(typeof body.minSupportedCode, "number");
  assert.ok(Number.isInteger(body.minSupportedCode) && (body.minSupportedCode as number) >= 1);
});

// =========================================================================
// 4. Android TWA Manifest (android/twa-manifest.json)
// =========================================================================

test("Android TWA: android/twa-manifest.json matches web manifest package, host, and colors", () => {
  const twaPath = path.join(ROOT_DIR, "android", "twa-manifest.json");
  assert.ok(fs.existsSync(twaPath), "android/twa-manifest.json must exist");

  const webManifest = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, "manifest.webmanifest"), "utf8")
  ) as {
    start_url: string;
    display: string;
    background_color: string;
    theme_color: string;
  };

  const twa = JSON.parse(fs.readFileSync(twaPath, "utf8")) as {
    packageId?: string;
    host?: string;
    startUrl?: string;
    display?: string;
    themeColor?: string;
    backgroundColor?: string;
    webManifestUrl?: string;
  };

  assert.equal(twa.packageId, "pk.kkgs.khata");
  assert.equal(twa.host, "khata.kkgs.pk");
  assert.equal(twa.startUrl, webManifest.start_url);
  assert.equal(twa.display, webManifest.display);
  assert.equal(twa.themeColor?.toUpperCase(), webManifest.theme_color.toUpperCase());
  assert.equal(twa.backgroundColor?.toUpperCase(), webManifest.background_color.toUpperCase());
  assert.equal(twa.webManifestUrl, "https://khata.kkgs.pk/manifest.webmanifest");
});
