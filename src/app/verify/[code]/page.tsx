import { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { ShieldCheck, XCircle } from "lucide-react";
import { verifyReceiptByCode } from "@/server/receipts";
import { checkRateLimit } from "@/lib/security/ratelimit";

export const metadata: Metadata = {
  title: "Verify Digital Receipt | KKGS Khata",
  description: "Independent mathematical verification of authentic KKGS Khata receipts.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function VerifyReceiptPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const hdrs = await headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const ipAddress = forwardedFor ? forwardedFor.split(",")[0]?.trim() || "127.0.0.1" : "127.0.0.1";

  // Rate limit: 60/min
  const rateLimit = await checkRateLimit("receipt_verify", ipAddress, 60, 60);
  if (!rateLimit.allowed) {
    return (
      <div className="min-h-screen bg-[var(--cream-100)] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 text-center space-y-3">
          <h1 className="font-serif text-xl font-bold text-[var(--slate-900)]">Rate Limit Reached</h1>
          <p className="text-xs text-[var(--slate-500)]">
            Too many verification requests. Please wait a moment and try again.
          </p>
        </div>
      </div>
    );
  }

  const result = await verifyReceiptByCode(code);

  if (!result.isValid || !result.receipt) {
    return (
      <div className="min-h-screen bg-[var(--cream-100)] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 sm:p-8 shadow-sm text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--rose-100)] text-[var(--rose-600)]">
            <XCircle className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-xl font-bold text-[var(--slate-900)]">
            Receipt Not Authentic
          </h1>
          <p className="text-xs text-[var(--slate-500)]">
            The verification code <span className="font-mono font-semibold">{code}</span> does not match any authentic record in the system, or the mathematical seal failed.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block rounded-xl bg-[var(--slate-800)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--slate-900)] transition"
            >
              Return to KKGS Khata Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const receipt = result.receipt;

  return (
    <div className="min-h-screen bg-[var(--cream-100)] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--green-100)] text-[var(--green-700)]">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-xl font-bold text-[var(--slate-900)]">
            Authentic Digital Receipt
          </h1>
          <p className="text-xs text-[var(--green-700)] font-semibold">
            Cryptographic Signature & Hash Verified
          </p>
        </div>

        <div className="divide-y divide-[var(--sky-200)] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)]/60 p-4 text-xs space-y-3">
          <div className="flex justify-between pt-1">
            <span className="text-[var(--slate-500)]">Receipt Number</span>
            <span className="font-mono font-bold text-[var(--blue-600)]">
              {receipt.number}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-[var(--slate-500)]">Store</span>
            <span className="font-semibold text-[var(--slate-900)] text-end">
              {receipt.shop.fullName}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-[var(--slate-500)]">Customer</span>
            <span className="font-semibold text-[var(--slate-900)]">
              {receipt.customer ? receipt.customer.name : "Counter Customer"}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-[var(--slate-500)]">Transaction Amount</span>
            <span className="font-mono font-bold text-sm text-[var(--green-700)]">
              {receipt.amountFormatted}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-[var(--slate-500)]">Date Issued</span>
            <span className="font-medium text-[var(--slate-800)]">
              {receipt.issuedAtFormatted}
            </span>
          </div>
          <div className="flex flex-col pt-3 space-y-1">
            <span className="text-[10px] text-[var(--slate-500)]">SHA-256 Hash Seal</span>
            <span className="font-mono text-[9px] text-[var(--slate-600)] truncate">
              {receipt.contentHash}
            </span>
          </div>
        </div>

        <div className="text-center space-y-2">
          <p className="text-[11px] text-[var(--slate-500)]">
            This receipt is mathematically verified in the immutable KKGS ledger. Zero tampering detected.
          </p>
          <Link
            href="/"
            className="inline-block text-xs font-semibold text-[var(--blue-600)] hover:underline"
          >
            Go to KKGS Khata Home
          </Link>
        </div>
      </div>
    </div>
  );
}
