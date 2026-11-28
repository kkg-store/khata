"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Printer,
  AlertCircle,
  X,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import { createPosSaleAction } from "@/app/actions/pos";
import { ItemUnit, PaymentMethod } from "@/generated/prisma/enums";
import { generateEscPosBuffer } from "@/lib/pos/thermal-printer";

interface QuickPreset {
  name: string;
  urduName: string;
  unit: ItemUnit;
  defaultQty: number;
  ratePkr: string;
}

interface ReceiptInfo {
  receiptNumber: string;
  items: Array<{
    id: string;
    name: string;
    urduName?: string | null;
    quantityMilli: number;
    unit: ItemUnit;
    ratePkr: string;
    lineTotalPkr: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  debt: number;
  customerName?: string;
  customerKhata?: string;
  date: string;
}

const KARYANA_PRESETS: QuickPreset[] = [
  { name: "Sugar", urduName: "چینی", unit: ItemUnit.KG, defaultQty: 1, ratePkr: "160" },
  { name: "Cooking Oil", urduName: "گھی / تیل", unit: ItemUnit.LITER, defaultQty: 1, ratePkr: "520" },
  { name: "Fresh Milk", urduName: "تازہ دودھ", unit: ItemUnit.LITER, defaultQty: 1, ratePkr: "200" },
  { name: "Wheat Flour", urduName: "آٹا 10 کلو", unit: ItemUnit.PACK, defaultQty: 1, ratePkr: "1350" },
  { name: "Basmati Rice", urduName: "باسمتی چاول", unit: ItemUnit.KG, defaultQty: 1, ratePkr: "340" },
  { name: "Daal Chana", urduName: "دال چنا", unit: ItemUnit.KG, defaultQty: 1, ratePkr: "260" },
  { name: "Tapal Tea", urduName: "چائے پتی", unit: ItemUnit.PACK, defaultQty: 1, ratePkr: "450" },
  { name: "Lux Soap", urduName: "صابن", unit: ItemUnit.PIECE, defaultQty: 1, ratePkr: "130" },
  { name: "Cold Drink 1.5L", urduName: "کولڈ ڈرنک", unit: ItemUnit.PIECE, defaultQty: 1, ratePkr: "180" },
  { name: "Eggs 1 Dozen", urduName: "انڈے درجن", unit: ItemUnit.DOZEN, defaultQty: 1, ratePkr: "320" },
];

export function PosClient({
  parties,
  wallets,
  shopBranding,
}: {
  parties: Array<{ id: string; name: string; urduName: string | null; khataNumber: string; phone: string | null }>;
  wallets: Array<{ id: string; name: string; type: string }>;
  shopBranding: { name: string; fullName: string; phone: string; tagline: string };
}) {
  const [isPending, startTransition] = useTransition();

  // Cart state
  const [cart, setCart] = useState<
    Array<{
      id: string;
      name: string;
      urduName?: string | null;
      quantityMilli: number;
      unit: ItemUnit;
      ratePkr: string;
      lineTotalPkr: number;
    }>
  >([]);

  // Custom Item inputs
  const [customName, setCustomName] = useState("");
  const [customQty, setCustomQty] = useState("1");
  const [customUnit, setCustomUnit] = useState<ItemUnit>(ItemUnit.PIECE);
  const [customRate, setCustomRate] = useState("");

  // Payment inputs
  const [discountPkr, setDiscountPkr] = useState("");
  const [amountPaidPkr, setAmountPaidPkr] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [selectedPartyId, setSelectedPartyId] = useState("");
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id ?? "");

