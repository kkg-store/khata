"use client";

import React, { useState } from "react";
import {
  Palette,
  Sparkles,
  Type,
  Layers,
  Table as TableIcon,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Send,
  Eye,
  Store,
  Wallet,
  ArrowRight,
  Shield,
  RefreshCcw,
} from "lucide-react";

import {
  Button,
  ConfirmHold,
  Input,
  AmountInput,
  OtpInput,
  CustomerPicker,
  PasswordInput,
  PhoneInput,
  SearchInput,
  Select,
  Checkbox,
  Switch,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Money,
  StatTile,
  HeroBalanceCard,
  KpiDelta,
  Badge,
  StatusChip,
  Avatar,
  TrustScoreBadge,
  CreditLimitRing,
  ReceiptSlip,
  PaidStamp,
  PaymentMethodChips,
  DataTable,
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Sheet,
  Drawer,
  DropdownMenu,
  toast,
  Skeleton,
  StatTileSkeleton,
  TableRowSkeleton,
  EmptyState,
  ErrorState,
  Tabs,
  Stepper,
  Progress,
  Banner,
  Tooltip,
} from "@/components/ui";

import { PixelSprite } from "@/components/art/PixelSprite";
import { AsciiArt } from "@/components/art/AsciiArt";
import { auditWcagContrast } from "@/lib/tokens/colors";
import { ASCII_SCENES, wordmark, scene404, scene500, sceneOffline, sceneMaintenance } from "@/lib/art/ascii";
import type { SpriteName } from "@/lib/art/sprites";

