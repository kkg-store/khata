"use client";

import React, { useState, useTransition, useMemo } from "react";
import {
  Package,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  ShoppingCart,
  CheckCircle,
  Edit2,
  ScanBarcode,
  TrendingUp,
  Tag,
  Truck,
  Users,
  Copy,
  Share2,
  RefreshCw,
  Eye,
  Check,
  Calendar,
  Layers,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Money } from "@/components/ui/Money";
import { StatusChip } from "@/components/ui/StatusChip";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Sheet } from "@/components/ui/Sheet";
import { PixelSprite } from "@/components/art/PixelSprite";
import { BarcodeScannerModal } from "@/components/pos/BarcodeScannerModal";
import {
  createOrUpdateProductAction,
  recordPurchaseAction,
  InventoryProductDto,
} from "@/app/actions/inventory";
import { bulkPriceUpdateAction, PriceUpdatePreviewDto } from "@/server/actions/pos";
import { ItemUnit } from "@/generated/prisma/enums";
import { formatPaisa } from "@/lib/money";

export interface InventoryCategory {
  id: string;
  name: string;
  urduName: string | null;
}

export interface InventorySupplier {
  id: string;
  name: string;
  khataNumber: string;
  phone: string | null;
}

export interface InventoryClientProps {
  initialData: {
    products: InventoryProductDto[];
    categories: InventoryCategory[];
    suppliers: InventorySupplier[];
  };
  lang?: "en" | "ur";
}

type TabKey = "ITEMS" | "CATEGORIES" | "PURCHASES" | "SUPPLIERS" | "EXPIRY";

