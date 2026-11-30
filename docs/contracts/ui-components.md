# KKGS Khata — Shared UI Component Library Contract
**Contract ID:** `CONTRACT-009-UI-COMPONENTS`  
**Status:** Canonical  
**Applies to:** `design-system`, `shell-engineer`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `admin-portal`

---

## 1. Design & Usability Foundations

1. **Light Theme Exclusively**: No dark mode classes or variables. Built strictly upon the `theme.css` token system.
2. **Accessible Touch Targets**: Every interactive element enforces a minimum **44x44 px touch target** on mobile viewports.
3. **Tabular Numerals**: Numeric displays, prices, and counters use `font-variant-numeric: tabular-nums` in `Onest` or `Bricolage Grotesque`.
4. **Logical CSS Properties**: Styling must employ logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) to support seamless LTR and RTL flipping.

---

## 2. Component Specifications

### 2.1 Buttons & Action Triggers

#### `Button`
- **Variants**: `primary` (Pine `#2C423F`), `secondary` (Paper with line border), `ghost`, `destructive` (Brick `#A4473A`), `link`, `pixel` (hard square corners, 3px pixel shadow, Pixelify Sans label).
- **Sizes**: `sm` (36px), `md` (40px), `lg` (48px), `icon` (40px desktop, 44px mobile).
- **Props**:
  ```typescript
  interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "destructive" | "link" | "pixel";
    size?: "sm" | "md" | "lg" | "icon";
    isLoading?: boolean;
    isSuccess?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
  }
  ```
- **States**: Default, hover (darker tint), pressed (scale 0.98), focus-visible (2px Slate outline), loading (replaces left icon with Lucide spinner), disabled.

#### `ConfirmHold`
- **Purpose**: Used for high-consequence operations (database restore, balance write-off, shop suspension).
- **Behavior**: Requires pressing and holding for 2.5 seconds. A circular progress ring fills around the icon before firing the callback.
- **Props**:
  ```typescript
  interface ConfirmHoldProps {
    durationMs?: number; // Default 2500
    onConfirm: () => void;
    label: string;
    confirmingLabel: string;
    variant?: "destructive" | "primary";
  }
  ```

---

### 2.2 Form & Data Input Components

#### `AmountInput`
- **Purpose**: Prominent monetary input for transactions, POS, and cashbook.
- **Features**: Large `Bricolage Grotesque` numerals, automatic `en-PK` thousands grouping, leading `Rs` prefix, and live real-time Urdu words translation below (e.g., "دو ہزار پانچ سو روپے").
- **Props**:
  ```typescript
  interface AmountInputProps {
    valuePaisa: number;
    onChangePaisa: (paisa: number) => void;
    currency?: string; // Default "Rs"
    maxPaisa?: number;
    error?: string;
    showUrduWords?: boolean;
  }
  ```

#### `CustomerPicker`
- **Purpose**: Fast customer selection in Quick Entry and POS.
- **Features**: Fuzzy search matching Roman Urdu ("Ahmed", "Ahmad"), Nastaliq Urdu ("احمد"), and phone numbers. Displays recent customers at top with current balance chips.
- **Props**:
  ```typescript
  interface CustomerPickerProps {
    selectedPartyId?: string;
    onSelect: (party: PartySummaryDto) => void;
    allowCreateNew?: boolean;
    filterTag?: string;
  }
  ```

#### `OtpInput`
- **Purpose**: 6-digit authentication verification.
- **Features**: 6 discrete input cells, automatic focus advance, clipboard paste support, wave animation across boxes on verify, card shake on error, and circular 60s cooldown timer for resend.
- **Props**:
  ```typescript
  interface OtpInputProps {
    value: string;
    onChange: (otp: string) => void;
    onComplete: (otp: string) => void;
    isError?: boolean;
    isDisabled?: boolean;
    remainingCooldownSeconds?: number;
  }
  ```

---

### 2.3 Financial & Data Display

#### `Money`
- **Purpose**: Universal monetary renderer ensuring zero float bugs and screen-reader accessibility.
- **Features**: Formats integer paisa to Pakistani standard formatting. Adds semantic color token (green for receivable/income, brick for payable/expense) and directional icon.
- **Props**:
  ```typescript
  interface MoneyProps {
    paisa: number | bigint | string;
    direction?: "receivable" | "payable" | "neutral";
    showCurrency?: boolean; // Default true ("Rs")
    showDirectionLabel?: boolean; // "Lena hai" / "Dena hai"
    className?: string;
  }
  ```

#### `StatTile`
- **Purpose**: Uniform metric card used across `/app` and `/admin`.
- **Features**: Equal-height flex container, Bricolage KPI number (36-44px), title label, delta chip with percentage change, and optional micro-sparkline.
- **Props**:
  ```typescript
  interface StatTileProps {
    title: string;
    value: string | React.ReactNode;
    subtitle?: string;
    delta?: { value: string; isPositive: boolean };
    sparklineData?: number[];
    icon?: LucideIcon;
  }
  ```

#### `TrustScoreBadge`
- **Purpose**: Customer reliability indicator on Khata cards and profile header.
- **Features**: Colored status pill (0-100) with rating tiers: Excellent (90-100, Green), Good (70-89, Sage), Moderate (50-69, Brass), Risky (<50, Brick). Clicking opens an explainer popover.

#### `CreditLimitRing`
- **Purpose**: Visual gauge of customer udhaar consumption vs credit limit.
- **Features**: Concentric SVG progress ring. Shifts from Sage (0-80%) to Brass (80-99%) to Brick (100%+).

#### `ReceiptSlip`
- **Purpose**: On-screen simulation of physical 58mm/80mm thermal receipt.
- **Features**: Paper background, dashed top and bottom edges, ASCII divider rows, itemized table, and print stylesheet rules.

#### `PaidStamp`
- **Purpose**: Delight moment when customer balance reaches zero.
- **Features**: 3-frame animated pixel stamp in green that presses down diagonally onto the customer card with a spring settling motion.

---

### 2.4 Tables, Overlays & Feedback

#### `DataTable`
- **Implementation**: TanStack Table with shadcn styling.
- **Features**: Sticky header, sortable columns, density switcher (Comfortable: 56px rows, Compact: 40px rows), column visibility dropdown, bulk action toolbar, pagination, and card-view fallback on mobile (<640px).

#### `EmptyState`
- **Features**: Centered layout, designated `PixelSprite` illustration from catalog, `Pixelify Sans` title, descriptive body, and primary verb button.
- **Props**:
  ```typescript
  interface EmptyStateProps {
    spriteName: string;
    title: string;
    description: string;
    primaryAction?: { label: string; onClick: () => void };
    secondaryAction?: { label: string; onClick: () => void };
  }
  ```

#### `ErrorState`
- **Features**: Designated `AsciiArt` illustration, error message, Retry button, and Support contact link.

#### `Toast` (Sonner Configuration)
- Stacks up to 3 toasts with automatic 5-second dismissal.
- Success toasts include a 10-second `Undo` button where supported.
- Positioned at bottom-end on desktop, top-center on mobile. Never obscures bottom tab bar.
