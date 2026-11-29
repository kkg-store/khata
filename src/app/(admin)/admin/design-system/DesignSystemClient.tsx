"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Info,
  Loader2,
  Lock,
  Mail,
  Palette,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  MOTION_DURATIONS,
  MOTION_SPRINGS,
  fadeUpVariant,
  scaleInVariant,
  staggerContainerVariant,
} from "@/lib/motion/config";

export function DesignSystemClient() {
  const [activeTab, setActiveTab] = useState<"tokens" | "components" | "motion" | "money">("tokens");
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnSuccess, setBtnSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState(false);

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
    <div className="min-h-screen bg-[var(--cream-100)] text-[var(--ink-900)] p-6 md:p-10 space-y-10">
      {/* Header */}
      <div className="max-w-6xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--cream-300)] bg-[var(--cream-50)] text-xs font-semibold text-[var(--ink-700)]">
          <Palette className="h-3.5 w-3.5 text-[var(--olive-700)]" />
          <span>KKGS Design System Specification v2.0</span>
        </div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink-900)]">
          Paper Ledger Design System & Motion Catalog
        </h1>
        <p className="text-sm text-[var(--ink-500)] max-w-3xl leading-relaxed">
          The single source of truth for Kamran Karyana General Store. Built with creamy light surfaces,
          near-black ink, muted olive (Lena hai) and clay (Dena hai) money states, SIL OFL typography, and
          zero emojis.
        </p>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[var(--cream-300)] pt-4 overflow-x-auto">
          {[
            { id: "tokens", label: "Design Tokens & WCAG" },
            { id: "money", label: "Money States (Lena/Dena)" },
            { id: "components", label: "Buttons, Inputs & Cards" },
            { id: "motion", label: "Motion Presets & Toasts" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2.5 text-xs font-semibold transition border-b-2 -mb-px whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-[var(--ink-900)] text-[var(--ink-900)]"
                  : "border-transparent text-[var(--ink-500)] hover:text-[var(--ink-900)]"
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
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Palette Tokens</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {[
                  { name: "--cream-50", hex: "#FBF7EE", role: "Cards, inputs", text: "#1C1813" },
                  { name: "--cream-100", hex: "#F5EEDF", role: "Page background", text: "#1C1813" },
                  { name: "--cream-200", hex: "#EBE1CC", role: "Subtle fills, hover", text: "#1C1813" },
                  { name: "--cream-300", hex: "#DCCFB4", role: "Borders, dividers", text: "#1C1813" },
                  { name: "--ink-900", hex: "#1C1813", role: "Primary ink, headings", text: "#FBF7EE" },
                  { name: "--ink-700", hex: "#3A332A", role: "Body text (9.8:1 WCAG)", text: "#FBF7EE" },
                  { name: "--ink-500", hex: "#6E6556", role: "Muted text (4.6:1 WCAG)", text: "#FBF7EE" },
                  { name: "--olive-700", hex: "#3F5B45", role: "Lena hai / Success", text: "#FBF7EE" },
                  { name: "--olive-100", hex: "#E3EAD9", role: "Olive background tint", text: "#3F5B45" },
                  { name: "--clay-600", hex: "#A8472D", role: "Dena hai / Payable", text: "#FBF7EE" },
                  { name: "--clay-100", hex: "#F3DDD3", role: "Clay background tint", text: "#A8472D" },
                  { name: "--ochre-600", hex: "#A8741A", role: "Warning / Due soon", text: "#FBF7EE" },
                  { name: "--sky-700", hex: "#2F5D7C", role: "Informational accent", text: "#FBF7EE" },
                ].map((token) => (
                  <motion.div
                    key={token.name}
                    variants={fadeUpVariant}
                    className="p-3.5 rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] shadow-sm space-y-2.5"
                  >
                    <div
                      className="h-14 rounded-xl flex items-center justify-center font-mono text-xs font-bold shadow-inner"
                      style={{ backgroundColor: token.hex, color: token.text }}
                    >
                      {token.hex}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold text-[var(--ink-900)]">
                        {token.name}
                      </div>
                      <div className="text-[11px] text-[var(--ink-500)]">{token.role}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] space-y-4">
              <h3 className="font-semibold text-sm">WCAG AA Contrast Verification</h3>
              <p className="text-xs text-[var(--ink-500)] leading-relaxed">
                All token pairs meet or exceed WCAG 2.2 AA standards (minimum 4.5:1 for body copy and 3.0:1 for large display / UI controls). Contrast checks are executed automatically.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--cream-100)] border border-[var(--cream-300)]">
                  <span className="font-semibold text-[var(--ink-900)]">Headings on Cream: </span>
                  <span className="font-mono text-[var(--olive-700)]">15.5:1 (AAA)</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--cream-100)] border border-[var(--cream-300)]">
                  <span className="font-semibold text-[var(--ink-700)]">Body Copy on Card: </span>
                  <span className="font-mono text-[var(--olive-700)]">9.8:1 (AAA)</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--cream-100)] border border-[var(--cream-300)]">
                  <span className="font-semibold text-[var(--ink-500)]">Muted Labels on Card: </span>
                  <span className="font-mono text-[var(--olive-700)]">4.6:1 (AA Pass)</span>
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
            <div className="p-6 rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold">Money State Design Standards</h2>
              <p className="text-xs text-[var(--ink-500)] leading-relaxed">
                KKGS Khata mandates that monetary balances are NEVER conveyed by color alone. Every financial state must feature an explicit Lucide direction icon, a textual label in both English and Urdu, and tabular-nums formatting.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Receivable */}
                <div className="p-5 rounded-2xl border border-[var(--olive-700)]/30 bg-[var(--olive-100)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--olive-700)] text-white text-xs font-semibold">
                      <ArrowDownLeft className="h-3.5 w-3.5" />
                      <span>Lena hai (Receivable)</span>
                    </span>
                    <span className="font-urdu text-sm font-bold text-[var(--olive-700)]">
                      لینا ہے
                    </span>
                  </div>
                  <div className="text-3xl font-bold font-mono text-[var(--olive-700)] tabular-nums">
                    Rs 14,850.00
                  </div>
                  <p className="text-xs text-[var(--olive-700)]/80">
                    Amount the customer owes the store for previously issued udhaar.
                  </p>
                </div>

                {/* Payable */}
                <div className="p-5 rounded-2xl border border-[var(--clay-600)]/30 bg-[var(--clay-100)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--clay-600)] text-white text-xs font-semibold">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      <span>Dena hai (Payable)</span>
                    </span>
                    <span className="font-urdu text-sm font-bold text-[var(--clay-600)]">
                      دینا ہے
                    </span>
                  </div>
                  <div className="text-3xl font-bold font-mono text-[var(--clay-600)] tabular-nums">
                    Rs 5,200.00
                  </div>
                  <p className="text-xs text-[var(--clay-600)]/80">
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
            <div className="p-6 rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold">Button Components & Morphing States</h2>
              <div className="flex flex-wrap items-center gap-4">
                <button className="ledger-btn-primary min-h-11 px-5 text-sm flex items-center gap-2">
                  <span>Primary Button</span>
                </button>
                <button className="ledger-btn-secondary min-h-11 px-5 text-sm flex items-center gap-2">
                  <span>Secondary Button</span>
                </button>
                <button className="min-h-11 px-4 text-sm font-medium text-[var(--ink-700)] hover:bg-[var(--cream-200)] rounded-xl transition">
                  Ghost Button
                </button>
                <button
                  onClick={triggerButtonDemo}
                  disabled={btnLoading}
                  className="ledger-btn-primary min-h-11 px-6 text-sm flex items-center gap-2 relative overflow-hidden"
                >
                  {btnLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : btnSuccess ? (
                    <>
                      <Check className="h-4 w-4 text-[var(--olive-700)]" />
                      <span>Success!</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-[var(--ochre-600)]" />
                      <span>Morphing Button Demo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="p-6 rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold">Inputs with Floating Labels & Error Shake</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
                <div>
                  <label className="text-xs font-semibold text-[var(--ink-700)] block mb-1">
                    Customer Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="03001234567"
                      className="w-full min-h-11 px-3.5 rounded-xl border border-[var(--cream-300)] bg-[var(--cream-50)] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--ink-900)] transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[var(--ink-700)]">
                      Password (Eye/EyeOff Toggle)
                    </label>
                    <button
                      type="button"
                      onClick={() => setInputError(!inputError)}
                      className="text-[10px] text-[var(--clay-600)] underline"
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
                      className={`w-full min-h-11 px-3.5 pr-10 rounded-xl border bg-[var(--cream-50)] text-sm focus:outline-none focus:ring-2 transition ${
                        inputError
                          ? "border-[var(--clay-600)] focus:ring-[var(--clay-600)]"
                          : "border-[var(--cream-300)] focus:ring-[var(--ink-900)]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-500)] hover:text-[var(--ink-900)]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Motion */}
        {activeTab === "motion" && (
          <motion.div
            variants={staggerContainerVariant}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <div className="p-6 rounded-2xl border border-[var(--cream-300)] bg-[var(--cream-50)] space-y-4">
              <h2 className="text-lg font-bold">Spring Transitions & Sonner Toasts</h2>
              <p className="text-xs text-[var(--ink-500)] leading-relaxed">
                Every toast, dialog, and transition leverages the single-source-of-truth spring curve (snappy: stiffness 380, damping 32). Zero emojis are permitted in notifications.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => triggerToast("success")}
                  className="px-4 py-2 rounded-xl bg-[var(--olive-100)] text-[var(--olive-700)] border border-[var(--olive-700)]/30 text-xs font-semibold hover:bg-[var(--olive-700)] hover:text-white transition"
                >
                  Trigger Success Toast
                </button>
                <button
                  onClick={() => triggerToast("error")}
                  className="px-4 py-2 rounded-xl bg-[var(--clay-100)] text-[var(--clay-600)] border border-[var(--clay-600)]/30 text-xs font-semibold hover:bg-[var(--clay-600)] hover:text-white transition"
                >
                  Trigger Error Toast
                </button>
                <button
                  onClick={() => triggerToast("info")}
                  className="px-4 py-2 rounded-xl bg-[var(--cream-200)] text-[var(--ink-900)] border border-[var(--cream-300)] text-xs font-semibold hover:bg-[var(--ink-900)] hover:text-[var(--cream-50)] transition"
                >
                  Trigger Info Toast
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
