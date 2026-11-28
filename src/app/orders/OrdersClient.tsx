"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  User,
  AlertCircle,
  ChevronRight,
  Filter,
} from "lucide-react";
import { updateOrderStatusAction } from "@/app/actions/orders";
import { OrderStatus } from "@/generated/prisma/enums";

export function OrdersClient({
  orders,
}: {
  orders: Array<{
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
    items: Array<{
      name: string;
      urduName: string | null;
      qty: number;
      unit: string;
      priceFormatted: string;
    }>;
    createdAt: string;
  }>;
}) {
  const [isPending, startTransition] = useTransition();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "ALL">("ALL");

  const handleAdvanceStatus = (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus = OrderStatus.CONFIRMED;
    if (currentStatus === OrderStatus.PENDING) nextStatus = OrderStatus.CONFIRMED;
    else if (currentStatus === OrderStatus.CONFIRMED) nextStatus = OrderStatus.PACKING;
    else if (currentStatus === OrderStatus.PACKING) nextStatus = OrderStatus.OUT_FOR_DELIVERY;
    else if (currentStatus === OrderStatus.OUT_FOR_DELIVERY) nextStatus = OrderStatus.DELIVERED;

    startTransition(async () => {
      try {
        await updateOrderStatusAction({ orderId, status: nextStatus });
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : "اسٹیٹس تبدیل کرنے میں خرابی");
      }
    });
  };

  const filteredOrders =
    selectedStatus === "ALL"
      ? orders
      : orders.filter((o) => o.status === selectedStatus);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return { label: "نیا آرڈر (Pending)", color: "bg-amber-500/10 text-amber-600" };
      case OrderStatus.CONFIRMED:
        return { label: "تصدیق شدہ (Confirmed)", color: "bg-blue-500/10 text-blue-600" };
      case OrderStatus.PACKING:
        return { label: "پیکنگ جاری ہے (Packing)", color: "bg-purple-500/10 text-purple-600" };
      case OrderStatus.OUT_FOR_DELIVERY:
        return { label: "روانہ (Out for Delivery)", color: "bg-orange-500/10 text-orange-600" };
      case OrderStatus.DELIVERED:
        return { label: "موصول ہو گیا (Delivered)", color: "bg-emerald-500/10 text-emerald-600" };
      default:
        return { label: status, color: "bg-muted text-muted-foreground" };
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            آن لائن آرڈرز کانبان (Orders Kanban)
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            ہوم ڈلیوری اور پک اپ آرڈرز کی پیکنگ، ترسیل اور کھاتے میں اندراج
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedStatus("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedStatus === "ALL"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-card border border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            تمام ({orders.length})
          </button>
          <button
            onClick={() => setSelectedStatus(OrderStatus.PENDING)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedStatus === OrderStatus.PENDING
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-card border border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            نئے ({orders.filter((o) => o.status === OrderStatus.PENDING).length})
          </button>
          <button
            onClick={() => setSelectedStatus(OrderStatus.PACKING)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedStatus === OrderStatus.PACKING
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-card border border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            پیکنگ ({orders.filter((o) => o.status === OrderStatus.PACKING).length})
          </button>
          <button
            onClick={() => setSelectedStatus(OrderStatus.OUT_FOR_DELIVERY)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedStatus === OrderStatus.OUT_FOR_DELIVERY
                ? "bg-orange-600 text-white shadow-xs"
                : "bg-card border border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            روانہ ({orders.filter((o) => o.status === OrderStatus.OUT_FOR_DELIVERY).length})
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredOrders.length === 0 ? (
          <div className="col-span-2 p-12 text-center rounded-3xl border border-dashed border-border text-xs text-muted-foreground bg-card">
            کوئی آرڈر اس کیٹیگری میں نہیں ہے۔
          </div>
        ) : (
          filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status);

            return (
              <div
                key={order.id}
                className="p-5 rounded-3xl border border-border bg-card shadow-xs space-y-4 hover:border-primary/40 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        #{order.orderNumber}
                      </span>
                      <h3 className="font-bold text-base text-foreground">{order.customerName}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.color}`}>
                        {badge.label}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground font-mono mt-0.5" dir="ltr">
                      {order.customerPhone}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-black text-lg text-emerald-600 dark:text-emerald-400">
                      {order.totalFormatted}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">
                      {order.deliveryType === "HOME_DELIVERY" ? "ہوم ڈلیوری" : "دکان سے وصولی"}
                    </span>
                  </div>
                </div>

                {order.deliveryAddress && (
                  <div className="p-2.5 rounded-xl bg-muted/30 border border-border text-xs flex items-center gap-2 text-muted-foreground">
                    <Truck className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{order.deliveryAddress}</span>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1 pt-2 border-t border-border/60">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span>
                        {item.urduName || item.name} ({item.qty} {item.unit})
                      </span>
                      <span className="font-mono text-muted-foreground">{item.priceFormatted}</span>
                    </div>
                  ))}
                </div>

                {/* Action button */}
                {order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.CANCELLED && (
                  <div className="pt-2 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      طریقہ: <strong className="text-foreground">{order.paymentMethod}</strong>
                    </span>

                    <button
                      onClick={() => handleAdvanceStatus(order.id, order.status)}
                      disabled={isPending}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition shadow-xs cursor-pointer"
                    >
                      <span>
                        {order.status === OrderStatus.PENDING
                          ? "آرڈر کنفرم کریں"
                          : order.status === OrderStatus.CONFIRMED
                            ? "پیکنگ شروع کریں"
                            : order.status === OrderStatus.PACKING
                              ? "روانہ کریں"
                              : "ڈلیور ہو گیا"}
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
