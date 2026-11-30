"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Store,
  Search,
  ShoppingBag,
  Sparkles,
  Plus,
  Minus,
  Check,
  Package,
  Layers,
  ArrowRight,
} from "lucide-react";
import type { CustomerCatalogData, CustomerProductItem } from "../types";
import { getCustomerString } from "../translations";
import { BasketDrawer, BasketItem } from "../components/BasketDrawer";

interface CustomerShopViewProps {
  data: CustomerCatalogData;
  lang?: "en" | "ur";
}

export function CustomerShopView({ data, lang = "en" }: CustomerShopViewProps) {
  const isUrdu = lang === "ur";
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Basket State
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [isBasketOpen, setIsBasketOpen] = useState(false);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const handleAddToBasket = (product: CustomerProductItem) => {
    setBasket((prev) => {
      const existing = prev.find((it) => it.product.id === product.id);
      if (existing) {
        return prev.map((it) =>
          it.product.id === product.id ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [...prev, { product, quantity: 1 }];
    });

    setAddedNotice(product.name);
    setTimeout(() => setAddedNotice(null), 2000);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setBasket((prev) => {
      return prev
        .map((it) => {
          if (it.product.id === productId) {
            const nextQty = it.quantity + delta;
            return nextQty > 0 ? { ...it, quantity: nextQty } : null;
          }
          return it;
        })
        .filter(Boolean) as BasketItem[];
    });
  };

  const handleClearBasket = () => {
    setBasket([]);
  };

  // Filter products
  const filteredProducts = data.products.filter((p) => {
    if (selectedCategory !== "ALL" && p.categoryId !== selectedCategory) {
      return false;
    }
    if (searchTerm.trim().length > 0) {
      const q = searchTerm.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchUrdu = p.urduName ? p.urduName.includes(searchTerm) : false;
      const matchCat = p.categoryName.toLowerCase().includes(q);
      if (!matchName && !matchUrdu && !matchCat) return false;
    }
    return true;
  });

  const totalBasketCount = basket.reduce((acc, it) => acc + it.quantity, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Top Header */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-strong)]">
              {getCustomerString("shopCatalogTitle", lang)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            {getCustomerString("shopCatalogSubtitle", lang)}
          </p>
        </div>

        {totalBasketCount > 0 && (
          <button
            onClick={() => setIsBasketOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-sm transition active:scale-[0.98] shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{getCustomerString("floatingBasketLabel", lang)} ({totalBasketCount})</span>
          </button>
        )}
      </div>

      {/* Featured Offers & Value Bundles */}
      {data.featuredOffers.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--line)] pb-3">
            <Sparkles className="h-4 w-4 text-[var(--warning)]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-strong)]">
              {getCustomerString("bundleOffersTitle", lang)}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.featuredOffers.map((bundle) => (
              <div
                key={bundle.id}
                className="p-5 rounded-2xl bg-[var(--accent-soft)]/40 border border-[var(--line)] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-baseline gap-2">
                    <h4 className="font-bold text-base text-[var(--text-strong)]">
                      {isUrdu ? bundle.titleUrdu : bundle.title}
                    </h4>
                    <span className="text-xs font-bold text-[var(--success)] bg-[var(--success-bg)] px-2 py-0.5 rounded-md">
                      {getCustomerString("bundleSavings", lang)} {bundle.savingsFormatted}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isUrdu ? bundle.descriptionUrdu : bundle.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                  <div className="flex items-baseline gap-2">
                    <span className="font-extrabold text-lg text-[var(--kkgs-pine)]">
                      {bundle.priceFormatted}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] line-through">
                      {bundle.originalPriceFormatted}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      handleAddToBasket({
                        id: bundle.id,
                        name: bundle.title,
                        urduName: bundle.titleUrdu,
                        categoryId: null,
                        categoryName: "Bundle",
                        categoryNameUrdu: "پیکیج",
                        unit: "BUNDLE",
                        retailPricePaisa: "1150000",
                        retailPriceFormatted: bundle.priceFormatted,
                        inStock: true,
                        stockCount: 10,
                        imageUrl: null,
                        isFeatured: true,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--kkgs-pine)] hover:bg-[var(--kkgs-pine)]/90 text-white text-xs font-semibold shadow-xs transition active:scale-[0.98]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>{getCustomerString("addToBasket", lang)}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Catalog Search & Category Filter */}
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder={getCustomerString("searchItemsPlaceholder", lang)}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full ps-10 pe-4 py-2.5 rounded-2xl border border-[var(--line)] bg-[var(--paper)] text-xs text-[var(--text-strong)] focus:outline-hidden focus:border-[var(--kkgs-pine)]"
          />
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs select-none">
          <button
            onClick={() => setSelectedCategory("ALL")}
            className={`px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition ${
              selectedCategory === "ALL"
                ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
                : "bg-[var(--paper)] text-[var(--text-muted)] border border-[var(--line)] hover:text-[var(--text-strong)]"
            }`}
          >
            {getCustomerString("allCategories", lang)}
          </button>
          {data.categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition ${
                selectedCategory === c.id
                  ? "bg-[var(--kkgs-pine)] text-white shadow-xs"
                  : "bg-[var(--paper)] text-[var(--text-muted)] border border-[var(--line)] hover:text-[var(--text-strong)]"
              }`}
            >
              {isUrdu && c.urduName ? c.urduName : c.name} ({c.count})
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {filteredProducts.map((product) => {
          const inBasket = basket.find((it) => it.product.id === product.id);

          return (
            <div
              key={product.id}
              className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-4 shadow-xs flex flex-col justify-between space-y-3 hover:border-[var(--line-strong)] transition"
            >
              <div className="space-y-1.5">
                <div className="h-28 w-full rounded-2xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-center text-[var(--line-strong)]">
                  <Package className="h-10 w-10 text-[var(--kkgs-slate)]/40" />
                </div>

                <div className="flex justify-between items-start pt-1">
                  <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                    {isUrdu ? product.categoryNameUrdu : product.categoryName}
                  </span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                      product.inStock
                        ? "bg-[var(--success-bg)] text-[var(--success)]"
                        : "bg-[var(--danger-bg)] text-[var(--danger)]"
                    }`}
                  >
                    {product.inStock ? getCustomerString("inStock", lang) : getCustomerString("outOfStock", lang)}
                  </span>
                </div>

                <h4 className="font-semibold text-xs sm:text-sm text-[var(--text-strong)] leading-snug line-clamp-2">
                  {isUrdu && product.urduName ? product.urduName : product.name}
                </h4>
              </div>

              <div className="pt-2 border-t border-[var(--line)] space-y-2">
                <div className="flex justify-between items-baseline">
                  <span className="font-extrabold text-sm sm:text-base text-[var(--text-strong)]">
                    {product.retailPriceFormatted}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">/ {product.unit}</span>
                </div>

                {inBasket ? (
                  <div className="flex items-center justify-between bg-[var(--paper)] p-1 rounded-xl border border-[var(--line)] text-xs">
                    <button
                      onClick={() => handleUpdateQuantity(product.id, -1)}
                      className="h-7 w-7 rounded-lg bg-[var(--card)] border border-[var(--line)] flex items-center justify-center font-bold"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="font-bold text-xs">{inBasket.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(product.id, 1)}
                      className="h-7 w-7 rounded-lg bg-[var(--card)] border border-[var(--line)] flex items-center justify-center font-bold"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleAddToBasket(product)}
                    className="w-full py-2 px-3 rounded-xl bg-[var(--paper)] hover:bg-[var(--accent-soft)] hover:text-[var(--kkgs-pine)] border border-[var(--line)] text-xs font-semibold text-[var(--text-strong)] transition active:scale-[0.98] flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{getCustomerString("addToBasket", lang)}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Bottom View Basket Bar on Mobile & Tablet */}
      {totalBasketCount > 0 && (
        <div className="fixed bottom-4 start-4 end-4 sm:start-auto sm:end-8 z-40 max-w-sm sm:w-80 animate-in slide-in-from-bottom duration-200">
          <button
            onClick={() => setIsBasketOpen(true)}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-[var(--kkgs-pine)] text-white shadow-xl hover:bg-[var(--kkgs-pine)]/90 transition active:scale-[0.98]"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              <span className="font-semibold text-xs">{getCustomerString("floatingBasketLabel", lang)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold font-mono">
                {totalBasketCount} items
              </span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>
      )}

      {/* Basket Drawer */}
      <BasketDrawer
        isOpen={isBasketOpen}
        onClose={() => setIsBasketOpen(false)}
        basket={basket}
        onUpdateQuantity={handleUpdateQuantity}
        onClearBasket={handleClearBasket}
        lang={lang}
      />
    </div>
  );
}
