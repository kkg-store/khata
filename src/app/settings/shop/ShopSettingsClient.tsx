"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Store,
  Shield,
  Wallet,
  Tag,
  Printer,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  updateShopSettingsAction,
  createWalletAccountAction,
  createPartyTagAction,
  deletePartyTagAction,
} from "@/app/actions/shop";
import { WalletType } from "@/generated/prisma/enums";

export interface ShopSettingsData {
  name?: string;
  fullName?: string;
  phone?: string;
  address?: string;
  tagline?: string;
  logoUrl?: string | null;
  themeColors?: { primary?: string; accent?: string };
  hasOwnerPin?: boolean;
  lateFeeEnabled?: boolean;
  lateFeeFlatFormatted?: string;
  monthlySettlementDay?: number;
  defaultCreditLimitFormatted?: string | null;
  thermalFooterUrdu?: string;
  thermalPaperWidthMm?: number;
}

export interface WalletData {
  id: string;
  name: string;
  type: string;
  accountNumber?: string | null;
  balanceFormatted: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface TagData {
  id: string;
  name: string;
  color: string;
}

export function ShopSettingsClient({
  settings,
  wallets,
  tags,
  isOwner,
}: {
  settings: ShopSettingsData | null;
  wallets: WalletData[];
  tags: TagData[];
  isOwner: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Profile state
  const [name, setName] = useState(settings?.name ?? "KKGS");
  const [fullName, setFullName] = useState(settings?.fullName ?? "Kamran Karyana General Store");
  const [phone, setPhone] = useState(settings?.phone ?? "+92-300-0000000");
  const [address, setAddress] = useState(settings?.address ?? "Pakistan");
  const [tagline, setTagline] = useState(settings?.tagline ?? "Aap ka bharosa, hamari pehchan");
  const [primaryColor, setPrimaryColor] = useState(settings?.themeColors?.primary ?? "#15803d");
  const [accentColor, setAccentColor] = useState(settings?.themeColors?.accent ?? "#0f766e");

  // Owner PIN
  const [newOwnerPin, setNewOwnerPin] = useState("");

  // Thermal receipts
  const [thermalFooterUrdu, setThermalFooterUrdu] = useState(
    settings?.thermalFooterUrdu ?? "تشریف آوری کا شکریہ — کامران کریانہ جنرل اسٹور"
  );
  const [thermalPaperWidthMm, setThermalPaperWidthMm] = useState(
    settings?.thermalPaperWidthMm ?? 58
  );

  // Wallet creation
  const [walletName, setWalletName] = useState("");
  const [walletType, setWalletType] = useState<WalletType>(WalletType.CASH);
  const [walletOpeningPkr, setWalletOpeningPkr] = useState("");

  // Tag creation
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("#15803d");

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    startTransition(async () => {
      try {
        await updateShopSettingsAction({
          name,
          fullName,
          phone,
          address,
          tagline,
          primaryColor,
          accentColor,
          newOwnerPin: newOwnerPin.trim() || undefined,
          thermalFooterUrdu,
          thermalPaperWidthMm: Number(thermalPaperWidthMm),
        });

        setStatusMsg({ type: "success", text: "دکان کی سیٹنگز کامیابی سے محفوظ ہو گئیں!" });
        setNewOwnerPin("");
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "سیٹنگز محفوظ نہیں ہو سکیں";
        setStatusMsg({ type: "error", text: msg });
      }
    });
  };

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletName.trim()) return;
    setStatusMsg(null);

    startTransition(async () => {
      try {
        await createWalletAccountAction({
          name: walletName.trim(),
          type: walletType,
          openingBalancePkr: walletOpeningPkr.trim() || undefined,
        });

        setWalletName("");
        setWalletOpeningPkr("");
        setStatusMsg({ type: "success", text: "نیا والٹ کھاتہ شامل ہو گیا!" });
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "والٹ شامل نہیں ہو سکا";
        setStatusMsg({ type: "error", text: msg });
      }
    });
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    setStatusMsg(null);

