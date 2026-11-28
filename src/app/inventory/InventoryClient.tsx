"use client";

import { useState } from "react";
import { formatPaisaToPkr } from "@/lib/money";
import {
  InventoryProductDto,
  createOrUpdateProductAction,
} from "@/app/actions/inventory";
import Link from "next/link";
import {
  Package,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  ShoppingCart,
  CheckCircle,
  Edit2,
  Barcode,
} from "lucide-react";
import { ItemUnit } from "@/generated/prisma/client";

interface InventoryClientProps {
  initialData: {
    products: InventoryProductDto[];
    categories: Array<{ id: string; name: string; urduName: string | null }>;
    suppliers: Array<{ id: string; name: string; khataNumber: string; phone: string | null }>;
  };
}

export function InventoryClient({ initialData }: InventoryClientProps) {
  const [products, setProducts] = useState(initialData.products);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [filterMode, setFilterMode] = useState<"ALL" | "LOW_STOCK" | "EXPIRING">("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<InventoryProductDto | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    urduName: "",
    barcode: "",
    categoryId: "",
    unit: "PIECE" as ItemUnit,
    costPaisa: "0",
    retailPricePaisa: "0",
    wholesalePricePaisa: "",
    currentStockMilli: 0,
    minStockAlertMilli: 5000,
    expiryDate: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const lowStockCount = products.filter(
    (p) => p.stockStatus.status === "LOW_STOCK" || p.stockStatus.status === "OUT_OF_STOCK"
  ).length;

  const expiringCount = products.filter(
    (p) => p.expiryStatus.status === "EXPIRED" || p.expiryStatus.status === "CRITICAL" || p.expiryStatus.status === "WARNING"
  ).length;

  const filteredProducts = products.filter((p) => {
    // Search
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.urduName && p.urduName.includes(searchTerm)) ||
      (p.barcode && p.barcode.includes(searchTerm));

    if (!matchesSearch) return false;

    // Category
    if (selectedCategory !== "ALL" && p.categoryId !== selectedCategory) {
      return false;
    }

    // Filter mode
    if (filterMode === "LOW_STOCK") {
      return p.stockStatus.status === "LOW_STOCK" || p.stockStatus.status === "OUT_OF_STOCK";
    }
    if (filterMode === "EXPIRING") {
      return (
        p.expiryStatus.status === "EXPIRED" ||
        p.expiryStatus.status === "CRITICAL" ||
        p.expiryStatus.status === "WARNING"
      );
    }

    return true;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      urduName: "",
      barcode: "",
      categoryId: "",
      unit: "PIECE",
      costPaisa: "0",
      retailPricePaisa: "0",
      wholesalePricePaisa: "",
      currentStockMilli: 0,
      minStockAlertMilli: 5000,
      expiryDate: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (p: InventoryProductDto) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      urduName: p.urduName || "",
      barcode: p.barcode || "",
      categoryId: p.categoryId || "",
      unit: p.unit as ItemUnit,
      costPaisa: (Number(p.costPaisa) / 100).toString(),
      retailPricePaisa: (Number(p.retailPricePaisa) / 100).toString(),
      wholesalePricePaisa: p.wholesalePricePaisa ? (Number(p.wholesalePricePaisa) / 100).toString() : "",
      currentStockMilli: p.currentStockMilli / (p.unit === "GRAM" ? 1 : 1000),
      minStockAlertMilli: p.minStockAlertMilli / (p.unit === "GRAM" ? 1 : 1000),
      expiryDate: p.expiryDate ? p.expiryDate.split("T")[0] : "",
    });
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    setSubmitting(true);
    setFeedbackMessage(null);

    try {
      const costPaisa = Math.round(parseFloat(formData.costPaisa || "0") * 100);
      const retailPricePaisa = Math.round(parseFloat(formData.retailPricePaisa || "0") * 100);
      const wholesalePricePaisa = formData.wholesalePricePaisa
        ? Math.round(parseFloat(formData.wholesalePricePaisa) * 100)
        : undefined;

      const isMilliUnit = formData.unit === "KG" || formData.unit === "LITER" || formData.unit === "PIECE";
      const stockMilli = isMilliUnit ? Math.round(formData.currentStockMilli * 1000) : Math.round(formData.currentStockMilli);
      const minAlertMilli = isMilliUnit ? Math.round(formData.minStockAlertMilli * 1000) : Math.round(formData.minStockAlertMilli);

      await createOrUpdateProductAction({
        id: editingProduct?.id,
        name: formData.name,
        urduName: formData.urduName || undefined,
        barcode: formData.barcode || undefined,
        categoryId: formData.categoryId || undefined,
        unit: formData.unit,
        costPaisa,
        retailPricePaisa,
        wholesalePricePaisa,
        currentStockMilli: stockMilli,
        minStockAlertMilli: minAlertMilli,
        expiryDate: formData.expiryDate || null,
      });

      // Update local state
      const updatedProduct: InventoryProductDto = {
        id: editingProduct?.id || `temp-${Date.now()}`,
        name: formData.name,
        urduName: formData.urduName || null,
        sku: null,
        barcode: formData.barcode || null,
        unit: formData.unit,
        costPaisa: costPaisa.toString(),
        retailPricePaisa: retailPricePaisa.toString(),
        wholesalePricePaisa: wholesalePricePaisa?.toString() ?? null,
        currentStockMilli: stockMilli,
        minStockAlertMilli: minAlertMilli,
        expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : null,
        isActive: true,
        isFeatured: false,
        categoryName: initialData.categories.find((c) => c.id === formData.categoryId)?.name ?? null,
        categoryId: formData.categoryId || null,
        stockStatus: {
          status: stockMilli <= 0 ? "OUT_OF_STOCK" : stockMilli <= minAlertMilli ? "LOW_STOCK" : "IN_STOCK",
          labelUrdu: stockMilli <= 0 ? "اسٹاک ختم" : stockMilli <= minAlertMilli ? "کم اسٹاک" : "دستیاب",
          labelEn: stockMilli <= 0 ? "Out of Stock" : stockMilli <= minAlertMilli ? "Low Stock" : "In Stock",
          badgeClass:
            stockMilli <= 0
              ? "bg-red-100 text-red-800"
              : stockMilli <= minAlertMilli
              ? "bg-amber-100 text-amber-800"
              : "bg-emerald-100 text-emerald-800",
        },
        expiryStatus: {
          status: "NONE",
          daysRemaining: null,
          labelUrdu: "غیر معینہ",
          labelEn: "No Expiry",
          badgeClass: "bg-zinc-100 text-zinc-600",
        },
      };

      if (editingProduct) {
        setProducts(products.map((p) => (p.id === editingProduct.id ? updatedProduct : p)));
      } else {
        setProducts([updatedProduct, ...products]);
      }

      setIsModalOpen(false);
      setFeedbackMessage("آئٹم کامیابی سے محفوظ ہو گیا (Item saved successfully)");
      setTimeout(() => setFeedbackMessage(null), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || "Error saving product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Package className="w-7 h-7 text-emerald-600" />
            انوینٹری اور اسٹاک (Inventory & Stock)
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            سامان کی مقدار، میعاد اور خریداری کی خودکار دیکھ بھال (Track stock levels, expiry & prices)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/inventory/purchases"
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <ShoppingCart className="w-4 h-4" />
            خریداری بل (New Purchase)
          </Link>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            نیا آئٹم شامل کریں (Add Item)
          </button>
        </div>
      </div>

      {feedbackMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center gap-2 font-medium">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {feedbackMessage}
        </div>
      )}

      {/* KPI Alert Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => setFilterMode("ALL")}
          className={`p-4 rounded-2xl border text-left transition ${
            filterMode === "ALL"
              ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-800"
              : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">Total Products</span>
            <Package className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold mt-2">{products.length}</div>
          <div className="text-xs opacity-70 mt-1">کل موجودہ آئٹمز</div>
        </button>

        <button
          onClick={() => setFilterMode("LOW_STOCK")}
          className={`p-4 rounded-2xl border text-left transition ${
            filterMode === "LOW_STOCK"
              ? "bg-amber-600 text-white border-amber-600"
              : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-amber-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">Low Stock Alert</span>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold mt-2 text-amber-700 dark:text-amber-400">
            {lowStockCount}
          </div>
          <div className="text-xs text-amber-600 dark:text-amber-500 mt-1">سامان ختم یا کم ہے</div>
        </button>

        <button
          onClick={() => setFilterMode("EXPIRING")}
          className={`p-4 rounded-2xl border text-left transition ${
            filterMode === "EXPIRING"
              ? "bg-red-600 text-white border-red-600"
              : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-red-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">Expiry Warnings</span>
            <Clock className="w-5 h-5 text-red-500" />
          </div>
          <div className="text-2xl font-bold mt-2 text-red-700 dark:text-red-400">{expiringCount}</div>
          <div className="text-xs text-red-600 dark:text-red-500 mt-1">میعاد ختم یا قریب ہے</div>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="نام، بارکوڈ یا اردو تلاش کریں (Search item, barcode, or Urdu)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by Category"
          className="px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="ALL">تمام کیٹیگریز (All Categories)</option>
          {initialData.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} {c.urduName ? `(${c.urduName})` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 font-medium border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-4 py-3">آئٹم (Item)</th>
                <th className="px-4 py-3">کیٹیگری (Category)</th>
                <th className="px-4 py-3">خرید ریٹ (Cost)</th>
                <th className="px-4 py-3">فروخت ریٹ (Sale)</th>
                <th className="px-4 py-3">اسٹاک (Stock)</th>
                <th className="px-4 py-3">میعاد (Expiry)</th>
                <th className="px-4 py-3 text-right">عمل (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                    کوئی آئٹم نہیں ملا (No items match your filter)
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const qtyFormatted =
                    p.unit === "GRAM"
                      ? `${p.currentStockMilli} g`
                      : `${(p.currentStockMilli / 1000).toFixed(p.currentStockMilli % 1000 === 0 ? 0 : 2)} ${p.unit.toLowerCase()}`;

                  return (
                    <tr key={p.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</div>
                        <div className="text-xs text-zinc-500 flex items-center gap-2">
                          {p.urduName && <span className="font-medium text-emerald-700 dark:text-emerald-400">{p.urduName}</span>}
                          {p.barcode && (
                            <span className="flex items-center gap-1 font-mono text-zinc-400">
                              <Barcode className="w-3 h-3" />
                              {p.barcode}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {p.categoryName || "-"}
                      </td>
                      <td className="px-4 py-3 font-medium text-zinc-700 dark:text-zinc-300">
                        {formatPaisaToPkr(p.costPaisa)}
                      </td>
                      <td className="px-4 py-3 font-bold text-emerald-700 dark:text-emerald-400">
                        {formatPaisaToPkr(p.retailPricePaisa)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">{qtyFormatted}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${p.stockStatus.badgeClass}`}>
                            {p.stockStatus.labelUrdu}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full ${p.expiryStatus.badgeClass}`}>
                          {p.expiryStatus.labelUrdu}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 rounded-lg transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          ترمیم (Edit)
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                {editingProduct ? "آئٹم کی معلومات میں ترمیم (Edit Product)" : "نیا سامان شامل کریں (Add Product)"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    English Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Basmati Rice 1kg"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    اردو نام (Urdu Name)
                  </label>
                  <input
                    type="text"
                    placeholder="مثلاً: باسمتی چاول"
                    value={formData.urduName}
                    onChange={(e) => setFormData({ ...formData, urduName: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    بارکوڈ (Barcode)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 896400012345"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    کیٹیگری (Category)
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  >
                    <option value="">بغیر کیٹیگری (None)</option>
                    {initialData.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.urduName ? `(${c.urduName})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    یونٹ (Unit) *
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value as ItemUnit })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  >
                    <option value="PIECE">Piece (عدد)</option>
                    <option value="KG">Kilogram (کلو)</option>
                    <option value="GRAM">Gram (گرام)</option>
                    <option value="LITER">Litre (لیٹر)</option>
                    <option value="BORI">Bori (بوری)</option>
                    <option value="CARTON">Carton (کارٹن)</option>
                    <option value="DOZEN">Dozen (درجن)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    خرید قیمت PKR (Cost)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.costPaisa}
                    onChange={(e) => setFormData({ ...formData, costPaisa: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    فروخت قیمت PKR (Sale) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.retailPricePaisa}
                    onChange={(e) => setFormData({ ...formData, retailPricePaisa: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    موجودہ اسٹاک (Current Stock)
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.currentStockMilli}
                    onChange={(e) =>
                      setFormData({ ...formData, currentStockMilli: parseFloat(e.target.value || "0") })
                    }
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    کم از کم الرٹ حد (Min Alert)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.minStockAlertMilli}
                    onChange={(e) =>
                      setFormData({ ...formData, minStockAlertMilli: parseFloat(e.target.value || "0") })
                    }
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    میعاد تاریخ (Expiry Date)
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-zinc-600 hover:text-zinc-800 dark:text-zinc-400"
                >
                  منسوخ کریں (Cancel)
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-sm transition"
                >
                  {submitting ? "محفوظ ہو رہا ہے..." : "محفوظ کریں (Save Product)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
