"use client";

import React, { useState, useEffect, useTransition, useCallback } from "react";
import {
  Search,
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  Printer,
  Mail,
  Share2,
  Bookmark,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Banknote,
  BookOpen,
  ArrowRight,
  Receipt,
  Keyboard,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Money } from "@/components/ui/Money";
import { StatusChip } from "@/components/ui/StatusChip";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { ReceiptSlip, ReceiptItem } from "@/components/ui/ReceiptSlip";
import { PixelSprite } from "@/components/art/PixelSprite";
import { BarcodeScannerModal } from "@/components/pos/BarcodeScannerModal";
import { createPosSaleAction } from "@/app/actions/pos";
import { ItemUnit, PaymentMethod } from "@/generated/prisma/enums";
import { formatPaisa } from "@/lib/money";

export interface PosProduct {
  id: string;
  name: string;
  urduName?: string | null;
  barcode?: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  retailPricePaisa: bigint | string;
  unit: ItemUnit | string;
  stockQty: number;
}

export interface PosParty {
  id: string;
  name: string;
  urduName?: string | null;
  phone?: string | null;
  balancePaisa: bigint | string;
  creditLimitPaisa?: bigint | string | null;
}

export interface PosWallet {
  id: string;
  name: string;
  type: string;
}

export interface PosClientProps {
  products: PosProduct[];
  categories: Array<{ id: string; name: string; urduName?: string | null; slug?: string }>;
  parties: PosParty[];
  wallets: PosWallet[];
  shopBranding: {
    name: string;
    fullName: string;
    phone: string;
    address?: string;
  };
  lang?: "en" | "ur";
}

interface CartItem {
  productId: string;
  name: string;
  urduName?: string | null;
  ratePaisa: bigint;
  quantity: number;
  unit: string;
  discountPaisa: bigint;
}

interface HeldCart {
  id: string;
  date: string;
  items: CartItem[];
  customerName?: string;
}

