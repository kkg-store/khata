export type CustomerPortalTab =
  | "home"
  | "ledger"
  | "pay"
  | "orders"
  | "shop"
  | "receipts"
  | "statements"
  | "notifications"
  | "household"
  | "settings"
  | "help";

export interface CustomerShopInfo {
  id: string;
  name: string;
  fullName: string;
  phone: string;
  whatsappPhone: string;
  address: string;
  tagline: string;
  logoUrl: string | null;
  isOpen: boolean;
  businessHours: string;
}

export interface CustomerProfileInfo {
  id: string;
  khataNumber: string;
  name: string;
  urduName: string | null;
  phone: string | null;
  email: string | null;
  trustScore: number;
  creditLimitPaisa: string | null;
  creditLimitFormatted: string | null;
  whatsappConsent: boolean;
  smsConsent: boolean;
}

export interface CustomerHomeData {
  unlinked: boolean;
  user: {
    id: string;
    name: string | null;
    phone: string | null;
    email: string;
  };
  shop: CustomerShopInfo;
  customer: CustomerProfileInfo | null;
  balance: {
    balancePaisa: string;
    balanceFormatted: string;
    balanceInWordsUrdu: string;
    isOwed: boolean; // Customer owes store
    isAdvance: boolean; // Store owes customer
    isZero: boolean;
    nextDueDate: string | null;
    lastPaymentDate: string | null;
    lastPaymentAmountFormatted: string | null;
  };
  pendingConfirmations: Array<{
    id: string;
    date: string;
    amountFormatted: string;
    amountPaisa: string;
    itemNote: string;
    type: string;
  }>;
  activeInstallmentPlan: {
    id: string;
    totalAmountFormatted: string;
    remainingFormatted: string;
    paidFormatted: string;
    progressPercent: number;
    installmentCount: number;
    nextDueDate: string | null;
    frequency: string;
  } | null;
  shopNotices: Array<{
    id: string;
    title: string;
    titleUrdu: string;
    content: string;
    contentUrdu: string;
    date: string;
    isUrgent?: boolean;
  }>;
}

export interface CustomerLedgerEntry {
  id: string;
  date: string;
  formattedDate: string;
  itemNote: string;
  amountPaisa: string;
  amountFormatted: string;
  runningBalanceFormatted: string;
  type: "UDHAAR_GIVEN" | "PAYMENT_RECEIVED" | "WAIVER" | "DISCOUNT" | string;
  paymentMethod: string;
  isVerified: boolean;
  isDisputed: boolean;
  disputeReason: string | null;
  disputeStatus: string | null;
  receiptNumber: string | null;
  receiptId: string | null;
}

export interface CustomerLedgerData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  shop: CustomerShopInfo;
  balanceFormatted: string;
  balanceInWordsUrdu: string;
  isOwed: boolean;
  entries: CustomerLedgerEntry[];
  summary: {
    totalUdhaarFormatted: string;
    totalPaidFormatted: string;
    entryCount: number;
  };
}

export interface CustomerPaymentOption {
  method: "EASYPAISA" | "JAZZCASH" | "BANK";
  title: string;
  titleUrdu: string;
  accountTitle: string;
  accountNumber: string;
  bankName?: string;
  iban?: string;
  instructions: string;
  instructionsUrdu: string;
  qrPayload?: string;
}

export interface CustomerPaymentSubmissionRecord {
  id: string;
  amountPaisa: string;
  amountFormatted: string;
  paymentMethod: string;
  transactionRef: string | null;
  screenshotUrl: string | null;
  note: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  createdAt: string;
  formattedDate: string;
}

export interface CustomerPaymentData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  shop: CustomerShopInfo;
  balanceFormatted: string;
  balancePaisa: string;
  isOwed: boolean;
  paymentOptions: CustomerPaymentOption[];
  recentSubmissions: CustomerPaymentSubmissionRecord[];
  currentPromiseDate: string | null;
  currentPromiseNote: string | null;
}

