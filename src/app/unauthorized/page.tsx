"use client";

import Link from "next/link";
import { PixelSprite } from "@/components/art/PixelSprite";
import { Button } from "@/components/ui/Button";
import { House, LogIn, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-[var(--paper)] text-[var(--text-strong)] font-ui selection:bg-[var(--accent-soft)] selection:text-[var(--kkgs-pine)]">
      <div className="max-w-md w-full rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-6 shadow-xl animate-in fade-in duration-200">
        {/* Pixel Shield */}
        <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--line)] flex items-center justify-center">
          <PixelSprite name="shield" scale={3} label="Access restricted" />
        </div>

        {/* Title and Message */}
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
            Access Restricted / اجازت نہیں ہے
          </h1>
          <p dir="rtl" className="font-urdu-ui text-base text-[var(--text-muted)]">
            آپ کے پاس اس صفحے کو دیکھنے کا مجاز اختیار نہیں ہے۔
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            You do not have permission to view this section with your current account role. If you believe this is in error, please contact your store owner.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/app" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              leftIcon={<House className="h-4 w-4" />}
            >
              Return to Dashboard
            </Button>
          </Link>

          <Link href="/login" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              leftIcon={<LogIn className="h-4 w-4" />}
            >
              Sign In Different Role
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
