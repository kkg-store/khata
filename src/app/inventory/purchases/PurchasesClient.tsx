"use client";

import { useState } from "react";
import { formatPaisaToPkr } from "@/lib/money";
import {
  InventoryProductDto,
  createPurchaseBillAction,
} from "@/app/actions/inventory";
import Link from "next/link";
import {
  ShoppingCart,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  User,
} from "lucide-react";
import { PaymentMethod } from "@/generated/prisma/client";

interface PurchasesClientProps {
  products: InventoryProductDto[];
  suppliers: Array<{ id: string; name: string; khataNumber: string; phone: string | null }>;
  initialBills: Array<{
    id: string;
    billNumber: string;
    billDate: string;
    totalAmountPaisa: string;
    paidAmountPaisa: string;
    paymentMethod: string;
    supplierName: string;
    supplierPhone: string | null;
    itemCount: number;
    items: Array<{
      id: string;
      productName: string;
      urduName: string | null;
      unit: string;
      quantityMilli: number;
      unitCostPaisa: string;
      lineTotalPaisa: string;
      batchNumber: string | null;
      expiryDate: string | null;
    }>;
  }>;
}

interface DraftLineItem {
  productId: string;
  quantity: number;
  unitCostPkr: string;
  batchNumber?: string;
  expiryDate?: string;
}

