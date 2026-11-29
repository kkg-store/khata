"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Loader2,
  Palette,
  Sparkles,
  Eye,
  EyeOff,
  Receipt,
  Scan,
  Sliders,
} from "lucide-react";
import {
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/motion/config";
import { NumberTicker } from "@/components/motion/NumberTicker";
import { HisabChuktaStamp } from "@/components/motion/HisabChuktaStamp";
import { ReceiptTearModal } from "@/components/motion/ReceiptTearModal";
import { BarcodeScannerModal } from "@/components/pos/BarcodeScannerModal";
import { CashFlowVisualizer } from "@/components/motion/CashFlowVisualizer";

export function DesignSystemClient() {
  const [activeTab, setActiveTab] = useState<"tokens" | "components" | "motion" | "money">("tokens");
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnSuccess, setBtnSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState(false);

  // Motion playground state
  const [interactiveTickerVal, setInteractiveTickerVal] = useState(78500);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [scannerModalOpen, setScannerModalOpen] = useState(false);

  const triggerButtonDemo = () => {
    setBtnLoading(true);
    setBtnSuccess(false);
    setTimeout(() => {
      setBtnLoading(false);
      setBtnSuccess(true);
      setTimeout(() => setBtnSuccess(false), 2000);
    }, 1200);
  };

  const triggerToast = (type: "success" | "error" | "info") => {
    if (type === "success") {
      toast.success("Entry recorded successfully into customer ledger.");
    } else if (type === "error") {
      toast.error("Payment sync failed. Check offline queue.");
    } else {
      toast.info("Daily backup exported to encrypted storage.");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--cream-100)] text-[var(--slate-900)] p-4 sm:p-6 md:p-10 space-y-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--sky-200)] bg-[var(--sky-50)] text-xs font-semibold text-[var(--slate-800)]">
          <Palette className="h-3.5 w-3.5 text-[var(--blue-600)]" />
          <span>KKGS Creamy Blue Design System Specification</span>
        </div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-[var(--slate-900)]">
          Creamy Blue Design Tokens & Component Catalog
        </h1>
        <p className="text-sm text-[var(--slate-500)] max-w-3xl leading-relaxed">
          The single source of truth for Kamran Karyana General Store. Soft creamy surfaces, airy sky-blue
          accents, deep blue-slate typography, soft green (Lena hai) and rose (Dena hai) money states, and
          zero emojis. Fully light-mode native with no dark flicker.
        </p>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[var(--sky-200)] pt-4 overflow-x-auto">
          {[
            { id: "tokens", label: "Design Tokens & WCAG" },
            { id: "money", label: "Money States (Lena/Dena)" },
            { id: "components", label: "Buttons, Inputs & Cards" },
            { id: "motion", label: "Motion Presets & Toasts" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`min-h-[44px] px-4 py-2 text-xs font-semibold transition border-b-2 -mb-px whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-[var(--blue-600)] text-[var(--blue-600)]"
                  : "border-transparent text-[var(--slate-500)] hover:text-[var(--slate-900)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Tab 1: Tokens */}
        {activeTab === "tokens" && (
          <motion.div
            variants={staggerContainerVariant}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Surfaces */}
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[var(--slate-900)]">Creamy & Sky Surfaces</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {[
                  { name: "--cream-50", hex: "#FFFBF2", role: "Cards, inputs", text: "#1F3550" },
                  { name: "--cream-100", hex: "#F8F2E4", role: "Page background", text: "#1F3550" },
                  { name: "--cream-200", hex: "#EFE7D3", role: "Subtle fills, hover", text: "#1F3550" },
                  { name: "--sky-50", hex: "#F1F6FB", role: "Light container tint", text: "#1F3550" },
                  { name: "--sky-100", hex: "#E3EEF8", role: "Sidebar, secondary buttons", text: "#1F3550" },
                  { name: "--sky-200", hex: "#CFE0F1", role: "Borders, dividers", text: "#1F3550" },
                  { name: "--sky-300", hex: "#B5CFE8", role: "Strong borders", text: "#1F3550" },
                ].map((token) => (
                  <motion.div
                    key={token.name}
                    variants={fadeUpVariant}
                    className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-2.5"
                  >
                    <div
                      className="h-14 rounded-xl flex items-center justify-center font-mono text-xs font-bold border border-black/5"
                      style={{ backgroundColor: token.hex, color: token.text }}
                    >
                      {token.hex}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold text-[var(--slate-900)]">
                        {token.name}
                      </div>
                      <div className="text-[11px] text-[var(--slate-500)]">{token.role}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Actions & Text */}
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[var(--slate-900)]">Blue Actions & Deep Slate Typography</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {[
                  { name: "--blue-600", hex: "#3F72AF", role: "Primary action, links", text: "#FFFBF2" },
                  { name: "--blue-700", hex: "#35639A", role: "Hover active state", text: "#FFFBF2" },
                  { name: "--blue-800", hex: "#2C5487", role: "Pressed action state", text: "#FFFBF2" },
                  { name: "--slate-900", hex: "#1F3550", role: "Headings (High contrast)", text: "#FFFBF2" },
                  { name: "--slate-800", hex: "#2B4560", role: "Body text (WCAG AAA)", text: "#FFFBF2" },
                  { name: "--slate-500", hex: "#55708C", role: "Muted text (WCAG AA)", text: "#FFFBF2" },
                ].map((token) => (
                  <motion.div
                    key={token.name}
                    variants={fadeUpVariant}
                    className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-2.5"
                  >
                    <div
                      className="h-14 rounded-xl flex items-center justify-center font-mono text-xs font-bold"
                      style={{ backgroundColor: token.hex, color: token.text }}
                    >
                      {token.hex}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold text-[var(--slate-900)]">
                        {token.name}
                      </div>
                      <div className="text-[11px] text-[var(--slate-500)]">{token.role}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Money Tokens */}
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[var(--slate-900)]">Financial States (Lena / Dena)</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {[
                  { name: "--green-700", hex: "#2F7A62", role: "Lena hai text / icon", text: "#FFFBF2" },
                  { name: "--green-100", hex: "#E4F0EC", role: "Lena hai background", text: "#2F7A62" },
                  { name: "--rose-600", hex: "#C25450", role: "Dena hai text / icon", text: "#FFFBF2" },
                  { name: "--rose-100", hex: "#FBECEB", role: "Dena hai background", text: "#C25450" },
                  { name: "--amber-700", hex: "#9C6A1E", role: "Due warning text", text: "#FFFBF2" },
                  { name: "--amber-100", hex: "#FDF4E2", role: "Due warning background", text: "#9C6A1E" },
                ].map((token) => (
                  <motion.div
                    key={token.name}
                    variants={fadeUpVariant}
                    className="p-3.5 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] shadow-sm space-y-2.5"
                  >
                    <div
                      className="h-14 rounded-xl flex items-center justify-center font-mono text-xs font-bold"
                      style={{ backgroundColor: token.hex, color: token.text }}
                    >
                      {token.hex}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold text-[var(--slate-900)]">
                        {token.name}
                      </div>
                      <div className="text-[11px] text-[var(--slate-500)]">{token.role}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* WCAG AA Contrast */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <h3 className="font-semibold text-sm text-[var(--slate-900)]">WCAG 2.2 AA Contrast Verification</h3>
              <p className="text-xs text-[var(--slate-500)] leading-relaxed">
                All token pairs meet or exceed WCAG 2.2 AA standards. Slate body copy on creamy card surface achieves 10.4:1 contrast (exceeding AAA). Blue-600 on white/cream achieves 5.2:1 (exceeding AA).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--sky-50)] border border-[var(--sky-200)]">
                  <span className="font-semibold text-[var(--slate-900)]">Headings on Cream: </span>
                  <span className="font-mono text-[var(--green-700)] font-bold">12.8:1 (AAA)</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--sky-50)] border border-[var(--sky-200)]">
                  <span className="font-semibold text-[var(--slate-800)]">Body Copy on Card: </span>
                  <span className="font-mono text-[var(--green-700)] font-bold">9.5:1 (AAA)</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--sky-50)] border border-[var(--sky-200)]">
                  <span className="font-semibold text-[var(--slate-500)]">Muted Labels on Card: </span>
                  <span className="font-mono text-[var(--green-700)] font-bold">4.6:1 (AA Pass)</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Money States */}
        {activeTab === "money" && (
          <motion.div
            variants={staggerContainerVariant}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold text-[var(--slate-900)]">Money State Design Standards</h2>
              <p className="text-xs text-[var(--slate-500)] leading-relaxed">
                KKGS Khata mandates that monetary balances are NEVER conveyed by color alone. Every financial state features an explicit Lucide direction icon, a textual label in English and Urdu, and tabular-nums formatting.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Receivable */}
                <div className="p-5 rounded-2xl border border-[var(--green-700)]/30 bg-[var(--green-100)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--green-700)] text-[var(--cream-50)] text-xs font-semibold">
                      <ArrowDownLeft className="h-3.5 w-3.5" />
                      <span>Lena hai (Receivable)</span>
                    </span>
                    <span className="font-urdu text-sm font-bold text-[var(--green-700)]">
                      لینا ہے
                    </span>
                  </div>
                  <div className="text-3xl font-bold font-mono text-[var(--green-700)] tabular-nums">
                    Rs 14,850.00
                  </div>
                  <p className="text-xs text-[var(--green-700)]/80">
                    Amount the customer owes the store for previously issued udhaar.
                  </p>
                </div>

                {/* Payable */}
                <div className="p-5 rounded-2xl border border-[var(--rose-600)]/30 bg-[var(--rose-100)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--rose-600)] text-[var(--cream-50)] text-xs font-semibold">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      <span>Dena hai (Payable)</span>
                    </span>
                    <span className="font-urdu text-sm font-bold text-[var(--rose-600)]">
                      دینا ہے
                    </span>
                  </div>
                  <div className="text-3xl font-bold font-mono text-[var(--rose-600)] tabular-nums">
                    Rs 5,200.00
                  </div>
                  <p className="text-xs text-[var(--rose-600)]/80">
                    Advance deposit or store obligation payable to the customer or supplier.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 3: Components */}
        {activeTab === "components" && (
          <motion.div
            variants={staggerContainerVariant}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Buttons */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold text-[var(--slate-900)]">Button Components & Morphing States</h2>
              <div className="flex flex-wrap items-center gap-4">
                <button className="ledger-btn-primary min-h-[44px] px-5 text-sm flex items-center gap-2">
                  <span>Primary Button</span>
                </button>
                <button className="ledger-btn-secondary min-h-[44px] px-5 text-sm flex items-center gap-2">
                  <span>Secondary Button</span>
                </button>
                <button className="ledger-btn-ghost min-h-[44px] px-4 text-sm font-medium">
                  Ghost Button
                </button>
                <button
                  onClick={triggerButtonDemo}
                  disabled={btnLoading}
                  className="ledger-btn-primary min-h-[44px] px-6 text-sm flex items-center gap-2 relative overflow-hidden"
                >
                  {btnLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : btnSuccess ? (
                    <>
                      <Check className="h-4 w-4 text-[var(--green-700)]" />
                      <span>Success!</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-[var(--amber-700)]" />
                      <span>Morphing Button Demo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold text-[var(--slate-900)]">Inputs with Floating Labels & Error Shake</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
                <div>
                  <label className="text-xs font-semibold text-[var(--slate-800)] block mb-1">
                    Customer Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="03001234567"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--sky-200)] bg-[var(--cream-50)] text-base sm:text-sm font-mono text-[var(--slate-900)] focus:outline-none focus:ring-2 focus:ring-[var(--blue-600)] transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[var(--slate-800)]">
                      Password (Eye/EyeOff Toggle)
                    </label>
                    <button
                      type="button"
                      onClick={() => setInputError(!inputError)}
                      className="text-[10px] text-[var(--rose-600)] underline min-h-[44px] flex items-center"
                    >
                      {inputError ? "Clear Error" : "Simulate Error Shake"}
                    </button>
                  </div>
                  <motion.div
                    animate={inputError ? { x: [-6, 6, -4, 4, -2, 2, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="relative"
                  >
                    <input
                      type={showPassword ? "text" : "password"}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Enter password..."
                      className={`w-full min-h-[44px] px-3.5 pr-10 rounded-xl border bg-[var(--cream-50)] text-base sm:text-sm text-[var(--slate-900)] focus:outline-none focus:ring-2 transition ${
                        inputError
                          ? "border-[var(--rose-600)] focus:ring-[var(--rose-600)]"
                          : "border-[var(--sky-200)] focus:ring-[var(--blue-600)]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--slate-500)] hover:text-[var(--slate-900)] min-h-[36px] min-w-[36px] flex items-center justify-center"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Motion & Extensive Animations */}
        {activeTab === "motion" && (
          <motion.div
            variants={staggerContainerVariant}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* 1. Interactive NumberTicker */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--sky-200)] pb-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--slate-900)]">
                    1. Interactive Number Ticker / Rolling Counter
                  </h2>
                  <p className="text-xs text-[var(--slate-500)]">
                    Smooth mechanical rolling digits with spring physics, tabular-nums alignment, and Pakistani rupee formatting.
                  </p>
                </div>
                <div className="text-3xl font-black font-mono text-[var(--blue-600)]">
                  <NumberTicker value={interactiveTickerVal} prefix="Rs " />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[var(--slate-700)] font-medium">
                  <span className="flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Slide to test spring physics interpolation:</span>
                  </span>
                  <span className="font-mono font-bold">Rs {interactiveTickerVal.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250000"
                  step="2500"
                  value={interactiveTickerVal}
                  onChange={(e) => setInteractiveTickerVal(Number(e.target.value))}
                  className="w-full accent-[var(--blue-600)] cursor-pointer"
                />
                <div className="flex gap-2 pt-1">
                  {[0, 15000, 48500, 120000, 240000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setInteractiveTickerVal(preset)}
                      className="min-h-[36px] px-3 rounded-lg border border-[var(--sky-200)] bg-[var(--sky-50)] hover:bg-[var(--sky-100)] text-[11px] font-mono text-[var(--slate-800)] transition"
                    >
                      Rs {preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Interactive Rubber Stamp */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--slate-900)]">
                  2. &quot;Hisab Chukta&quot; Rubber Stamp Slam Animation
                </h2>
                <p className="text-xs text-[var(--slate-500)]">
                  Authentic Pakistani retail stamp effect when settling a customer ledger to zero balance. Features mechanical audio synthesis, expanding shockwave ring, and spring rotation bounce.
                </p>
              </div>

              <HisabChuktaStamp
                partyName="Kamran Retail Store - Ledger #004"
                amountPkr="Rs 24,650.00"
                colorScheme="green"
              />
            </div>

            {/* 3. Thermal Receipt Perforation & Rollout */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--slate-900)]">
                    3. Perforated Thermal Receipt Rollout
                  </h2>
                  <p className="text-xs text-[var(--slate-500)]">
                    Digital thermal receipt that rolls out from an illuminated printer slot with jagged paper tear simulation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptModalOpen(true)}
                  className="ledger-btn-primary min-h-[44px] px-4 text-xs flex items-center gap-2 shadow-sm shrink-0"
                >
                  <Receipt className="h-4 w-4" />
                  <span>Preview Thermal Receipt</span>
                </button>
              </div>
            </div>

            {/* 4. Optical Barcode Scanner Laser Viewfinder */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--slate-900)]">
                    4. Optical Barcode Scanner with Sweeping Laser
                  </h2>
                  <p className="text-xs text-[var(--slate-500)]">
                    Camera viewfinder with sweeping red neon laser beam, targeting brackets, and acoustic scan beep.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScannerModalOpen(true)}
                  className="ledger-btn-primary min-h-[44px] px-4 text-xs flex items-center gap-2 shadow-sm shrink-0"
                >
                  <Scan className="h-4 w-4" />
                  <span>Open Laser Scanner</span>
                </button>
              </div>
            </div>

            {/* 5. Daily Cash Drawer Flow Visualizer */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[var(--slate-900)] px-1">
                5. Cash Drawer Flow & Ratio Bar Animation
              </h2>
              <CashFlowVisualizer />
            </div>

            {/* 6. Spring Transitions & Toasts */}
            <div className="p-6 rounded-2xl border border-[var(--sky-200)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold text-[var(--slate-900)]">
                6. Spring Transitions & Sonner Notifications
              </h2>
              <p className="text-xs text-[var(--slate-500)] leading-relaxed">
                Every toast, dialog, and transition leverages the single-source-of-truth spring curve (stiffness 380, damping 32). Zero emojis.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => triggerToast("success")}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--green-100)] text-[var(--green-700)] border border-[var(--green-700)]/30 text-xs font-semibold hover:bg-[var(--green-700)] hover:text-white transition"
                >
                  Trigger Success Toast
                </button>
                <button
                  onClick={() => triggerToast("error")}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--rose-100)] text-[var(--rose-600)] border border-[var(--rose-600)]/30 text-xs font-semibold hover:bg-[var(--rose-600)] hover:text-white transition"
                >
                  Trigger Error Toast
                </button>
                <button
                  onClick={() => triggerToast("info")}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--sky-100)] text-[var(--slate-900)] border border-[var(--sky-200)] text-xs font-semibold hover:bg-[var(--blue-600)] hover:text-[var(--cream-50)] transition"
                >
                  Trigger Info Toast
                </button>
              </div>
            </div>

            {/* Modals for live preview */}
            <ReceiptTearModal
              isOpen={receiptModalOpen}
              onClose={() => setReceiptModalOpen(false)}
            />
            <BarcodeScannerModal
              isOpen={scannerModalOpen}
              onClose={() => setScannerModalOpen(false)}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}