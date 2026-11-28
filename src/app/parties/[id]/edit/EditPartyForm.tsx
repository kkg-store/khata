"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Shield,
  AlertCircle,
} from "lucide-react";
import { updatePartyAction } from "@/app/actions/parties";
import type { SerializedParty } from "@/app/actions/parties";

export function EditPartyForm({
  party,
  tags,
}: {
  party: SerializedParty;
  tags: { id: string; name: string; color: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(party.name);
  const [urduName, setUrduName] = useState(party.urduName ?? "");
  const [phone, setPhone] = useState(party.phone ?? "");
  const [whatsappPhone, setWhatsappPhone] = useState(party.whatsappPhone ?? "");
  const [address, setAddress] = useState(party.address ?? "");
  const [notes, setNotes] = useState(party.notes ?? "");

  const [creditLimitPkr, setCreditLimitPkr] = useState(
    party.creditLimitPaisa ? (BigInt(party.creditLimitPaisa) / 100n).toString() : ""
  );

  const [guarantorName, setGuarantorName] = useState(party.guarantorName ?? "");
  const [guarantorPhone, setGuarantorPhone] = useState(party.guarantorPhone ?? "");
  const [guarantorRelation, setGuarantorRelation] = useState(party.guarantorRelation ?? "");

  const [harvestDueDate, setHarvestDueDate] = useState(
    party.harvestDueDate ? party.harvestDueDate.split("T")[0] : ""
  );
  const [harvestDueNote, setHarvestDueNote] = useState(party.harvestDueNote ?? "");

  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    party.tags.map((t) => t.id)
  );

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        await updatePartyAction(party.id, {
          name,
          urduName: urduName || null,
          phone: phone || null,
          whatsappPhone: whatsappPhone || null,
          address: address || null,
          notes: notes || null,
          creditLimitPkr: creditLimitPkr.trim() || null,
          guarantorName: guarantorName || null,
          guarantorPhone: guarantorPhone || null,
          guarantorRelation: guarantorRelation || null,
          harvestDueDate: harvestDueDate || null,
          harvestDueNote: harvestDueNote || null,
          tagIds: selectedTagIds,
        });

        router.push(`/parties/${party.id}`);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to update party";
        setError(msg);
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/parties/${party.id}`}
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">کھاتہ ایڈٹ کریں (Edit Khata)</h1>
          <p className="text-xs text-muted-foreground font-mono">
            {party.khataNumber} • {party.name}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-sm flex items-center gap-2 border border-red-200 dark:border-red-900">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">بنیادی تفصیلات</div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              نام (Full Name - English) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                اردو نام (Urdu Name)
              </label>
              <input
                type="text"
                value={urduName}
                onChange={(e) => setUrduName(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-urdu focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                موبائل نمبر (Mobile Phone)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                واٹس ایپ نمبر (WhatsApp Phone)
              </label>
              <input
                type="tel"
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                پتہ / محلہ (Address)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          {party.type === "CUSTOMER" && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                ادھار کی حد (Credit Limit in PKR)
              </label>
              <input
                type="text"
                value={creditLimitPkr}
                onChange={(e) => setCreditLimitPkr(e.target.value)}
                placeholder="20000"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          )}
        </div>

        {party.type === "CUSTOMER" && (
          <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span>ضامن (Guarantor)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  ضامن کا نام
                </label>
                <input
                  type="text"
                  value={guarantorName}
                  onChange={(e) => setGuarantorName(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  ضامن کا فون
                </label>
                <input
                  type="tel"
                  value={guarantorPhone}
                  onChange={(e) => setGuarantorPhone(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  تعلق
                </label>
                <input
                  type="text"
                  value={guarantorRelation}
                  onChange={(e) => setGuarantorRelation(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">ٹیگز اور نوٹس</div>

          {tags.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                ٹیگز
              </label>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const active = selectedTagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTag(t.id)}
                      className={`min-h-9 px-3 rounded-xl text-xs font-semibold border transition ${
                        active
                          ? "bg-foreground text-background border-foreground shadow-xs"
                          : "bg-muted/70 text-muted-foreground border-transparent hover:text-foreground"
                      }`}
                    >
                      #{t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                فصل ادائیگی تاریخ (Harvest Due Date)
              </label>
              <input
                type="date"
                value={harvestDueDate}
                onChange={(e) => setHarvestDueDate(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                فصل کی تفصیل
              </label>
              <input
                type="text"
                value={harvestDueNote}
                onChange={(e) => setHarvestDueNote(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              نوٹس (Notes)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href={`/parties/${party.id}`}
            className="min-h-12 px-5 rounded-2xl border border-border text-sm font-semibold hover:bg-muted flex items-center justify-center transition"
          >
            منسوخ کریں
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="min-h-12 px-6 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50 active:scale-95 transition"
          >
            {isPending ? "محفوظ ہو رہا ہے..." : "تبدیلیاں محفوظ کریں"}
          </button>
        </div>
      </form>
    </div>
  );
}
