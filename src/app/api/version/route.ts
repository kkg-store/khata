import { NextResponse } from "next/server";
import packageJson from "../../../../package.json";

const FALLBACK_RELEASED_AT = "2026-12-02T00:00:00.000Z";

export const dynamic = "force-dynamic";

export async function GET() {
  const versionName =
    process.env.NEXT_PUBLIC_APP_VERSION || packageJson.version || "1.0.0";
  const versionCode = Number(process.env.APP_VERSION_CODE || 1);
  const minSupportedCode = Number(process.env.MIN_SUPPORTED_VERSION_CODE || 1);
  const releasedAt =
    process.env.APP_RELEASED_AT ||
    process.env.NEXT_PUBLIC_RELEASED_AT ||
    FALLBACK_RELEASED_AT;

  return NextResponse.json(
    {
      versionName,
      versionCode: Number.isFinite(versionCode) ? versionCode : 1,
      releasedAt,
      minSupportedCode: Number.isFinite(minSupportedCode) ? minSupportedCode : 1,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}