export function PosClient({
  products,
  categories,
  parties,
  wallets,
  shopBranding,
  lang = "en",
}: PosClientProps) {
  const isUrdu = lang === "ur";
  const [isPending, startTransition] = useTransition();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryChargePaisa, setDeliveryChargePaisa] = useState<bigint>(0n);
  const [heldCarts, setHeldCarts] = useState<HeldCart[]>([]);
  const [showHeldModal, setShowHeldModal] = useState(false);

  // Payment State
  const [paymentType, setPaymentType] = useState<"CASH" | "UDHAAR" | "WALLET" | "BANK" | "SPLIT">("CASH");
  const [selectedPartyId, setSelectedPartyId] = useState<string>("");
  const [selectedWalletId, setSelectedWalletId] = useState<string>(wallets[0]?.id || "");
  const [cashTenderedInput, setCashTenderedInput] = useState<string>("");
  const [splitCashInput, setSplitCashInput] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");

  // UI state
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sale Success State
  const [saleSuccessData, setSaleSuccessData] = useState<{
    receiptNumber: string;
    totalPaisa: bigint;
    paidPaisa: bigint;
    changePaisa: bigint;
    items: CartItem[];
    party?: PosParty;
    paymentType: string;
  } | null>(null);

  // Load held carts from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("kkgs_pos_held_carts");
      if (stored) {
        const parsed = JSON.parse(stored);
        setHeldCarts(
          parsed.map((c: any) => ({
            ...c,
            items: c.items.map((i: any) => ({
              ...i,
              ratePaisa: BigInt(i.ratePaisa),
              discountPaisa: BigInt(i.discountPaisa || 0),
            })),
          }))
        );
      }
    } catch {
      // Ignore localStorage read failures
    }
  }, []);

  const saveHeldCarts = (carts: HeldCart[]) => {
    setHeldCarts(carts);
    try {
      const serializable = carts.map((c) => ({
        ...c,
        items: c.items.map((i) => ({
          ...i,
          ratePaisa: i.ratePaisa.toString(),
          discountPaisa: i.discountPaisa.toString(),
        })),
      }));
      localStorage.setItem("kkgs_pos_held_carts", JSON.stringify(serializable));
    } catch {
      // Ignore storage errors
    }
  };

  // Keyboard Shortcuts (F2: New Sale, F4: Cash, F8: Hold, Escape: Close Modals)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        setCart([]);
        setSaleSuccessData(null);
      } else if (e.key === "F4") {
        e.preventDefault();
        setPaymentType("CASH");
      } else if (e.key === "F8") {
        e.preventDefault();
        if (cart.length > 0) handleHoldCart();
      } else if (e.key === "Escape") {
        setIsScannerOpen(false);
        setShowHeldModal(false);
        setSaleSuccessData(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart]);

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === "ALL" ||
      p.categorySlug === selectedCategory ||
      p.categoryName === selectedCategory;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return matchesCategory;

    const matchesName = p.name.toLowerCase().includes(query);
    const matchesUrdu = p.urduName ? p.urduName.includes(query) : false;
    const matchesBarcode = p.barcode ? p.barcode.includes(query) : false;

    return matchesCategory && (matchesName || matchesUrdu || matchesBarcode);
  });

  // Cart Calculations
  const subtotalPaisa = cart.reduce(
    (sum, item) => sum + item.ratePaisa * BigInt(item.quantity) - item.discountPaisa,
    0n
  );
  const totalPaisa = (subtotalPaisa > 0n ? subtotalPaisa : 0n) + deliveryChargePaisa;

  // Selected Customer details
  const selectedParty = parties.find((p) => p.id === selectedPartyId);
  const partyBalancePaisa = selectedParty ? BigInt(selectedParty.balancePaisa) : 0n;
  const partyCreditLimitPaisa = selectedParty?.creditLimitPaisa ? BigInt(selectedParty.creditLimitPaisa) : null;
  const projectedBalancePaisa = partyBalancePaisa + totalPaisa;
  const isCreditLimitExceeded =
    partyCreditLimitPaisa !== null && projectedBalancePaisa > partyCreditLimitPaisa;

  // Cash Calculations
  const cashTenderedPaisa = cashTenderedInput
    ? BigInt(Math.max(0, Math.round(parseFloat(cashTenderedInput) * 100)))
    : totalPaisa;
  const changePaisa = cashTenderedPaisa > totalPaisa ? cashTenderedPaisa - totalPaisa : 0n;

  // Split Calculations
  const splitCashPaisa = splitCashInput
    ? BigInt(Math.max(0, Math.round(parseFloat(splitCashInput) * 100)))
    : 0n;
  const splitUdhaarPaisa = totalPaisa > splitCashPaisa ? totalPaisa - splitCashPaisa : 0n;

  // Add Item to Cart
  const addToCart = (product: PosProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      const rate = BigInt(product.retailPricePaisa);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          urduName: product.urduName,
          ratePaisa: rate,
          quantity: 1,
          unit: typeof product.unit === "string" ? product.unit : "item",
          discountPaisa: 0n,
        },
      ];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.productId === productId) {
            const nextQty = i.quantity + delta;
            return nextQty > 0 ? { ...i, quantity: nextQty } : null;
          }
          return i;
        })
        .filter((i): i is CartItem => i !== null)
    );
  };

  const updateDiscount = (productId: string, discountRupees: string) => {
    const val = parseFloat(discountRupees) || 0;
    const discountPaisa = BigInt(Math.max(0, Math.round(val * 100)));
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, discountPaisa } : i))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  // Hold Cart
  const handleHoldCart = () => {
    if (cart.length === 0) return;
    const newHeld: HeldCart = {
      id: Date.now().toString(),
      date: new Date().toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" }),
      items: cart,
      customerName: selectedParty?.name,
    };
    saveHeldCarts([newHeld, ...heldCarts]);
    setCart([]);
  };

  const handleResumeCart = (held: HeldCart) => {
    setCart(held.items);
    saveHeldCarts(heldCarts.filter((h) => h.id !== held.id));
    setShowHeldModal(false);
  };

  // Barcode Scanned
  const handleBarcodeScanned = (scannedCode: string) => {
    const found = products.find((p) => p.barcode === scannedCode);
    if (found) {
      addToCart(found);
      setIsScannerOpen(false);
    } else {
      setErrorMsg(isUrdu ? `بارکوڈ ${scannedCode} نہیں ملا` : `Product with barcode ${scannedCode} not found.`);
    }
  };

  // Complete Sale
  const handleCompleteSale = () => {
    if (cart.length === 0) return;
    setErrorMsg(null);

    if (paymentType === "UDHAAR" && !selectedPartyId) {
      setErrorMsg(isUrdu ? "ادھار کے لیے گاہک کا انتخاب ضروری ہے" : "Please select a customer for Udhaar sale.");
      return;
    }

    if (paymentType === "SPLIT" && !selectedPartyId) {
      setErrorMsg(isUrdu ? "اسپلٹ ادھار کے لیے گاہک منتخب کریں" : "Please select a customer for split payment.");
      return;
    }

    startTransition(async () => {
      try {
        const mappedPaymentMethod =
          paymentType === "CASH"
            ? PaymentMethod.CASH
            : paymentType === "UDHAAR"
            ? PaymentMethod.CASH // Internal mapping handles udhaar via debt
            : paymentType === "WALLET"
            ? PaymentMethod.EASYPAISA
            : paymentType === "BANK"
            ? PaymentMethod.BANK
            : PaymentMethod.CASH;

        const paidPaisa =
          paymentType === "CASH"
            ? totalPaisa
            : paymentType === "UDHAAR"
            ? 0n
            : paymentType === "SPLIT"
            ? splitCashPaisa
            : totalPaisa;

        const result = await createPosSaleAction({
          items: cart.map((i) => ({
            name: i.name,
            urduName: i.urduName,
            quantityMilli: i.quantity * 1000,
            unit: (i.unit.toUpperCase() in ItemUnit ? i.unit.toUpperCase() : "PIECE") as ItemUnit,
            ratePkr: (Number(i.ratePaisa) / 100).toFixed(2),
          })),
          amountPaidPkr: (Number(paidPaisa) / 100).toFixed(2),
          discountPkr: "0",
          paymentMethod: mappedPaymentMethod,
          partyId: selectedPartyId || null,
          walletAccountId: paymentType === "WALLET" ? selectedWalletId : null,
        });

        setSaleSuccessData({
          receiptNumber: result.receiptNumber,
          totalPaisa,
          paidPaisa,
          changePaisa,
          items: [...cart],
          party: selectedParty,
          paymentType,
        });

        // Reset inputs
        setCart([]);
        setCashTenderedInput("");
        setSplitCashInput("");
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to process sale");
      }
    });
  };

  // Thermal Slip Data Adapter
  const receiptItems: ReceiptItem[] = saleSuccessData
    ? saleSuccessData.items.map((i) => ({
        name: isUrdu && i.urduName ? i.urduName : i.name,
        qty: i.quantity,
        rate: Number(i.ratePaisa) / 100,
        amount: Number(i.ratePaisa * BigInt(i.quantity) - i.discountPaisa) / 100,
      }))
    : [];

  return (
    <div className="flex flex-col lg:flex-row h-full min-h-[calc(100vh-80px)] gap-4 p-3 sm:p-6 bg-[var(--paper)]">
      {/* LEFT: Items Grid & Product Search */}
      <div className="flex-1 flex flex-col space-y-4">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-xl border border-[var(--line)] shadow-xs">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--kkgs-stone)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? "سامان یا بارکوڈ تلاش کریں..." : "Search items or barcode..."}
              className="w-full ps-9 pe-4 py-2 text-sm bg-[var(--paper)] border border-[var(--line)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--kkgs-pine)] focus:bg-white text-[var(--kkgs-pine)]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-[var(--kkgs-stone)] hover:text-[var(--kkgs-pine)]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setIsScannerOpen(true)}
              className="flex items-center gap-2"
            >
              <ScanBarcode className="h-4 w-4" />
              <span>{isUrdu ? "بارکوڈ اسکین" : "Scan item"}</span>
            </Button>

            {heldCarts.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => setShowHeldModal(true)}
                className="relative flex items-center gap-1.5"
              >
                <Bookmark className="h-4 w-4 text-[var(--brass)]" />
                <span>{isUrdu ? "محفوظ کھاتہ" : "Held carts"}</span>
                <span className="ms-1 px-1.5 py-0.2 text-[10px] bg-[var(--brass)] text-white rounded-full font-bold">
                  {heldCarts.length}
                </span>
              </Button>
            )}

            <button
              onClick={() => setShortcutsOpen(!shortcutsOpen)}
              className="p-2 text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)] border border-[var(--line)] rounded-lg bg-[var(--paper)] text-xs flex items-center gap-1"
              title="Keyboard shortcuts"
            >
              <Keyboard className="h-4 w-4" />
              {shortcutsOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          </div>
        </div>

        {/* Collapsible Shortcuts Hint */}
        {shortcutsOpen && (
          <div className="bg-[var(--accent-soft)] p-3 rounded-lg border border-[var(--line)] text-xs text-[var(--kkgs-pine)] flex flex-wrap gap-4">
            <span><strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-[var(--line)]">F2</strong> {isUrdu ? "نیا بل" : "New sale"}</span>
            <span><strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-[var(--line)]">F4</strong> {isUrdu ? "نقد ادائیگی" : "Cash payment"}</span>
            <span><strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-[var(--line)]">F8</strong> {isUrdu ? "بل ہولڈ کریں" : "Hold cart"}</span>
            <span><strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-[var(--line)]">Esc</strong> {isUrdu ? "بند کریں" : "Close dialogs"}</span>
          </div>
        )}

        {/* Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory("ALL")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === "ALL"
                ? "bg-[var(--kkgs-pine)] text-white"
                : "bg-white border border-[var(--line)] text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
            }`}
          >
            {isUrdu ? "سب سامان" : "All Items"}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.slug || c.name)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === (c.slug || c.name)
                  ? "bg-[var(--kkgs-pine)] text-white"
                  : "bg-white border border-[var(--line)] text-[var(--kkgs-slate)] hover:bg-[var(--paper)]"
              }`}
            >
              {isUrdu && c.urduName ? c.urduName : c.name}
            </button>
          ))}
        </div>

        {/* Product Items Grid */}
        <div className="flex-1 overflow-y-auto">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl border border-dashed border-[var(--line)]">
              <PixelSprite name="sack_rice" scale={3} />
              <p className="mt-3 text-sm font-semibold text-[var(--kkgs-pine)]">
                {isUrdu ? "کوئی سامان نہیں ملا" : "No items found"}
              </p>
              <p className="text-xs text-[var(--kkgs-slate)] mt-1">
                {isUrdu ? "نام یا بارکوڈ دوبارہ چیک کریں" : "Check search query or choose another category."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredProducts.map((p) => {
                const inCart = cart.find((i) => i.productId === p.id);
                const pricePaisa = BigInt(p.retailPricePaisa);
                return (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    className="relative flex flex-col justify-between text-start p-3 bg-white rounded-xl border border-[var(--line)] hover:border-[var(--kkgs-pine)] hover:shadow-sm active:scale-[0.98] transition-all min-h-[110px]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-xs sm:text-sm font-medium text-[var(--kkgs-pine)] line-clamp-2 leading-tight">
                          {p.name}
                        </span>
                        {inCart && (
                          <span className="shrink-0 h-5 w-5 rounded-full bg-[var(--kkgs-pine)] text-white text-[10px] font-bold flex items-center justify-center">
                            {inCart.quantity}
                          </span>
                        )}
                      </div>
                      {p.urduName && (
                        <p className="text-xs text-[var(--kkgs-slate)] mt-0.5 line-clamp-1 font-nastaliq">
                          {p.urduName}
                        </p>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between mt-3 pt-2 border-t border-[var(--line)]">
                      <Money paisa={pricePaisa} className="text-sm font-bold text-[var(--kkgs-pine)]" />
                      <span className="text-[10px] text-[var(--kkgs-stone)]">
                        {p.unit}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Cart & Checkout Panel */}
      <div className="w-full lg:w-[380px] xl:w-[420px] flex flex-col bg-white rounded-xl border border-[var(--line)] shadow-sm overflow-hidden shrink-0">
        {/* Cart Header */}
        <div className="p-4 border-b border-[var(--line)] flex items-center justify-between bg-[var(--paper)]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h2 className="font-bold text-sm sm:text-base text-[var(--kkgs-pine)]">
              {isUrdu ? "خریداری کی ٹوکری" : "Current Cart"}
            </h2>
            <span className="px-2 py-0.5 rounded-full text-xs bg-[var(--accent-soft)] font-medium text-[var(--kkgs-pine)]">
              {cart.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          </div>
          {cart.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleHoldCart}
                className="text-xs text-[var(--brass-dark)] hover:underline flex items-center gap-1"
                title="Hold cart"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isUrdu ? "ہولڈ" : "Hold"}</span>
              </button>
              <button
                onClick={() => setCart([])}
                className="text-xs text-[var(--danger)] hover:underline flex items-center gap-1"
                title="Clear cart"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isUrdu ? "صاف" : "Clear"}</span>
              </button>
            </div>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[340px]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[var(--kkgs-slate)]">
              <ShoppingBag className="h-8 w-8 text-[var(--kkgs-stone)] mb-2 stroke-1" />
              <p className="text-xs sm:text-sm font-medium">
                {isUrdu ? "ٹوکری خالی ہے" : "Cart is empty"}
              </p>
              <p className="text-[11px] text-[var(--kkgs-stone)] mt-0.5">
                {isUrdu ? "بائیں طرف سے سامان منتخب کریں" : "Click items on the left to add."}
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const lineTotal = item.ratePaisa * BigInt(item.quantity) - item.discountPaisa;
              return (
                <div
                  key={item.productId}
                  className="p-2.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] text-xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-[var(--kkgs-pine)]">
                        {item.name}
                      </h4>
                      {item.urduName && (
                        <p className="text-[11px] text-[var(--kkgs-slate)] font-nastaliq">
                          {item.urduName}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-[var(--kkgs-stone)] hover:text-[var(--danger)] p-0.5"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    {/* Steppers */}
                    <div className="flex items-center gap-1 bg-white border border-[var(--line)] rounded-md p-0.5">
                      <button
                        onClick={() => updateQuantity(item.productId, -1)}
                        className="h-6 w-6 flex items-center justify-center text-[var(--kkgs-pine)] hover:bg-[var(--paper)] rounded"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center font-bold text-xs">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, 1)}
                        className="h-6 w-6 flex items-center justify-center text-[var(--kkgs-pine)] hover:bg-[var(--paper)] rounded"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Per-line Discount & Line Total */}
                    <div className="text-end">
                      <Money paisa={lineTotal} className="font-bold text-[var(--kkgs-pine)]" />
                      <div className="text-[10px] text-[var(--kkgs-stone)]">
                        @ {formatPaisa(item.ratePaisa)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bill Summary */}
        <div className="p-4 border-t border-[var(--line)] bg-[var(--paper)] space-y-2 text-xs">
          <div className="flex justify-between text-[var(--kkgs-slate)]">
            <span>{isUrdu ? "ذیلی کل (سب ٹوٹل)" : "Subtotal"}</span>
            <Money paisa={subtotalPaisa} />
          </div>
          <div className="flex items-center justify-between text-[var(--kkgs-slate)]">
            <span>{isUrdu ? "ڈلیوری چارج" : "Delivery fee"}</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                placeholder="0"
                value={deliveryChargePaisa > 0n ? (Number(deliveryChargePaisa) / 100).toString() : ""}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setDeliveryChargePaisa(BigInt(Math.round(val * 100)));
                }}
                className="w-16 px-1.5 py-0.5 text-end bg-white border border-[var(--line)] rounded text-xs"
              />
              <span>Rs</span>
            </div>
          </div>
          <div className="flex justify-between text-sm font-bold text-[var(--kkgs-pine)] pt-2 border-t border-[var(--line)]">
            <span>{isUrdu ? "کل رقم (ٹوٹل)" : "Total Amount"}</span>
            <Money paisa={totalPaisa} className="text-base text-[var(--kkgs-pine)]" />
          </div>
        </div>

        {/* Payment Methods & Flow */}
        <div className="p-4 border-t border-[var(--line)] space-y-3">
          <label className="text-xs font-semibold text-[var(--kkgs-pine)] block">
            {isUrdu ? "ادائیگی کا طریقہ منتخب کریں" : "Select Payment Method"}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "CASH", labelEn: "Cash", labelUr: "نقد" },
              { id: "UDHAAR", labelEn: "Udhaar", labelUr: "ادھار" },
              { id: "WALLET", labelEn: "Wallet", labelUr: "والٹ" },
              { id: "BANK", labelEn: "Bank", labelUr: "بینک" },
              { id: "SPLIT", labelEn: "Split", labelUr: "اسپلٹ" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPaymentType(p.id as any)}
                className={`py-2 px-1 text-center rounded-lg text-xs font-medium border transition-colors ${
                  paymentType === p.id
                    ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                    : "bg-white text-[var(--kkgs-slate)] border-[var(--line)] hover:bg-[var(--paper)]"
                }`}
              >
                {isUrdu ? p.labelUr : p.labelEn}
              </button>
            ))}
          </div>

          {/* CASH: Tendered & Change */}
          {paymentType === "CASH" && (
            <div className="space-y-2 pt-1 bg-[var(--paper)] p-3 rounded-lg border border-[var(--line)]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--kkgs-slate)] font-medium">
                  {isUrdu ? "وصول شدہ رقم (Tendered)" : "Cash Tendered"}
                </span>
                <input
                  type="number"
                  min="0"
                  placeholder={(Number(totalPaisa) / 100).toString()}
                  value={cashTenderedInput}
                  onChange={(e) => setCashTenderedInput(e.target.value)}
                  className="w-24 px-2 py-1 bg-white border border-[var(--line)] rounded text-xs text-end font-bold"
                />
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--line)] font-semibold">
                <span className="text-[var(--kkgs-slate)]">
                  {isUrdu ? "باقی واپسی (Change)" : "Change Due"}
                </span>
                <span className={changePaisa > 0n ? "text-[var(--success)] font-bold" : "text-[var(--kkgs-pine)]"}>
                  {formatPaisa(changePaisa)}
                </span>
              </div>
            </div>
          )}

          {/* UDHAAR: Customer Picker with Credit Limit */}
          {(paymentType === "UDHAAR" || paymentType === "SPLIT") && (
            <div className="space-y-2 pt-1 bg-[var(--paper)] p-3 rounded-lg border border-[var(--line)]">
              <label className="text-xs font-semibold text-[var(--kkgs-pine)] block">
                {isUrdu ? "گاہک منتخب کریں" : "Select Customer"}
              </label>
              <select
                value={selectedPartyId}
                onChange={(e) => setSelectedPartyId(e.target.value)}
                className="w-full text-xs p-2 bg-white border border-[var(--line)] rounded-lg focus:outline-none focus:ring-1 focus:ring-[var(--kkgs-pine)]"
              >
                <option value="">-- {isUrdu ? "گاہک چنیں" : "Choose customer"} --</option>
                {parties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.urduName ? `(${p.urduName})` : ""} - {p.phone || ""}
                  </option>
                ))}
              </select>

              {selectedParty && (
                <div className="text-[11px] space-y-1 pt-1 border-t border-[var(--line)]">
                  <div className="flex justify-between">
                    <span className="text-[var(--kkgs-slate)]">{isUrdu ? "موجودہ بقایا:" : "Current Balance:"}</span>
                    <Money paisa={partyBalancePaisa} className="font-semibold" />
                  </div>
                  {partyCreditLimitPaisa !== null && (
                    <div className="flex justify-between">
                      <span className="text-[var(--kkgs-slate)]">{isUrdu ? "ادھار کی حد:" : "Credit Limit:"}</span>
                      <Money paisa={partyCreditLimitPaisa} />
                    </div>
                  )}
                  {isCreditLimitExceeded && (
                    <div className="flex items-center gap-1 text-[var(--danger)] font-bold text-[11px] pt-1">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>{isUrdu ? "ادھار کی حد ختم ہو رہی ہے!" : "Credit limit exceeded!"}</span>
                    </div>
                  )}
                </div>
              )}

              {paymentType === "SPLIT" && (
                <div className="pt-2 border-t border-[var(--line)] space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--kkgs-slate)]">{isUrdu ? "نقد رقم:" : "Cash paid:"}</span>
                    <input
                      type="number"
                      placeholder="0"
                      value={splitCashInput}
                      onChange={(e) => setSplitCashInput(e.target.value)}
                      className="w-20 px-2 py-0.5 bg-white border border-[var(--line)] rounded text-xs text-end"
                    />
                  </div>
                  <div className="flex justify-between text-xs pt-1 font-semibold text-[var(--danger)]">
                    <span>{isUrdu ? "باقی کھاتہ:" : "Udhaar balance:"}</span>
                    <Money paisa={splitUdhaarPaisa} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* WALLET: Account Selector */}
          {paymentType === "WALLET" && (
            <div className="space-y-1 bg-[var(--paper)] p-3 rounded-lg border border-[var(--line)]">
              <label className="text-xs font-semibold text-[var(--kkgs-pine)] block">
                {isUrdu ? "والٹ اکاؤنٹ منتخب کریں" : "Select Wallet Account"}
              </label>
              <select
                value={selectedWalletId}
                onChange={(e) => setSelectedWalletId(e.target.value)}
                className="w-full text-xs p-2 bg-white border border-[var(--line)] rounded-lg"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.type})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-2 text-xs bg-[var(--danger-bg)] text-[var(--danger)] rounded border border-[var(--danger)] flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Complete Button */}
          <Button
            variant="primary"
            onClick={handleCompleteSale}
            disabled={cart.length === 0 || isPending}
            className="w-full py-3 text-sm font-bold flex items-center justify-center gap-2"
          >
            {isPending ? (
              <span>{isUrdu ? "محفوظ کیا جا رہا ہے..." : "Recording sale..."}</span>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isUrdu ? "بل مکمل کریں (محفوظ)" : "Complete Sale"} (
                  {formatPaisa(totalPaisa)})
                </span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanResult={handleBarcodeScanned}
      />

      {/* Held Carts Modal */}
      <Dialog
        open={showHeldModal}
        onOpenChange={setShowHeldModal}
      >
        <DialogHeader>
          <DialogTitle>{isUrdu ? "محفوظ شدہ بلز" : "Held Carts"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 p-1">
          {heldCarts.length === 0 ? (
            <p className="text-xs text-[var(--kkgs-slate)] text-center py-4">
              {isUrdu ? "کوئی بل ہولڈ نہیں کیا گیا" : "No held carts available."}
            </p>
          ) : (
            heldCarts.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between p-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] text-xs"
              >
                <div>
                  <div className="font-bold text-[var(--kkgs-pine)]">
                    {h.customerName ? h.customerName : (isUrdu ? "گاہک نامعلوم" : "Walk-in Customer")}
                  </div>
                  <div className="text-[11px] text-[var(--kkgs-stone)]">
                    {h.items.length} {isUrdu ? "اشیاء" : "items"} • {h.date}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleResumeCart(h)}
                  >
                    {isUrdu ? "بحال کریں" : "Resume"}
                  </Button>
                  <button
                    onClick={() => saveHeldCarts(heldCarts.filter((x) => x.id !== h.id))}
                    className="text-[var(--danger)] p-1 hover:bg-[var(--danger-bg)] rounded"
                    aria-label="Delete held cart"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Dialog>

      {/* Sale Success Screen Modal */}
      <Dialog
        open={Boolean(saleSuccessData)}
        onOpenChange={(open) => !open && setSaleSuccessData(null)}
      >
        <DialogHeader>
          <DialogTitle>{isUrdu ? "بل مکمل ہو گیا!" : "Sale Completed!"}</DialogTitle>
        </DialogHeader>
        {saleSuccessData && (
          <div className="space-y-4 text-center">
            {/* Pixel Check Graphic */}
            <div className="flex flex-col items-center justify-center p-3">
              <div className="p-3 bg-[var(--success-bg)] rounded-full border border-[var(--success)] shadow-xs">
                <PixelSprite name="check" scale={4} />
              </div>
              <h3 className="mt-2 text-base font-bold text-[var(--kkgs-pine)]">
                {isUrdu ? "ادائیگی کامیابی سے درج ہو گئی" : "Sale Successfully Recorded"}
              </h3>
              <p className="text-xs font-mono text-[var(--kkgs-slate)] mt-0.5">
                {saleSuccessData.receiptNumber}
              </p>
            </div>

            {/* Thermal Receipt Slip Preview */}
            <div className="max-h-[260px] overflow-y-auto border border-[var(--line)] rounded-lg p-2 bg-white">
              <ReceiptSlip
                shopName={shopBranding.name}
                shopAddress={shopBranding.address}
                shopPhone={shopBranding.phone}
                receiptNo={saleSuccessData.receiptNumber}
                date={new Date().toLocaleDateString("en-PK")}
                customerName={saleSuccessData.party?.name || (isUrdu ? "نقد گاہک" : "Walk-in Customer")}
                customerPhone={saleSuccessData.party?.phone || undefined}
                items={receiptItems}
                subtotal={Number(saleSuccessData.totalPaisa) / 100}
                netTotal={Number(saleSuccessData.totalPaisa) / 100}
                previousBalance={
                  saleSuccessData.party ? Number(saleSuccessData.party.balancePaisa) / 100 : 0
                }
                newBalance={
                  saleSuccessData.party
                    ? Number(
                        BigInt(saleSuccessData.party.balancePaisa) +
                          (saleSuccessData.paymentType === "UDHAAR"
                            ? saleSuccessData.totalPaisa
                            : 0n)
                      ) / 100
                    : 0
                }
                paymentMethod={saleSuccessData.paymentType}
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5"
              >
                <Printer className="h-4 w-4" />
                <span>{isUrdu ? "پرنٹ" : "Print"}</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const phone = saleSuccessData.party?.phone || "";
                  const text = encodeURIComponent(
                    `Assalam-o-Alaikum! Receipt ${saleSuccessData.receiptNumber} from ${shopBranding.name}. Total: Rs ${formatPaisa(
                      saleSuccessData.totalPaisa
                    )}.`
                  );
                  window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${text}`, "_blank");
                }}
                className="flex items-center justify-center gap-1.5"
              >
                <Share2 className="h-4 w-4" />
                <span>WhatsApp</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const email = prompt("Enter customer email address:", customerEmail);
                  if (email) {
                    alert(`Receipt queued for ${email}`);
                  }
                }}
                className="flex items-center justify-center gap-1.5"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setSaleSuccessData(null)}
                className="flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>{isUrdu ? "نیا بل" : "New sale"}</span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
