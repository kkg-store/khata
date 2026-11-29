import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getPublicReceiptData } from "@/app/actions/receipts";
import { PublicReceiptClient } from "./PublicReceiptClient";

export default async function PublicReceiptPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const hdrs = await headers();
  const ipAddress = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const userAgent = hdrs.get("user-agent") || "Unknown";

  const receipt = await getPublicReceiptData(token, ipAddress, userAgent);
  if (!receipt) {
    notFound();
  }

  return <PublicReceiptClient receipt={receipt} />;
}