  // Receipt Modal
  const [receiptData, setReceiptData] = useState<ReceiptInfo | null>(null);
  const [paperWidth, setPaperWidth] = useState<58 | 80>(58);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDownloadEscPos = () => {
    if (!receiptData) return;
    const buffer = generateEscPosBuffer({
      storeName: shopBranding.name,
      storeFullName: shopBranding.fullName,
      storePhone: shopBranding.phone,
      receiptNumber: receiptData.receiptNumber,
      date: receiptData.date,
      cashierName: "Cashier",
      customerName: receiptData.customerName,
      khataNumber: receiptData.customerKhata,
      items: receiptData.items.map((i) => ({
        name: i.name,
        urduName: i.urduName,
        quantityMilli: i.quantityMilli,
        unit: i.unit,
        unitPricePaisa: BigInt(Math.round(parseFloat(i.ratePkr) * 100)),
        lineTotalPaisa: BigInt(Math.round(i.lineTotalPkr * 100)),
      })),
      subtotalPaisa: BigInt(Math.round(receiptData.subtotal * 100)),
      discountPaisa: BigInt(Math.round(receiptData.discount * 100)),
      totalPaisa: BigInt(Math.round(receiptData.total * 100)),
      paymentMethod: receiptData.paid >= receiptData.total ? "CASH" : "PARTIAL/CREDIT",
      paidAmountPaisa: BigInt(Math.round(receiptData.paid * 100)),
      changePaisa: BigInt(Math.round(receiptData.change * 100)),
      paperWidthMm: paperWidth,
    });

    const blob = new Blob([buffer as BlobPart], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${receiptData.receiptNumber}.bin`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Cart Totals calculation
  const subtotalPkr = cart.reduce((sum, item) => sum + item.lineTotalPkr, 0);
  const discountVal = parseFloat(discountPkr) || 0;
  const totalPkr = Math.max(0, subtotalPkr - discountVal);
  const paidVal = parseFloat(amountPaidPkr) || 0;
  const changePkr = paidVal > totalPkr ? paidVal - totalPkr : 0;
  const remainingDebtPkr = paidVal < totalPkr ? totalPkr - paidVal : 0;

  const addPresetToCart = (p: QuickPreset) => {
    const rate = parseFloat(p.ratePkr);
    const lineTotal = rate * p.defaultQty;

    setCart((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        name: p.name,
        urduName: p.urduName,
        quantityMilli: p.defaultQty * 1000,
        unit: p.unit,
        ratePkr: p.ratePkr,
        lineTotalPkr: lineTotal,
      },
    ]);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customRate.trim()) return;

    const qty = parseFloat(customQty) || 1;
    const rate = parseFloat(customRate) || 0;
    const lineTotal = qty * rate;

    setCart((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        name: customName.trim(),
        quantityMilli: Math.round(qty * 1000),
        unit: customUnit,
        ratePkr: customRate.trim(),
        lineTotalPkr: lineTotal,
      },
    ]);

    setCustomName("");
    setCustomQty("1");
    setCustomRate("");
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCompleteSale = () => {
    if (cart.length === 0) return;
    setErrorMsg(null);

    if (remainingDebtPkr > 0 && !selectedPartyId) {
      setErrorMsg("باقی ادھار درج کرنے کے لیے کسٹمر کا کھاتہ منتخب کرنا لازمی ہے!");
      return;
    }

    startTransition(async () => {
      try {
        const res = await createPosSaleAction({
          items: cart.map((i) => ({
            name: i.name,
            urduName: i.urduName,
            quantityMilli: i.quantityMilli,
            unit: i.unit,
            ratePkr: i.ratePkr,
          })),
          discountPkr: discountPkr.trim() || undefined,
          amountPaidPkr: amountPaidPkr.trim() || totalPkr.toString(),
          paymentMethod,
          walletAccountId: selectedWalletId || null,
          partyId: selectedPartyId || null,
        });

        const selectedParty = parties.find((p) => p.id === selectedPartyId);

        setReceiptData({
          receiptNumber: res.receiptNumber,
          items: [...cart],
          subtotal: subtotalPkr,
          discount: discountVal,
          total: totalPkr,
          paid: paidVal || totalPkr,
          change: changePkr,
          debt: remainingDebtPkr,
          customerName: selectedParty?.name,
          customerKhata: selectedParty?.khataNumber,
          date: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        });

        // Clear cart
        setCart([]);
        setDiscountPkr("");
        setAmountPaidPkr("");
        setSelectedPartyId("");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "سیل محفوظ نہیں ہو سکی";
        setErrorMsg(msg);
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--kkgs-primary)]" />
            <span>کاؤنٹر سیل (Counter POS Mode)</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            فاسٹ کاؤنٹر بلنگ — نقد، ایزی پیسہ یا براہ راست ادھار کھاتے میں
          </p>
        </div>

        <Link
          href="/returns"
          className="min-h-10 px-3 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5 transition text-muted-foreground"
        >
          <span>واپسی مال (Returns)</span>
        </Link>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-xs flex items-center gap-2 border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main 2-Column POS Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Items & Quick Presets (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Quick Presets Grid */}
          <div className="p-4 rounded-3xl border border-border bg-card space-y-3">
            <div className="text-xs font-bold text-muted-foreground">
              فوری آئٹمز (Quick Karyana Presets - 1 Tap to Add)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {KARYANA_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => addPresetToCart(p)}
                  className="p-2.5 rounded-2xl border border-border bg-background hover:border-[var(--kkgs-primary)] active:scale-95 transition text-start flex flex-col justify-between min-h-16"
                >
                  <div className="font-bold text-xs leading-tight text-foreground">{p.urduName}</div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1">
                    <span>1 {p.unit}</span>
                    <span className="font-mono font-bold text-[var(--kkgs-primary)]">Rs {p.ratePkr}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Item Form */}
          <form
            onSubmit={handleAddCustom}
            className="p-4 rounded-3xl border border-border bg-card space-y-3"
          >
            <div className="text-xs font-bold text-muted-foreground">دیگر سامان شامل کریں (Add Custom Item)</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="چیز کا نام (Item Name)"
                className="sm:col-span-2 min-h-10 px-3 rounded-xl border border-border bg-background text-xs"
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="any"
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  placeholder="مقدار"
                  className="w-16 min-h-10 px-2 rounded-xl border border-border bg-background text-xs text-center font-mono"
                />
                <select
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value as ItemUnit)}
                  className="flex-1 min-h-10 px-1 rounded-xl border border-border bg-background text-xs"
                >
                  <option value="PIECE">عدد</option>
                  <option value="KG">کلو</option>
                  <option value="LITER">لیٹر</option>
                  <option value="PACK">پیکٹ</option>
                  <option value="BORI">بوری</option>
                  <option value="DOZEN">درجن</option>
                </select>
              </div>
              <input
                type="text"
                required
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                placeholder="ریٹ (PKR)"
                className="min-h-10 px-3 rounded-xl border border-border bg-background text-xs font-mono font-bold"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-10 rounded-xl bg-muted hover:bg-muted/80 text-xs font-bold flex items-center justify-center gap-1.5 transition text-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>کارٹ میں شامل کریں (Add to Cart)</span>
            </button>
          </form>
        </div>

        {/* Right Side: Live Cart & Tender (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-3xl border border-border bg-card shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <div className="font-bold text-sm">کارٹ لسٹ ({cart.length} آئٹمز)</div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs text-muted-foreground hover:text-red-600 transition"
                >
                  خالی کریں
                </button>
              )}
            </div>

            {/* Cart Items List */}
            {cart.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                کارٹ خالی ہے۔ آئٹم پر کلک کر کے شامل کریں۔
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pe-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl border border-border bg-background flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-foreground">
                        {item.urduName || item.name}
                      </div>
                      <div className="text-muted-foreground text-[11px]">
                        {item.quantityMilli / 1000} {item.unit} @ Rs {item.ratePkr}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-foreground">
                        Rs {item.lineTotalPkr}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-muted-foreground hover:text-red-600 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Calculations & Discount */}
            <div className="pt-2 border-t border-border space-y-2 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>سب ٹوٹل:</span>
                <span className="font-mono font-bold">Rs {subtotalPkr}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">رعایت (Discount PKR):</span>
                <input
                  type="text"
                  value={discountPkr}
                  onChange={(e) => setDiscountPkr(e.target.value)}
                  placeholder="0"
                  className="w-24 min-h-8 px-2 rounded-lg border border-border bg-background text-end font-mono text-xs font-bold"
                />
              </div>
              <div className="flex justify-between items-center text-base font-black pt-1 border-t border-border">
                <span>کل قابل ادا (Grand Total):</span>
                <span className="text-xl text-[var(--kkgs-primary)] font-mono">Rs {totalPkr}</span>
              </div>
            </div>

            {/* Tender & Payment Method */}
            <div className="pt-2 border-t border-border space-y-3">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  گاہک کا کھاتہ منسلک کریں (Customer Khata)
                </label>
                <select
                  value={selectedPartyId}
                  onChange={(e) => setSelectedPartyId(e.target.value)}
                  className="w-full min-h-10 px-2.5 rounded-xl border border-border bg-background text-xs font-medium"
                >
                  <option value="">عام گاہک (Walk-in / Cash)</option>
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.khataNumber} • {p.name} {p.urduName ? `(${p.urduName})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    ادا شدہ رقم (Paid)
                  </label>
                  <input
                    type="text"
                    value={amountPaidPkr}
                    onChange={(e) => setAmountPaidPkr(e.target.value)}
                    placeholder={totalPkr.toString()}
                    className="w-full min-h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    طریقہ ادائیگی
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full min-h-11 px-2.5 rounded-xl border border-border bg-background text-xs font-semibold"
                  >
                    <option value="CASH">نقد (Cash)</option>
                    <option value="EASYPAISA">EasyPaisa</option>
                    <option value="JAZZCASH">JazzCash</option>
                    <option value="CREDIT_ADJUSTMENT">ادھار کھاتہ (Udhaar)</option>
                  </select>
                </div>
              </div>

              {/* Change or Remaining Debt Indicator */}
              {changePkr > 0 && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs flex justify-between items-center font-bold">
                  <span>واپسی بقایا (Change to Customer):</span>
                  <span className="font-mono text-sm">Rs {changePkr}</span>
                </div>
              )}

              {remainingDebtPkr > 0 && (
                <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 text-xs flex justify-between items-center font-bold">
                  <span>بقایا ادھار (Will post to Khata):</span>
                  <span className="font-mono text-sm">Rs {remainingDebtPkr}</span>
                </div>
              )}

              <button
                type="button"
                disabled={cart.length === 0 || isPending}
                onClick={handleCompleteSale}
                className="w-full min-h-12 rounded-2xl bg-[var(--kkgs-primary)] text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50 transition active:scale-95"
              >
                {isPending ? "سیل محفوظ ہو رہی ہے..." : "سیل مکمل کریں (Complete Sale)"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 58mm Thermal Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  تھرمل پرنٹ:
                </span>
                <div className="inline-flex rounded-lg border border-border p-0.5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPaperWidth(58)}
                    className={`px-2 py-0.5 rounded-md ${paperWidth === 58 ? "bg-[var(--kkgs-primary)] text-white" : "text-muted-foreground"}`}
                  >
                    58mm
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperWidth(80)}
                    className={`px-2 py-0.5 rounded-md ${paperWidth === 80 ? "bg-[var(--kkgs-primary)] text-white" : "text-muted-foreground"}`}
                  >
                    80mm
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptData(null)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Printable Receipt Area */}
            <div id="thermal-receipt" className="p-3 bg-white text-black rounded-xl font-mono text-xs space-y-2 border">
              <div className="text-center space-y-0.5">
                <div className="font-black text-sm">{shopBranding.name}</div>
                <div className="text-[10px]">{shopBranding.fullName}</div>
                <div className="text-[10px]">فون: {shopBranding.phone}</div>
                <div className="text-[10px]">بل نمبر: {receiptData.receiptNumber}</div>
                <div className="text-[10px]">{receiptData.date}</div>
              </div>

