import { NextResponse } from "next/server";
import { z } from "zod";
import { recordBrokenLink } from "@/server/monitoring/broken-links";

const notFoundPayloadSchema = z.object({
  path: z.string().min(1).max(2048),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = notFoundPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  recordBrokenLink(parsed.data.path);

  return new NextResponse(null, { status: 204 });
}
