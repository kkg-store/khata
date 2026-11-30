"use client";

import { useState } from "react";
import { ShoppingBag, X, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import type { CustomerProductItem } from "../types";
import { getCustomerString } from "../translations";
import { placeCustomerOrderAction } from "../server/actions";

export interface BasketItem {
  product: CustomerProductItem;
  quantity: number;
}

interface BasketDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  basket: BasketItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onClearBasket: () => void;
  lang?: "en" | "ur";
}

export function BasketDrawer({
  isOpen,
  onClose,
  basket,
  onUpdateQuantity,
  onClearBasket,
  lang = "en",
}: BasketDrawerProps) {
  const [deliveryType, setDeliveryType] = useState<"HOME_DELIVERY" | "STORE_PICKUP">("HOME_DELIVERY");
  const [address, setAddress] = useState("");
  const [slot, setSlot] = useState("Evening (6:00 PM - 9:00 PM)");
  const [notes, setNotes] = useState("");
  const [isPlacing, setIsPlacing] = useState(false);
  const [successOrderNumber, setSuccessOrderNumber] = useState<string | null>(null);

  if (!isOpen) return null;

  const totalItemsCount = basket.reduce((acc, it) => acc + it.quantity, 0);
  const subtotalPaisa = basket.reduce((acc, it) => acc + Number(it.product.retailPricePaisa) * it.quantity, 0);
  const deliveryFeePaisa = deliveryType === "HOME_DELIVERY" && subtotalPaisa < 200000 ? 15000 : 0;
  const totalPaisa = subtotalPaisa + deliveryFeePaisa;

  const formatPkr = (paisa: number) => `Rs ${(paisa / 100).toLocaleString("en-PK")}`;

  const handleCheckout = async () => {
    if (basket.length === 0) return;
    try {
      setIsPlacing(true);
      const res = await placeCustomerOrderAction({
        deliveryType,
        deliveryAddress: address,
        deliverySlot: slot,
        notes,
        items: basket.map((it) => ({
          productId: it.product.id,
          name: it.product.name,
          urduName: it.product.urduName || undefined,
          quantityMilli: it.quantity * 1000,
          unit: it.product.unit,
          unitPricePaisa: Number(it.product.retailPricePaisa),
        })),
      });
      setSuccessOrderNumber(res.orderNumber);
      onClearBasket();
    } catch {
      // Ignored
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs select-none">
      <div className="bg-[var(--card)] border-s border-[var(--line)] w-full max-w-md h-full flex flex-col p-6 shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4 mb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h2 className="font-display font-bold text-lg text-[var(--text-strong)]">
              {getCustomerString("floatingBasketLabel", lang)} ({totalItemsCount})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[var(--muted-bg)] text-[var(--text-muted)] transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        {successOrderNumber ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="h-16 w-16 rounded-full bg-[var(--success-bg)] text-[var(--success)] flex items-center justify-center font-bold text-2xl">
              ✓
            </div>
            <h3 className="font-display text-xl font-bold text-[var(--text-strong)]">Order Placed!</h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Your grocery order <strong>{successOrderNumber}</strong> has been received by Kamran Store. We are packing your items.
            </p>
            <button
              onClick={() => {
                setSuccessOrderNumber(null);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-[var(--kkgs-pine)] text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        ) : basket.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2">
            <ShoppingBag className="h-12 w-12 text-[var(--line-strong)]" />
            <p className="text-sm font-semibold text-[var(--text-strong)]">Your basket is empty</p>
            <p className="text-xs text-[var(--text-muted)]">Add grocery items from the store catalog to order.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {/* Items list */}
            <div className="space-y-2.5">
              {basket.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[var(--paper)] border border-[var(--line)] text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <h4 className="font-semibold text-[var(--text-strong)] truncate">{item.product.name}</h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {item.product.retailPriceFormatted} / {item.product.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, -1)}
                      className="h-7 w-7 rounded-lg border border-[var(--line)] bg-[var(--card)] flex items-center justify-center text-[var(--text-strong)]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center font-bold text-xs">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, 1)}
                      className="h-7 w-7 rounded-lg border border-[var(--line)] bg-[var(--card)] flex items-center justify-center text-[var(--text-strong)]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery type & address */}
            <div className="pt-2 border-t border-[var(--line)] space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryType("HOME_DELIVERY")}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    deliveryType === "HOME_DELIVERY"
                      ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                      : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-muted)]"
                  }`}
                >
                  {getCustomerString("orderTypeDelivery", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType("STORE_PICKUP")}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    deliveryType === "STORE_PICKUP"
                      ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                      : "bg-[var(--paper)] border-[var(--line)] text-[var(--text-muted)]"
                  }`}
                >
                  {getCustomerString("orderTypePickup", lang)}
                </button>
              </div>

              {deliveryType === "HOME_DELIVERY" && (
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                    {getCustomerString("deliveryAddressLabel", lang)}
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. House 4, Street 2, Ward 3"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                  {getCustomerString("deliverySlotLabel", lang)}
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                >
                  <option value="Morning (9:00 AM - 12:00 PM)">{getCustomerString("slotMorning", lang)}</option>
                  <option value="Afternoon (1:00 PM - 5:00 PM)">{getCustomerString("slotAfternoon", lang)}</option>
                  <option value="Evening (6:00 PM - 9:00 PM)">{getCustomerString("slotEvening", lang)}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-strong)] mb-1">
                  {getCustomerString("orderNotesLabel", lang)}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. fine wheat flour, fresh eggs"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer Totals & Checkout */}
        {!successOrderNumber && basket.length > 0 && (
          <div className="border-t border-[var(--line)] pt-4 mt-auto space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>{getCustomerString("orderSubtotal", lang)}</span>
                <span>{formatPkr(subtotalPaisa)}</span>
              </div>
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>{getCustomerString("orderDeliveryFee", lang)}</span>
                <span>{deliveryFeePaisa === 0 ? "FREE" : formatPkr(deliveryFeePaisa)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[var(--text-strong)] pt-1 border-t border-[var(--line)]">
                <span>{getCustomerString("orderTotal", lang)}</span>
                <span className="text-[var(--kkgs-pine)]">{formatPkr(totalPaisa)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={isPlacing}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white font-semibold text-xs shadow-sm transition active:scale-[0.98]"
            >
              <span>{isPlacing ? getCustomerString("loading", lang) : getCustomerString("placeOrderSubmitBtn", lang)}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
