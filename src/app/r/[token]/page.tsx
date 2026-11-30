import { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { getCanonicalReceipt } from "@/server/receipts";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/ratelimit";
import { PublicReceiptClient } from "./PublicReceiptClient";

export const metadata: Metadata = {
  title: "Official Digital Receipt | KKGS Khata",
  description: "Tamper-evident cryptographically signed digital receipt.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function PublicReceiptPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const hdrs = await headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const ipAddress = forwardedFor ? forwardedFor.split(",")[0]?.trim() || "127.0.0.1" : "127.0.0.1";
  const userAgent = hdrs.get("user-agent") || "Unknown";

  // Enforce 60 requests/minute per IP rate limit
  const rateLimit = await checkRateLimit("public_receipt", ipAddress, 60, 60);
  if (!rateLimit.allowed) {
    return (
      <div className="min-h-screen bg-[var(--cream-100)] py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate-900)]">Too Many Requests</h2>
          <p className="text-xs text-[var(--slate-600)]">
            You have reached the rate limit for receipt viewing. Please try again in a few moments.
          </p>
        </div>
      </div>
    );
  }

  // Fetch canonical receipt by public token
  const receipt = await getCanonicalReceipt({ publicToken: token });
  if (!receipt) {
    notFound();
  }

  // Check expiry
  if (new Date() > new Date(receipt.expiresAt)) {
    return (
      <div className="min-h-screen bg-[var(--cream-100)] py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate-900)]">Receipt Link Expired</h2>
          <p className="text-xs text-[var(--slate-600)]">
            This public link has expired. Please contact the store or log in to your customer portal.
          </p>
        </div>
      </div>
    );
  }

  // Log access in ReceiptAccessLog
  try {
    await prisma.receiptAccessLog.create({
      data: {
        receiptId: receipt.id,
        ipAddress: ipAddress.slice(0, 100),
        userAgent: userAgent.slice(0, 500),
      },
    });
  } catch (err) {
    console.warn("[ReceiptAccessLog Error]:", err);
  }

  // Generate QR Code data URL for verification link
  let qrCodeDataUrl: string | undefined;
  try {
    const baseUrl = process.env.NEXTAUTH_URL || "https://khata.kkgs.pk";
    const verifyUrl = `${baseUrl}/verify/${receipt.verificationCode}`;
    qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 1,
      width: 140,
      color: { dark: "#2C423F", light: "#FFFFFF" },
    });
  } catch (err) {
    console.warn("Failed to generate verification QR:", err);
  }

  return <PublicReceiptClient receipt={receipt} qrCodeDataUrl={qrCodeDataUrl} />;
}