export function PurchasesClient({ products, suppliers, initialBills }: PurchasesClientProps) {
  const [bills, setBills] = useState(initialBills);
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || "");
  const [billNumber, setBillNumber] = useState("");
  const [billDate, setBillDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [paidPkr, setPaidPkr] = useState("");
  const [notes, setNotes] = useState("");

  const [items, setItems] = useState<DraftLineItem[]>([
    { productId: products[0]?.id || "", quantity: 1, unitCostPkr: products[0] ? (Number(products[0].costPaisa) / 100).toString() : "0" },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const calculateLineTotal = (item: DraftLineItem) => {
    const cost = parseFloat(item.unitCostPkr || "0");
    return Math.round(item.quantity * cost);
  };

  const totalBillPkr = items.reduce((sum, item) => sum + calculateLineTotal(item), 0);
  const paidAmountNumber = parseFloat(paidPkr || "0");
  const balanceCreditedPkr = Math.max(0, totalBillPkr - paidAmountNumber);

  const handleAddItemRow = () => {
    setItems([
      ...items,
      {
        productId: products[0]?.id || "",
        quantity: 1,
        unitCostPkr: products[0] ? (Number(products[0].costPaisa) / 100).toString() : "0",
      },
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleProductChange = (index: number, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      productId: prodId,
      unitCostPkr: prod ? (Number(prod.costPaisa) / 100).toString() : "0",
    };
    setItems(updated);
  };

  const handleSubmitBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId || !billNumber.trim() || items.length === 0) {
      alert("براہ کرم سپلائر، بل نمبر اور آئٹمز درج کریں");
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const totalAmountPaisa = BigInt(Math.round(totalBillPkr * 100));
      const paidAmountPaisa = BigInt(Math.round(paidAmountNumber * 100));

      const billItems = items.map((i) => {
        const prod = products.find((p) => p.id === i.productId);
        const isMilliUnit = prod?.unit === "KG" || prod?.unit === "LITER" || prod?.unit === "PIECE";
        const qtyMilli = isMilliUnit ? Math.round(i.quantity * 1000) : Math.round(i.quantity);
        const unitCostPaisa = Math.round(parseFloat(i.unitCostPkr || "0") * 100);
        const lineTotalPaisa = Math.round(i.quantity * parseFloat(i.unitCostPkr || "0") * 100);

        return {
          productId: i.productId,
          quantityMilli: qtyMilli,
          unitCostPaisa,
          lineTotalPaisa,
          batchNumber: i.batchNumber,
          expiryDate: i.expiryDate || null,
        };
      });

      const res = await createPurchaseBillAction({
        partyId: selectedSupplierId,
        billNumber,
        billDate: billDate || undefined,
        totalAmountPaisa: totalAmountPaisa.toString(),
        paidAmountPaisa: paidAmountPaisa.toString(),
        paymentMethod,
        notes: notes || undefined,
        items: billItems,
      });

      if (res.success) {
        const supp = suppliers.find((s) => s.id === selectedSupplierId);
        const newBillEntry = {
          id: res.billId,
          billNumber,
          billDate: billDate || new Date().toISOString(),
          totalAmountPaisa: totalAmountPaisa.toString(),
          paidAmountPaisa: paidAmountPaisa.toString(),
          paymentMethod,
          supplierName: supp?.name || "Supplier",
          supplierPhone: supp?.phone || null,
          itemCount: items.length,
          items: items.map((i, idx) => {
            const p = products.find((prod) => prod.id === i.productId);
            return {
              id: `item-${idx}`,
              productName: p?.name || "Product",
              urduName: p?.urduName || null,
              unit: p?.unit || "PIECE",
              quantityMilli: Math.round(i.quantity * 1000),
              unitCostPaisa: (parseFloat(i.unitCostPkr) * 100).toString(),
              lineTotalPaisa: (calculateLineTotal(i) * 100).toString(),
              batchNumber: i.batchNumber || null,
              expiryDate: i.expiryDate || null,
            };
          }),
        };

        setBills([newBillEntry, ...bills]);
        setBillNumber("");
        setPaidPkr("");
        setNotes("");
        setFeedback("سپلائر خریداری بل اور اسٹاک کامیابی سے محفوظ ہو گیا (Purchase bill recorded & stock updated)");
        setTimeout(() => setFeedback(null), 4000);
      }
    } catch (err: unknown) {
      alert((err as Error).message || "Error creating purchase bill");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/inventory"
              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              انوینٹری پر واپس (Back to Inventory)
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-emerald-600" />
            سپلائر خریداری بل اور مال آمد (Supplier Purchases & Stock In)
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            سپلائر سے مال خرید کر اسٹاک میں اضافہ کریں اور کھاتہ خودکار اپڈیٹ کریں (Stock in & auto-credit supplier khata)
          </p>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {feedback}
        </div>
      )}

      {/* Entry Form */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-4 pb-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-emerald-600" />
          نیا خریداری اندراج (New Purchase Bill Entry)
        </h2>

        <form onSubmit={handleSubmitBill} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                سپلائر کھاتہ (Supplier Party) *
              </label>
              <select
                required
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
              >
                {suppliers.length === 0 ? (
                  <option value="">پہلے سپلائر کھاتہ بنائیں (No suppliers found)</option>
                ) : (
                  suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.khataNumber})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                سپلائر بل یا رسید نمبر (Invoice #) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. INV-2026-904"
                value={billNumber}
                onChange={(e) => setBillNumber(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                بل کی تاریخ (Bill Date)
              </label>
              <input
                type="date"
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                طریقہ ادائیگی (Payment Mode)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
              >
                <option value="CASH">نقد (Cash Drawer)</option>
                <option value="BANK">بینک ٹرانسفر (Bank/Raast)</option>
                <option value="EASYPAISA">ایزی پیسہ (Easypaisa)</option>
                <option value="JAZZCASH">جاز کیش (Jazzcash)</option>
                <option value="CREDIT_ADJUSTMENT">مکمل ادھار (Full Supplier Credit)</option>
              </select>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                خریدے گئے آئٹمز (Purchased Items & Quantities)
              </span>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                مزید آئٹم رو شامل کریں (Add Row)
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 items-center"
                >
                  <div className="sm:col-span-4">
                    <select
                      value={item.productId}
                      onChange={(e) => handleProductChange(idx, e.target.value)}
                      className="w-full px-2 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-lg text-xs"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.urduName ? `(${p.urduName})` : ""} [{p.unit}]
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      required
                      placeholder="مقدار (Qty)"
                      value={item.quantity}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value || "0");
                        const updated = [...items];
                        updated[idx].quantity = val;
                        setItems(updated);
                      }}
                      className="w-full px-2 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-lg text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="ریٹ (Cost PKR)"
                      value={item.unitCostPkr}
                      onChange={(e) => {
                        const updated = [...items];
                        updated[idx].unitCostPkr = e.target.value;
                        setItems(updated);
                      }}
                      className="w-full px-2 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-lg text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 text-right font-bold text-xs text-zinc-900 dark:text-zinc-100">
                    Rs. {calculateLineTotal(item).toLocaleString()}
                  </div>
                  <div className="sm:col-span-1">
                    <input
                      type="date"
                      title="Expiry Date"
                      value={item.expiryDate || ""}
                      onChange={(e) => {
                        const updated = [...items];
                        updated[idx].expiryDate = e.target.value;
                        setItems(updated);
                      }}
                      className="w-full px-1 py-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-lg text-[10px]"
                    />
                  </div>
                  <div className="sm:col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveItemRow(idx)}
                      disabled={items.length <= 1}
                      className="text-red-500 hover:text-red-700 disabled:opacity-30 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Summary */}
          <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="text-xs text-zinc-500">کل بل رقم (Total Bill):</span>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                  Rs. {totalBillPkr.toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-0.5">
                    ادا شدہ رقم (Paid PKR)
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0"
                    value={paidPkr}
                    onChange={(e) => setPaidPkr(e.target.value)}
                    className="w-32 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-semibold"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-zinc-500 block mb-0.5">سپلائر بقایا ادھار (Credited to Khata):</span>
                  <div className="text-base font-bold text-amber-700 dark:text-amber-400">
                    Rs. {balanceCreditedPkr.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <input
                type="text"
                placeholder="اضافی تفصیلات / نوٹس (Notes/Remarks)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting || totalBillPkr <= 0}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-md transition flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {submitting ? "محفوظ ہو رہا ہے..." : "بل محفوظ کریں اور اسٹاک اپڈیٹ کریں (Record & Stock In)"}
            </button>
          </div>
        </form>
      </div>

      {/* Recent Purchases List */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Clock className="w-5 h-5 text-zinc-500" />
          حالیہ خریداری بلز (Recent Supplier Bills History)
        </h3>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 font-medium border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-4 py-3">بل نمبر (Invoice #)</th>
                  <th className="px-4 py-3">سپلائر (Supplier)</th>
                  <th className="px-4 py-3">تاریخ (Date)</th>
                  <th className="px-4 py-3">آئٹمز (Items)</th>
                  <th className="px-4 py-3">کل رقم (Total)</th>
                  <th className="px-4 py-3">ادا شدہ (Paid)</th>
                  <th className="px-4 py-3">ادائیگی موڈ (Mode)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {bills.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                      کوئی خریداری ریکارڈ نہیں ہے (No purchase bills yet)
                    </td>
                  </tr>
                ) : (
                  bills.map((b) => (
                    <tr key={b.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                      <td className="px-4 py-3 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        {b.billNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-zinc-400" />
                          {b.supplierName}
                        </div>
                        {b.supplierPhone && (
                          <div className="text-[11px] text-zinc-500 font-mono">{b.supplierPhone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {new Date(b.billDate).toLocaleDateString("en-PK")}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 font-medium">
                        {b.itemCount} آئٹمز
                      </td>
                      <td className="px-4 py-3 font-bold text-zinc-900 dark:text-zinc-100">
                        {formatPaisaToPkr(b.totalAmountPaisa)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatPaisaToPkr(b.paidAmountPaisa)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          {b.paymentMethod}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
