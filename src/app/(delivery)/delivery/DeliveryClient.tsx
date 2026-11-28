"use client";

import { useState, useTransition } from "react";
import {
  Truck,
  Phone,
  MapPin,
  CheckCircle2,
  DollarSign,
  Package,
} from "lucide-react";
import { updateOrderStatusAction } from "@/app/actions/orders";
import { OrderStatus } from "@/generated/prisma/enums";

export function DeliveryClient({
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
    totalFormatted: string;
    items: Array<{
      name: string;
      qty: number;
      unit: string;
      priceFormatted: string;
    }>;
    createdAt: string;
  }>;
}) {
  const [isPending, startTransition] = useTransition();

  const handleCompleteDelivery = (orderId: string) => {
    startTransition(async () => {
      try {
        await updateOrderStatusAction({
          orderId,
          status: OrderStatus.DELIVERED,
        });
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : "ڈلیوری مکمل کرنے میں خرابی");
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" />
          ڈلیوری رائڈر پورٹل (Delivery Portal)
        </h1>
        <p className="text-xs text-muted-foreground">
          روانہ کردہ ہوم ڈلیوری آرڈرز، کیش وصولی اور پتہ
        </p>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="p-12 text-center rounded-3xl border border-dashed border-border text-xs text-muted-foreground bg-card">
            اس وقت آپ کے لیے کوئی فعال ڈلیوری آرڈر نہیں ہے۔
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-3xl border border-border bg-card shadow-sm space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    #{order.orderNumber}
                  </span>
                  <h3 className="font-bold text-base text-foreground mt-0.5">
                    {order.customerName}
                  </h3>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-muted-foreground block">وصول طلب رقم</span>
                  <span className="font-mono font-black text-xl text-emerald-600 dark:text-emerald-400">
                    {order.totalFormatted}
                  </span>
                </div>
              </div>

              {/* Address Box */}
              {order.deliveryAddress && (
                <div className="p-3 bg-muted/40 rounded-2xl border border-border flex items-start gap-2.5 text-xs">
                  <MapPin className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                  <span className="font-semibold">{order.deliveryAddress}</span>
                </div>
              )}

              {/* Items Summary */}
              <div className="p-3 bg-muted/20 rounded-2xl border border-border space-y-1 text-xs">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.name}</span>
                    <span className="font-mono font-bold">{item.qty} {item.unit}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <a
                  href={`tel:${order.customerPhone}`}
                  className="flex-1 min-h-12 flex items-center justify-center gap-2 rounded-2xl border border-border bg-card hover:bg-muted font-bold text-xs transition"
                >
                  <Phone className="h-4 w-4" />
                  کال کریں ({order.customerPhone})
                </a>

                <button
                  onClick={() => handleCompleteDelivery(order.id)}
                  disabled={isPending}
                  className="flex-1 min-h-12 flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-md cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isPending ? "محفوظ ہو رہا ہے..." : "ڈلیور ہو گیا (کیش ملا)"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