              {receiptData.customerName && (
                <div className="border-t border-dashed border-gray-400 pt-1 text-[11px]">
                  گاہک: {receiptData.customerName} ({receiptData.customerKhata})
                </div>
              )}

              <div className="border-t border-dashed border-gray-400 pt-1 space-y-1">
                {receiptData.items.map((item, i: number) => (
                  <div key={i} className="flex justify-between text-[11px]">
                    <span className="truncate max-w-36">
                      {item.urduName || item.name} ({item.quantityMilli / 1000})
                    </span>
                    <span>Rs {item.lineTotalPkr}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-400 pt-1 space-y-0.5 text-[11px]">
                <div className="flex justify-between">
                  <span>سب ٹوٹل:</span>
                  <span>Rs {receiptData.subtotal}</span>
                </div>
                {receiptData.discount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>رعایت:</span>
                    <span>- Rs {receiptData.discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-xs pt-0.5 border-t border-gray-300">
                  <span>کل رقم:</span>
                  <span>Rs {receiptData.total}</span>
                </div>
                <div className="flex justify-between">
                  <span>ادا شدہ:</span>
                  <span>Rs {receiptData.paid}</span>
                </div>
                {receiptData.change > 0 && (
                  <div className="flex justify-between">
                    <span>واپسی بقایا:</span>
                    <span>Rs {receiptData.change}</span>
                  </div>
                )}
                {receiptData.debt > 0 && (
                  <div className="flex justify-between font-bold text-red-600">
                    <span>بقایا ادھار:</span>
                    <span>Rs {receiptData.debt}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-dashed border-gray-400 pt-2 text-center text-[10px] font-urdu">
                تشریف آوری کا شکریہ — کامران کریانہ جنرل اسٹور
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReceiptData(null)}
                className="px-3 min-h-11 rounded-xl border border-border text-xs font-semibold"
              >
                بند کریں
              </button>
              <button
                type="button"
                onClick={handleDownloadEscPos}
                title="Download raw ESC/POS binary file for Bluetooth/USB thermal printers"
                className="flex-1 min-h-11 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <span>ESC/POS File</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-h-11 rounded-xl bg-[var(--kkgs-primary)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Printer className="h-4 w-4" />
                <span>پرنٹ کریں (Print)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