export function InventoryClient({
  initialData,
  lang = "en",
}: InventoryClientProps) {
  const isUrdu = lang === "ur";
  const [activeTab, setActiveTab] = useState<TabKey>("ITEMS");
  const [products, setProducts] = useState<InventoryProductDto[]>(initialData.products);
  const [categories, setCategories] = useState<InventoryCategory[]>(initialData.categories);
  const [suppliers] = useState<InventorySupplier[]>(initialData.suppliers);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Item Sheet Modal (Add / Edit)
  const [isItemSheetOpen, setIsItemSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<InventoryProductDto | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    urduName: "",
    barcode: "",
    categoryId: "",
    unit: "PIECE" as ItemUnit,
    costPkr: "0",
    pricePkr: "0",
    stockQty: 0,
    minAlertQty: 5,
    expiryDate: "",
  });

  // Bulk Price Update Modal
  const [isBulkPriceModalOpen, setIsBulkPriceModalOpen] = useState(false);
  const [bulkAdjustmentType, setBulkAdjustmentType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [bulkAdjustmentValue, setBulkAdjustmentValue] = useState<string>("10");
  const [bulkCategoryFilter, setBulkCategoryFilter] = useState<string>("");
  const [bulkPreviewItems, setBulkPreviewItems] = useState<PriceUpdatePreviewDto[]>([]);
  const [hasPreviewed, setHasPreviewed] = useState(false);

  // Record Purchase Modal
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [purchaseForm, setPurchaseForm] = useState({
    productId: "",
    supplierId: suppliers[0]?.id || "",
    quantity: 10,
    costPkr: "",
    paidNow: true,
  });

  // Low Stock Panel state
  const [toBuyListCopied, setToBuyListCopied] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Derived low stock & expiring lists
  const lowStockItems = useMemo(() => {
    return products.filter(
      (p) => p.stockStatus.status === "LOW_STOCK" || p.stockStatus.status === "OUT_OF_STOCK"
    );
  }, [products]);

  const expiringItems = useMemo(() => {
    return products.filter(
      (p) =>
        p.expiryStatus.status === "EXPIRED" ||
        p.expiryStatus.status === "CRITICAL" ||
        p.expiryStatus.status === "WARNING"
    );
  }, [products]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.urduName && p.urduName.includes(searchTerm)) ||
        (p.barcode && p.barcode.includes(searchTerm));

      const matchesCat =
        selectedCategory === "ALL" || p.categoryId === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [products, searchTerm, selectedCategory]);

  // Handlers for Item Sheet
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      urduName: "",
      barcode: "",
      categoryId: categories[0]?.id || "",
      unit: ItemUnit.PIECE,
      costPkr: "0",
      pricePkr: "0",
      stockQty: 0,
      minAlertQty: 5,
      expiryDate: "",
    });
    setIsItemSheetOpen(true);
  };

  const handleOpenEditModal = (p: InventoryProductDto) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      urduName: p.urduName || "",
      barcode: p.barcode || "",
      categoryId: p.categoryId || categories[0]?.id || "",
      unit: (p.unit.toUpperCase() in ItemUnit ? p.unit.toUpperCase() : "PIECE") as ItemUnit,
      costPkr: (Number(p.costPaisa) / 100).toString(),
      pricePkr: (Number(p.retailPricePaisa) / 100).toString(),
      stockQty: p.currentStockMilli / (p.unit === "GRAM" ? 1 : 1000),
      minAlertQty: p.minStockAlertMilli / (p.unit === "GRAM" ? 1 : 1000),
      expiryDate: p.expiryDate ? p.expiryDate.split("T")[0] : "",
    });
    setIsItemSheetOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    startTransition(async () => {
      try {
        const costPaisa = Math.round(parseFloat(formData.costPkr || "0") * 100);
        const retailPricePaisa = Math.round(parseFloat(formData.pricePkr || "0") * 100);
        const isMilli = formData.unit === ItemUnit.KG || formData.unit === ItemUnit.LITER || formData.unit === ItemUnit.PIECE;
        const currentStockMilli = isMilli ? Math.round(formData.stockQty * 1000) : Math.round(formData.stockQty);
        const minStockAlertMilli = isMilli ? Math.round(formData.minAlertQty * 1000) : Math.round(formData.minAlertQty);

        await createOrUpdateProductAction({
          id: editingProduct?.id,
          name: formData.name,
          urduName: formData.urduName || undefined,
          barcode: formData.barcode || undefined,
          categoryId: formData.categoryId || undefined,
          unit: formData.unit,
          costPaisa,
          retailPricePaisa,
          currentStockMilli,
          minStockAlertMilli,
          expiryDate: formData.expiryDate || undefined,
        });

        // Update local state
        setProducts((prev) => {
          if (editingProduct) {
            return prev.map((p) =>
              p.id === editingProduct.id
                ? {
                    ...p,
                    name: formData.name,
                    urduName: formData.urduName || null,
                    barcode: formData.barcode || null,
                    categoryId: formData.categoryId || null,
                    unit: formData.unit,
                    costPaisa: costPaisa.toString(),
                    retailPricePaisa: retailPricePaisa.toString(),
                    currentStockMilli,
                    minStockAlertMilli,
                    expiryDate: formData.expiryDate || null,
                  }
                : p
            );
          } else {
            // New item representation
            const newItem: InventoryProductDto = {
              id: Date.now().toString(),
              name: formData.name,
              urduName: formData.urduName || null,
              sku: null,
              barcode: formData.barcode || null,
              unit: formData.unit,
              costPaisa: costPaisa.toString(),
              retailPricePaisa: retailPricePaisa.toString(),
              wholesalePricePaisa: null,
              currentStockMilli,
              minStockAlertMilli,
              expiryDate: formData.expiryDate || null,
              isActive: true,
              isFeatured: false,
              categoryName: categories.find((c) => c.id === formData.categoryId)?.name || null,
              categoryId: formData.categoryId || null,
              stockStatus: {
                status: currentStockMilli > minStockAlertMilli ? "IN_STOCK" : "LOW_STOCK",
                labelUrdu: "اسٹاک موجود",
                labelEn: "In Stock",
                badgeClass: "bg-emerald-50 text-emerald-700",
              },
              expiryStatus: {
                status: "GOOD",
                daysRemaining: 180,
                labelUrdu: "بہتر",
                labelEn: "Good",
                badgeClass: "bg-emerald-50 text-emerald-700",
              },
            };
            return [newItem, ...prev];
          }
        });

        setIsItemSheetOpen(false);
        setFeedbackMsg({
          type: "success",
          text: isUrdu ? "سامان کامیابی سے محفوظ ہو گیا" : "Product saved successfully",
        });
      } catch (err: any) {
        setFeedbackMsg({
          type: "error",
          text: err.message || "Failed to save product",
        });
      }
    });
  };

  // Bulk Price Update Preview & Apply
  const handleBulkPreview = async () => {
    const val = parseFloat(bulkAdjustmentValue);
    if (isNaN(val)) return;

    startTransition(async () => {
      try {
        const res = await bulkPriceUpdateAction({
          categoryId: bulkCategoryFilter || undefined,
          adjustmentType: bulkAdjustmentType,
          adjustmentValue: val,
          previewOnly: true,
        });
        setBulkPreviewItems(res.previewItems || []);
        setHasPreviewed(true);
      } catch (err: any) {
        alert(err.message || "Failed to preview price changes");
      }
    });
  };

  const handleBulkApply = async () => {
    const val = parseFloat(bulkAdjustmentValue);
    if (isNaN(val)) return;

    startTransition(async () => {
      try {
        const res = await bulkPriceUpdateAction({
          categoryId: bulkCategoryFilter || undefined,
          adjustmentType: bulkAdjustmentType,
          adjustmentValue: val,
          previewOnly: false,
        });

        // Apply changes to local state
        setProducts((prev) =>
          prev.map((p) => {
            const updated = bulkPreviewItems.find((u) => u.productId === p.id);
            return updated ? { ...p, retailPricePaisa: updated.newPricePaisa } : p;
          })
        );

        setIsBulkPriceModalOpen(false);
        setHasPreviewed(false);
        setBulkPreviewItems([]);
        setFeedbackMsg({
          type: "success",
          text: isUrdu
            ? `${res.updatedCount} اشیاء کی قیمتیں تبدیل کر دی گئیں`
            : `Updated prices for ${res.updatedCount} items`,
        });
      } catch (err: any) {
        alert(err.message || "Failed to apply price changes");
      }
    });
  };

  // Create To-Buy List & Share
  const handleCreateToBuyList = () => {
    if (lowStockItems.length === 0) return;
    const textLines = [
      `*KKGS Khata — سامان خریداری لسٹ (To-Buy List)*`,
      `تاریخ: ${new Date().toLocaleDateString("en-PK")}`,
      `---------------------------------`,
      ...lowStockItems.map(
        (i, idx) =>
          `${idx + 1}. ${i.name} ${i.urduName ? `(${i.urduName})` : ""} — موجودہ: ${Math.round(
            i.currentStockMilli / 1000
          )} ${i.unit}`
      ),
      `---------------------------------`,
      `کل اشیاء: ${lowStockItems.length}`,
    ];
    const fullText = textLines.join("\n");
    navigator.clipboard?.writeText(fullText);
    setToBuyListCopied(true);
    setTimeout(() => setToBuyListCopied(false), 2500);
  };

  const handleSendToSupplierWhatsApp = () => {
    if (lowStockItems.length === 0) return;
    const textLines = [
      `*KKGS Khata — سامان خریداری لسٹ (Purchase Order)*`,
      `تاریخ: ${new Date().toLocaleDateString("en-PK")}`,
      `---------------------------------`,
      ...lowStockItems.map(
        (i, idx) =>
          `• ${i.name} — مطلوبہ مقدار: ${Math.max(
            10,
            Math.round(i.minStockAlertMilli / 1000) * 2
          )} ${i.unit}`
      ),
      `---------------------------------`,
      `برائے مہربانی ریٹ اور ترسیل کنفرم کریں۔ شکریہ!`,
    ];
    const encoded = encodeURIComponent(textLines.join("\n"));
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto p-3 sm:p-6">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[var(--line)] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-[var(--kkgs-pine)]" />
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--kkgs-pine)] font-bricolage">
              {isUrdu ? "اسٹاک اور انوینٹری مینجمنٹ" : "Stock & Inventory"}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--accent-soft)] text-[var(--kkgs-pine)]">
              {products.length}
            </span>
          </div>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "قیمتیں، بارکوڈ، ایکسپائری، کم اسٹاک الرٹس اور خریداری ریکارڈ"
              : "Prices, barcodes, expiry tracking, reorder levels, and bulk updates."}
          </p>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Button
            variant="primary"
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا سامان شامل کریں" : "Add item"}</span>
          </Button>

          <Button
            variant="secondary"
            onClick={() => setIsBulkPriceModalOpen(true)}
            className="flex items-center gap-1.5"
          >
            <TrendingUp className="h-4 w-4 text-[var(--kkgs-pine)]" />
            <span>{isUrdu ? "بلک قیمت تبدیل" : "Bulk price update"}</span>
          </Button>

          <Button
            variant="secondary"
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-1.5"
          >
            <ScanBarcode className="h-4 w-4" />
            <span>{isUrdu ? "بارکوڈ اسکین" : "Scan to add"}</span>
          </Button>
        </div>
      </div>

      {/* Feedback Message */}
      {feedbackMsg && (
        <div
          className={`p-3 rounded-lg text-xs flex items-center justify-between border ${
            feedbackMsg.type === "success"
              ? "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]"
              : "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger)]"
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Low Stock Alert Panel */}
      {lowStockItems.length > 0 && (
        <div className="p-4 bg-[var(--warning-bg)] border border-[var(--warning)]/40 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg border border-[var(--warning)]/30 text-[var(--warning)]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs sm:text-sm text-[var(--kkgs-pine)]">
                {isUrdu
                  ? `${lowStockItems.length} اشیاء کا اسٹاک کم ہے!`
                  : `${lowStockItems.length} items are running low on stock!`}
              </h3>
              <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
                {lowStockItems
                  .slice(0, 3)
                  .map((i) => i.name)
                  .join(", ")}
                {lowStockItems.length > 3 ? ` +${lowStockItems.length - 3} more` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleCreateToBuyList}
              className="flex items-center gap-1.5 bg-white"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{toBuyListCopied ? (isUrdu ? "کاپی ہو گیا!" : "Copied!") : (isUrdu ? "خریداری لسٹ بنائیں" : "Create to-buy list")}</span>
            </Button>

            <Button
              size="sm"
              variant="primary"
              onClick={handleSendToSupplierWhatsApp}
              className="flex items-center gap-1.5"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{isUrdu ? "سپلائر کو بھیجیں" : "Send to supplier"}</span>
            </Button>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[var(--line)] overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: "ITEMS", labelEn: "Items List", labelUr: "سامان فہرست", count: products.length },
          { key: "CATEGORIES", labelEn: "Categories", labelUr: "کیٹیگریز", count: categories.length },
          { key: "PURCHASES", labelEn: "Purchases", labelUr: "خریداری ریکارڈ" },
          { key: "SUPPLIERS", labelEn: "Suppliers", labelUr: "سپلائرز", count: suppliers.length },
          { key: "EXPIRY", labelEn: "Expiry Tracking", labelUr: "ایکسپائری ٹریکنگ", count: expiringItems.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as TabKey)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === tab.key
                ? "border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] bg-white rounded-t-lg shadow-2xs"
                : "border-transparent text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
            }`}
          >
            <span>{isUrdu ? tab.labelUr : tab.labelEn}</span>
            {tab.count !== undefined && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[var(--paper)] text-[var(--kkgs-slate)]">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: Items Table */}
      {activeTab === "ITEMS" && (
        <div className="space-y-3">
          {/* Search & Category Filter Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[var(--line)]">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--kkgs-stone)]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isUrdu ? "نام یا بارکوڈ سے تلاش کریں..." : "Search by name or barcode..."}
                className="w-full ps-9 pe-4 py-1.5 text-xs bg-[var(--paper)] border border-[var(--line)] rounded-lg focus:outline-none focus:ring-1 focus:ring-[var(--kkgs-pine)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg focus:outline-none"
              >
                <option value="ALL">-- {isUrdu ? "تمام کیٹیگریز" : "All Categories"} --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isUrdu && c.urduName ? c.urduName : c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Master Items Table */}
          <div className="bg-white rounded-xl border border-[var(--line)] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-[var(--paper)] text-[var(--kkgs-slate)] border-b border-[var(--line)] font-semibold">
                  <tr>
                    <th className="p-3 text-start">{isUrdu ? "سامان" : "Item"}</th>
                    <th className="p-3 text-start">{isUrdu ? "کیٹیگری" : "Category"}</th>
                    <th className="p-3 text-start">{isUrdu ? "بارکوڈ" : "Barcode"}</th>
                    <th className="p-3 text-end">{isUrdu ? "خریداری ریٹ" : "Cost"}</th>
                    <th className="p-3 text-end">{isUrdu ? "فروخت ریٹ" : "Price"}</th>
                    <th className="p-3 text-center">{isUrdu ? "اسٹاک" : "Stock"}</th>
                    <th className="p-3 text-center">{isUrdu ? "اسٹیٹس" : "Status"}</th>
                    <th className="p-3 text-end">{isUrdu ? "اقدامات" : "Actions"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-[var(--kkgs-stone)]">
                        <PixelSprite name="sack_rice" scale={3} className="mx-auto mb-2" />
                        <p className="font-semibold text-sm text-[var(--kkgs-pine)]">
                          {isUrdu ? "کوئی سامان نہیں ملا" : "No items found"}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => {
                      const costPaisa = BigInt(p.costPaisa);
                      const pricePaisa = BigInt(p.retailPricePaisa);
                      const isLow = p.stockStatus.status === "LOW_STOCK" || p.stockStatus.status === "OUT_OF_STOCK";
                      return (
                        <tr key={p.id} className="hover:bg-[var(--paper)] transition-colors">
                          <td className="p-3">
                            <div className="font-bold text-[var(--kkgs-pine)]">{p.name}</div>
                            {p.urduName && (
                              <div className="text-[11px] text-[var(--kkgs-slate)] font-nastaliq">
                                {p.urduName}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-[var(--kkgs-slate)]">
                            {p.categoryName || "—"}
                          </td>
                          <td className="p-3 font-mono text-[11px] text-[var(--kkgs-stone)]">
                            {p.barcode || "—"}
                          </td>
                          <td className="p-3 text-end text-[var(--kkgs-slate)]">
                            <Money paisa={costPaisa} />
                          </td>
                          <td className="p-3 text-end font-bold text-[var(--kkgs-pine)]">
                            <Money paisa={pricePaisa} />
                          </td>
                          <td className="p-3 text-center font-semibold">
                            <span className={isLow ? "text-[var(--danger)] font-bold" : "text-[var(--kkgs-pine)]"}>
                              {Math.round(p.currentStockMilli / 1000)} {p.unit}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                isLow
                                  ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                                  : "bg-[var(--success-bg)] text-[var(--success)]"
                              }`}
                            >
                              {isLow ? (isUrdu ? "کم اسٹاک" : "Low Stock") : (isUrdu ? "موجود" : "In Stock")}
                            </span>
                          </td>
                          <td className="p-3 text-end">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleOpenEditModal(p)}
                              className="flex items-center gap-1"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              <span>{isUrdu ? "ترمیم" : "Edit"}</span>
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Categories */}
      {activeTab === "CATEGORIES" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((c) => {
            const count = products.filter((p) => p.categoryId === c.id).length;
            return (
              <div
                key={c.id}
                className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs flex items-center justify-between"
              >
                <div>
                  <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">{c.name}</h3>
                  {c.urduName && (
                    <p className="text-xs text-[var(--kkgs-slate)] font-nastaliq mt-0.5">
                      {c.urduName}
                    </p>
                  )}
                  <span className="text-xs text-[var(--kkgs-stone)] mt-2 block">
                    {count} {isUrdu ? "اشیاء" : "items registered"}
                  </span>
                </div>
                <Tag className="h-8 w-8 text-[var(--kkgs-stone)] stroke-1" />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: Purchases Recording */}
      {activeTab === "PURCHASES" && (
        <div className="bg-white p-6 rounded-xl border border-[var(--line)] shadow-xs max-w-xl mx-auto space-y-4">
          <h2 className="text-base font-bold text-[var(--kkgs-pine)] flex items-center gap-2">
            <Truck className="h-5 w-5" />
            <span>{isUrdu ? "نئی خریداری درج کریں (اسٹاک اِن)" : "Record Stock Purchase"}</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "سامان منتخب کریں" : "Select Product"}
              </label>
              <select
                value={purchaseForm.productId}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, productId: e.target.value })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              >
                <option value="">-- {isUrdu ? "سامان چنیں" : "Choose item"} --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.urduName ? `(${p.urduName})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "سپلائر منتخب کریں" : "Select Supplier"}
              </label>
              <select
                value={purchaseForm.supplierId}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, supplierId: e.target.value })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              >
                <option value="">-- {isUrdu ? "سپلائر چنیں" : "Choose supplier"} --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.khataNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                  {isUrdu ? "مقدار" : "Quantity"}
                </label>
                <input
                  type="number"
                  min="1"
                  value={purchaseForm.quantity}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: parseInt(e.target.value) || 1 })}
                  className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                  {isUrdu ? "کل لاگت (روپے)" : "Total Cost (Rs)"}
                </label>
                <input
                  type="number"
                  min="0"
                  value={purchaseForm.costPkr}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, costPkr: e.target.value })}
                  placeholder="0"
                  className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
                />
              </div>
            </div>

            <Button
              variant="primary"
              onClick={async () => {
                if (!purchaseForm.productId) return alert(isUrdu ? "پروڈکٹ منتخب کریں" : "Select product");
                try {
                  const costPaisa = Math.round((parseFloat(purchaseForm.costPkr) || 0) * 100);
                  await recordPurchaseAction({
                    productId: purchaseForm.productId,
                    supplierId: purchaseForm.supplierId || undefined,
                    quantity: purchaseForm.quantity,
                    costPaisa,
                  });
                  alert(isUrdu ? "خریداری کامیابی سے محفوظ ہو گئی" : "Stock purchase recorded successfully!");
                  setPurchaseForm({
                    productId: "",
                    supplierId: suppliers[0]?.id || "",
                    quantity: 10,
                    costPkr: "",
                    paidNow: true,
                  });
                } catch (err: unknown) {
                  alert(err instanceof Error ? err.message : "Failed to record purchase");
                }
              }}
              className="w-full py-2.5 mt-2"
            >
              {isUrdu ? "خریداری محفوظ کریں" : "Save Stock Purchase"}
            </Button>
          </div>
        </div>
      )}

      {/* TAB 4: Suppliers */}
      {activeTab === "SUPPLIERS" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.length === 0 ? (
            <div className="col-span-full p-8 text-center text-[var(--kkgs-stone)]">
              {isUrdu ? "کوئی سپلائر درج نہیں" : "No suppliers registered"}
            </div>
          ) : (
            suppliers.map((s) => (
              <div
                key={s.id}
                className="p-4 bg-white rounded-xl border border-[var(--line)] shadow-xs space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[var(--kkgs-pine)]">{s.name}</h3>
                  <span className="font-mono text-[10px] text-[var(--kkgs-stone)]">
                    #{s.khataNumber}
                  </span>
                </div>
                <p className="text-[var(--kkgs-slate)]">{s.phone || "No phone registered"}</p>
                <div className="pt-2 border-t border-[var(--line)] flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (s.phone) window.open(`https://wa.me/${s.phone.replace(/[^0-9]/g, "")}`, "_blank");
                    }}
                    className="flex-1"
                  >
                    WhatsApp
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: Expiry Tracking */}
      {activeTab === "EXPIRY" && (
        <div className="bg-white rounded-xl border border-[var(--line)] shadow-xs overflow-hidden">
          <div className="p-3 border-b border-[var(--line)] bg-[var(--paper)]">
            <h3 className="font-bold text-xs sm:text-sm text-[var(--kkgs-pine)] flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{isUrdu ? "ایکسپائر ہونے والی اشیاء" : "Expiring Products Tracking"}</span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead className="bg-[var(--paper)] text-[var(--kkgs-slate)] border-b border-[var(--line)]">
                <tr>
                  <th className="p-3 text-start">{isUrdu ? "سامان" : "Item"}</th>
                  <th className="p-3 text-start">{isUrdu ? "ایکسپائری تاریخ" : "Expiry Date"}</th>
                  <th className="p-3 text-center">{isUrdu ? "باقی دن" : "Days Remaining"}</th>
                  <th className="p-3 text-center">{isUrdu ? "موجودہ اسٹاک" : "Current Stock"}</th>
                  <th className="p-3 text-end">{isUrdu ? "اسٹیٹس" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {expiringItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[var(--kkgs-stone)]">
                      {isUrdu ? "کوئی سامان ایکسپائر نہیں ہو رہا" : "No items near expiry"}
                    </td>
                  </tr>
                ) : (
                  expiringItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--paper)]">
                      <td className="p-3 font-semibold text-[var(--kkgs-pine)]">{item.name}</td>
                      <td className="p-3 text-[var(--kkgs-slate)]">
                        {item.expiryDate ? item.expiryDate.split("T")[0] : "—"}
                      </td>
                      <td className="p-3 text-center font-bold">
                        {item.expiryStatus.daysRemaining !== null ? `${item.expiryStatus.daysRemaining} days` : "—"}
                      </td>
                      <td className="p-3 text-center">
                        {Math.round(item.currentStockMilli / 1000)} {item.unit}
                      </td>
                      <td className="p-3 text-end">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.expiryStatus.badgeClass}`}>
                          {isUrdu ? item.expiryStatus.labelUrdu : item.expiryStatus.labelEn}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Item Sheet Modal (Add / Edit) */}
      <Sheet
        open={isItemSheetOpen}
        onOpenChange={setIsItemSheetOpen}
      >
        <div className="mb-4 pb-3 border-b border-[var(--line)]">
          <h2 className="font-display text-lg font-bold text-[var(--kkgs-pine)]">
            {editingProduct ? (isUrdu ? "سامان میں ترمیم" : "Edit Item") : (isUrdu ? "نیا سامان شامل کریں" : "Add New Item")}
          </h2>
        </div>
        <form onSubmit={handleSaveProduct} className="space-y-3.5 p-2 text-xs">
          <div>
            <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
              {isUrdu ? "سامان کا نام (English) *" : "Product Name (English) *"}
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              placeholder="e.g. White Sugar 1kg"
            />
          </div>

          <div>
            <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
              {isUrdu ? "اردو نام (اختیاری)" : "Urdu Name (Optional)"}
            </label>
            <input
              type="text"
              value={formData.urduName}
              onChange={(e) => setFormData({ ...formData, urduName: e.target.value })}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs font-nastaliq"
              placeholder="مثلاً سفید چینی 1 کلو"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "کیٹیگری" : "Category"}
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "یونٹ" : "Unit"}
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value as ItemUnit })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              >
                <option value={ItemUnit.KG}>KG (کلو)</option>
                <option value={ItemUnit.LITER}>Liter (لیٹر)</option>
                <option value={ItemUnit.PACK}>Pack (پیک)</option>
                <option value={ItemUnit.PIECE}>Piece (عدد)</option>
                <option value={ItemUnit.DOZEN}>Dozen (درجن)</option>
                <option value={ItemUnit.GRAM}>Gram (گرام)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "خریداری لاگت (روپے)" : "Cost Price (Rs)"}
              </label>
              <input
                type="number"
                min="0"
                value={formData.costPkr}
                onChange={(e) => setFormData({ ...formData, costPkr: e.target.value })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "فروخت ریٹ (روپے) *" : "Retail Price (Rs) *"}
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.pricePkr}
                onChange={(e) => setFormData({ ...formData, pricePkr: e.target.value })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "موجودہ اسٹاک مقدار" : "Current Stock Qty"}
              </label>
              <input
                type="number"
                min="0"
                value={formData.stockQty}
                onChange={(e) => setFormData({ ...formData, stockQty: parseFloat(e.target.value) || 0 })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "کم اسٹاک وارننگ لیول" : "Low Stock Alert Level"}
              </label>
              <input
                type="number"
                min="1"
                value={formData.minAlertQty}
                onChange={(e) => setFormData({ ...formData, minAlertQty: parseFloat(e.target.value) || 1 })}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
              {isUrdu ? "بارکوڈ کوڈ (اختیاری)" : "Barcode (Optional)"}
            </label>
            <input
              type="text"
              value={formData.barcode}
              onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs font-mono"
              placeholder="e.g. 8964000112233"
            />
          </div>

          <div>
            <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
              {isUrdu ? "ایکسپائری تاریخ (اختیاری)" : "Expiry Date (Optional)"}
            </label>
            <input
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
              className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
            />
          </div>

          <Button type="submit" variant="primary" disabled={isPending} className="w-full py-2.5 mt-3">
            {isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Saving...") : (isUrdu ? "محفوظ کریں" : "Save Item")}
          </Button>
        </form>
      </Sheet>

      {/* Bulk Price Update Modal with Preview Table */}
      <Dialog
        open={isBulkPriceModalOpen}
        onOpenChange={setIsBulkPriceModalOpen}
      >
        <DialogHeader>
          <DialogTitle>{isUrdu ? "بلک قیمت تبدیل کریں (Bulk Price Update)" : "Bulk Price Update"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-xs">
          <p className="text-[var(--kkgs-slate)]">
            {isUrdu
              ? "کسی خاص کیٹیگری یا تمام سامان کی قیمتوں میں فیصد یا فکسڈ رقم کا اضافہ/کمی کریں۔ پہلے پریویو دیکھیں پھر لاگو کریں۔"
              : "Adjust prices across categories by percentage or fixed amount with a live preview before applying."}
          </p>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "کیٹیگری" : "Category"}
              </label>
              <select
                value={bulkCategoryFilter}
                onChange={(e) => {
                  setBulkCategoryFilter(e.target.value);
                  setHasPreviewed(false);
                }}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              >
                <option value="">{isUrdu ? "تمام کیٹیگریز" : "All Categories"}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "طریقہ" : "Adjustment"}
              </label>
              <select
                value={bulkAdjustmentType}
                onChange={(e) => {
                  setBulkAdjustmentType(e.target.value as any);
                  setHasPreviewed(false);
                }}
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs"
              >
                <option value="PERCENTAGE">{isUrdu ? "فیصد (%)" : "Percentage (%)"}</option>
                <option value="FIXED">{isUrdu ? "فکسڈ روپے (Rs)" : "Fixed Amount (Rs)"}</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-[var(--kkgs-pine)] block mb-1">
                {isUrdu ? "قدر (+/-)" : "Value (+/-)"}
              </label>
              <input
                type="number"
                value={bulkAdjustmentValue}
                onChange={(e) => {
                  setBulkAdjustmentValue(e.target.value);
                  setHasPreviewed(false);
                }}
                placeholder="+10"
                className="w-full p-2 bg-[var(--paper)] border border-[var(--line)] rounded-lg text-xs font-bold"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleBulkPreview}
              disabled={isPending}
              className="flex-1"
            >
              <Eye className="h-4 w-4" />
              <span>{isUrdu ? "پریویو دیکھیں" : "Preview Changes"}</span>
            </Button>
          </div>

          {/* Preview Table */}
          {hasPreviewed && (
            <div className="space-y-3 pt-2 border-t border-[var(--line)]">
              <div className="flex items-center justify-between font-semibold">
                <span>{isUrdu ? `تبدیل ہونے والی اشیاء (${bulkPreviewItems.length})` : `Affected Products (${bulkPreviewItems.length})`}</span>
              </div>
              <div className="max-h-52 overflow-y-auto border border-[var(--line)] rounded-lg divide-y divide-[var(--line)]">
                {bulkPreviewItems.map((item) => (
                  <div key={item.productId} className="p-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--kkgs-pine)] truncate max-w-[180px]">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="line-through text-[var(--kkgs-stone)]">
                        {item.formattedCurrent}
                      </span>
                      <ArrowRight className="h-3 w-3 text-[var(--kkgs-stone)]" />
                      <span className="font-bold text-[var(--success)]">
                        {item.formattedNew}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="primary"
                onClick={handleBulkApply}
                disabled={isPending || bulkPreviewItems.length === 0}
                className="w-full py-2.5 font-bold"
              >
                {isUrdu ? "تمام قیمتیں لاگو کریں" : "Apply Price Updates"}
              </Button>
            </div>
          )}
        </div>
      </Dialog>

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanResult={(code) => {
          setIsScannerOpen(false);
          const found = products.find((p) => p.barcode === code);
          if (found) {
            handleOpenEditModal(found);
          } else {
            handleOpenAddModal();
            setFormData((prev) => ({ ...prev, barcode: code }));
          }
        }}
      />
    </div>
  );
}
