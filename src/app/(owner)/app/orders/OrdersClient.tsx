"use client";

import React, { useState, useTransition, useMemo } from "react";
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  User,
  AlertCircle,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ArrowLeft,
  X,
  FileText,
  MapPin,
  Calendar,
  Layers,
  LayoutGrid,
  List as ListIcon,
  Check,
  ChevronRight,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Money } from "@/components/ui/Money";
import { StatusChip } from "@/components/ui/StatusChip";
import { Sheet } from "@/components/ui/Sheet";
import { Dialog } from "@/components/ui/Dialog";
import { PixelSprite } from "@/components/art/PixelSprite";
import { OrderStatus } from "@/generated/prisma/enums";
import { updateOrderStatusAction } from "@/app/actions/orders";

export interface OrderItemDto {
  name: string;
  urduName: string | null;
  qty: number;
  unit: string;
  priceFormatted: string;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryType: string;
  deliveryAddress: string | null;
  deliverySlot: string | null;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  subtotalFormatted: string;
  deliveryFeeFormatted: string;
  totalFormatted: string;
  totalPaisa: string;
  partyKhata: string | null;
  assignedRider: string | null;
  itemCount: number;
  items: OrderItemDto[];
  createdAt: string;
}

export interface OrdersClientProps {
  orders: OrderDto[];
  riders?: Array<{ id: string; name: string }>;
  lang?: "en" | "ur";
}

type ColumnKey = "NEW" | "PACKING" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";

interface ColumnDef {
  key: ColumnKey;
  labelEn: string;
  labelUr: string;
  statuses: OrderStatus[];
  color: string;
}

const COLUMNS: ColumnDef[] = [
  {
    key: "NEW",
    labelEn: "New Orders",
    labelUr: "نئے آرڈرز",
    statuses: [OrderStatus.PENDING, OrderStatus.CONFIRMED],
    color: "border-t-[var(--brass)] bg-[var(--brass-light)]/20",
  },
  {
    key: "PACKING",
    labelEn: "Packing",
    labelUr: "پیکنگ جاری",
    statuses: [OrderStatus.PACKING],
    color: "border-t-[var(--kkgs-pine)] bg-[var(--accent-soft)]/20",
  },
  {
    key: "OUT_FOR_DELIVERY",
    labelEn: "Out for Delivery",
    labelUr: "ترسیل کے لیے روانہ",
    statuses: [OrderStatus.OUT_FOR_DELIVERY],
    color: "border-t-[var(--kkgs-slate)] bg-[var(--info-bg)]/30",
  },
  {
    key: "DELIVERED",
    labelEn: "Delivered",
    labelUr: "موصول شدہ",
    statuses: [OrderStatus.DELIVERED],
    color: "border-t-[var(--success)] bg-[var(--success-bg)]/20",
  },
  {
    key: "CANCELLED",
    labelEn: "Cancelled",
    labelUr: "منسوخ شدہ",
    statuses: [OrderStatus.CANCELLED],
    color: "border-t-[var(--danger)] bg-[var(--danger-bg)]/20",
  },
];

