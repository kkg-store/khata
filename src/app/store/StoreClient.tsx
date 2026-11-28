"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Search,
  Truck,
  Store as StoreIcon,
  Phone,
  MapPin,
  X,
  CreditCard,
  Building,
} from "lucide-react";
import { createOrderAction } from "@/app/actions/orders";
import { DeliveryType, ItemUnit, PaymentMethod } from "@/generated/prisma/enums";

interface CartProduct {
  id: string;
  name: string;
  urduName: string | null;
  unit: ItemUnit;
  priceFormatted: string;
  pricePkr: string;
  quantityMilli: number;
}

export function StoreClient({
  catalog,
}: {
  catalog: {
    shop: {
      id: string;
      name: string;
      fullName: string;
      phone: string;
      tagline: string;
    };
    categories: Array<{ id: string; name: string; urduName: string | null; slug: string }>;
    products: Array<{
      id: string;
      name: string;
      urduName: string | null;
      unit: ItemUnit;
      priceFormatted: string;
      pricePkr: string;
      categoryName: string;
      categoryUrdu: string;
    }>;
  };
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartProduct[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Checkout form state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(DeliveryType.HOME_DELIVERY);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [orderSuccess, setOrderSuccess] = useState<{
    orderNumber: string;
    totalFormatted: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter products
  const filteredProducts = catalog.products.filter((p) => {
    const matchesCat =
      selectedCategory === "ALL" ||
      catalog.categories.find((c) => c.slug === selectedCategory)?.name === p.categoryName;
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.urduName && p.urduName.includes(search));
    return matchesCat && matchesSearch;
  });

  const addToCart = (product: (typeof catalog.products)[0]) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantityMilli: item.quantityMilli + 1000 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          urduName: product.urduName,
          unit: product.unit,
          priceFormatted: product.priceFormatted,
          pricePkr: product.pricePkr,
          quantityMilli: 1000,
        },
      ];
    });
  };

  const updateQty = (id: string, deltaMilli: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantityMilli + deltaMilli;
            return newQty > 0 ? { ...item, quantityMilli: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartProduct => item !== null)
    );
  };

  const cartSubtotal = cart.reduce((sum, item) => {
    const rate = parseFloat(item.pricePkr) || 0;
    return sum + (item.quantityMilli / 1000) * rate;
  }, 0);

  const deliveryFee = deliveryType === DeliveryType.HOME_DELIVERY ? 100 : 0;
  const cartTotal = cartSubtotal + deliveryFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || cart.length === 0) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        const res = await createOrderAction({
          customerName,
          customerPhone,
          deliveryType,
          deliveryAddress: deliveryType === DeliveryType.HOME_DELIVERY ? deliveryAddress : undefined,
          paymentMethod,
          items: cart.map((item) => ({
            productId: item.id,
            name: item.name,
            urduName: item.urduName,
            quantityMilli: item.quantityMilli,
            unit: item.unit,
            unitPricePkr: item.pricePkr,
          })),
        });

        setOrderSuccess({
          orderNumber: res.orderNumber,
          totalFormatted: res.totalFormatted,
        });
        setCart([]);
        setShowCart(false);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "آرڈر بھیجنے میں خرابی");
      }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Store Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white shadow-lg space-y-2 relative overflow-hidden">
        <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-wider">
          <StoreIcon className="h-4 w-4" />
          <span>آن لائن کریانہ اسٹور • ہوم ڈلیوری</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black">{catalog.shop.fullName}</h1>
        <p className="text-xs sm:text-sm text-emerald-100/90">{catalog.shop.tagline}</p>
        <p className="text-xs text-emerald-200 font-mono pt-1" dir="ltr">
          فون / واٹس ایپ: {catalog.shop.phone}
        </p>
      </div>

      {orderSuccess && (
        <div className="p-5 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 space-y-2">
          <div className="flex items-center gap-2 font-bold text-base">
            <CheckCircle2 className="h-6 w-6" />
            <span>آپ کا آرڈر کامیابی سے موصول ہو گیا ہے!</span>
          </div>
          <p className="text-xs text-muted-foreground">
            آرڈر نمبر: <strong className="font-mono text-foreground">{orderSuccess.orderNumber}</strong> • کل رقم:{" "}
            <strong className="text-foreground">{orderSuccess.totalFormatted}</strong>
          </p>
          <p className="text-xs text-muted-foreground">
            دکاندار جلد سامان پیک کر کے ڈلیوری کے لیے روانہ کریں گے۔ شکریہ!
          </p>
        </div>
      )}

      {/* Search and Category Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-muted-foreground absolute right-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="اشیاء تلاش کریں (مثلاً آٹا، چینی، چاول، گھی)..."
            className="w-full h-11 pr-10 pl-4 rounded-2xl border border-border bg-card text-xs shadow-xs"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              selectedCategory === "ALL"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-card border border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            تمام اشیاء (All Items)
          </button>
          {catalog.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border hover:bg-muted text-muted-foreground"
              }`}
            >
              {cat.urduName || cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {filteredProducts.map((p) => {
          const inCart = cart.find((i) => i.id === p.id);

          return (
            <div
              key={p.id}
              className="p-4 rounded-3xl border border-border bg-card shadow-xs flex flex-col justify-between hover:border-primary/40 transition"
            >
              <div>
                <span className="text-[10px] text-muted-foreground block">{p.categoryUrdu}</span>
                <h3 className="font-bold text-sm text-foreground mt-0.5">{p.urduName || p.name}</h3>
                <p className="text-[11px] text-muted-foreground">{p.name}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                <div>
                  <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono block">
                    {p.priceFormatted}
                  </span>
                  <span className="text-[10px] text-muted-foreground">فی {p.unit}</span>
                </div>

                {inCart ? (
                  <div className="flex items-center gap-1.5 bg-primary/10 rounded-xl p-1">
                    <button
                      onClick={() => updateQty(p.id, -1000)}
                      className="h-7 w-7 rounded-lg bg-card text-foreground flex items-center justify-center font-bold hover:bg-muted text-xs shadow-xs"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold px-1 font-mono">
                      {inCart.quantityMilli / 1000}
                    </span>
                    <button
                      onClick={() => updateQty(p.id, 1000)}
                      className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold hover:bg-primary/90 text-xs shadow-xs"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => addToCart(p)}
                    className="p-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition shadow-xs cursor-pointer"
                    title="کارٹ میں شامل کریں"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Bottom Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 max-w-xl mx-auto z-40">
          <div className="p-3.5 bg-slate-900 text-white rounded-3xl shadow-2xl flex items-center justify-between gap-4 border border-white/10 backdrop-blur-xs">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-emerald-500 text-slate-900 flex items-center justify-center font-black text-sm">
                {cart.length}
              </div>
              <div>
                <p className="text-xs text-slate-400">کل رقم:</p>
                <p className="font-mono font-black text-base text-emerald-400">
                  Rs {cartTotal.toLocaleString()}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowCart(true)}
              className="px-5 py-2.5 bg-emerald-500 text-slate-900 font-bold rounded-2xl hover:bg-emerald-400 transition text-xs shadow-md cursor-pointer flex items-center gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              آرڈر مکمل کریں (Checkout)
            </button>
          </div>
        </div>
      )}

      {/* Cart Drawer / Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto text-right">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-emerald-600" />
                آپ کا آرڈر (Checkout)
              </h3>
              <button
                onClick={() => setShowCart(false)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {/* Cart Items list */}
            <div className="divide-y divide-border/60 max-h-48 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold">{item.urduName || item.name}</span>
                    <span className="text-muted-foreground ms-2">
                      ({item.quantityMilli / 1000} {item.unit})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold">
                      Rs {((item.quantityMilli / 1000) * parseFloat(item.pricePkr)).toLocaleString()}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, -1000)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals Breakdown */}
            <div className="p-3 rounded-2xl bg-muted/40 border border-border space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">سامان کی قیمت:</span>
                <span className="font-mono font-bold">Rs {cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ڈلیوری فیس:</span>
                <span className="font-mono font-bold">Rs {deliveryFee}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-border font-bold text-sm text-foreground">
                <span>کل واجب الادا رقم:</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  Rs {cartTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Delivery Form */}
            <form onSubmit={handleCheckout} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">
                    گاہک کا نام (Name) *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="احمد علی"
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">
                    فون نمبر (Phone) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="03001234567"
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs font-mono font-bold"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryType(DeliveryType.HOME_DELIVERY)}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                    deliveryType === DeliveryType.HOME_DELIVERY
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  ہوم ڈلیوری (Home)
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType(DeliveryType.STORE_PICKUP)}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                    deliveryType === DeliveryType.STORE_PICKUP
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                >
                  <StoreIcon className="h-4 w-4" />
                  دکان سے وصولی (Pickup)
                </button>
              </div>

              {deliveryType === DeliveryType.HOME_DELIVERY && (
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">
                    گھر کا مکمل پتہ (Delivery Address) *
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="محلہ، گلی نمبر، مکان نمبر یا مشہور نشان..."
                    className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-muted-foreground block mb-1">
                  ادائیگی کا طریقہ (Payment Method)
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-background text-xs font-semibold"
                >
                  <option value={PaymentMethod.CASH}>کیش آن ڈلیوری (Cash on Delivery)</option>
                  <option value={PaymentMethod.CREDIT_ADJUSTMENT}>کھاتے میں درج کریں (Store Udhaar)</option>
                  <option value={PaymentMethod.EASYPAISA}>ایزی پیسہ (Easypaisa)</option>
                  <option value={PaymentMethod.JAZZCASH}>جاز کیش (JazzCash)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCart(false)}
                  className="px-4 py-2.5 rounded-xl border border-border text-xs font-bold"
                >
                  واپس
                </button>
                <button
                  type="submit"
                  disabled={isPending || cart.length === 0}
                  className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition shadow-sm"
                >
                  {isPending ? "آرڈر بھیج رہا ہے..." : "آرڈر کنفرم کریں (Place Order)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
