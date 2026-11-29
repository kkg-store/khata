import { verifyReceiptByCodeAction } from "@/app/actions/receipts";
import { ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";

export default async function VerifyReceiptPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const res = await verifyReceiptByCodeAction(code);

  if (!res.ok || !res.data) {
    return (
      <div className="min-h-screen bg-[var(--cream-100)] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] p-6 sm:p-8 shadow-sm text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--rose-100)] text-[var(--rose-600)]">
            <XCircle className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-xl font-bold text-[var(--slate-900)]">
            Receipt Not Found
          </h1>
          <p className="text-xs text-[var(--slate-500)]">
            The verification code <span className="font-mono font-semibold">{code}</span> does not match any authentic record in the system.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block text-xs font-semibold text-[var(--blue-600)] hover:underline"
          >
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  const receipt = res.data;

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
            Cryptographic Signature Verified
          </p>
        </div>

        <div className="divide-y divide-[var(--sky-200)] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-100)]/60 p-4 text-xs space-y-3">
          <div className="flex justify-between pt-1">
            <span className="text-[var(--slate-500)]">Receipt Number</span>
            <span className="font-mono font-bold text-[var(--blue-600)]">
              {receipt.receiptNumber}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-[var(--slate-500)]">Store</span>
            <span className="font-semibold text-[var(--slate-900)] text-end">
              {receipt.shopName}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-[var(--slate-500)]">Customer</span>
            <span className="font-semibold text-[var(--slate-900)]">
              {receipt.customerName}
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
              {new Date(receipt.issuedAt).toLocaleString("en-PK", {
                timeZone: "Asia/Karachi",
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
        </div>

        <div className="text-center">
          <p className="text-[11px] text-[var(--slate-500)]">
            This receipt is mathematically verified in the immutable KKGS ledger. No alterations detected.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block text-xs font-semibold text-[var(--blue-600)] hover:underline"
          >
            Go to KKGS Khata Home
          </Link>
        </div>
      </div>
    </div>
  );
}
