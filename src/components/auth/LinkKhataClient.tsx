"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Check, Clock, Phone, QrCode, ShieldAlert, Ticket } from "lucide-react";
import { linkKhataAction } from "@/app/actions/auth";
import { PixelSprite } from "@/components/art/PixelSprite";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export interface PendingLinkItem {
  id: string;
  shopName: string;
  phone: string;
  khataNumber: string | null;
  status: string;
  createdAt: string;
}

export function LinkKhataClient({
  dict,
  userPhone,
  pendingRequests,
}: {
  dict: Dictionary;
  userPhone: string;
  pendingRequests: PendingLinkItem[];
}) {
  const [tab, setTab] = useState<"invite" | "phone" | "qr">("phone");
  const [inviteCode, setInviteCode] = useState("");
  const [phone, setPhone] = useState(userPhone);
  const [khataNumber, setKhataNumber] = useState("");
  const [shopSlug, setShopSlug] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    startTransition(async () => {
      const res = await linkKhataAction({
        mode: tab,
        inviteCode,
        phone,
        khataNumber,
        shopSlug,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSuccessMessage(res.data?.message ?? "Request submitted.");
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-[var(--sky-100)] text-[var(--blue-700)] flex items-center justify-center border border-[var(--sky-200)] shadow-sm">
          <PixelSprite name="shop_front" scale={1} label="Store front" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-[var(--slate-900)]">
            Link Your Khata
          </h1>
          <p className="text-xs text-[var(--slate-500)]">
            Connect your customer account to Kamran Karyana Store
          </p>
        </div>
      </div>

      {/* Mode selection tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--cream-100)] border border-[var(--sky-200)] text-xs">
        <button
          type="button"
          onClick={() => setTab("phone")}
          className={`py-2 px-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === "phone"
              ? "bg-[var(--cream-50)] text-[var(--blue-700)] shadow-sm"
              : "text-[var(--slate-500)] hover:text-[var(--slate-900)]"
          }`}
        >
          <Phone className="h-3.5 w-3.5" />
          <span>Phone</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("invite")}
          className={`py-2 px-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === "invite"
              ? "bg-[var(--cream-50)] text-[var(--blue-700)] shadow-sm"
              : "text-[var(--slate-500)] hover:text-[var(--slate-900)]"
          }`}
        >
          <Ticket className="h-3.5 w-3.5" />
          <span>Invite</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("qr")}
          className={`py-2 px-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === "qr"
              ? "bg-[var(--cream-50)] text-[var(--blue-700)] shadow-sm"
              : "text-[var(--slate-500)] hover:text-[var(--slate-900)]"
          }`}
        >
          <QrCode className="h-3.5 w-3.5" />
          <span>QR Scan</span>
        </button>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, -2, 2, 0] }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl bg-[var(--rose-100)] border border-[var(--rose-600)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--rose-600)] flex items-start gap-2.5"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[var(--green-100)] border border-[var(--green-700)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--green-700)] flex items-start gap-2.5"
          >
            <Check className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} className="space-y-4">
        {tab === "phone" && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Registered Phone Number
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm font-mono text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                  placeholder="03001234567"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                {dict.khataNumberLabel || "Khata Page Number (Optional)"}
              </label>
              <input
                type="text"
                value={khataNumber}
                onChange={(e) => setKhataNumber(e.target.value.toUpperCase())}
                className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs font-mono text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                placeholder="e.g. KKGS-104"
              />
            </div>
          </div>
        )}

        {tab === "invite" && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--slate-800)] block">
              Shopkeeper Invite Code
            </label>
            <input
              type="text"
              required
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-sm font-mono text-center tracking-widest text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
              placeholder="KKGS-XXXX"
            />
            <p className="text-[11px] text-[var(--slate-500)]">
              Ask your shopkeeper for your 8-character connection invite code
            </p>
          </div>
        )}

        {tab === "qr" && (
          <div className="space-y-3">
            <div className="p-6 rounded-2xl border-2 border-dashed border-[var(--sky-200)] bg-[var(--cream-100)] text-center space-y-2">
              <QrCode className="h-8 w-8 mx-auto text-[var(--blue-600)]" />
              <div className="text-xs font-bold text-[var(--slate-900)]">
                Scan Store QR Poster
              </div>
              <p className="text-[11px] text-[var(--slate-500)]">
                Point your camera at the store counter QR poster to link automatically
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Or Enter Store Slug
              </label>
              <input
                type="text"
                value={shopSlug}
                onChange={(e) => setShopSlug(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs font-mono text-[var(--slate-900)] placeholder:text-[var(--slate-500)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                placeholder="kamran-karyana"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
        >
          <span>{isPending ? "Submitting request..." : "Request Khata Link"}</span>
        </button>
      </form>

      {/* Pending link requests history */}
      {pendingRequests.length > 0 && (
        <div className="pt-3 border-t border-[var(--sky-200)] space-y-2.5">
          <div className="text-xs font-bold text-[var(--slate-800)] flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[var(--slate-500)]" />
            <span>Submitted Requests</span>
          </div>

          <div className="space-y-2">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-3 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-[var(--slate-900)]">{req.shopName}</div>
                  <div className="text-[11px] text-[var(--slate-500)] font-mono">
                    {req.phone} {req.khataNumber ? `• ${req.khataNumber}` : ""}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    req.status === "APPROVED"
                      ? "bg-[var(--green-100)] text-[var(--green-700)] border border-[var(--green-700)]/30"
                      : req.status === "REJECTED"
                        ? "bg-[var(--rose-100)] text-[var(--rose-600)] border border-[var(--rose-600)]/30"
                        : "bg-[var(--sky-100)] text-[var(--blue-700)] border border-[var(--sky-200)]"
                  }`}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[var(--sky-100)]/60 border border-[var(--sky-200)] p-2.5 text-[11px] text-[var(--blue-800)]">
            Your link request is pending shopkeeper approval. You will receive access as soon as the merchant verifies your customer profile.
          </div>
        </div>
      )}

      <div className="text-center text-xs text-[var(--slate-500)] pt-1">
        <Link
          href="/customer"
          className="font-semibold text-[var(--blue-600)] hover:text-[var(--blue-700)] hover:underline"
        >
          Go to Customer Portal
        </Link>
      </div>
    </motion.div>
  );
}