export function OrdersClient({
  orders: initialOrders,
  riders = [],
  lang = "en",
}: OrdersClientProps) {
  const isUrdu = lang === "ur";
  const [orders, setOrders] = useState<OrderDto[]>(initialOrders);
  const [isPending, startTransition] = useTransition();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "DELIVERY" | "PICKUP">("ALL");
  const [viewMode, setViewMode] = useState<"BOARD" | "LIST">("BOARD");

  // Selected Order for Detail Sheet
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);
  const [selectedRiderId, setSelectedRiderId] = useState<string>("");

  // Feedback Message
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Time-ago helper
  const getTimeAgo = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return isUrdu ? "ابھی" : "Just now";
    if (diffMins < 60) return `${diffMins}${isUrdu ? " منٹ پہلے" : "m ago"}`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}${isUrdu ? " گھنٹے پہلے" : "h ago"}`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}${isUrdu ? " دن پہلے" : "d ago"}`;
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerPhone.includes(searchQuery);

      const matchesType =
        filterType === "ALL" ||
        (filterType === "DELIVERY" && o.deliveryType === "HOME_DELIVERY") ||
        (filterType === "PICKUP" && o.deliveryType === "STORE_PICKUP");

      return matchesSearch && matchesType;
    });
  }, [orders, searchQuery, filterType]);

  // Update Status
  const handleUpdateStatus = (orderId: string, nextStatus: OrderStatus) => {
    setFeedback(null);
    startTransition(async () => {
      try {
        await updateOrderStatusAction({
          orderId,
          status: nextStatus,
          assignedToUserId: selectedRiderId || undefined,
        });

        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: nextStatus,
                  assignedRider:
                    riders.find((r) => r.id === selectedRiderId)?.name || o.assignedRider,
                }
              : o
          )
        );

        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
        }

        setFeedback({
          type: "success",
          text: isUrdu
            ? `آرڈر کا اسٹیٹس تبدیل ہو گیا: ${nextStatus}`
            : `Order updated to ${nextStatus}`,
        });
      } catch (err: any) {
        setFeedback({
          type: "error",
          text: err.message || "Failed to update order",
        });
      }
    });
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto p-3 sm:p-6">
      {/* Top Header & Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[var(--line)] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-[var(--kkgs-pine)]" />
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--kkgs-pine)] font-bricolage">
              {isUrdu ? "آن لائن آرڈرز کانبان" : "Orders Kanban"}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--accent-soft)] text-[var(--kkgs-pine)]">
              {filteredOrders.length}
            </span>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "ہوم ڈلیوری اور پک اپ آرڈرز کی پیکنگ، ترسیل اور کھاتے میں اندراج"
              : "Manage packing, delivery assignments, and khata conversion."}
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--kkgs-stone)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? "آرڈر یا گاہک تلاش کریں..." : "Search orders..."}
              className="w-full ps-8 pe-3 py-1.5 text-xs bg-[var(--paper)] border border-[var(--line)] rounded-lg focus:outline-none focus:ring-1 focus:ring-[var(--kkgs-pine)]"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center bg-[var(--paper)] border border-[var(--line)] rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setFilterType("ALL")}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filterType === "ALL" ? "bg-white text-[var(--kkgs-pine)] shadow-xs font-bold" : "text-[var(--kkgs-slate)]"
              }`}
            >
              {isUrdu ? "تمام" : "All"}
            </button>
            <button
              onClick={() => setFilterType("DELIVERY")}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filterType === "DELIVERY" ? "bg-white text-[var(--kkgs-pine)] shadow-xs font-bold" : "text-[var(--kkgs-slate)]"
              }`}
            >
              {isUrdu ? "ڈلیوری" : "Delivery"}
            </button>
            <button
              onClick={() => setFilterType("PICKUP")}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filterType === "PICKUP" ? "bg-white text-[var(--kkgs-pine)] shadow-xs font-bold" : "text-[var(--kkgs-slate)]"
              }`}
            >
              {isUrdu ? "پک اپ" : "Pickup"}
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-[var(--paper)] border border-[var(--line)] rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setViewMode("BOARD")}
              className={`p-1.5 rounded-md ${viewMode === "BOARD" ? "bg-white text-[var(--kkgs-pine)] shadow-xs" : "text-[var(--kkgs-slate)]"}`}
              title="Board View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("LIST")}
              className={`p-1.5 rounded-md ${viewMode === "LIST" ? "bg-white text-[var(--kkgs-pine)] shadow-xs" : "text-[var(--kkgs-slate)]"}`}
              title="List View"
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-2.5 rounded-lg text-xs flex items-center justify-between border ${
            feedback.type === "success"
              ? "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]"
              : "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]"
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Kanban Board View */}
      {viewMode === "BOARD" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
          {COLUMNS.map((col) => {
            const colOrders = filteredOrders.filter((o) => col.statuses.includes(o.status));
            return (
              <div
                key={col.key}
                className="flex flex-col bg-white rounded-xl border border-[var(--line)] shadow-xs overflow-hidden min-h-[480px]"
              >
                {/* Column Header */}
                <div className={`p-3 border-b border-[var(--line)] border-t-4 ${col.color} flex items-center justify-between bg-[var(--paper)]`}>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-[var(--kkgs-pine)]">
                      {isUrdu ? col.labelUr : col.labelEn}
                    </span>
                    <span className="px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-white text-[var(--kkgs-slate)] border border-[var(--line)]">
                      {colOrders.length}
                    </span>
                  </div>
                </div>

                {/* Column Cards */}
                <div className="flex-1 p-2 space-y-2.5 overflow-y-auto max-h-[calc(100vh-280px)]">
                  {colOrders.length === 0 ? (
                    <div className="h-32 flex flex-col items-center justify-center text-center text-[var(--kkgs-stone)] p-3">
                      <p className="text-xs">
                        {isUrdu ? "کوئی آرڈر نہیں" : "No orders"}
                      </p>
                    </div>
                  ) : (
                    colOrders.map((order) => (
                      <div
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className="p-3 bg-[var(--paper)] hover:bg-white border border-[var(--line)] hover:border-[var(--kkgs-pine)] rounded-lg shadow-2xs hover:shadow-xs transition-all cursor-pointer space-y-2.5"
                      >
                        {/* Order Header: ID & Age Chip */}
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-bold text-[var(--kkgs-pine)]">
                            #{order.orderNumber}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[var(--kkgs-slate)] border border-[var(--line)]">
                            {getTimeAgo(order.createdAt)}
                          </span>
                        </div>

                        {/* Customer & Area */}
                        <div>
                          <h4 className="font-semibold text-xs text-[var(--kkgs-pine)] flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-[var(--kkgs-stone)] shrink-0" />
                            <span className="truncate">{order.customerName}</span>
                          </h4>
                          {order.deliveryAddress && (
                            <p className="text-[11px] text-[var(--kkgs-slate)] flex items-center gap-1 mt-0.5 truncate">
                              <MapPin className="h-3 w-3 text-[var(--kkgs-stone)] shrink-0" />
                              <span className="truncate">{order.deliveryAddress}</span>
                            </p>
                          )}
                        </div>

                        {/* Items count & Slot */}
                        <div className="flex items-center justify-between text-[11px] text-[var(--kkgs-slate)] pt-1 border-t border-[var(--line)]">
                          <span>
                            {order.itemCount} {isUrdu ? "اشیاء" : "items"}
                          </span>
                          {order.deliverySlot && (
                            <span className="text-[var(--brass-dark)] font-medium">
                              {order.deliverySlot}
                            </span>
                          )}
                        </div>

                        {/* Total & Accessible Step Advance */}
                        <div className="flex items-center justify-between pt-1">
                          <Money paisa={BigInt(order.totalPaisa)} className="text-xs font-bold text-[var(--kkgs-pine)]" />

                          {/* Quick Advance Button */}
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            {order.status === OrderStatus.PENDING && (
                              <button
                                onClick={() => handleUpdateStatus(order.id, OrderStatus.PACKING)}
                                disabled={isPending}
                                className="px-2 py-0.5 text-[10px] bg-[var(--kkgs-pine)] text-white rounded font-medium hover:bg-[var(--primary-hover)]"
                              >
                                {isUrdu ? "قبول" : "Accept"}
                              </button>
                            )}
                            {order.status === OrderStatus.CONFIRMED && (
                              <button
                                onClick={() => handleUpdateStatus(order.id, OrderStatus.PACKING)}
                                disabled={isPending}
                                className="px-2 py-0.5 text-[10px] bg-[var(--kkgs-pine)] text-white rounded font-medium hover:bg-[var(--primary-hover)]"
                              >
                                {isUrdu ? "پیکنگ" : "Pack"}
                              </button>
                            )}
                            {order.status === OrderStatus.PACKING && (
                              <button
                                onClick={() => handleUpdateStatus(order.id, OrderStatus.OUT_FOR_DELIVERY)}
                                disabled={isPending}
                                className="px-2 py-0.5 text-[10px] bg-[var(--kkgs-slate)] text-white rounded font-medium hover:bg-[var(--kkgs-pine)]"
                              >
                                {isUrdu ? "روانہ" : "Dispatch"}
                              </button>
                            )}
                            {order.status === OrderStatus.OUT_FOR_DELIVERY && (
                              <button
                                onClick={() => handleUpdateStatus(order.id, OrderStatus.DELIVERED)}
                                disabled={isPending}
                                className="px-2 py-0.5 text-[10px] bg-[var(--success)] text-white rounded font-medium hover:opacity-90"
                              >
                                {isUrdu ? "موصول" : "Delivered"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List Mode View */
        <div className="bg-white rounded-xl border border-[var(--line)] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-[var(--paper)] text-[var(--kkgs-slate)] border-b border-[var(--line)]">
                <tr>
                  <th className="p-3 text-start">{isUrdu ? "آرڈر نمبر" : "Order #"}</th>
                  <th className="p-3 text-start">{isUrdu ? "گاہک" : "Customer"}</th>
                  <th className="p-3 text-start">{isUrdu ? "پتہ / علاقہ" : "Address"}</th>
                  <th className="p-3 text-start">{isUrdu ? "اشیاء" : "Items"}</th>
                  <th className="p-3 text-start">{isUrdu ? "کل رقم" : "Total"}</th>
                  <th className="p-3 text-start">{isUrdu ? "اسٹیٹس" : "Status"}</th>
                  <th className="p-3 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-[var(--kkgs-stone)]">
                      {isUrdu ? "کوئی آرڈر نہیں ملا" : "No orders found"}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => setSelectedOrder(o)}
                      className="hover:bg-[var(--paper)] cursor-pointer"
                    >
                      <td className="p-3 font-mono font-bold text-[var(--kkgs-pine)]">
                        #{o.orderNumber}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-[var(--kkgs-pine)]">{o.customerName}</div>
                        <div className="text-[11px] text-[var(--kkgs-stone)]">{o.customerPhone}</div>
                      </td>
                      <td className="p-3 text-[var(--kkgs-slate)] max-w-xs truncate">
                        {o.deliveryAddress || (isUrdu ? "دکان سے پک اپ" : "Store Pickup")}
                      </td>
                      <td className="p-3 text-[var(--kkgs-slate)]">
                        {o.itemCount} {isUrdu ? "اشیاء" : "items"}
                      </td>
                      <td className="p-3 font-bold text-[var(--kkgs-pine)]">
                        <Money paisa={BigInt(o.totalPaisa)} />
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--paper)] border border-[var(--line)]">
                          {o.status}
                        </span>
                      </td>
                      <td className="p-3 text-end">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrder(o);
                          }}
                        >
                          {isUrdu ? "تفصیل" : "Detail"}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State when zero total orders */}
      {orders.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl border border-dashed border-[var(--line)] max-w-md mx-auto">
          <PixelSprite name="box" scale={3} />
          <h3 className="mt-3 text-base font-bold text-[var(--kkgs-pine)]">
            {isUrdu ? "ابھی تک کوئی آرڈر نہیں ملا" : "No orders yet"}
          </h3>
          <p className="text-xs text-[var(--kkgs-slate)] mt-1 max-w-xs">
            {isUrdu
              ? "اپنی آن لائن دکان کا لنک گاہکوں کے ساتھ شیئر کریں تاکہ وہ واٹس ایپ یا ویب سے آرڈر بھیج سکیں"
              : "Share your online shop link with customers so they can order online."}
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.origin + "/store");
              alert("Store link copied!");
            }}
            className="mt-4 flex items-center gap-1.5"
          >
            <Share2 className="h-4 w-4" />
            <span>{isUrdu ? "دکان کا لنک شیئر کریں" : "Share shop link"}</span>
          </Button>
        </div>
      )}

      {/* Order Detail Sheet */}
      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        {selectedOrder && (
          <div className="space-y-4 p-2 text-xs">
            <div className="mb-4 pb-2 border-b border-[var(--line)]">
              <h2 className="font-display text-lg font-bold text-[var(--kkgs-pine)]">
                {isUrdu ? `آرڈر تفصیل #${selectedOrder?.orderNumber}` : `Order #${selectedOrder?.orderNumber}`}
              </h2>
            </div>
            {/* Customer Details */}
            <div className="p-3 bg-[var(--paper)] rounded-lg border border-[var(--line)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[var(--kkgs-pine)]">
                  {selectedOrder.customerName}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-[var(--line)] font-medium">
                  {selectedOrder.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[var(--kkgs-slate)]">
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {selectedOrder.customerPhone}
                </span>
                {selectedOrder.partyKhata && (
                  <span className="text-[var(--kkgs-pine)] font-semibold">
                    {isUrdu ? "کھاتہ #" : "Khata #"}: {selectedOrder.partyKhata}
                  </span>
                )}
              </div>
              {selectedOrder.deliveryAddress && (
                <div className="text-[11px] text-[var(--kkgs-slate)] pt-1 border-t border-[var(--line)] flex items-start gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--kkgs-stone)]" />
                  <span>{selectedOrder.deliveryAddress}</span>
                </div>
              )}
            </div>

            {/* Items List */}
            <div className="space-y-2">
              <h4 className="font-semibold text-[var(--kkgs-pine)]">
                {isUrdu ? "سامان کی فہرست" : "Order Items"}
              </h4>
              <div className="border border-[var(--line)] rounded-lg divide-y divide-[var(--line)] bg-white">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-[var(--kkgs-pine)]">
                        {isUrdu && item.urduName ? item.urduName : item.name}
                      </div>
                      <div className="text-[11px] text-[var(--kkgs-stone)]">
                        {item.qty} {item.unit}
                      </div>
                    </div>
                    <div className="font-semibold text-[var(--kkgs-pine)]">
                      {item.priceFormatted}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="p-3 bg-[var(--paper)] rounded-lg border border-[var(--line)] space-y-1 text-xs">
              <div className="flex justify-between text-[var(--kkgs-slate)]">
                <span>{isUrdu ? "ذیلی کل:" : "Subtotal:"}</span>
                <span>{selectedOrder.subtotalFormatted}</span>
              </div>
              <div className="flex justify-between text-[var(--kkgs-slate)]">
                <span>{isUrdu ? "ڈلیوری چارج:" : "Delivery Fee:"}</span>
                <span>{selectedOrder.deliveryFeeFormatted}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[var(--kkgs-pine)] pt-1 border-t border-[var(--line)]">
                <span>{isUrdu ? "کل رقم:" : "Total Amount:"}</span>
                <span>{selectedOrder.totalFormatted}</span>
              </div>
            </div>

            {/* Rider Assignment */}
            {riders.length > 0 && selectedOrder.deliveryType === "HOME_DELIVERY" && (
              <div className="space-y-1 bg-[var(--paper)] p-3 rounded-lg border border-[var(--line)]">
                <label className="font-semibold text-[var(--kkgs-pine)] block">
                  {isUrdu ? "ڈلیوری رائیڈر منتخب کریں" : "Assign Delivery Rider"}
                </label>
                <select
                  value={selectedRiderId}
                  onChange={(e) => setSelectedRiderId(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-[var(--line)] rounded-lg"
                >
                  <option value="">-- {isUrdu ? "رائیڈر چنیں" : "Choose Rider"} --</option>
                  {riders.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions Stepper */}
            <div className="space-y-2 pt-2">
              <div className="grid grid-cols-2 gap-2">
                {selectedOrder.status === OrderStatus.PENDING && (
                  <Button
                    variant="primary"
                    onClick={() => handleUpdateStatus(selectedOrder.id, OrderStatus.PACKING)}
                    disabled={isPending}
                  >
                    {isUrdu ? "آرڈر قبول کریں" : "Accept Order"}
                  </Button>
                )}

                {selectedOrder.status === OrderStatus.PACKING && (
                  <Button
                    variant="primary"
                    onClick={() => handleUpdateStatus(selectedOrder.id, OrderStatus.OUT_FOR_DELIVERY)}
                    disabled={isPending}
                  >
                    {isUrdu ? "روانہ کریں" : "Mark Dispatched"}
                  </Button>
                )}

                {selectedOrder.status === OrderStatus.OUT_FOR_DELIVERY && (
                  <Button
                    variant="primary"
                    onClick={() => handleUpdateStatus(selectedOrder.id, OrderStatus.DELIVERED)}
                    disabled={isPending}
                  >
                    {isUrdu ? "موصول ہو گیا (کھاتہ اندراج)" : "Mark Delivered (Khata)"}
                  </Button>
                )}

                {selectedOrder.status !== OrderStatus.CANCELLED && selectedOrder.status !== OrderStatus.DELIVERED && (
                  <Button
                    variant="destructive"
                    onClick={() => handleUpdateStatus(selectedOrder.id, OrderStatus.CANCELLED)}
                    disabled={isPending}
                  >
                    {isUrdu ? "آرڈر منسوخ کریں" : "Cancel Order"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