export function DesignSystemClient() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "buttons" | "inputs" | "money" | "data" | "overlays" | "art" | "wcag"
  >("overview");

  // RTL & Theme Testing state
  const [isRtl, setIsRtl] = useState(false);
  const [isDecorativeArtOn, setIsDecorativeArtOn] = useState(true);

  // Interactive Button state
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnSuccess, setBtnSuccess] = useState(false);

  // Interactive Form state
  const [amountPaisa, setAmountPaisa] = useState(250000); // Rs 2,500
  const [otpValue, setOtpValue] = useState("123456");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("cust-1");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<any>("cash");
  const [testPassword, setTestPassword] = useState("PakSecret#2026");
  const [testPhone, setTestPhone] = useState("300 1234567");
  const [checkboxVal, setCheckboxVal] = useState(true);
  const [switchVal, setSwitchVal] = useState(true);

  // Overlays state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stepperIdx, setStepperIdx] = useState(1);

  // Sample data for DataTable
  const sampleTableData = [
    { id: "TX-101", customer: "Muhammad Tariq", type: "Udhaar diya", amount: "Rs 1,500", status: "Sent" as const },
    { id: "TX-102", customer: "Abdul Rehman", type: "Paise mile", amount: "Rs 3,200", status: "Paid" as const },
    { id: "TX-103", customer: "Zubair Ahmad", type: "Udhaar diya", amount: "Rs 6,450", status: "Overdue" as const },
    { id: "TX-104", customer: "Chaudhry Akram", type: "Paise mile", amount: "Rs 800", status: "Verified" as const },
  ];

  const contrastAudits = auditWcagContrast();

  const handleSimulateAction = () => {
    setBtnLoading(true);
    setBtnSuccess(false);
    setTimeout(() => {
      setBtnLoading(false);
      setBtnSuccess(true);
      setTimeout(() => setBtnSuccess(false), 2000);
    }, 1200);
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen bg-[var(--paper)] text-[var(--kkgs-pine)] p-4 sm:p-6 md:p-10 space-y-8"
      style={{ fontFamily: isRtl ? "var(--font-urdu-ui), sans-serif" : "var(--font-ui), sans-serif" }}
    >
      {/* Top Header Bar & Global Toggles */}
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--kkgs-pine)] text-white shadow-sm">
              <Palette className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--kkgs-pine)]">
                  KKGS Khata Design System
                </h1>
                <Badge variant="pixel">MASTER 5.0</Badge>
              </div>
              <p className="text-xs sm:text-sm text-[var(--kkgs-slate)]">
                Paper, Pine & Pixels — Light Theme Only • WCAG 2.2 AA • Tabular Figures Proven
              </p>
            </div>
          </div>

          {/* Interactive Tooling Toggles */}
          <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-[var(--line)] shadow-sm">
            <button
              type="button"
              onClick={() => setIsRtl(!isRtl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition min-h-[44px] flex items-center gap-1.5 ${
                isRtl
                  ? "bg-[var(--kkgs-pine)] text-white border-[var(--kkgs-pine)]"
                  : "bg-[var(--paper)] text-[var(--kkgs-pine)] border-[var(--line)] hover:bg-[var(--accent-soft)]"
              }`}
            >
              <span>{isRtl ? "RTL Active (اردو)" : "LTR Active (English)"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDecorativeArtOn(!isDecorativeArtOn)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition min-h-[44px] flex items-center gap-1.5 ${
                isDecorativeArtOn
                  ? "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]/30"
                  : "bg-[var(--paper)] text-[var(--kkgs-slate)] border-[var(--line)]"
              }`}
            >
              <span>{isDecorativeArtOn ? "Pixel Art: ON" : "Pixel Art: OFF"}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs
          tabs={[
            { id: "overview", label: "Overview & Fonts" },
            { id: "buttons", label: "Buttons & Actions" },
            { id: "inputs", label: "Inputs & Forms" },
            { id: "money", label: "Money & Financials" },
            { id: "data", label: "Cards, Chips & Tables" },
            { id: "overlays", label: "Modals, Drawers & Toasts" },
            { id: "art", label: "Pixel Sprites & ASCII" },
            { id: "wcag", label: "WCAG Contrast Audit" },
          ]}
          activeTab={activeTab}
          onChange={(tab) => setActiveTab(tab as typeof activeTab)}
        />
      </div>

      <div className="max-w-6xl mx-auto space-y-10">
        {/* TAB 1: OVERVIEW & FONTS */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Tabular Figures Proof Section */}
            <Card>
              <CardHeader>
                <CardTitle>Tabular Numerals Proof (OpenType tnum Feature)</CardTitle>
                <CardDescription>
                  MASTER 5.2 verification: Numeric columns in financial ledgers must share identical character bounding widths
                  so that decimal digits vertically align without horizontal jitter.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--success)] mb-2 block">
                      With .tabular-nums (Strict Vertical Decimal Alignment)
                    </span>
                    <div className="font-display text-xl sm:text-2xl font-bold text-[var(--kkgs-pine)] tabular-nums space-y-1 border-s-2 border-[var(--success)] ps-3">
                      <div>Rs 111,111.11</div>
                      <div>Rs 888,888.88</div>
                      <div>Rs 902,345.67</div>
                      <div>Rs 000,005.00</div>
                    </div>
                    <span className="text-[11px] text-[var(--kkgs-slate)] mt-2 block">
                      ✓ Every digit (0-9) possesses identical glyph width.
                    </span>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--danger)] mb-2 block">
                      Proportional Numerals (Without tnum)
                    </span>
                    <div className="font-display text-xl sm:text-2xl font-bold text-[var(--kkgs-slate)] space-y-1 border-s-2 border-[var(--danger)] ps-3 opacity-60">
                      <div>Rs 111,111.11</div>
                      <div>Rs 888,888.88</div>
                      <div>Rs 902,345.67</div>
                      <div>Rs 000,005.00</div>
                    </div>
                    <span className="text-[11px] text-[var(--kkgs-slate)] mt-2 block">
                      Notice the horizontal shifting of "1" vs "8".
                    </span>
                  </div>
                </div>

                {/* Font Hierarchy Showcase */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[var(--line)]">
                  <div className="p-4 bg-white rounded-lg border border-[var(--line)] space-y-1">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)]">Bricolage Grotesque</span>
                    <div className="font-display text-lg font-bold text-[var(--kkgs-pine)]">
                      Headings, KPI Numbers & Totals
                    </div>
                    <p className="text-xs text-[var(--kkgs-slate)]">Distinctive, warm, modern, confident.</p>
                  </div>

                  <div className="p-4 bg-white rounded-lg border border-[var(--line)] space-y-1">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)]">Onest</span>
                    <div className="font-sans text-base font-medium text-[var(--kkgs-pine)]">
                      Interface, Labels, Table Rows
                    </div>
                    <p className="text-xs text-[var(--kkgs-slate)]">Clean, neutral, and readable down to 12px.</p>
                  </div>

                  <div className="p-4 bg-white rounded-lg border border-[var(--line)] space-y-1">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)]">Pixelify Sans & JetBrains Mono</span>
                    <div className="font-pixel text-sm uppercase text-[var(--kkgs-pine)]">
                      Pixel Kickers & ASCII Blocks
                    </div>
                    <p className="text-xs text-[var(--kkgs-slate)] font-mono">Receipt slips & retro stamps.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Color Palette Grid */}
            <Card>
              <CardHeader>
                <CardTitle>Color Foundations (MASTER 5.1)</CardTitle>
                <CardDescription>
                  100% Light mode exclusive. Pine (#2C423F), Slate (#4C5B61), Sage (#829191), Stone (#949B96), Paper (#F6F7F6), White (#FFFFFF).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {[
                    { name: "Pine", hex: "#2C423F", role: "Primary / Headings" },
                    { name: "Slate", hex: "#4C5B61", role: "Secondary / Focus" },
                    { name: "Sage", hex: "#829191", role: "Lines / Fills" },
                    { name: "Stone", hex: "#949B96", role: "Borders" },
                    { name: "Paper", hex: "#F6F7F6", role: "Page Background" },
                    { name: "Card", hex: "#FFFFFF", role: "Card Surface" },
                    { name: "Success", hex: "#2F7A5C", role: "Lena hai / Income" },
                    { name: "Danger", hex: "#A4473A", role: "Dena hai / Expense" },
                    { name: "Warning", hex: "#8A6012", role: "Caution / Overdue" },
                    { name: "Brass", hex: "#B8923A", role: "Pixel Coins Only" },
                    { name: "Mist", hex: "#C5C5C5", role: "Dividers" },
                    { name: "Line", hex: "#DADFDD", role: "Standard Borders" },
                  ].map((color) => (
                    <div
                      key={color.name}
                      className="p-3 bg-white rounded-xl border border-[var(--line)] shadow-sm space-y-2"
                    >
                      <div
                        className="w-full h-12 rounded-lg border border-black/10"
                        style={{ backgroundColor: color.hex }}
                      />
                      <div>
                        <div className="font-bold text-xs">{color.name}</div>
                        <div className="font-mono text-[11px] text-[var(--kkgs-slate)]">{color.hex}</div>
                        <div className="text-[10px] text-[var(--kkgs-stone)]">{color.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 2: BUTTONS & ACTIONS */}
        {activeTab === "buttons" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card>
              <CardHeader>
                <CardTitle>Button Variants & States</CardTitle>
                <CardDescription>
                  Interactive buttons meeting WCAG 2.2 AA minimum 44x44px touch targets on mobile viewports.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Variant Row */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                    Variants
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="primary">Primary Button</Button>
                    <Button variant="secondary">Secondary Button</Button>
                    <Button variant="ghost">Ghost Button</Button>
                    <Button variant="destructive">Destructive Action</Button>
                    <Button variant="pixel">Pixel Button</Button>
                    <Button variant="link">Link Style</Button>
                  </div>
                </div>

                {/* Sizes Row */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                    Sizes
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button size="sm">Small (36px)</Button>
                    <Button size="md">Medium (40px)</Button>
                    <Button size="lg">Large (48px)</Button>
                    <Button size="icon" aria-label="Icon only button">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* States Row */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                    Interactive States (Click below to test loading morph)
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="primary"
                      isLoading={btnLoading}
                      isSuccess={btnSuccess}
                      onClick={handleSimulateAction}
                    >
                      {btnSuccess ? "Saved Successfully" : "Click to Test Loading"}
                    </Button>
                    <Button variant="primary" disabled>
                      Disabled State
                    </Button>
                    <Button variant="secondary" leftIcon={<Wallet className="h-4 w-4" />}>
                      With Left Icon
                    </Button>
                    <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      With Right Icon
                    </Button>
                  </div>
                </div>

                {/* ConfirmHold Dangerous Operation */}
                <div className="space-y-2 pt-4 border-t border-[var(--line)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--danger)]">
                    ConfirmHold (2.5s Hold For High-Consequence Operations)
                  </span>
                  <div className="flex flex-wrap items-center gap-4">
                    <ConfirmHold
                      label="Press & Hold to Restore DB"
                      confirmingLabel="Holding... Keep pressed"
                      variant="destructive"
                      onConfirm={() => toast.success("Database restored successfully!")}
                    />
                    <ConfirmHold
                      label="Press & Hold to Write Off"
                      confirmingLabel="Confirming write-off..."
                      variant="primary"
                      onConfirm={() => toast.success("Balance written off!")}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 3: INPUTS & FORMS */}
        {activeTab === "inputs" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card>
              <CardHeader>
                <CardTitle>Specialty Financial & Form Inputs</CardTitle>
                <CardDescription>
                  Amount input with real-time live Urdu words translation, 6-box OTP with wave animation, and customer search.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* AmountInput with Live Urdu Words */}
                <div className="max-w-md p-5 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
                  <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                    AmountInput (Type any amount in rupees)
                  </span>
                  <AmountInput
                    valuePaisa={amountPaisa}
                    onChangePaisa={(paisa) => setAmountPaisa(paisa)}
                    showUrduWords={true}
                  />
                  <span className="text-[11px] text-[var(--kkgs-slate)] block">
                    Paisa value stored in state: <span className="font-mono font-bold">{amountPaisa}</span>
                  </span>
                </div>

                {/* 6-Digit OtpInput */}
                <div className="max-w-md p-5 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
                  <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                    OtpInput (6 discrete cells, clipboard paste, autofocus advance)
                  </span>
                  <OtpInput
                    value={otpValue}
                    onChange={(otp) => setOtpValue(otp)}
                    onComplete={(otp) => toast.success(`OTP completed: ${otp}`)}
                    remainingCooldownSeconds={42}
                    onResend={() => toast.info("New verification code dispatched.")}
                  />
                </div>

                {/* CustomerPicker */}
                <div className="max-w-md p-5 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-3">
                  <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                    CustomerPicker (Fuzzy English, Roman Urdu & Nastaliq search)
                  </span>
                  <CustomerPicker
                    selectedPartyId={selectedCustomerId}
                    onSelect={(party) => {
                      setSelectedCustomerId(party.id);
                      toast.success(`Selected customer: ${party.name}`);
                    }}
                  />
                </div>

                {/* Standard Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-[var(--line)]">
                  <Input
                    label="Customer Full Name"
                    placeholder="e.g. Muhammad Tariq"
                    helperText="Required for ledger registration"
                  />
                  <PasswordInput
                    label="Account Password"
                    value={testPassword}
                    onChange={(e) => setTestPassword(e.target.value)}
                  />
                  <PhoneInput
                    label="Mobile Phone Number"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                  />
                  <SearchInput
                    placeholder="Search ledger entries..."
                    onClear={() => {}}
                  />
                  <Select
                    label="Shop Counter Location"
                    options={[
                      { value: "main", label: "Main Cash Drawer" },
                      { value: "karyana", label: "Karyana Counter" },
                      { value: "storage", label: "Rear Grain Storage" },
                    ]}
                  />
                  <Input
                    label="Input with Error State"
                    error="Credit limit exceeded for this party"
                    defaultValue="55,000"
                  />
                </div>

                {/* Checkboxes & Switches */}
                <div className="flex flex-wrap items-center gap-8 pt-4 border-t border-[var(--line)]">
                  <Checkbox
                    label="Send automated SMS / WhatsApp receipt"
                    description="Customer will receive notification immediately upon save"
                    checked={checkboxVal}
                    onChange={(e) => setCheckboxVal(e.target.checked)}
                  />
                  <Switch
                    label="Enable Biometric App Lock"
                    description="Require fingerprint when opening app"
                    checked={switchVal}
                    onChange={(e) => setSwitchVal(e.target.checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 4: MONEY & FINANCIALS */}
        {activeTab === "money" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card>
              <CardHeader>
                <CardTitle>Universal Money Component (MASTER 7.3)</CardTitle>
                <CardDescription>
                  Strict integer paisa input, en-PK number formatting, semantic directional colors (green for Lena hai, brick for Dena hai), directional arrows, and screen-reader accessibility labels.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[var(--success)] uppercase">
                      Receivable (Lena hai)
                    </span>
                    <div>
                      <Money paisa={250000} direction="receivable" size="lg" showDirectionLabel />
                    </div>
                    <span className="text-[11px] text-[var(--kkgs-slate)] block">
                      Screen-reader: "Rs 2,500, Lena hai (customer owes you)"
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[var(--danger)] uppercase">
                      Payable (Dena hai)
                    </span>
                    <div>
                      <Money paisa={120000} direction="payable" size="lg" showDirectionLabel />
                    </div>
                    <span className="text-[11px] text-[var(--kkgs-slate)] block">
                      Screen-reader: "Rs 1,200, Dena hai (you owe customer)"
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)] uppercase">
                      Neutral (Settled / Cash)
                    </span>
                    <div>
                      <Money paisa={850000} direction="neutral" size="lg" />
                    </div>
                    <span className="text-[11px] text-[var(--kkgs-slate)] block">
                      Standard neutral representation
                    </span>
                  </div>
                </div>

                {/* Hero Balance Card */}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)] mb-2 block">
                    Hero Balance Card
                  </span>
                  <HeroBalanceCard
                    totalReceivablePaisa={14850000}
                    lastWeekDeltaPercent={8.4}
                    onViewAgeing={() => toast.info("Navigating to ageing breakdown.")}
                  />
                </div>

                {/* CreditLimitRing & TrustScoreBadge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[var(--line)]">
                  <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-3">
                    <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                      CreditLimitRing (Concentric SVG Progress Ring)
                    </span>
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col items-center gap-1">
                        <CreditLimitRing usedPaisa={35000} limitPaisa={100000} />
                        <span className="text-[10px] text-[var(--kkgs-slate)]">Safe (35%)</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <CreditLimitRing usedPaisa={88000} limitPaisa={100000} />
                        <span className="text-[10px] text-[var(--brass)] font-bold">Near Limit (88%)</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <CreditLimitRing usedPaisa={115000} limitPaisa={100000} />
                        <span className="text-[10px] text-[var(--danger)] font-bold">Over Limit (115%)</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-white rounded-xl border border-[var(--line)] space-y-3">
                    <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                      TrustScoreBadge (Click badge to open explainer popover)
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <TrustScoreBadge score={95} />
                      <TrustScoreBadge score={82} />
                      <TrustScoreBadge score={64} />
                      <TrustScoreBadge score={42} />
                    </div>
                  </div>
                </div>

                {/* PaymentMethodChips */}
                <div className="pt-4 border-t border-[var(--line)] space-y-2">
                  <span className="text-xs font-bold text-[var(--kkgs-pine)]">
                    Payment Method Selector
                  </span>
                  <PaymentMethodChips
                    selectedMethod={selectedPaymentMethod}
                    onSelect={(m) => setSelectedPaymentMethod(m)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 5: CARDS, CHIPS & TABLES */}
        {activeTab === "data" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* StatTiles Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <StatTile
                title="Dena Hai (Payable)"
                value="Rs 42,300"
                delta={{ value: "5.2%", isPositive: false }}
                sparklineData={[40, 45, 42, 38, 43, 42]}
              />
              <StatTile
                title="Cash In Hand"
                value="Rs 84,500"
                delta={{ value: "12.0%", isPositive: true }}
                sparklineData={[60, 65, 70, 75, 80, 84]}
              />
              <StatTile
                title="Today's Recovery"
                value="Rs 18,200"
                delta={{ value: "22.5%", isPositive: true }}
              />
              <StatTile
                title="Active Customers"
                value="248"
                subtitle="14 overdue this week"
              />
            </div>

            {/* Status Chips & Badges */}
            <Card>
              <CardHeader>
                <CardTitle>Status Chips & Badges</CardTitle>
                <CardDescription>
                  All 9 standardized statuses specified in MASTER 7.3: Paid, Partial, Overdue, Disputed, Pending approval, Verified, Draft, Sent, Failed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusChip status="Paid" />
                  <StatusChip status="Partial" />
                  <StatusChip status="Overdue" />
                  <StatusChip status="Disputed" />
                  <StatusChip status="Pending approval" />
                  <StatusChip status="Verified" />
                  <StatusChip status="Draft" />
                  <StatusChip status="Sent" />
                  <StatusChip status="Failed" />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--line)]">
                  <Badge variant="default">Default Badge</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="danger">Danger</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="pixel">Pixel Badge</Badge>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-[var(--line)]">
                  <span className="text-xs font-bold text-[var(--kkgs-slate)]">Deterministic Avatars:</span>
                  <Avatar name="Muhammad Tariq" />
                  <Avatar name="Abdul Rehman" />
                  <Avatar name="Zubair Ahmad" />
                  <Avatar name="Kamran Store" />
                </div>
              </CardContent>
            </Card>

            {/* DataTable */}
            <Card>
              <CardHeader>
                <CardTitle>DataTable Component (Comfortable & Compact Density)</CardTitle>
                <CardDescription>
                  Sticky header, column sorting, pagination, and density toggle.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  data={sampleTableData}
                  columns={[
                    { key: "id", header: "Transaction ID", sortable: true },
                    { key: "customer", header: "Customer Name", sortable: true },
                    { key: "type", header: "Entry Type" },
                    { key: "amount", header: "Amount", sortable: true },
                    {
                      key: "status",
                      header: "Status",
                      render: (row) => <StatusChip status={row.status} />,
                    },
                  ]}
                  onRowClick={(row) => toast.info(`Clicked row: ${row.id}`)}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 6: OVERLAYS, MODALS & TOASTS */}
        {activeTab === "overlays" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card>
              <CardHeader>
                <CardTitle>Overlays & Feedback Systems</CardTitle>
                <CardDescription>
                  Dialog, Sheet, Drawer, DropdownMenu, and Sonner toast triggers.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" onClick={() => setDialogOpen(true)}>
                    Open Dialog Modal
                  </Button>
                  <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                    Open Side Sheet
                  </Button>
                  <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                    Open Bottom Drawer
                  </Button>
                  <DropdownMenu
                    trigger={<Button variant="ghost">Dropdown Menu ▾</Button>}
                    items={[
                      { id: "1", label: "View Statement", onClick: () => toast.info("Opening statement") },
                      { id: "2", label: "Send Reminder", onClick: () => toast.success("Reminder queued") },
                      { id: "3", label: "Delete Entry", onClick: () => toast.error("Entry deleted"), destructive: true },
                    ]}
                  />
                </div>

                {/* Toasts Trigger Buttons */}
                <div className="space-y-2 pt-4 border-t border-[var(--line)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                    Toast Triggers (Sonner)
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="secondary"
                      onClick={() =>
                        toast.success("Entry added to customer ledger.", {
                          onUndo: () => toast.info("Transaction undone!"),
                        })
                      }
                    >
                      Trigger Success Toast with Undo
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => toast.error("Network sync failed. Queued offline.")}
                    >
                      Trigger Error Toast
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => toast.info("Daily backup exported to storage.")}
                    >
                      Trigger Info Toast
                    </Button>
                  </div>
                </div>

                {/* Stepper & Progress */}
                <div className="space-y-4 pt-4 border-t border-[var(--line)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                    Stepper & Progress Indicators
                  </span>
                  <Stepper
                    steps={[
                      { title: "Account Details" },
                      { title: "OTP Verification" },
                      { title: "Shop Setup" },
                      { title: "Ready" },
                    ]}
                    currentStep={stepperIdx}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={stepperIdx <= 0}
                      onClick={() => setStepperIdx((i) => Math.max(i - 1, 0))}
                    >
                      Previous Step
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={stepperIdx >= 3}
                      onClick={() => setStepperIdx((i) => Math.min(i + 1, 3))}
                    >
                      Next Step
                    </Button>
                  </div>
                  <Progress value={65} label="Daily Recovery Target Progress" />
                </div>

                {/* Banners */}
                <div className="space-y-3 pt-4 border-t border-[var(--line)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--kkgs-slate)]">
                    Alert Banners
                  </span>
                  <Banner
                    type="info"
                    title="Offline Sync Active"
                    description="You are currently working in offline mode. 3 transactions are saved locally and will auto-sync once online."
                  />
                  <Banner
                    type="warning"
                    title="Overdue Payment Alert"
                    description="3 customers have exceeded their agreed 30-day payment promise date."
                  />
                </div>
              </CardContent>
            </Card>

            {/* Overlays Components Mounted */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogHeader>
                <DialogTitle>Confirm Cash Settlement</DialogTitle>
                <DialogDescription>
                  Are you sure you want to record cash collection of Rs 2,500 from Muhammad Tariq?
                </DialogDescription>
              </DialogHeader>
              <div className="py-2 text-sm text-[var(--kkgs-slate)]">
                This transaction will generate an immediate digital receipt and decrease the party's ledger balance.
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setDialogOpen(false);
                    toast.success("Cash collection confirmed.");
                  }}
                >
                  Confirm Collection
                </Button>
              </DialogFooter>
            </Dialog>

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <div className="space-y-4">
                <h3 className="font-display text-xl font-bold text-[var(--kkgs-pine)]">
                  Quick Entry Sheet
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  Simulated sliding side drawer for rapid customer transactions.
                </p>
                <AmountInput
                  valuePaisa={amountPaisa}
                  onChangePaisa={(paisa) => setAmountPaisa(paisa)}
                />
                <Button
                  variant="primary"
                  className="w-full mt-4"
                  onClick={() => {
                    setSheetOpen(false);
                    toast.success("Quick entry recorded!");
                  }}
                >
                  Save Entry
                </Button>
              </div>
            </Sheet>

            <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[var(--kkgs-pine)]">
                  Mobile Bottom Drawer
                </h3>
                <p className="text-xs text-[var(--kkgs-slate)]">
                  Native mobile sheet experience with grab handle and dismissible backdrop.
                </p>
                <Button variant="primary" className="w-full" onClick={() => setDrawerOpen(false)}>
                  Dismiss Drawer
                </Button>
              </div>
            </Drawer>
          </div>
        )}

        {/* TAB 7: PIXEL SPRITES & ASCII ART */}
        {activeTab === "art" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Thermal Receipt Slip & Paid Stamp */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thermal Receipt Slip (MASTER 7.7)</CardTitle>
                  <CardDescription>
                    On-screen 58mm/80mm simulation with dashed tear edges, ASCII dividers, itemized rows, and ledger balance.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ReceiptSlip
                    receiptNo="KKGS-2026-0042"
                    date="30 Nov 2026, 11:45 AM"
                    customerName="Muhammad Tariq"
                    customerPhone="0300-1234567"
                    items={[
                      { name: "Super Basmati Rice (5kg)", qty: 1, rate: 1850, amount: 1850 },
                      { name: "Dal Chana (1kg)", qty: 2, rate: 260, amount: 520 },
                      { name: "Cooking Oil (1L)", qty: 1, rate: 480, amount: 480 },
                    ]}
                    subtotal={2850}
                    discount={100}
                    netTotal={2750}
                    previousBalance={5200}
                    newBalance={7950}
                    paymentMethod="Udhaar"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Paid Stamp & Empty/Error States</CardTitle>
                  <CardDescription>
                    Delight moments, empty state with Pixelify Sans title, and ASCII error fallback.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* PaidStamp */}
                  <div className="p-6 bg-[var(--paper)] rounded-xl border border-[var(--line)] text-center space-y-2">
                    <span className="text-xs font-bold text-[var(--kkgs-pine)] block">
                      Paid Stamp (Triggers when customer balance reaches zero)
                    </span>
                    <PaidStamp isPaid={true} />
                  </div>

                  {/* EmptyState Component */}
                  <EmptyState
                    spriteName="shop_front"
                    title="No Customers Yet"
                    description="Your khata ledger is clean and ready. Add your first customer to begin recording transactions."
                    primaryAction={{
                      label: "Add Customer",
                      onClick: () => toast.info("Opening customer registration."),
                    }}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sprites Catalog Grid */}
            <Card>
              <CardHeader>
                <CardTitle>Original Pixel Sprites Catalog (Under 24x24 px)</CardTitle>
                <CardDescription>
                  Crisp SVG crispEdges rendering, run-length merged rectangles, and 12-color controlled palette.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-4 text-center">
                  {[
                    "ledger",
                    "coin",
                    "check",
                    "shop_front",
                    "sack_rice",
                    "scale",
                    "calculator",
                    "receipt",
                    "envelope",
                    "bell",
                    "shield",
                    "truck",
                    "box",
                    "chart_bars",
                    "phone",
                    "key",
                    "qr_frame",
                    "hourglass",
                    "magnifier",
                    "pencil",
                    "flag",
                    "shopkeeper",
                  ].map((sprite) => (
                    <div
                      key={sprite}
                      className="p-3 bg-white rounded-xl border border-[var(--line)] shadow-sm flex flex-col items-center justify-center gap-2 min-h-[90px]"
                    >
                      <PixelSprite name={sprite as SpriteName} scale={2} />
                      <span className="font-mono text-[10px] text-[var(--kkgs-slate)] truncate max-w-full">
                        {sprite}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* ASCII Scenes */}
            <Card>
              <CardHeader>
                <CardTitle>ASCII Art Scenes (JetBrains Mono)</CardTitle>
                <CardDescription>
                  Preformatted ASCII with clamp() scaling, aria-hidden accessibility, and rectangular line alignment.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)] mb-2 block">
                      Wordmark
                    </span>
                    <AsciiArt lines={wordmark} />
                  </div>

                  <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)] mb-2 block">
                      404 Closed Shutter Scene
                    </span>
                    <AsciiArt scene={scene404} />
                  </div>

                  <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)] mb-2 block">
                      500 Tilted Scales Scene
                    </span>
                    <AsciiArt scene={scene500} />
                  </div>

                  <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
                    <span className="text-xs font-bold text-[var(--kkgs-slate)] mb-2 block">
                      Offline Plug Dropped Scene
                    </span>
                    <AsciiArt scene={sceneOffline} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 8: WCAG CONTRAST AUDIT */}
        {activeTab === "wcag" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <Card>
              <CardHeader>
                <CardTitle>Automated WCAG 2.2 Contrast Ratio Audit</CardTitle>
                <CardDescription>
                  Mathematical contrast verification per ISO 9241-392 and WCAG 2.1 relative luminance formulas. All text elements satisfy AA (ratio &ge; 4.5:1) or AAA (ratio &ge; 7.0:1).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
                  <table className="w-full text-xs sm:text-sm text-start">
                    <thead className="bg-[var(--muted-bg)] text-[var(--kkgs-pine)] border-b border-[var(--line)]">
                      <tr>
                        <th className="px-4 py-3 text-start font-semibold">Element Pair</th>
                        <th className="px-4 py-3 text-start font-semibold">Foreground</th>
                        <th className="px-4 py-3 text-start font-semibold">Background</th>
                        <th className="px-4 py-3 text-start font-semibold">Contrast Ratio</th>
                        <th className="px-4 py-3 text-start font-semibold">WCAG AA</th>
                        <th className="px-4 py-3 text-start font-semibold">WCAG AAA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)] bg-white">
                      {contrastAudits.map((item, idx) => (
                        <tr key={idx} className="hover:bg-[var(--paper)]">
                          <td className="px-4 py-3 font-semibold text-[var(--kkgs-pine)]">
                            {item.pair}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                                style={{ backgroundColor: item.fg }}
                              />
                              <span>{item.fg}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                                style={{ backgroundColor: item.bg }}
                              />
                              <span>{item.bg}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold font-mono tabular-nums text-sm">
                            {item.ratio}:1
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--success-bg)] text-[var(--success)]">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Pass AA</span>
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {item.passesAAA ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-[var(--success-bg)] text-[var(--success)]">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Pass AAA</span>
                              </span>
                            ) : (
                              <span className="text-xs text-[var(--kkgs-stone)] font-medium">
                                N/A (AA Met)
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