export interface CustomerOrderItem {
  id: string;
  name: string;
  urduName: string | null;
  quantityMilli: number;
  unit: string;
  unitPriceFormatted: string;
  lineTotalFormatted: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: "PENDING" | "CONFIRMED" | "PACKING" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
  deliveryType: "HOME_DELIVERY" | "STORE_PICKUP";
  deliveryAddress: string | null;
  deliverySlot: string | null;
  paymentMethod: string;
  paymentStatus: string;
  subtotalFormatted: string;
  deliveryFeeFormatted: string;
  totalFormatted: string;
  totalPaisa: string;
  createdAt: string;
  deliveredAt: string | null;
  notes: string | null;
  items: CustomerOrderItem[];
}

export interface CustomerOrdersData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  shop: CustomerShopInfo;
  activeOrders: CustomerOrder[];
  pastOrders: CustomerOrder[];
}

export interface CustomerProductItem {
  id: string;
  name: string;
  urduName: string | null;
  categoryId: string | null;
  categoryName: string;
  categoryNameUrdu: string;
  unit: string;
  retailPricePaisa: string;
  retailPriceFormatted: string;
  inStock: boolean;
  stockCount: number;
  imageUrl: string | null;
  isFeatured: boolean;
}

export interface CustomerCategoryItem {
  id: string;
  name: string;
  urduName: string | null;
  slug: string;
  count: number;
}

export interface CustomerBundleItem {
  id: string;
  title: string;
  titleUrdu: string;
  description: string;
  descriptionUrdu: string;
  priceFormatted: string;
  originalPriceFormatted: string;
  savingsFormatted: string;
  itemsSummary: string;
  itemsSummaryUrdu: string;
}

export interface CustomerCatalogData {
  unlinked: boolean;
  shop: CustomerShopInfo;
  categories: CustomerCategoryItem[];
  products: CustomerProductItem[];
  featuredOffers: CustomerBundleItem[];
}

export interface CustomerReceiptRecord {
  id: string;
  number: string;
  issuedAt: string;
  formattedDate: string;
  type: string;
  status: string;
  amountPaisa: string;
  amountFormatted: string;
  balanceBeforeFormatted: string | null;
  balanceAfterFormatted: string | null;
  publicToken: string;
  lines: Array<{
    description: string;
    quantity: number;
    unit: string;
    rateFormatted: string;
    amountFormatted: string;
  }>;
}

export interface CustomerReceiptsData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  shop: CustomerShopInfo;
  receipts: CustomerReceiptRecord[];
}

export interface CustomerStatementData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  shop: CustomerShopInfo;
  dateRange: {
    startDate: string;
    endDate: string;
    label: string;
  };
  openingBalanceFormatted: string;
  closingBalanceFormatted: string;
  totalDebitFormatted: string; // Udhaar taken
  totalCreditFormatted: string; // Payments made
  entries: CustomerLedgerEntry[];
  whatsappShareText: string;
}

export interface CustomerNotificationItem {
  id: string;
  category: "ACTION" | "PAYMENT" | "SYSTEM";
  title: string;
  titleUrdu: string;
  message: string;
  messageUrdu: string;
  date: string;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelUrdu?: string;
  isRead: boolean;
}

export interface CustomerNotificationsData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  notifications: CustomerNotificationItem[];
  preferences: {
    inAppEnabled: boolean;
    emailEnabled: boolean;
    whatsappEnabled: boolean;
    muteReminders: boolean;
    stopReceiptEmails: boolean;
    preferredLanguage: "en" | "ur";
  };
}

export interface HouseholdMemberItem {
  id: string;
  name: string;
  phone: string;
  relation: string;
  relationUrdu: string;
  role: "VIEW_AND_ORDER_ONLY";
  addedAt: string;
}

export interface CustomerHouseholdData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  members: HouseholdMemberItem[];
}

export interface CustomerSettingsData {
  unlinked: boolean;
  customer: CustomerProfileInfo | null;
  user: {
    id: string;
    name: string | null;
    phone: string | null;
    email: string;
  };
  preferences: {
    language: "en" | "ur";
    largeTextMode: boolean;
    motionLevel: "full" | "reduced" | "off";
    appLockEnabled: boolean;
    privacyMode: boolean;
  };
  consents: {
    whatsappConsent: boolean;
    smsConsent: boolean;
    termsAcceptedAt: string;
  };
}

export interface CustomerHelpData {
  shop: CustomerShopInfo;
  hotlinePhone: string;
  whatsappNumber: string;
  faqs: Array<{
    id: string;
    question: string;
    questionUrdu: string;
    answer: string;
    answerUrdu: string;
  }>;
}
