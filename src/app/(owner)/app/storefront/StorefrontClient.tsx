"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  Store,
  Clock,
  Truck,
  Plus,
  Trash2,
  Tag,
  Package,
  Share2,
  ExternalLink,
  QrCode,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Printer,
  ShieldCheck,
} from "lucide-react";
import {
  updateStorefrontSettingsAction,
  type StorefrontSettings,
  type DeliveryArea,
  type TimeSlot,
  type StoreOffer,
  type ProductBundle,
} from "@/app/actions/storefront";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface StorefrontClientProps {
  initialSettings: StorefrontSettings;
  shopSlug: string;
  shopName: string;
  phone: string;
  lang: "en" | "ur";
  dict: Dictionary;
}

export function StorefrontClient({
  initialSettings,
  shopSlug,
  shopName,
  phone,
  lang,
  dict,
}: StorefrontClientProps) {
  const isUrdu = lang === "ur";
  const [settings, setSettings] = useState<StorefrontSettings>(initialSettings);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Modals
  const [isAddAreaOpen, setIsAddAreaOpen] = useState(false);
  const [isAddOfferOpen, setIsAddOfferOpen] = useState(false);
  const [isAddBundleOpen, setIsAddBundleOpen] = useState(false);
  const [isQrPosterOpen, setIsQrPosterOpen] = useState(false);

  // New Area Form
  const [newArea, setNewArea] = useState({
    name: "",
    feePkr: "50",
    freeAbovePkr: "1500",
  });

  // New Offer Form
  const [newOffer, setNewOffer] = useState({
    title: "",
    titleUrdu: "",
    discountPercent: 10,
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  });

  // New Bundle Form
  const [newBundle, setNewBundle] = useState({
    name: "",
    nameUrdu: "",
    items: "",
    pricePkr: "2500",
    originalPkr: "2800",
  });

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleCopyLink = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/me/shop`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    showToast("success", isUrdu ? "دکان کا لنک کاپی ہو گیا" : "Store link copied to clipboard");
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handlePublishChanges = () => {
    startTransition(async () => {
      try {
        const res = await updateStorefrontSettingsAction(settings);
        if (res.success) {
          showToast(
            "success",
            dict.settings?.saveToast || (isUrdu ? "ترتیبات کامیابی سے محفوظ ہو گئیں" : "Storefront settings published successfully")
          );
        }
      } catch (err: unknown) {
        showToast("error", (err as Error).message || "Failed to update storefront settings");
      }
    });
  };

  const handleDiscardChanges = () => {
    setSettings(initialSettings);
    showToast("success", isUrdu ? "تبدیلیاں مسترد کر دی گئیں" : "Changes reverted to last saved state");
  };

  // Delivery Areas Management
  const handleAddArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArea.name) return;

    const area: DeliveryArea = {
      id: `area-${Date.now()}`,
      name: newArea.name,
      feePaisa: Math.round(parseFloat(newArea.feePkr || "0") * 100),
      freeAbovePaisa: Math.round(parseFloat(newArea.freeAbovePkr || "0") * 100),
    };

    setSettings({
      ...settings,
      deliveryAreas: [...settings.deliveryAreas, area],
    });
    setNewArea({ name: "", feePkr: "50", freeAbovePkr: "1500" });
    setIsAddAreaOpen(false);
  };

  const handleRemoveArea = (id: string) => {
    setSettings({
      ...settings,
      deliveryAreas: settings.deliveryAreas.filter((a) => a.id !== id),
    });
  };

  // Time Slots Toggle
  const handleToggleSlot = (id: string) => {
    setSettings({
      ...settings,
      timeSlots: settings.timeSlots.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    });
  };

  // Offers Management
  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOffer.title) return;

    const offer: StoreOffer = {
      id: `offer-${Date.now()}`,
      title: newOffer.title,
      titleUrdu: newOffer.titleUrdu || newOffer.title,
      discountPercent: Number(newOffer.discountPercent),
      startDate: newOffer.startDate,
      endDate: newOffer.endDate,
      active: true,
    };

    setSettings({
      ...settings,
      offers: [...settings.offers, offer],
    });
    setIsAddOfferOpen(false);
  };

  const handleToggleOffer = (id: string) => {
    setSettings({
      ...settings,
      offers: settings.offers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)),
    });
  };

  const handleRemoveOffer = (id: string) => {
    setSettings({
      ...settings,
      offers: settings.offers.filter((o) => o.id !== id),
    });
  };

  // Bundles Management
  const handleAddBundle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBundle.name || !newBundle.items) return;

    const bundle: ProductBundle = {
      id: `bundle-${Date.now()}`,
      name: newBundle.name,
      nameUrdu: newBundle.nameUrdu || newBundle.name,
      items: newBundle.items,
      pricePaisa: Math.round(parseFloat(newBundle.pricePkr || "0") * 100),
      originalPaisa: Math.round(parseFloat(newBundle.originalPkr || "0") * 100),
      active: true,
    };

    setSettings({
      ...settings,
      bundles: [...settings.bundles, bundle],
    });
    setIsAddBundleOpen(false);
  };

  const handleToggleBundle = (id: string) => {
    setSettings({
      ...settings,
      bundles: settings.bundles.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
    });
  };

  const handleRemoveBundle = (id: string) => {
    setSettings({
      ...settings,
      bundles: settings.bundles.filter((b) => b.id !== id),
    });
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--kkgs-pine)] rounded-xl">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                {dict.storefront?.title || (isUrdu ? "آن لائن دکان اور ترسیل" : "Online Storefront Management")}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)] mt-0.5">
                {isUrdu
                  ? "گاہکوں کے لیے دکان کی دستیابی، ڈلیوری زونز، خصوصی آفرز اور کیو آر پوسٹر"
                  : "Manage store status, delivery rates, operating time slots, and special bundle offers."}
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 min-h-[44px]"
          >
            {copiedLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            <span>{dict.storefront?.copyShopLink || (isUrdu ? "لنک کاپی کریں" : "Copy store link")}</span>
          </Button>

          <Link href="/me/shop" target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" className="flex items-center gap-1.5 min-h-[44px]">
              <ExternalLink className="h-4 w-4" />
              <span>{dict.storefront?.previewCustomer || (isUrdu ? "گاہک کے طور پر دیکھیں" : "Preview store")}</span>
            </Button>
          </Link>

          <Button
            variant="secondary"
            onClick={() => setIsQrPosterOpen(true)}
            className="flex items-center gap-1.5 min-h-[44px]"
          >
            <QrCode className="h-4 w-4" />
            <span>{dict.storefront?.downloadPoster || (isUrdu ? "کیو آر پوسٹر" : "QR Poster")}</span>
          </Button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          role="alert"
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 transition-all ${
            feedback.type === "success"
              ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)] border-[var(--kkgs-pine)]/20"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--kkgs-pine)]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* SECTION 1: STORE STATUS & OPERATIONAL HOURS */}
      <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Clock className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.storefront?.shopStatus || (isUrdu ? "دکان کی موجودہ حالت (Live Store Status)" : "Live Store Status")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "آن لائن گاہکوں کو دکھائیں کہ آیا دکان ابھی آرڈرز وصول کر رہی ہے یا بند ہے"
                : "Controls customer ordering availability on the online storefront."}
            </p>
          </div>

          <Badge variant={settings.status === "OPEN" ? "success" : settings.status === "BACK_AT" ? "warning" : "default"}>
            {settings.status === "OPEN"
              ? isUrdu ? "کھلی ہے (Open)" : "Open"
              : settings.status === "BACK_AT"
              ? isUrdu ? `واپسی: ${settings.backAtTime}` : `Back at: ${settings.backAtTime}`
              : isUrdu ? "بند ہے (Closed)" : "Closed"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setSettings({ ...settings, status: "OPEN" })}
            className={`p-4 rounded-xl border text-start transition min-h-[44px] ${
              settings.status === "OPEN"
                ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] ring-1 ring-[var(--kkgs-pine)]"
                : "bg-white border-[var(--line)] text-[var(--kkgs-slate)] hover:border-[var(--kkgs-pine)]"
            }`}
          >
            <div className="font-bold text-sm text-[var(--kkgs-pine)] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
              <span>{dict.storefront?.statusOpen || (isUrdu ? "دکان کھلی ہے" : "Open for orders")}</span>
            </div>
            <div className="text-xs text-[var(--kkgs-slate)] mt-1">
              {isUrdu ? "فوری آرڈرز قبول کریں" : "Accept immediate home delivery orders"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSettings({ ...settings, status: "BACK_AT" })}
            className={`p-4 rounded-xl border text-start transition min-h-[44px] ${
              settings.status === "BACK_AT"
                ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] ring-1 ring-[var(--kkgs-pine)]"
                : "bg-white border-[var(--line)] text-[var(--kkgs-slate)] hover:border-[var(--kkgs-pine)]"
            }`}
          >
            <div className="font-bold text-sm text-[var(--kkgs-pine)] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span>{isUrdu ? "کچھ دیر میں واپسی" : "Back at specific time"}</span>
            </div>
            <div className="text-xs text-[var(--kkgs-slate)] mt-1">
              {isUrdu ? "عارضی وقفہ (نماز، دوپہر کا کھانا)" : "Short pause for prayer or rest"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSettings({ ...settings, status: "CLOSED" })}
            className={`p-4 rounded-xl border text-start transition min-h-[44px] ${
              settings.status === "CLOSED"
                ? "bg-[var(--accent-soft)] border-[var(--kkgs-pine)] text-[var(--kkgs-pine)] ring-1 ring-[var(--kkgs-pine)]"
                : "bg-white border-[var(--line)] text-[var(--kkgs-slate)] hover:border-[var(--kkgs-pine)]"
            }`}
          >
            <div className="font-bold text-sm text-[var(--kkgs-pine)] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
              <span>{dict.storefront?.statusClosed || (isUrdu ? "دکان بند ہے" : "Closed")}</span>
            </div>
            <div className="text-xs text-[var(--kkgs-slate)] mt-1">
              {isUrdu ? "نئے آرڈرز موصول نہ کریں" : "Stop receiving new orders today"}
            </div>
          </button>
        </div>

        {settings.status === "BACK_AT" && (
          <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)] flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-semibold text-[var(--kkgs-pine)] whitespace-nowrap">
              {isUrdu ? "واپسی کا وقت منتخب کریں:" : "Select back-at time:"}
            </span>
            <Input
              type="text"
              value={settings.backAtTime}
              onChange={(e) => setSettings({ ...settings, backAtTime: e.target.value })}
              placeholder="05:00 PM"
              className="max-w-xs"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
              {dict.storefront?.minOrder || (isUrdu ? "کم از کم آرڈر کی حد (روپے)" : "Minimum Order Value (PKR)")}
            </label>
            <Input
              type="number"
              value={(settings.minOrderPaisa / 100).toString()}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  minOrderPaisa: Math.round(parseFloat(e.target.value || "0") * 100),
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
              {isUrdu ? "مفت ڈلیوری کی حد (روپے)" : "Free Delivery Threshold (PKR)"}
            </label>
            <Input
              type="number"
              value={(settings.freeDeliveryThresholdPaisa / 100).toString()}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  freeDeliveryThresholdPaisa: Math.round(parseFloat(e.target.value || "0") * 100),
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
              {isUrdu ? "اوسط ڈلیوری وقت (منٹ)" : "Est. Delivery Time (Mins)"}
            </label>
            <Input
              type="number"
              value={settings.estimatedDeliveryMins.toString()}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  estimatedDeliveryMins: parseInt(e.target.value || "30", 10),
                })
              }
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: DELIVERY AREAS & CHARGES */}
      <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Truck className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.storefront?.deliveryAreas || (isUrdu ? "ڈلیوری کے علاقے اور چارجز" : "Delivery Zones & Charges")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "مختلف علاقوں کے لیے مخصوص ڈلیوری فیس اور مفت ڈلیوری کی حدیں مقرر کریں"
                : "Define delivery charges by neighborhood and threshold for free shipping."}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsAddAreaOpen(true)}
            className="flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا علاقہ شامل کریں" : "Add area"}</span>
          </Button>
        </div>

        <div className="divide-y divide-[var(--line)]">
          {settings.deliveryAreas.map((area) => (
            <div key={area.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[var(--kkgs-pine)]">{area.name}</div>
                <div className="text-xs text-[var(--kkgs-slate)]">
                  {isUrdu ? "ڈلیوری فیس:" : "Delivery Fee:"} Rs. {(area.feePaisa / 100).toLocaleString("en-PK")} •{" "}
                  {isUrdu ? "مفت ڈلیوری اوپر:" : "Free above:"} Rs. {(area.freeAbovePaisa / 100).toLocaleString("en-PK")}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveArea(area.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                aria-label="Remove delivery area"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: DELIVERY TIME SLOTS */}
      <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
            <Clock className="h-5 w-5 text-[var(--kkgs-pine)]" />
            <span>{dict.storefront?.timeSlots || (isUrdu ? "ڈلیوری کے اوقات (Time Slots)" : "Delivery Time Slots")}</span>
          </h3>
          <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
            {isUrdu
              ? "گاہک کو آرڈر دیتے وقت اپنی پسند کا وقت منتخب کرنے کی سہولت دیں"
              : "Active slots offered to customers during online checkout."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {settings.timeSlots.map((slot) => (
            <div
              key={slot.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between transition ${
                slot.active ? "bg-[var(--paper)] border-[var(--line-strong)]" : "bg-white border-[var(--line)] opacity-60"
              }`}
            >
              <div>
                <div className="font-bold text-xs sm:text-sm text-[var(--kkgs-pine)]">
                  {isUrdu ? slot.labelUrdu : slot.label}
                </div>
                <div className="text-[11px] text-[var(--kkgs-slate)]">
                  {slot.active ? (isUrdu ? "فعال" : "Active") : (isUrdu ? "غیر فعال" : "Disabled")}
                </div>
              </div>

              <Switch
                checked={slot.active}
                onChange={() => handleToggleSlot(slot.id)}
                aria-label={`Toggle slot ${slot.label}`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: SPECIAL OFFERS */}
      <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Tag className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.storefront?.offers || (isUrdu ? "خصوصی رعایتیں (Special Offers)" : "Promotional Offers")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "دکان کے آن لائن پیج پر نمایاں ہونے والے بینرز اور ڈسکاؤنٹ"
                : "Active percentage discounts displayed on customer storefront."}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsAddOfferOpen(true)}
            className="flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نئی آفر شامل کریں" : "Add offer"}</span>
          </Button>
        </div>

        <div className="divide-y divide-[var(--line)]">
          {settings.offers.map((offer) => (
            <div key={offer.id} className="py-3 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-bold text-sm text-[var(--kkgs-pine)] flex items-center gap-2">
                  <span>{isUrdu ? offer.titleUrdu : offer.title}</span>
                  <Badge variant="success">{offer.discountPercent}% OFF</Badge>
                </div>
                <div className="text-xs text-[var(--kkgs-slate)]">
                  {isUrdu ? "مدت:" : "Valid:"} {offer.startDate} — {offer.endDate}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={offer.active}
                  onChange={() => handleToggleOffer(offer.id)}
                  aria-label={`Toggle offer ${offer.title}`}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveOffer(offer.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                  aria-label="Remove offer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 5: PRODUCT BUNDLES */}
      <div className="bg-white rounded-[16px] border border-[var(--line)] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[var(--kkgs-pine)] flex items-center gap-2">
              <Package className="h-5 w-5 text-[var(--kkgs-pine)]" />
              <span>{dict.storefront?.bundles || (isUrdu ? "راشن پیک و بنڈلز (Product Bundles)" : "Grocery Bundles")}</span>
            </h3>
            <p className="text-xs text-[var(--kkgs-slate)] mt-0.5">
              {isUrdu
                ? "ہفتہ وار یا ماہانہ راشن پیکجس جنہیں گاہک 1-کلک میں آرڈر کر سکیں"
                : "Pre-packaged grocery packs with special combo pricing."}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsAddBundleOpen(true)}
            className="flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>{isUrdu ? "نیا بنڈل بنائیں" : "Create bundle"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {settings.bundles.map((bundle) => (
            <div key={bundle.id} className="p-4 rounded-xl border border-[var(--line)] bg-[var(--paper)] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-[var(--kkgs-pine)]">
                    {isUrdu ? bundle.nameUrdu : bundle.name}
                  </div>
                  <div className="text-xs text-[var(--kkgs-slate)] mt-0.5">{bundle.items}</div>
                </div>
                <Switch
                  checked={bundle.active}
                  onChange={() => handleToggleBundle(bundle.id)}
                  aria-label={`Toggle bundle ${bundle.name}`}
                />
              </div>

              <div className="flex items-baseline justify-between pt-2 border-t border-[var(--line)]">
                <div>
                  <span className="text-base font-bold text-[var(--kkgs-pine)]">
                    Rs. {(bundle.pricePaisa / 100).toLocaleString("en-PK")}
                  </span>
                  <span className="ms-2 text-xs line-through text-[var(--kkgs-slate)]">
                    Rs. {(bundle.originalPaisa / 100).toLocaleString("en-PK")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveBundle(bundle.id)}
                  className="text-xs text-red-600 hover:underline min-h-[36px]"
                >
                  {isUrdu ? "حذف کریں" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER SAVE BAR */}
      <div className="sticky bottom-4 z-20 p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-[var(--line)] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-[var(--kkgs-slate)] text-center sm:text-start">
          {isUrdu
            ? "تبدیلیاں نافذ کرنے کے لیے 'تبدیلیاں محفوظ کریں' بٹن دبائیں"
            : "Click 'Publish changes' to apply storefront updates immediately."}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button
            variant="secondary"
            onClick={handleDiscardChanges}
            disabled={isPending}
            className="flex-1 sm:flex-none min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4 me-1.5" />
            <span>{dict.settings?.discardChanges || (isUrdu ? "منسوخ" : "Discard")}</span>
          </Button>

          <Button
            variant="primary"
            onClick={handlePublishChanges}
            disabled={isPending}
            className="flex-1 sm:flex-none min-h-[44px]"
          >
            <Save className="h-4 w-4 me-1.5" />
            <span>{isPending ? (isUrdu ? "محفوظ ہو رہا ہے..." : "Publishing...") : (dict.storefront?.publishChanges || (isUrdu ? "تبدیلیاں محفوظ کریں" : "Publish changes"))}</span>
          </Button>
        </div>
      </div>

      {/* ADD AREA DIALOG */}
      <Dialog open={isAddAreaOpen} onOpenChange={setIsAddAreaOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isUrdu ? "نیا ڈلیوری علاقہ شامل کریں" : "Add Delivery Area"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddArea} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "علاقے کا نام" : "Area Name"}
              </label>
              <Input
                required
                value={newArea.name}
                onChange={(e) => setNewArea({ ...newArea, name: e.target.value })}
                placeholder={isUrdu ? "مثلاً مین بازار، گلشن اقبال" : "e.g. Model Town Phase 1"}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "ڈلیوری چارجز (روپے)" : "Delivery Fee (PKR)"}
              </label>
              <Input
                required
                type="number"
                value={newArea.feePkr}
                onChange={(e) => setNewArea({ ...newArea, feePkr: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "مفت ڈلیوری اگر آرڈر اس سے زیادہ ہو (روپے)" : "Free Above (PKR)"}
              </label>
              <Input
                required
                type="number"
                value={newArea.freeAbovePkr}
                onChange={(e) => setNewArea({ ...newArea, freeAbovePkr: e.target.value })}
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsAddAreaOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary">
                {isUrdu ? "شامل کریں" : "Add zone"}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>

      {/* ADD OFFER DIALOG */}
      <Dialog open={isAddOfferOpen} onOpenChange={setIsAddOfferOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isUrdu ? "نئی ڈسکاؤنٹ آفر بنائیں" : "Create Promotional Offer"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddOffer} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "آفر کا عنوان (English)" : "Offer Title (English)"}
              </label>
              <Input
                required
                value={newOffer.title}
                onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                placeholder="10% Off Cooking Oil & Ghee"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "آفر کا عنوان (اردو)" : "Offer Title (Urdu)"}
              </label>
              <Input
                value={newOffer.titleUrdu}
                onChange={(e) => setNewOffer({ ...newOffer, titleUrdu: e.target.value })}
                placeholder="کوکنگ آئل اور گھی پر 10 فیصد رعایت"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "ڈسکاؤنٹ فیصد (%)" : "Discount Percentage (%)"}
              </label>
              <Input
                type="number"
                value={newOffer.discountPercent.toString()}
                onChange={(e) => setNewOffer({ ...newOffer, discountPercent: parseInt(e.target.value || "10", 10) })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "شروع تاریخ" : "Start Date"}
                </label>
                <Input
                  type="date"
                  value={newOffer.startDate}
                  onChange={(e) => setNewOffer({ ...newOffer, startDate: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "اختتام تاریخ" : "End Date"}
                </label>
                <Input
                  type="date"
                  value={newOffer.endDate}
                  onChange={(e) => setNewOffer({ ...newOffer, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsAddOfferOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary">
                {isUrdu ? "آفر بنائیں" : "Save offer"}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>

      {/* ADD BUNDLE DIALOG */}
      <Dialog open={isAddBundleOpen} onOpenChange={setIsAddBundleOpen}>
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>{isUrdu ? "نیا پروڈکٹ بنڈل بنائیں" : "Create Grocery Bundle"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddBundle} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "بنڈل کا نام (English)" : "Bundle Name (English)"}
              </label>
              <Input
                required
                value={newBundle.name}
                onChange={(e) => setNewBundle({ ...newBundle, name: e.target.value })}
                placeholder="Weekly Ration Pack"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "بنڈل کا نام (اردو)" : "Bundle Name (Urdu)"}
              </label>
              <Input
                value={newBundle.nameUrdu}
                onChange={(e) => setNewBundle({ ...newBundle, nameUrdu: e.target.value })}
                placeholder="ہفتہ وار راشن پیک"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                {isUrdu ? "اشیاء کی فہرست" : "Included Items"}
              </label>
              <Input
                required
                value={newBundle.items}
                onChange={(e) => setNewBundle({ ...newBundle, items: e.target.value })}
                placeholder="Atta 10kg, Daal 1kg, Sugar 2kg, Oil 2L"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "بنڈل قیمت (روپے)" : "Bundle Price (PKR)"}
                </label>
                <Input
                  type="number"
                  value={newBundle.pricePkr}
                  onChange={(e) => setNewBundle({ ...newBundle, pricePkr: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--kkgs-pine)] mb-1">
                  {isUrdu ? "اصل قیمت (روپے)" : "Original Price (PKR)"}
                </label>
                <Input
                  type="number"
                  value={newBundle.originalPkr}
                  onChange={(e) => setNewBundle({ ...newBundle, originalPkr: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsAddBundleOpen(false)}>
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary">
                {isUrdu ? "بنڈل محفوظ کریں" : "Save bundle"}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>

      {/* QR POSTER MODAL */}
      <Dialog open={isQrPosterOpen} onOpenChange={setIsQrPosterOpen} className="max-w-xl">
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {dict.storefront?.downloadPoster || (isUrdu ? "دکان کا کیو آر پوسٹر" : "Shop Printable QR Poster")}
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 bg-white border-2 border-[var(--line-strong)] rounded-2xl text-center space-y-4">
            <div className="border-b border-[var(--line)] pb-3">
              <div className="text-[11px] font-bold tracking-widest text-[var(--kkgs-pine)] uppercase">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
              <h2 className="text-2xl font-bold text-[var(--kkgs-pine)] mt-1">{shopName}</h2>
              <p className="text-xs text-[var(--kkgs-slate)]">فون: {phone}</p>
            </div>

            {/* Stylized QR placeholder */}
            <div className="flex justify-center p-4">
              <div className="p-4 bg-[var(--paper)] border-2 border-[var(--kkgs-pine)] rounded-2xl">
                <QrCode className="h-44 w-44 text-[var(--kkgs-pine)]" />
              </div>
            </div>

            <div className="text-xs text-[var(--kkgs-slate)]">
              {isUrdu
                ? "آن لائن آرڈر اور کھاتہ ادائیگی کے لیے موبائل کیمرہ سے اسکین کریں"
                : "Scan with your phone camera to order groceries or make khata payments."}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsQrPosterOpen(false)}>
              {isUrdu ? "بند کریں" : "Close"}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                window.print();
              }}
              className="flex items-center gap-1.5"
            >
              <Printer className="h-4 w-4" />
              <span>{isUrdu ? "پوسٹر پرنٹ کریں" : "Print A4 poster"}</span>
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
