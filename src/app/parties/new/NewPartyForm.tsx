"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  CreditCard,
  Shield,
  AlertCircle,
} from "lucide-react";
import { createPartyAction } from "@/app/actions/parties";
import { PartyType, SettlementMode } from "@/generated/prisma/enums";

export function NewPartyForm({
  suggestedKhataNumber,
  tags,
}: {
  suggestedKhataNumber: string;
  tags: { id: string; name: string; color: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<PartyType>(PartyType.CUSTOMER);
  const [khataNumber, setKhataNumber] = useState(suggestedKhataNumber);
  const [name, setName] = useState("");
  const [urduName, setUrduName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Opening balance
  const [openingBalancePkr, setOpeningBalancePkr] = useState("");
  const [openingBalanceDirection, setOpeningBalanceDirection] = useState<"LENA_HAI" | "DENA_HAI">("LENA_HAI");

  // Credit limit
  const [creditLimitPkr, setCreditLimitPkr] = useState("");

  // Guarantor / Zamin
  const [guarantorName, setGuarantorName] = useState("");
  const [guarantorPhone, setGuarantorPhone] = useState("");
  const [guarantorRelation, setGuarantorRelation] = useState("");

  // Settlement & Harvest
  const [settlementMode, setSettlementMode] = useState<SettlementMode>(SettlementMode.RUNNING);
  const [monthlyCycleDay, setMonthlyCycleDay] = useState<number | undefined>(undefined);
  const [harvestDueDate, setHarvestDueDate] = useState("");
  const [harvestDueNote, setHarvestDueNote] = useState("");

  // Tags
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Calculate signed opening balance
    let finalOpeningPkr: string | null = null;
    if (openingBalancePkr.trim()) {
      const num = parseFloat(openingBalancePkr);
      if (!isNaN(num) && num > 0) {
        if (type === PartyType.CUSTOMER) {
          finalOpeningPkr = openingBalanceDirection === "LENA_HAI" ? openingBalancePkr : `-${openingBalancePkr}`;
        } else {
          finalOpeningPkr = openingBalanceDirection === "DENA_HAI" ? openingBalancePkr : `-${openingBalancePkr}`;
        }
      }
    }

    startTransition(async () => {
      try {
        const res = await createPartyAction({
          type,
          khataNumber,
          name,
          urduName,
          phone,
          whatsappPhone,
          address,
          notes,
          openingBalancePkr: finalOpeningPkr,
          creditLimitPkr: creditLimitPkr.trim() || null,
          guarantorName,
          guarantorPhone,
          guarantorRelation,
          settlementMode,
          monthlyCycleDay: monthlyCycleDay || null,
          harvestDueDate: harvestDueDate || null,
          harvestDueNote,
          tagIds: selectedTagIds,
        });

        if (res.success && res.partyId) {
          router.push(`/parties/${res.partyId}`);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to create party";
        setError(msg);
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/parties"
          className="p-2 rounded-xl border border-border hover:bg-muted text-muted-foreground transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">نیا کھاتہ کھولیں (Open New Khata)</h1>
          <p className="text-xs text-muted-foreground">
            گاہک یا سپلائر کا ڈیجیٹل کھاتہ اور ادھار کی حد درج کریں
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
        {/* Type Selection */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
          <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
            کھاتے کی قسم (Party Type) *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType(PartyType.CUSTOMER)}
              className={`min-h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border transition ${
                type === PartyType.CUSTOMER
                  ? "bg-[var(--kkgs-primary)] text-white border-[var(--kkgs-primary)] shadow-sm"
                  : "bg-muted text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              <User className="h-4 w-4" />
              <span>گاہک (Customer)</span>
            </button>
            <button
              type="button"
              onClick={() => setType(PartyType.SUPPLIER)}
              className={`min-h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border transition ${
                type === PartyType.SUPPLIER
                  ? "bg-[var(--kkgs-accent)] text-white border-[var(--kkgs-accent)] shadow-sm"
                  : "bg-muted text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              <CreditCard className="h-4 w-4" />
              <span>سپلائر (Supplier)</span>
            </button>
          </div>
        </div>

        {/* Basic Info */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">بنیادی معلومات (Basic Information)</div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                کھاتہ نمبر (Khata #) *
              </label>
              <input
                type="text"
                required
                value={khataNumber}
                onChange={(e) => setKhataNumber(e.target.value)}
                placeholder="KKGS-1001"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono font-bold focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                نام (Full Name - English) *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Haji Muhammad Aslam"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                اردو نام (Urdu Name - اختیاری)
              </label>
              <input
                type="text"
                value={urduName}
                onChange={(e) => setUrduName(e.target.value)}
                placeholder="مثلاً حاجی محمد اسلم"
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
                placeholder="0300-1234567"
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
                placeholder="0300-1234567 (خالی چھوڑیں اگر وہی ہے)"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                پتہ / محلہ (Address / Street)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="محلہ فاروق آباد، گلی نمبر 4"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Opening Balance & Credit Limit */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">پرانا بقایا اور ادھار کی حد</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                پرانا بقایا (Opening Balance - PKR)
              </label>
              <input
                type="text"
                value={openingBalancePkr}
                onChange={(e) => setOpeningBalancePkr(e.target.value)}
                placeholder="0"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono font-bold focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                بقایا کی نوعیت (Nature)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOpeningBalanceDirection("LENA_HAI")}
                  className={`min-h-11 px-2 rounded-xl text-xs font-bold border transition ${
                    openingBalanceDirection === "LENA_HAI"
                      ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border-red-300 dark:border-red-800"
                      : "bg-muted text-muted-foreground border-transparent"
                  }`}
                >
                  {type === PartyType.CUSTOMER ? "لینے ہیں (بقایا)" : "پیشگی دیا (لینے ہیں)"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpeningBalanceDirection("DENA_HAI")}
                  className={`min-h-11 px-2 rounded-xl text-xs font-bold border transition ${
                    openingBalanceDirection === "DENA_HAI"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                      : "bg-muted text-muted-foreground border-transparent"
                  }`}
                >
                  {type === PartyType.CUSTOMER ? "پیشگی ایڈوانس (دینے ہیں)" : "دینے ہیں (واجب الادا)"}
                </button>
              </div>
            </div>
          </div>

          {type === PartyType.CUSTOMER && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                ادھار کی حد (Credit Limit in PKR - اختیاری)
              </label>
              <input
                type="text"
                value={creditLimitPkr}
                onChange={(e) => setCreditLimitPkr(e.target.value)}
                placeholder="e.g. 20000 (حد پار کرنے پر وارننگ ملے گی)"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Guarantor Details for Customers */}
        {type === PartyType.CUSTOMER && (
          <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span>ضامن کی تفصیلات (Guarantor / Zamin - اختیاری)</span>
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
                  placeholder="محمد حنیف"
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
                  placeholder="0301-7654321"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  رشتہ / تعلق
                </label>
                <input
                  type="text"
                  value={guarantorRelation}
                  onChange={(e) => setGuarantorRelation(e.target.value)}
                  placeholder="بھائی / چچا / کزن"
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tags & Harvest Dates */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">ٹیگز اور فصل کی تاریخ (Tags & Harvest)</div>

          {tags.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                ٹیگز منتخب کریں (Select Tags)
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
                کھاتے کا انداز (Settlement Mode)
              </label>
              <select
                value={settlementMode}
                onChange={(e) => setSettlementMode(e.target.value as SettlementMode)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-medium"
              >
                <option value="RUNNING">جاری کھاتہ (Running Daily)</option>
                <option value="MONTHLY_HISAAB">ماہانہ حساب (Monthly Settlement)</option>
              </select>
            </div>
            {settlementMode === "MONTHLY_HISAAB" && (
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  ماہانہ تاریخ (Day of Month)
                </label>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={monthlyCycleDay ?? 1}
                  onChange={(e) => setMonthlyCycleDay(Number(e.target.value))}
                  className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                فصل / ادائیگی کی تاریخ (Harvest Due Date)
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
                فصل کی تفصیل (مثلاً گندم / کپاس کٹائی)
              </label>
              <input
                type="text"
                value={harvestDueNote}
                onChange={(e) => setHarvestDueNote(e.target.value)}
                placeholder="گندم کٹائی کے بعد ادائیگی"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              اضافی نوٹس (Additional Notes)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="گاہک یا دکان کے بارے میں کوئی ضروری نوٹ..."
              className="w-full p-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/parties"
            className="min-h-12 px-5 rounded-2xl border border-border text-sm font-semibold hover:bg-muted flex items-center justify-center transition"
          >
            منسوخ کریں
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="min-h-12 px-6 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50 active:scale-95 transition"
          >
            {isPending ? "کھاتہ بن رہا ہے..." : "کھاتہ محفوظ کریں (Save Khata)"}
          </button>
        </div>
      </form>
    </div>
  );
}
