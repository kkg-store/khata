"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Plus,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  X,
  MapPin,
  Calendar,
} from "lucide-react";
import type { CustomerOrdersData, CustomerOrder } from "../types";
import { getCustomerString } from "../translations";
import { placeCustomerOrderAction, reportOrderProblemAction } from "../server/actions";
import { CustomerEmptyState } from "../components/CustomerEmptyState";

interface CustomerOrdersViewProps {
  data: CustomerOrdersData;
  lang?: "en" | "ur";
}

export function CustomerOrdersView({ data, lang = "en" }: CustomerOrdersViewProps) {
  const isUrdu = lang === "ur";
  const [tab, setTab] = useState<"ACTIVE" | "PAST">("ACTIVE");

  // New Order Modal
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [orderType, setOrderType] = useState<"HOME_DELIVERY" | "STORE_PICKUP">("HOME_DELIVERY");
  const [address, setAddress] = useState("");
  const [slot, setSlot] = useState("Evening (6:00 PM - 9:00 PM)");
  const [orderNotes, setOrderNotes] = useState("");
  const [manualItems, setManualItems] = useState<Array<{ name: string; quantity: string }>>([
    { name: "", quantity: "1" },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Problem report modal
  const [problemOrderId, setProblemOrderId] = useState<string | null>(null);
  const [problemNote, setProblemNote] = useState("");
  const [isReporting, setIsReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const activeList = data.activeOrders;
  const pastList = data.pastOrders;
  const currentList = tab === "ACTIVE" ? activeList : pastList;

  const handleAddManualItem = () => {
    setManualItems([...manualItems, { name: "", quantity: "1" }]);
  };

  const handleManualItemChange = (index: number, field: "name" | "quantity", val: string) => {
    const updated = [...manualItems];
    updated[index][field] = val;
    setManualItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    if (manualItems.length <= 1) return;
    setManualItems(manualItems.filter((_, i) => i !== index));
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = manualItems.filter((it) => it.name.trim().length > 0);
    if (validItems.length === 0) return;

    try {
      setIsSubmitting(true);
      await placeCustomerOrderAction({
        deliveryType: orderType,
        deliveryAddress: address,
        deliverySlot: slot,
        notes: orderNotes,
        items: validItems.map((it) => ({
          name: it.name.trim(),
          quantityMilli: Math.max(1, parseInt(it.quantity) || 1) * 1000,
          unit: "PIECE",
          unitPricePaisa: 0,
        })),
      });
      setIsNewOrderOpen(false);
      setManualItems([{ name: "", quantity: "1" }]);
      setOrderNotes("");
    } catch {
      // Ignored
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReportProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemOrderId || !problemNote.trim()) return;

    try {
      setIsReporting(true);
      await reportOrderProblemAction({
        orderId: problemOrderId,
        note: problemNote.trim(),
      });
      setReportSuccess(true);
      setTimeout(() => {
        setReportSuccess(false);
        setProblemOrderId(null);
        setProblemNote("");
      }, 2500);
    } catch {
      // Ignored
    } finally {
      setIsReporting(false);
    }
  };

  const getStatusStepIndex = (status: CustomerOrder["status"]) => {
    switch (status) {
      case "PENDING":
        return 0;
      case "CONFIRMED":
      case "PACKING":
        return 1;
      case "OUT_FOR_DELIVERY":
        return 2;
      case "DELIVERED":
        return 3;
      default:
        return 0;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
              {getCustomerString("ordersTitle", lang)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {getCustomerString("ordersSubtitle", lang)}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/me/shop"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--accent-soft)] hover:bg-[var(--accent-soft)]/80 text-[var(--kkgs-pine)] text-xs font-semibold border border-[var(--line)] transition"
          >
            <span>{getCustomerString("catalogTitle", lang)}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            onClick={() => setIsNewOrderOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs transition active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span>{getCustomerString("newOrderBtn", lang)}</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-[var(--line)] pb-2 text-xs font-semibold">
        <button
          onClick={() => setTab("ACTIVE")}
          className={`pb-2 px-3 border-b-2 transition ${
            tab === "ACTIVE"
              ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          {getCustomerString("tabActive", lang)} ({activeList.length})
        </button>
        <button
          onClick={() => setTab("PAST")}
          className={`pb-2 px-3 border-b-2 transition ${
            tab === "PAST"
              ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] font-bold"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-strong)]"
          }`}
        >
          {getCustomerString("tabPast", lang)} ({pastList.length})
        </button>
      </div>

      {/* Orders List */}
      {currentList.length === 0 ? (
        <CustomerEmptyState
          titleKey="emptyOrdersTitle"
          descKey="emptyOrdersDesc"
          spriteName="sack_rice"
          actionLabel={getCustomerString("newOrderBtn", lang)}
          onAction={() => setIsNewOrderOpen(true)}
          lang={lang}
        />
      ) : (
        <div className="space-y-4">
          {currentList.map((order) => {
            const stepIdx = getStatusStepIndex(order.status);
            const isDelivered = order.status === "DELIVERED";
            const isCancelled = order.status === "CANCELLED";

            return (
              <div
                key={order.id}
                className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 shadow-xs space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--line)] pb-3 text-xs">
                  <div>
                    <span className="font-mono font-bold text-sm text-[var(--text-strong)]">
                      {order.orderNumber}
                    </span>
                    <span className="text-[var(--text-muted)] ms-2">• {order.createdAt}</span>
                    <span className="text-[var(--text-muted)] ms-2">
                      • {order.deliveryType === "HOME_DELIVERY" ? getCustomerString("orderTypeDelivery", lang) : getCustomerString("orderTypePickup", lang)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-[var(--kkgs-pine)]">
                      {order.totalFormatted}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isDelivered
                          ? "bg-[var(--success-bg)] text-[var(--success)]"
                          : isCancelled
                          ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                          : "bg-[var(--accent-soft)] text-[var(--kkgs-pine)]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Status Stepper */}
                {!isCancelled && (
                  <div className="py-2">
                    <div className="grid grid-cols-4 gap-2 text-center text-[10px] sm:text-xs">
                      {[
                        { label: getCustomerString("stepReceived", lang), icon: Clock },
                        { label: getCustomerString("stepPacking", lang), icon: Package },
                        { label: getCustomerString("stepOutForDelivery", lang), icon: Truck },
                        { label: getCustomerString("stepDelivered", lang), icon: CheckCircle2 },
                      ].map((s, idx) => {
                        const Icon = s.icon;
                        const isDone = stepIdx >= idx;
                        const isCurrent = stepIdx === idx;

                        return (
                          <div
                            key={s.label}
                            className={`p-2 rounded-xl flex flex-col items-center gap-1 transition ${
                              isCurrent
                                ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] font-bold border border-[var(--kkgs-pine)]/30"
                                : isDone
                                ? "text-[var(--success)] font-semibold"
                                : "text-[var(--text-muted)] opacity-60"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span className="truncate w-full">{s.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Order Items List */}
                <div className="bg-[var(--paper)] p-4 rounded-2xl border border-[var(--line)] text-xs space-y-2">
                  <span className="font-semibold text-[var(--text-muted)] text-[11px] block">Items in order:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {order.items.map((it) => (
                      <div key={it.id} className="flex justify-between items-center bg-[var(--card)] px-3 py-2 rounded-xl border border-[var(--line)]">
                        <span className="text-[var(--text-strong)] truncate">
                          {isUrdu && it.urduName ? it.urduName : it.name}
                        </span>
                        <span className="text-[var(--text-muted)] font-mono text-[11px] shrink-0 ms-2">
                          x{Math.max(1, Math.round(it.quantityMilli / 1000))}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.notes && (
                    <p className="text-[11px] text-[var(--text-muted)] pt-1 italic">
                      Note: {order.notes}
                    </p>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                    {order.deliverySlot && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {order.deliverySlot}
                      </span>
                    )}
                    {order.deliveryAddress && (
                      <span className="hidden sm:flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {order.deliveryAddress}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setProblemOrderId(order.id)}
                      className="px-3 py-1.5 rounded-xl border border-[var(--line)] text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-bg)] font-semibold transition"
                    >
                      {getCustomerString("reportProblemBtn", lang)}
                    </button>

                    <Link
                      href="/me/shop"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] hover:bg-[var(--muted-bg)] text-[var(--text-strong)] font-semibold transition"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{getCustomerString("repeatOrderBtn", lang)}</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Order Builder Modal */}
      {isNewOrderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 mb-4">
              <h3 className="font-display font-bold text-lg text-[var(--text-strong)]">
                {getCustomerString("orderModalTitle", lang)}
              </h3>
              <button
                onClick={() => setIsNewOrderOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="overflow-y-auto flex-1 space-y-4 text-xs pr-1">
              {/* Type Switcher */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOrderType("HOME_DELIVERY")}
                  className={`flex-1 py-2 px-3 rounded-xl border font-semibold transition ${
                    orderType === "HOME_DELIVERY"
                      ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                      : "bg-[var(--paper)] text-[var(--text-muted)] border-[var(--line)]"
                  }`}
                >
                  {getCustomerString("orderTypeDelivery", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("STORE_PICKUP")}
                  className={`flex-1 py-2 px-3 rounded-xl border font-semibold transition ${
                    orderType === "STORE_PICKUP"
                      ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                      : "bg-[var(--paper)] text-[var(--text-muted)] border-[var(--line)]"
                  }`}
                >
                  {getCustomerString("orderTypePickup", lang)}
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <label className="block font-semibold text-[var(--text-strong)]">
                  Grocery Items Needed
                </label>
                {manualItems.map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      placeholder={getCustomerString("itemNamePlaceholder", lang)}
                      value={it.name}
                      onChange={(e) => handleManualItemChange(idx, "name", e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder={getCustomerString("itemQtyPlaceholder", lang)}
                      value={it.quantity}
                      onChange={(e) => handleManualItemChange(idx, "quantity", e.target.value)}
                      className="w-16 px-2 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-center font-bold"
                    />
                    {manualItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-2 text-[var(--text-muted)] hover:text-[var(--danger)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddManualItem}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--kkgs-pine)] pt-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{getCustomerString("addManualItemBtn", lang)}</span>
                </button>
              </div>

              {orderType === "HOME_DELIVERY" && (
                <div>
                  <label className="block font-semibold text-[var(--text-strong)] mb-1">
                    {getCustomerString("deliveryAddressLabel", lang)}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mohallah Eidgah, House # 12"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-[var(--text-strong)] mb-1">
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
                <label className="block font-semibold text-[var(--text-strong)] mb-1">
                  {getCustomerString("orderNotesLabel", lang)}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fresh bread, call before arriving"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
                />
              </div>

              <div className="pt-3 border-t border-[var(--line)] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewOrderOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  {getCustomerString("cancel", lang)}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[var(--kkgs-pine)] text-white font-semibold shadow-xs"
                >
                  {isSubmitting ? getCustomerString("loading", lang) : getCustomerString("placeOrderSubmitBtn", lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Problem Modal */}
      {problemOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-in zoom-in-95 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2 text-[var(--danger)]">
                <AlertTriangle className="h-4 w-4" />
                <h3 className="font-bold text-sm text-[var(--text-strong)]">
                  {getCustomerString("reportProblemBtn", lang)}
                </h3>
              </div>
              <button
                onClick={() => setProblemOrderId(null)}
                className="p-1 rounded-lg hover:bg-[var(--muted-bg)] text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleReportProblem} className="space-y-3">
              <label className="block text-[11px] font-semibold text-[var(--text-strong)]">
                Describe the problem with this order:
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g. 1 packet of sugar was missing..."
                value={problemNote}
                onChange={(e) => setProblemNote(e.target.value)}
                className="w-full p-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)]"
              />

              {reportSuccess && (
                <p className="text-[var(--success)] font-semibold">Problem reported to storekeeper!</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProblemOrderId(null)}
                  className="px-3 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  {getCustomerString("cancel", lang)}
                </button>
                <button
                  type="submit"
                  disabled={isReporting}
                  className="px-4 py-2 rounded-xl bg-[var(--danger)] text-white font-semibold"
                >
                  {isReporting ? getCustomerString("loading", lang) : getCustomerString("submit", lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
