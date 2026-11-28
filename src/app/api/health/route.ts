import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", db: "connected", ts: new Date().toISOString() });
  } catch {
    return NextResponse.json(
      { status: "degraded", db: "unavailable", ts: new Date().toISOString() },
      { status: 503 }
    );
  }
}