    startTransition(async () => {
      try {
        await createPartyTagAction(newTagName.trim(), newTagColor);
        setNewTagName("");
        setStatusMsg({ type: "success", text: "نیا ٹیگ شامل ہو گیا!" });
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "ٹیگ شامل نہیں ہو سکا";
        setStatusMsg({ type: "error", text: msg });
      }
    });
  };

  const handleDeleteTag = (tagId: string) => {
    startTransition(async () => {
      try {
        await deletePartyTagAction(tagId);
        router.refresh();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "ٹیگ ڈیلیٹ نہیں ہو سکا";
        setStatusMsg({ type: "error", text: msg });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Store className="h-5 w-5 text-[var(--kkgs-primary)]" />
          <span>دکان کی سیٹنگز (Shop Settings)</span>
        </h1>
        <p className="text-xs text-muted-foreground">
          دکان کا نام، مالک پن، تھیم کلرز، کیش دراز والٹس اور رسید سیٹنگز
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 border ${
            statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
              : "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-300 dark:border-red-800"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Profile & Branding Form */}
      <form onSubmit={handleProfileSave} className="space-y-5">
        <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card space-y-4">
          <div className="text-sm font-bold text-foreground">پروفائل اور برانڈنگ (Profile & Branding)</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                دکان کا مختصر نام (Short Name) *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                دکان کا پورا نام (Full Business Name) *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                رابطہ فون نمبر (Contact Phone)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                ٹیگ لائن / نعرہ (Tagline)
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              پتہ / دکان کا مقام (Address)
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-[var(--kkgs-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                پرائمری رنگ (Primary Brand Color)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-10 w-14 rounded-xl border border-border cursor-pointer bg-background"
                />
                <span className="font-mono text-xs">{primaryColor}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                ایکسیٹ رنگ (Accent Color)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-10 w-14 rounded-xl border border-border cursor-pointer bg-background"
                />
                <span className="font-mono text-xs">{accentColor}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Owner PIN */}
        {isOwner && (
          <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Shield className="h-4 w-4 text-[var(--kkgs-primary)]" />
              <span>مالک پن اور سیکیورٹی (Owner PIN)</span>
            </div>
            <p className="text-xs text-muted-foreground">
              ادھار کی حد کو نظر انداز کرنے (Credit Limit Override) اور بیڈ ڈیٹ رائٹ آف کے لیے 4 سے 6
              ہندسوں کا خفیہ پن کوڈ استعمال ہوتا ہے۔
            </p>

            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                {settings?.hasOwnerPin ? "نیا پن کوڈ سیٹ کریں (Change PIN)" : "خفیہ مالک پن بنائیں (Set Owner PIN)"}
              </label>
              <input
                type="password"
                maxLength={6}
                value={newOwnerPin}
                onChange={(e) => setNewOwnerPin(e.target.value)}
                placeholder="4-6 ہندسوں کا PIN"
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono tracking-widest text-center"
              />
            </div>
          </div>
        )}

        {/* Thermal Printer Settings */}
        <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Printer className="h-4 w-4 text-[var(--kkgs-primary)]" />
            <span>تھرمل رسید پرنٹر سیٹنگز (Thermal Receipts)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                پیپر سائز (Paper Width)
              </label>
              <select
                value={thermalPaperWidthMm}
                onChange={(e) => setThermalPaperWidthMm(Number(e.target.value))}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-xs font-medium"
              >
                <option value={58}>58 ملی میٹر (2 انچ چھوٹا رول)</option>
                <option value={80}>80 ملی میٹر (3 انچ بڑا رول)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                رسید کے نیچے اردو پیغام (Urdu Receipt Footer)
              </label>
              <input
                type="text"
                value={thermalFooterUrdu}
                onChange={(e) => setThermalFooterUrdu(e.target.value)}
                className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-urdu"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="min-h-12 px-6 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold flex items-center gap-2 shadow-md hover:opacity-95 disabled:opacity-50 transition"
          >
            <Save className="h-4 w-4" />
            <span>{isPending ? "محفوظ ہو رہا ہے..." : "تبدیلیاں محفوظ کریں (Save Settings)"}</span>
          </button>
        </div>
      </form>

      {/* Wallets & Accounts Management */}
      <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Wallet className="h-4 w-4 text-[var(--kkgs-primary)]" />
            <span>کیش دراز اور والٹ اکاؤنٹس (Wallets)</span>
          </div>
        </div>

        <div className="space-y-2">
          {wallets.map((w) => (
            <div
              key={w.id}
              className="p-3 rounded-xl border border-border bg-background flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-bold text-sm flex items-center gap-2">
                  <span>{w.name}</span>
                  {w.isDefault && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      ڈیفالٹ
                    </span>
                  )}
                </div>
                <div className="text-muted-foreground mt-0.5">قسم: {w.type}</div>
              </div>
              <div className="text-end">
                <div className="font-black text-sm text-[var(--kkgs-primary)]">
                  {w.balanceFormatted}
                </div>
                <div className="text-[10px] text-muted-foreground">موجودہ بیلنس</div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Wallet Form */}
        <form onSubmit={handleAddWallet} className="pt-2 border-t border-border space-y-3">
          <div className="text-xs font-bold text-muted-foreground">نیا والٹ شامل کریں:</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={walletName}
              onChange={(e) => setWalletName(e.target.value)}
              placeholder="مثلاً ایزی پیسہ، کیش دراز"
              className="min-h-10 px-3 rounded-xl border border-border bg-background text-xs"
            />
            <select
              value={walletType}
              onChange={(e) => setWalletType(e.target.value as WalletType)}
              className="min-h-10 px-2 rounded-xl border border-border bg-background text-xs"
            >
              <option value="CASH">نقد (Cash)</option>
              <option value="EASYPAISA">EasyPaisa</option>
              <option value="JAZZCASH">JazzCash</option>
              <option value="BANK">Bank</option>
            </select>
            <input
              type="text"
              value={walletOpeningPkr}
              onChange={(e) => setWalletOpeningPkr(e.target.value)}
              placeholder="شروعاتی رقم (PKR)"
              className="min-h-10 px-3 rounded-xl border border-border bg-background text-xs font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={isPending || !walletName.trim()}
            className="min-h-10 px-4 rounded-xl bg-muted hover:bg-muted/80 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>والٹ شامل کریں</span>
          </button>
        </form>
      </div>

      {/* Tags Management */}
      <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Tag className="h-4 w-4 text-[var(--kkgs-primary)]" />
          <span>کھاتہ ٹیگز (Party Tags)</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <div
              key={t.id}
              className="px-3 py-1.5 rounded-xl border border-border bg-background text-xs font-medium flex items-center gap-2"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
              <span>#{t.name}</span>
              <button
                type="button"
                onClick={() => handleDeleteTag(t.id)}
                className="text-muted-foreground hover:text-red-600 transition"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddTag} className="pt-2 border-t border-border flex items-center gap-2">
          <input
            type="text"
            required
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="نیا ٹیگ (مثلاً فاروق آباد، وی آئی پی)"
            className="min-h-10 px-3 rounded-xl border border-border bg-background text-xs flex-1"
          />
          <input
            type="color"
            value={newTagColor}
            onChange={(e) => setNewTagColor(e.target.value)}
            className="h-10 w-12 rounded-xl border border-border cursor-pointer bg-background"
          />
          <button
            type="submit"
            disabled={isPending || !newTagName.trim()}
            className="min-h-10 px-4 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold transition shrink-0"
          >
            ٹیگ شامل کریں
          </button>
        </form>
      </div>
    </div>
  );
}
