"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building,
  Check,
  CreditCard,
  MapPin,
  Phone,
  ShieldAlert,
  Sparkles,
  Store,
} from "lucide-react";
import { onboardOwnerShopAction } from "@/app/actions/auth";
import { Stepper } from "@/components/ui/Stepper";
import { PixelSprite } from "@/components/art/PixelSprite";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function OwnerWelcomeClient({
  dict,
  userName,
  userPhone,
  initialData,
}: {
  dict: Dictionary;
  userName: string;
  userPhone: string;
  initialData: {
    shopName: string;
    fullName: string;
    phone: string;
    address: string;
    tagline: string;
    logoUrl: string;
  };
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);

  // Step 0: Shop Profile
  const [shopName, setShopName] = useState(initialData.shopName);
  const [fullName, setFullName] = useState(initialData.fullName);
  const [phone, setPhone] = useState(initialData.phone || userPhone);
  const [address, setAddress] = useState(initialData.address);
  const [tagline, setTagline] = useState(initialData.tagline);

  // Step 1: Branding & Logo
  const [logoUrl, setLogoUrl] = useState(initialData.logoUrl);
  const [brandColor, setBrandColor] = useState("#15803d");

  // Step 2: Language
  const [lang, setLang] = useState<"en" | "ur">("ur");

  // Step 3: Payment details
  const [cashEnabled, setCashEnabled] = useState(true);
  const [easypaisaNumber, setEasypaisaNumber] = useState("");
  const [easypaisaTitle, setEasypaisaTitle] = useState("");
  const [jazzcashNumber, setJazzcashNumber] = useState("");
  const [jazzcashTitle, setJazzcashTitle] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankIban, setBankIban] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const stepsList = [
    { title: "Store Info" },
    { title: "Branding" },
    { title: "Language" },
    { title: "Payments" },
  ];

  const handleNext = () => {
    setError(null);
    if (currentStep === 0) {
      if (!shopName.trim() || !phone.trim()) {
        setError("Please provide your store name and contact phone number.");
        return;
      }
    }
    setDirection(1);
    setCurrentStep((s) => Math.min(stepsList.length - 1, s + 1));
  };

  const handlePrev = () => {
    setError(null);
    setDirection(-1);
    setCurrentStep((s) => Math.max(0, s - 1));
  };

  const onFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await onboardOwnerShopAction({
        shopName,
        fullName,
        phone,
        address,
        tagline,
        logoUrl,
        lang,
        paymentMethods: {
          cashEnabled,
          easypaisaNumber,
          easypaisaTitle,
          jazzcashNumber,
          jazzcashTitle,
          bankName,
          bankIban,
        },
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      window.location.href = res.data?.redirectTo || "/";
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-2xl bg-[var(--green-100)] text-[var(--green-700)] flex items-center justify-center border border-[var(--green-700)]/20 shadow-sm">
          <PixelSprite name="shop_front" scale={1} label="Shop" />
        </div>
        <div>
          <h1 className="font-serif text-xl font-bold tracking-tight text-[var(--slate-900)]">
            Welcome to {dict.brandShort}
          </h1>
          <p className="text-xs text-[var(--slate-500)]">
            Setup your store in 4 quick steps, {userName || "Shopkeeper"}
          </p>
        </div>
      </div>

      <div className="py-1">
        <Stepper steps={stepsList} currentStep={currentStep} />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, -2, 2, 0] }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl bg-[var(--rose-100)] border border-[var(--rose-600)]/30 px-3.5 py-2.5 text-xs font-medium text-[var(--rose-600)] flex items-start gap-2.5"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {/* STEP 0: STORE PROFILE */}
        {currentStep === 0 && (
          <motion.div
            key="step-0"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Store Short Name (e.g. KKGS)
              </label>
              <div className="relative">
                <Store className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                  placeholder="KKGS"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Full Business Name (for receipts & statements)
              </label>
              <div className="relative">
                <Building className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                  placeholder="Kamran Karyana General Store"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Store Contact Phone
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm font-mono text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                  placeholder="03001234567"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Store Location / Address
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-[var(--slate-500)] absolute start-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] ps-10 pe-3 text-base sm:text-sm text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                  placeholder="Circular Road, Daska"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Receipt Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                placeholder="Aap ka bharosa, hamari pehchan"
              />
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="ledger-btn-primary w-full text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Continue: Branding</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 1: LOGO & BRANDING */}
        {currentStep === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[var(--slate-900)]">
                Logo & Store Identity
              </h2>
              <p className="text-xs text-[var(--slate-500)]">
                Customize how your store appears on printed and digital receipts
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl border border-[var(--sky-200)] bg-[var(--sky-100)] flex items-center justify-center overflow-hidden">
                {logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" />
                ) : (
                  <PixelSprite name="ledger" scale={2} label="Store logo" />
                )}
              </div>
              <div className="space-y-1">
                <div className="font-bold text-xs text-[var(--slate-900)]">{shopName}</div>
                <div className="text-[11px] text-[var(--slate-500)]">{fullName}</div>
                <div className="text-[10px] text-[var(--green-700)] font-semibold">Active Store Theme</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Logo Image URL (Optional)
              </label>
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] px-3 text-base sm:text-xs text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--slate-800)] block">
                Accent Theme Color
              </label>
              <div className="flex gap-2.5">
                {[
                  { hex: "#15803d", name: "Forest Pine" },
                  { hex: "#0f766e", name: "Teal Green" },
                  { hex: "#0369a1", name: "Royal Blue" },
                  { hex: "#4338ca", name: "Indigo Ledger" },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setBrandColor(c.hex)}
                    className={`h-9 flex-1 rounded-xl border text-[10px] font-bold text-white flex items-center justify-center transition shadow-sm ${
                      brandColor === c.hex ? "ring-2 ring-offset-2 ring-[var(--slate-800)] scale-105" : ""
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {brandColor === c.hex && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] px-4 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--slate-800)] hover:bg-[var(--sky-100)] flex items-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="ledger-btn-primary flex-1 text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Continue: Language</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: LANGUAGE & PREFERENCES */}
        {currentStep === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[var(--slate-900)]">
                Default Interface Language
              </h2>
              <p className="text-xs text-[var(--slate-500)]">
                Choose primary language for daily counter operations and receipts
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setLang("ur")}
                className={`p-4 rounded-2xl border text-start transition ${
                  lang === "ur"
                    ? "border-[var(--blue-600)] bg-[var(--sky-100)] text-[var(--blue-800)] ring-1 ring-[var(--blue-600)]"
                    : "border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--cream-100)] text-[var(--slate-800)]"
                }`}
              >
                <div className="font-bold text-sm">اردو (Urdu)</div>
                <div className="text-[11px] text-[var(--slate-500)] mt-0.5">
                  مکمل دکان کھاتہ، رسیدیں اور کیش بک
                </div>
              </button>

              <button
                type="button"
                onClick={() => setLang("en")}
                className={`p-4 rounded-2xl border text-start transition ${
                  lang === "en"
                    ? "border-[var(--blue-600)] bg-[var(--sky-100)] text-[var(--blue-800)] ring-1 ring-[var(--blue-600)]"
                    : "border-[var(--sky-200)] bg-[var(--cream-50)] hover:bg-[var(--cream-100)] text-[var(--slate-800)]"
                }`}
              >
                <div className="font-bold text-sm">English</div>
                <div className="text-[11px] text-[var(--slate-500)] mt-0.5">
                  Standard English ledger & receipts
                </div>
              </button>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] px-4 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--slate-800)] hover:bg-[var(--sky-100)] flex items-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="ledger-btn-primary flex-1 text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Continue: Payment Details</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: PAYMENT ACCOUNTS */}
        {currentStep === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[var(--slate-900)]">
                Payment Collection Accounts
              </h2>
              <p className="text-xs text-[var(--slate-500)]">
                Provide store accounts for customer online khata settlements
              </p>
            </div>

            {/* Cash in Hand */}
            <label className="flex items-center gap-2.5 text-xs text-[var(--slate-800)] cursor-pointer select-none p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)]">
              <input
                type="checkbox"
                checked={cashEnabled}
                onChange={(e) => setCashEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--blue-600)] border-[var(--sky-200)]"
              />
              <span className="font-semibold">Enable Cash Counter Payments</span>
            </label>

            {/* Easypaisa */}
            <div className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-2.5">
              <div className="text-xs font-bold text-[var(--slate-900)] flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[var(--green-700)]" />
                <span>Easypaisa Account</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={easypaisaTitle}
                  onChange={(e) => setEasypaisaTitle(e.target.value)}
                  className="w-full min-h-[38px] rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs text-[var(--slate-900)]"
                  placeholder="Account Title"
                />
                <input
                  type="tel"
                  value={easypaisaNumber}
                  onChange={(e) => setEasypaisaNumber(e.target.value)}
                  className="w-full min-h-[38px] rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs font-mono text-[var(--slate-900)]"
                  placeholder="03001234567"
                />
              </div>
            </div>

            {/* JazzCash */}
            <div className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-2.5">
              <div className="text-xs font-bold text-[var(--slate-900)] flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[var(--amber-700)]" />
                <span>JazzCash Account</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={jazzcashTitle}
                  onChange={(e) => setJazzcashTitle(e.target.value)}
                  className="w-full min-h-[38px] rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs text-[var(--slate-900)]"
                  placeholder="Account Title"
                />
                <input
                  type="tel"
                  value={jazzcashNumber}
                  onChange={(e) => setJazzcashNumber(e.target.value)}
                  className="w-full min-h-[38px] rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs font-mono text-[var(--slate-900)]"
                  placeholder="03007654321"
                />
              </div>
            </div>

            {/* Bank details */}
            <div className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-2.5">
              <div className="text-xs font-bold text-[var(--slate-900)] flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 text-[var(--blue-700)]" />
                <span>Bank Account (Optional)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full min-h-[38px] rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs text-[var(--slate-900)]"
                  placeholder="Bank Name (e.g. HBL)"
                />
                <input
                  type="text"
                  value={bankIban}
                  onChange={(e) => setBankIban(e.target.value)}
                  className="w-full min-h-[38px] rounded-lg border border-[var(--sky-200)] bg-[var(--cream-50)] px-2.5 text-xs font-mono text-[var(--slate-900)]"
                  placeholder="PK00HABB..."
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] px-4 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--slate-800)] hover:bg-[var(--sky-100)] flex items-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={onFinalSubmit}
                disabled={isPending}
                className="ledger-btn-primary flex-1 text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm"
              >
                {isPending ? (
                  <span>Setting up store...</span>
                ) : (
                  <>
                    <span>Finish Setup & Launch Store</span>
                    <Sparkles className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
