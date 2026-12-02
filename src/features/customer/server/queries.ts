import { prisma } from "@/lib/db/prisma";
import { getAuthenticatedSessionOrNull } from "@/lib/auth/guards";
import { formatPaisa } from "@/lib/money";
import { paisaToUrduWords } from "@/server/money";
import type {
  CustomerHomeData,
  CustomerLedgerData,
  CustomerPaymentData,
  CustomerOrdersData,
  CustomerCatalogData,
  CustomerReceiptsData,
  CustomerStatementData,
  CustomerNotificationsData,
  CustomerHouseholdData,
  CustomerSettingsData,
  CustomerHelpData,
  CustomerShopInfo,
  CustomerProfileInfo,
  CustomerLedgerEntry,
  CustomerOrder,
  CustomerOrderItem,
  CustomerReceiptRecord,
  HouseholdMemberItem,
  CustomerBundleItem,
} from "../types";

export class CustomerAuthError extends Error {
  statusCode = 401;
  constructor(message = "Please sign in to access your customer khata") {
    super(message);
    this.name = "CustomerAuthError";
  }
}

/**
 * Resolves the authenticated customer party and shop context.
 * Strictly guarantees that queries are scoped to the authenticated user's own Party record.
 */
export async function getCustomerPartyContext() {
  const sessionCtx = await getAuthenticatedSessionOrNull();
  if (!sessionCtx?.dbUser) {
    throw new CustomerAuthError();
  }

  const { dbUser: user } = sessionCtx;
  const cleanPhone = user.phone ? user.phone.replace(/\D/g, "") : null;

  // Find party linked to this user's account
  let party = await prisma.party.findFirst({
    where: {
      userId: user.id,
      deletedAt: null,
    },
    include: {
      shop: {
        include: {
          settings: true,
          walletAccounts: {
            where: { isActive: true },
          },
        },
      },
      tags: { include: { tag: true } },
    },
  });

  // If not directly linked by userId, only auto-link if phone is strictly verified
  // and matches exact normalized phone (FINDING-HIGH-04). Otherwise, requires explicit shopkeeper linking.
  const isPhoneVerified = (user as unknown as { phoneVerified?: boolean }).phoneVerified === true;
  if (!party && cleanPhone && isPhoneVerified) {
    const matchedParty = await prisma.party.findFirst({
      where: {
        phone: cleanPhone,
        deletedAt: null,
      },
      include: {
        shop: {
          include: {
            settings: true,
            walletAccounts: {
              where: { isActive: true },
            },
          },
        },
        tags: { include: { tag: true } },
      },
    });

    if (matchedParty) {
      // Safely link this party to the user account
      party = await prisma.party.update({
        where: { id: matchedParty.id },
        data: { userId: user.id },
        include: {
          shop: {
            include: {
              settings: true,
              walletAccounts: {
                where: { isActive: true },
              },
            },
          },
          tags: { include: { tag: true } },
        },
      });
    }
  }

  // Get active shop fallback if no party found yet
  const defaultShop = party?.shop || (await prisma.shop.findFirst({
    where: { isActive: true },
    include: {
      settings: true,
      walletAccounts: { where: { isActive: true } },
    },
  }));

  const shopSettings = defaultShop?.settings;

  const shopInfo: CustomerShopInfo = {
    id: defaultShop?.id || "shop_kkgs",
    name: shopSettings?.name || "KKGS Store",
    fullName: shopSettings?.fullName || "Kamran Karyana General Store",
    phone: shopSettings?.phone || "+92 300 0000000",
    whatsappPhone: shopSettings?.phone?.replace(/\D/g, "") || "923000000000",
    address: shopSettings?.address || "Main Bazar, Near Jamia Masjid",
    tagline: shopSettings?.tagline || "Your Trusted Neighbourhood Khata",
    logoUrl: shopSettings?.logoUrl || null,
    isOpen: true,
    businessHours: "8:00 AM - 11:00 PM",
  };

  const profileInfo: CustomerProfileInfo | null = party
    ? {
        id: party.id,
        khataNumber: party.khataNumber,
        name: party.name,
        urduName: party.urduName,
        phone: party.phone || user.phone,
        email: user.email,
        trustScore: party.trustScore ?? 100,
        creditLimitPaisa: party.creditLimitPaisa ? party.creditLimitPaisa.toString() : null,
        creditLimitFormatted: party.creditLimitPaisa ? formatPaisa(party.creditLimitPaisa) : null,
        whatsappConsent: party.whatsappConsent ?? true,
        smsConsent: party.smsConsent ?? true,
      }
    : null;

  return {
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
    },
    party,
    shop: defaultShop,
    shopInfo,
    profileInfo,
    unlinked: !party,
  };
}

// -------------------------------------------------------------
// 11.1 Customer Home Data
// -------------------------------------------------------------
export async function fetchCustomerHomeData(): Promise<CustomerHomeData> {
  const { user, party, shopInfo, profileInfo, unlinked } = await getCustomerPartyContext();

  if (unlinked || !party) {
    return {
      unlinked: true,
      user,
      shop: shopInfo,
      customer: null,
      balance: {
        balancePaisa: "0",
        balanceFormatted: "Rs 0",
        balanceInWordsUrdu: "صفر روپے",
        isOwed: false,
        isAdvance: false,
        isZero: true,
        nextDueDate: null,
        lastPaymentDate: null,
        lastPaymentAmountFormatted: null,
      },
      pendingConfirmations: [],
      activeInstallmentPlan: null,
      shopNotices: [
        {
          id: "notice-1",
          title: "Store Ramadan & Regular Timings",
          titleUrdu: "دکان کے معمول کے اوقات",
          content: "Store opens daily at 8:00 AM and closes at 11:00 PM. Home delivery is available throughout the day.",
          contentUrdu: "دکان روزانہ صبح 8:00 بجے سے رات 11:00 بجے تک کھلی رہتی ہے۔ ہوم ڈلیوری پورا دن دستیاب ہے۔",
          date: "Daily",
        },
      ],
    };
  }

  const balancePaisa = party.balancePaisa;
  const isOwed = balancePaisa > 0n;
  const isAdvance = balancePaisa < 0n;
  const isZero = balancePaisa === 0n;
  const absBalance = balancePaisa < 0n ? -balancePaisa : balancePaisa;

  // Parallel database lookups strictly scoped to this party
  const [pendingTx, lastPaymentTx, installmentPlan, nextDueTx] = await Promise.all([
    // Unverified transactions
    prisma.transaction.findMany({
      where: {
        shopId: party.shopId,
        partyId: party.id,
        verifiedAt: null,
        deletedAt: null,
      },
      orderBy: { transactionDate: "desc" },
      take: 6,
    }),

    // Most recent payment received
    prisma.transaction.findFirst({
      where: {
        shopId: party.shopId,
        partyId: party.id,
        type: "PAYMENT_RECEIVED",
        deletedAt: null,
      },
      orderBy: { transactionDate: "desc" },
    }),

    // Active installment plan
    prisma.installmentPlan.findFirst({
      where: {
        shopId: party.shopId,
        partyId: party.id,
        status: "ACTIVE",
      },
      include: {
        installments: {
          orderBy: { sequenceNumber: "asc" },
        },
      },
    }),

    // Next due date from transactions or party record
    prisma.transaction.findFirst({
      where: {
        shopId: party.shopId,
        partyId: party.id,
        dueDate: { not: null },
        deletedAt: null,
      },
      orderBy: { dueDate: "asc" },
      select: { dueDate: true },
    }),
  ]);

  let activePlanData: CustomerHomeData["activeInstallmentPlan"] = null;
  if (installmentPlan) {
    const total = Number(installmentPlan.totalAmountPaisa);
    const remaining = Number(installmentPlan.remainingPaisa);
    const paid = Math.max(0, total - remaining);
    const percent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
    const nextUnpaid = installmentPlan.installments.find((i) => i.status === "PENDING");

    activePlanData = {
      id: installmentPlan.id,
      totalAmountFormatted: formatPaisa(installmentPlan.totalAmountPaisa),
      remainingFormatted: formatPaisa(installmentPlan.remainingPaisa),
      paidFormatted: formatPaisa(BigInt(paid)),
      progressPercent: percent,
      installmentCount: installmentPlan.installmentCount,
      nextDueDate: nextUnpaid?.dueDate ? nextUnpaid.dueDate.toLocaleDateString("en-PK") : null,
      frequency: installmentPlan.frequency,
    };
  }

  const nextDue = party.harvestDueDate
    ? party.harvestDueDate.toLocaleDateString("en-PK")
    : nextDueTx?.dueDate
    ? nextDueTx.dueDate.toLocaleDateString("en-PK")
    : null;

  return {
    unlinked: false,
    user,
    shop: shopInfo,
    customer: profileInfo,
    balance: {
      balancePaisa: balancePaisa.toString(),
      balanceFormatted: formatPaisa(absBalance),
      balanceInWordsUrdu: paisaToUrduWords(absBalance),
      isOwed,
      isAdvance,
      isZero,
      nextDueDate: nextDue,
      lastPaymentDate: lastPaymentTx ? lastPaymentTx.transactionDate.toLocaleDateString("en-PK") : null,
      lastPaymentAmountFormatted: lastPaymentTx ? formatPaisa(lastPaymentTx.amountPaisa) : null,
    },
    pendingConfirmations: pendingTx.map((t) => ({
      id: t.id,
      date: t.transactionDate.toLocaleDateString("en-PK"),
      amountFormatted: formatPaisa(t.amountPaisa),
      amountPaisa: t.amountPaisa.toString(),
      itemNote: t.itemNote || "Grocery purchase",
      type: t.type,
    })),
    activeInstallmentPlan: activePlanData,
    shopNotices: [
      {
        id: "notice-delivery",
        title: "Free Fast Home Delivery",
        titleUrdu: "گھر بیٹھے مفت ہوم ڈلیوری",
        content: "Place grocery orders before 5:00 PM for guaranteed same-day delivery with zero delivery fee.",
        contentUrdu: "شام 5:00 بجے سے پہلے آرڈر دیں اور اسی روز بغیر کسی فیس کے ڈلیوری حاصل کریں۔",
        date: "Special Offer",
      },
      {
        id: "notice-clean",
        title: "Digital Khata Receipts",
        titleUrdu: "ڈیجیٹل رسید اور حساب کتاب",
        content: "All payments and purchases are confirmed via instant digital receipts and verified on your ledger.",
        contentUrdu: "آپ کی تمام خریداریاں اور ادائیگیاں تصدیق شدہ ڈیجیٹل رسید کے ساتھ کھاتے میں درج ہوتی ہیں۔",
        date: "KKGS Khata",
      },
    ],
  };
}

// -------------------------------------------------------------
// 11.2 Customer Ledger Data
// -------------------------------------------------------------
export async function fetchCustomerLedgerData(params?: {
  type?: string;
  search?: string;
  range?: string;
}): Promise<CustomerLedgerData> {
  const { party, shopInfo, profileInfo, unlinked } = await getCustomerPartyContext();

  if (unlinked || !party) {
    return {
      unlinked: true,
      customer: null,
      shop: shopInfo,
      balanceFormatted: "Rs 0",
      balanceInWordsUrdu: "صفر روپے",
      isOwed: false,
      entries: [],
      summary: { totalUdhaarFormatted: "Rs 0", totalPaidFormatted: "Rs 0", entryCount: 0 },
    };
  }

  // Build filter conditions
  const whereClause: any = {
    shopId: party.shopId,
    partyId: party.id,
    deletedAt: null,
  };

  if (params?.type === "UDHAAR") {
    whereClause.type = "UDHAAR_GIVEN";
  } else if (params?.type === "PAYMENT") {
    whereClause.type = { in: ["PAYMENT_RECEIVED", "DISCOUNT_WAIVER", "RETURN_CREDIT"] };
  }

  if (params?.search && params.search.trim().length > 0) {
    whereClause.itemNote = { contains: params.search.trim(), mode: "insensitive" };
  }

  if (params?.range === "THIS_MONTH") {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    whereClause.transactionDate = { gte: startOfMonth };
  } else if (params?.range === "LAST_MONTH") {
    const startOfLast = new Date();
    startOfLast.setMonth(startOfLast.getMonth() - 1);
    startOfLast.setDate(1);
    startOfLast.setHours(0, 0, 0, 0);

    const endOfLast = new Date();
    endOfLast.setDate(0);
    endOfLast.setHours(23, 59, 59, 999);

    whereClause.transactionDate = { gte: startOfLast, lte: endOfLast };
  }

  const transactions = await prisma.transaction.findMany({
    where: whereClause,
    orderBy: { transactionDate: "desc" },
    take: 100,
    include: {
      receipts: {
        select: { id: true, number: true },
        take: 1,
      },
    },
  });

  let totalUdhaar = 0n;
  let totalPaid = 0n;

  const entries: CustomerLedgerEntry[] = transactions.map((t) => {
    if (t.type === "UDHAAR_GIVEN") {
      totalUdhaar += t.amountPaisa;
    } else if (t.type === "PAYMENT_RECEIVED" || t.type === "DISCOUNT_WAIVER" || t.type === "RETURN_CREDIT") {
      totalPaid += t.amountPaisa;
    }

    return {
      id: t.id,
      date: t.transactionDate.toISOString(),
      formattedDate: t.transactionDate.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      itemNote: t.itemNote || (t.type === "PAYMENT_RECEIVED" ? "Cash/Online Payment" : "Store Purchase"),
      amountPaisa: t.amountPaisa.toString(),
      amountFormatted: formatPaisa(t.amountPaisa),
      runningBalanceFormatted: formatPaisa(
        t.runningBalancePaisa < 0n ? -t.runningBalancePaisa : t.runningBalancePaisa
      ),
      type: t.type,
      paymentMethod: t.paymentMethod,
      isVerified: Boolean(t.verifiedAt),
      isDisputed: Boolean(t.disputed),
      disputeReason: t.disputeReason,
      disputeStatus: t.disputeStatus,
      receiptNumber: t.receipts[0]?.number || null,
      receiptId: t.receipts[0]?.id || null,
    };
  });

  const absBalance = party.balancePaisa < 0n ? -party.balancePaisa : party.balancePaisa;

  return {
    unlinked: false,
    customer: profileInfo,
    shop: shopInfo,
    balanceFormatted: formatPaisa(absBalance),
    balanceInWordsUrdu: paisaToUrduWords(absBalance),
    isOwed: party.balancePaisa > 0n,
    entries,
    summary: {
      totalUdhaarFormatted: formatPaisa(totalUdhaar),
      totalPaidFormatted: formatPaisa(totalPaid),
      entryCount: entries.length,
    },
  };
}

// -------------------------------------------------------------
// 11.3 Customer Payment Data
// -------------------------------------------------------------
export async function fetchCustomerPaymentData(): Promise<CustomerPaymentData> {
  const { party, shop, shopInfo, profileInfo, unlinked } = await getCustomerPartyContext();

  if (unlinked || !party) {
    return {
      unlinked: true,
      customer: null,
      shop: shopInfo,
      balanceFormatted: "Rs 0",
      balancePaisa: "0",
      isOwed: false,
      paymentOptions: [],
      recentSubmissions: [],
      currentPromiseDate: null,
      currentPromiseNote: null,
    };
  }

  // Read wallet accounts or fallback to store settings
  const walletAccounts = (shop as any)?.walletAccounts || [];
  const settings = (shop as any)?.settings;

  const paymentOptions: CustomerPaymentData["paymentOptions"] = [];

  // Easypaisa
  const epWallet = walletAccounts.find((w: any) => w.type === "EASYPAISA");
  paymentOptions.push({
    method: "EASYPAISA",
    title: "EasyPaisa Mobile Account",
    titleUrdu: "ایزی پیسہ موبائل اکاؤنٹ",
    accountTitle: epWallet?.name || settings?.name || "Kamran Store",
    accountNumber: epWallet?.accountNumber || settings?.phone || "03000000000",
    instructions: "Send funds via EasyPaisa to this number and copy the 10-digit TID.",
    instructionsUrdu: "اس نمبر پر ایزی پیسہ کریں اور ٹرانزیکشن آئی ڈی محفوظ کر کے نیچے درج فرمائیں۔",
    qrPayload: `00020101021126440014pk.easypaisa520459995802PK5912KamranStore6007Lalamusa`,
  });

  // JazzCash
  const jcWallet = walletAccounts.find((w: any) => w.type === "JAZZCASH");
  paymentOptions.push({
    method: "JAZZCASH",
    title: "JazzCash Mobile Account",
    titleUrdu: "جاز کیش موبائل اکاؤنٹ",
    accountTitle: jcWallet?.name || settings?.name || "Kamran Store",
    accountNumber: jcWallet?.accountNumber || settings?.phone || "03000000000",
    instructions: "Transfer to JazzCash mobile wallet and note the transaction reference number.",
    instructionsUrdu: "جاز کیش والیٹ میں رقم منتقل کریں اور حوالہ نمبر یہاں درج کریں۔",
    qrPayload: `00020101021126440014pk.jazzcash520459995802PK5912KamranStore6007Lalamusa`,
  });

  // Bank Transfer
  const bankWallet = walletAccounts.find((w: any) => w.type === "BANK");
  paymentOptions.push({
    method: "BANK",
    title: "Direct Bank Transfer",
    titleUrdu: "بینک اکاؤنٹ ٹرانسفر",
    accountTitle: bankWallet?.name || settings?.fullName || "Kamran Karyana General Store",
    accountNumber: bankWallet?.accountNumber || "01234567890123",
    bankName: "Meezan Bank Ltd",
    iban: "PK36MEZN0001234567890123",
    instructions: "Use Raast or Inter-Bank Funds Transfer (IBFT) to the Meezan Bank account.",
    instructionsUrdu: "راست آئی ڈی یا بینک ایپ سے میزان بینک اکاؤنٹ میں رقم منتقل فرمائیں۔",
  });

  // Past payment submissions
  const submissions = await prisma.paymentSubmission.findMany({
    where: {
      shopId: party.shopId,
      partyId: party.id,
    },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  const absBalance = party.balancePaisa < 0n ? -party.balancePaisa : party.balancePaisa;

  return {
    unlinked: false,
    customer: profileInfo,
    shop: shopInfo,
    balanceFormatted: formatPaisa(absBalance),
    balancePaisa: party.balancePaisa.toString(),
    isOwed: party.balancePaisa > 0n,
    paymentOptions,
    recentSubmissions: submissions.map((s) => ({
      id: s.id,
      amountPaisa: s.amountPaisa.toString(),
      amountFormatted: formatPaisa(s.amountPaisa),
      paymentMethod: s.paymentMethod,
      transactionRef: s.transactionRef,
      screenshotUrl: s.screenshotUrl,
      note: s.note,
      status: s.status as any,
      rejectionReason: s.rejectionReason,
      createdAt: s.createdAt.toISOString(),
      formattedDate: s.createdAt.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    })),
    currentPromiseDate: party.harvestDueDate ? party.harvestDueDate.toLocaleDateString("en-PK") : null,
    currentPromiseNote: party.harvestDueNote,
  };
}

// -------------------------------------------------------------
// 11.4 Customer Orders Data
// -------------------------------------------------------------
export async function fetchCustomerOrdersData(): Promise<CustomerOrdersData> {
  const { party, shopInfo, profileInfo, unlinked } = await getCustomerPartyContext();

  if (unlinked || !party) {
    return {
      unlinked: true,
      customer: null,
      shop: shopInfo,
      activeOrders: [],
      pastOrders: [],
    };
  }

  const allOrders = await prisma.order.findMany({
    where: {
      shopId: party.shopId,
      partyId: party.id,
    },
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  const mapOrder = (o: any): CustomerOrder => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    deliveryType: o.deliveryType,
    deliveryAddress: o.deliveryAddress,
    deliverySlot: o.deliverySlot,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    subtotalFormatted: formatPaisa(o.subtotalPaisa),
    deliveryFeeFormatted: formatPaisa(o.deliveryFeePaisa),
    totalFormatted: formatPaisa(o.totalPaisa),
    totalPaisa: o.totalPaisa.toString(),
    createdAt: o.createdAt.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
    deliveredAt: o.deliveredAt ? o.deliveredAt.toLocaleDateString("en-PK") : null,
    notes: o.notes,
    items: o.items.map((it: any) => ({
      id: it.id,
      name: it.name,
      urduName: it.urduName,
      quantityMilli: it.quantityMilli,
      unit: it.unit,
      unitPriceFormatted: formatPaisa(it.unitPricePaisa),
      lineTotalFormatted: formatPaisa(it.lineTotalPaisa),
    })),
  });

  const activeOrders = allOrders
    .filter((o) => !["DELIVERED", "CANCELLED"].includes(o.status))
    .map(mapOrder);

  const pastOrders = allOrders
    .filter((o) => ["DELIVERED", "CANCELLED"].includes(o.status))
    .map(mapOrder);

  return {
    unlinked: false,
    customer: profileInfo,
    shop: shopInfo,
    activeOrders,
    pastOrders,
  };
}

// -------------------------------------------------------------
// 11.5 Customer Catalog Data
// -------------------------------------------------------------
export async function fetchCustomerCatalogData(): Promise<CustomerCatalogData> {
  const { shop, shopInfo, unlinked } = await getCustomerPartyContext();
  const targetShopId = shop?.id || shopInfo.id;

  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: { shopId: targetShopId },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true, deletedAt: null } } } },
      },
    }),
    prisma.product.findMany({
      where: {
        shopId: targetShopId,
        isActive: true,
        deletedAt: null,
      },
      include: {
        category: true,
      },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
      take: 60,
    }),
  ]);

  // Curated monthly value bundles
  const featuredOffers: CustomerBundleItem[] = [
    {
      id: "bundle-rashan-1",
      title: "Monthly Family Rashan Pack",
      titleUrdu: "ماہانہ فیملی راشن پیکیج",
      description: "Includes Chakki Atta 20kg, Banaspati Ghee 5kg, Super Basmati Rice 5kg, Dal Chana 2kg, Sugar 5kg, Premium Tea 450g.",
      descriptionUrdu: "شامل ہے: چکی آٹا 20 کلو، بناسپتی گھی 5 کلو، باسمتی چاول 5 کلو، دال چنا 2 کلو، چینی 5 کلو، پتی 450 گرام۔",
      priceFormatted: "Rs 11,500",
      originalPriceFormatted: "Rs 12,800",
      savingsFormatted: "Rs 1,300",
      itemsSummary: "6 essential kitchen staples",
      itemsSummaryUrdu: "6 بنیادی غذائی اجناس",
    },
    {
      id: "bundle-chai-time",
      title: "Chai & Morning Essentials Pack",
      titleUrdu: "صبح کا ناشتہ اور چائے پیکیج",
      description: "Tapal Danedar Tea 950g, White Sugar 2kg, Milk Powder 1kg, 2 Fresh Rusk Packs.",
      descriptionUrdu: "ٹپال دانیدار پتی 950 گرام، سفید چینی 2 کلو، خشک دودھ 1 کلو اور 2 پیکیٹ رس۔",
      priceFormatted: "Rs 3,200",
      originalPriceFormatted: "Rs 3,650",
      savingsFormatted: "Rs 450",
      itemsSummary: "Tea, Sugar, Milk & Biscuits",
      itemsSummaryUrdu: "پتی، چینی، دودھ اور رس",
    },
  ];

  return {
    unlinked,
    shop: shopInfo,
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      urduName: c.urduName,
      slug: c.slug,
      count: c._count.products,
    })),
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      urduName: p.urduName,
      categoryId: p.categoryId,
      categoryName: p.category?.name || "General",
      categoryNameUrdu: p.category?.urduName || "عام اشیاء",
      unit: p.unit,
      retailPricePaisa: p.retailPricePaisa.toString(),
      retailPriceFormatted: formatPaisa(p.retailPricePaisa),
      inStock: p.currentStockMilli > 0,
      stockCount: Math.max(0, Math.floor(p.currentStockMilli / 1000)),
      imageUrl: p.imageUrl,
      isFeatured: p.isFeatured,
    })),
    featuredOffers,
  };
}

// -------------------------------------------------------------
// 11.6 Customer Receipts Vault
// -------------------------------------------------------------
export async function fetchCustomerReceiptsData(): Promise<CustomerReceiptsData> {
  const { party, shopInfo, profileInfo, unlinked } = await getCustomerPartyContext();

  if (unlinked || !party) {
    return {
      unlinked: true,
      customer: null,
      shop: shopInfo,
      receipts: [],
    };
  }

  const receipts = await prisma.receipt.findMany({
    where: {
      shopId: party.shopId,
      partyId: party.id,
    },
    include: {
      lines: true,
    },
    orderBy: { issuedAt: "desc" },
    take: 30,
  });

  return {
    unlinked: false,
    customer: profileInfo,
    shop: shopInfo,
    receipts: receipts.map((r) => ({
      id: r.id,
      number: r.number,
      issuedAt: r.issuedAt.toISOString(),
      formattedDate: r.issuedAt.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      type: r.type,
      status: r.status,
      amountPaisa: r.amountPaisa.toString(),
      amountFormatted: formatPaisa(r.amountPaisa),
      balanceBeforeFormatted: r.balanceBeforePaisa ? formatPaisa(r.balanceBeforePaisa) : null,
      balanceAfterFormatted: r.balanceAfterPaisa ? formatPaisa(r.balanceAfterPaisa) : null,
      publicToken: r.publicTokenHash,
      lines: r.lines.map((l) => ({
        description: l.description,
        quantity: l.quantity,
        unit: l.unit,
        rateFormatted: formatPaisa(l.ratePaisa),
        amountFormatted: formatPaisa(l.amountPaisa),
      })),
    })),
  };
}

// -------------------------------------------------------------
// 11.7 Customer Statement Generator
// -------------------------------------------------------------
export async function fetchCustomerStatementData(preset: string = "THIS_MONTH"): Promise<CustomerStatementData> {
  const { party, shopInfo, profileInfo, unlinked } = await getCustomerPartyContext();

  if (unlinked || !party) {
    return {
      unlinked: true,
      customer: null,
      shop: shopInfo,
      dateRange: { startDate: "", endDate: "", label: "No Period" },
      openingBalanceFormatted: "Rs 0",
      closingBalanceFormatted: "Rs 0",
      totalDebitFormatted: "Rs 0",
      totalCreditFormatted: "Rs 0",
      entries: [],
      whatsappShareText: "",
    };
  }

  const now = new Date();
  let startDate = new Date();
  let endDate = new Date();
  let rangeLabel = "This Month";

  if (preset === "LAST_MONTH") {
    rangeLabel = "Last Month";
    startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  } else if (preset === "LAST_90_DAYS") {
    rangeLabel = "Last 3 Months";
    startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    endDate = now;
  } else {
    // Current month
    rangeLabel = "Current Month";
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    endDate = now;
  }

  // Transactions within range
  const transactions = await prisma.transaction.findMany({
    where: {
      shopId: party.shopId,
      partyId: party.id,
      transactionDate: { gte: startDate, lte: endDate },
      deletedAt: null,
    },
    orderBy: { transactionDate: "asc" },
  });

  // Calculate opening balance before startDate
  const priorTx = await prisma.transaction.findMany({
    where: {
      shopId: party.shopId,
      partyId: party.id,
      transactionDate: { lt: startDate },
      deletedAt: null,
    },
    select: { type: true, amountPaisa: true },
  });

  let openingPaisa = party.openingBalancePaisa;
  for (const t of priorTx) {
    if (t.type === "UDHAAR_GIVEN") {
      openingPaisa += t.amountPaisa;
    } else if (t.type === "PAYMENT_RECEIVED" || t.type === "DISCOUNT_WAIVER" || t.type === "RETURN_CREDIT") {
      openingPaisa -= t.amountPaisa;
    }
  }

  let totalDebit = 0n;
  let totalCredit = 0n;

  const entries: CustomerLedgerEntry[] = transactions.map((t) => {
    if (t.type === "UDHAAR_GIVEN") {
      totalDebit += t.amountPaisa;
    } else if (t.type === "PAYMENT_RECEIVED" || t.type === "DISCOUNT_WAIVER" || t.type === "RETURN_CREDIT") {
      totalCredit += t.amountPaisa;
    }

    return {
      id: t.id,
      date: t.transactionDate.toISOString(),
      formattedDate: t.transactionDate.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      itemNote: t.itemNote || "Store Entry",
      amountPaisa: t.amountPaisa.toString(),
      amountFormatted: formatPaisa(t.amountPaisa),
      runningBalanceFormatted: formatPaisa(
        t.runningBalancePaisa < 0n ? -t.runningBalancePaisa : t.runningBalancePaisa
      ),
      type: t.type,
      paymentMethod: t.paymentMethod,
      isVerified: Boolean(t.verifiedAt),
      isDisputed: Boolean(t.disputed),
      disputeReason: t.disputeReason,
      disputeStatus: t.disputeStatus,
      receiptNumber: null,
      receiptId: null,
    };
  });

  const closingPaisa = openingPaisa + totalDebit - totalCredit;

  const shareText = `*KKGS Khata Statement (${rangeLabel})*\nCustomer: ${party.name} (${party.khataNumber})\nStore: ${shopInfo.name}\nOpening Balance: ${formatPaisa(openingPaisa)}\nNew Purchases: ${formatPaisa(totalDebit)}\nPayments Made: ${formatPaisa(totalCredit)}\n*Current Balance: ${formatPaisa(closingPaisa)}*\nThank you for shopping with KKGS!`;

  return {
    unlinked: false,
    customer: profileInfo,
    shop: shopInfo,
    dateRange: {
      startDate: startDate.toLocaleDateString("en-PK"),
      endDate: endDate.toLocaleDateString("en-PK"),
      label: rangeLabel,
    },
    openingBalanceFormatted: formatPaisa(openingPaisa < 0n ? -openingPaisa : openingPaisa),
    closingBalanceFormatted: formatPaisa(closingPaisa < 0n ? -closingPaisa : closingPaisa),
    totalDebitFormatted: formatPaisa(totalDebit),
    totalCreditFormatted: formatPaisa(totalCredit),
    entries,
    whatsappShareText: encodeURIComponent(shareText),
  };
}

// -------------------------------------------------------------
// 11.8 Customer Notifications Data
// -------------------------------------------------------------
export async function fetchCustomerNotificationsData(): Promise<CustomerNotificationsData> {
  const { party, profileInfo, unlinked } = await getCustomerPartyContext();

  const notifications: CustomerNotificationsData["notifications"] = [];

  if (party) {
    // 1. Unverified entries needing action
    const unverified = await prisma.transaction.findMany({
      where: {
        shopId: party.shopId,
        partyId: party.id,
        verifiedAt: null,
        deletedAt: null,
      },
      take: 3,
      orderBy: { transactionDate: "desc" },
    });

    for (const t of unverified) {
      notifications.push({
        id: `unverified-${t.id}`,
        category: "ACTION",
        title: "Please Confirm New Purchase Entry",
        titleUrdu: "نئے خریداری اندراج کی تصدیق کریں",
        message: `${formatPaisa(t.amountPaisa)} recorded for "${t.itemNote || "Store purchase"}". Tap to confirm or dispute.`,
        messageUrdu: `${formatPaisa(t.amountPaisa)} کا سودا کھاتے میں درج کیا گیا ہے۔ تصدیق یا اعتراض کے لیے ٹیپ کریں۔`,
        date: t.transactionDate.toLocaleDateString("en-PK"),
        actionUrl: "/me/ledger",
        actionLabel: "Review in Ledger",
        actionLabelUrdu: "کھاتہ چیک کریں",
        isRead: false,
      });
    }

    // 2. Recent approved payments
    const approvedPayments = await prisma.paymentSubmission.findMany({
      where: {
        shopId: party.shopId,
        partyId: party.id,
        status: "APPROVED",
      },
      take: 2,
      orderBy: { updatedAt: "desc" },
    });

    for (const p of approvedPayments) {
      notifications.push({
        id: `pay-appr-${p.id}`,
        category: "PAYMENT",
        title: "Online Payment Approved",
        titleUrdu: "آن لائن رقم کی تصدیق ہو گئی",
        message: `Your payment of ${formatPaisa(p.amountPaisa)} via ${p.paymentMethod} has been approved and credited.`,
        messageUrdu: `آپ کی بھیجی گئی رقم ${formatPaisa(p.amountPaisa)} کھاتے میں جمع کر لی گئی ہے۔`,
        date: p.updatedAt.toLocaleDateString("en-PK"),
        actionUrl: "/me/pay",
        actionLabel: "View Receipt",
        actionLabelUrdu: "رسید دیکھیں",
        isRead: true,
      });
    }
  }

  // System notification
  notifications.push({
    id: "system-timings",
    category: "SYSTEM",
    title: "Store Timings & Digital Khata Active",
    titleUrdu: "دکان کے اوقات اور ڈیجیٹل کھاتہ فعال ہے",
    message: "Store remains open 8:00 AM to 11:00 PM. Grocery orders can be placed online at any time.",
    messageUrdu: "دکان صبح 8:00 تا رات 11:00 کھلی رہتی ہے۔ سودا سلف کا آرڈر کسی بھی وقت دیا جا سکتا ہے۔",
    date: "KKGS Khata",
    isRead: true,
  });

  return {
    unlinked,
    customer: profileInfo,
    notifications,
    preferences: {
      inAppEnabled: true,
      emailEnabled: true,
      whatsappEnabled: party?.whatsappConsent ?? true,
      muteReminders: Boolean(party?.pauseRemindersUntil && party.pauseRemindersUntil > new Date()),
      stopReceiptEmails: false,
      preferredLanguage: "en",
    },
  };
}

// -------------------------------------------------------------
// 11.9 Customer Household Data
// -------------------------------------------------------------
export async function fetchCustomerHouseholdData(): Promise<CustomerHouseholdData> {
  const { party, profileInfo, unlinked } = await getCustomerPartyContext();

  const members: HouseholdMemberItem[] = [];

  // If guarantor or contact exists, list them as family reference
  if (party && party.guarantorName) {
    members.push({
      id: "guarantor-member",
      name: party.guarantorName,
      phone: party.guarantorPhone || "+92 300 0000000",
      relation: party.guarantorRelation || "Family Contact",
      relationUrdu: "خاندانی رابطہ",
      role: "VIEW_AND_ORDER_ONLY",
      addedAt: party.createdAt.toLocaleDateString("en-PK"),
    });
  }

  return {
    unlinked,
    customer: profileInfo,
    members,
  };
}

// -------------------------------------------------------------
// 11.10 Customer Settings Data
// -------------------------------------------------------------
export async function fetchCustomerSettingsData(): Promise<CustomerSettingsData> {
  const { user, party, profileInfo, unlinked } = await getCustomerPartyContext();

  return {
    unlinked,
    customer: profileInfo,
    user,
    preferences: {
      language: "en",
      largeTextMode: false,
      motionLevel: "full",
      appLockEnabled: false,
      privacyMode: false,
    },
    consents: {
      whatsappConsent: party?.whatsappConsent ?? true,
      smsConsent: party?.smsConsent ?? true,
      termsAcceptedAt: party?.createdAt ? party.createdAt.toLocaleDateString("en-PK") : "On Registration",
    },
  };
}

// -------------------------------------------------------------
// 11.11 Customer Help & FAQ Data
// -------------------------------------------------------------
export async function fetchCustomerHelpData(): Promise<CustomerHelpData> {
  const { shopInfo } = await getCustomerPartyContext();

  return {
    shop: shopInfo,
    hotlinePhone: shopInfo.phone,
    whatsappNumber: shopInfo.whatsappPhone,
    faqs: [
      {
        id: "faq-pay",
        question: "How do I make an online payment for my khata?",
        questionUrdu: "میں اپنے کھاتے کی آن لائن ادائیگی کیسے کروں؟",
        answer: "Go to the 'Pay Online' tab (/me/pay), choose full or partial amount, select EasyPaisa, JazzCash, or Bank Transfer, and transfer the money. Then enter your Transaction ID and submit proof. The shopkeeper verifies and your balance updates instantly.",
        answerUrdu: "آن لائن ادائیگی کے لیے 'ادائیگی' والے صفحے پر جائیں، رقم اور طریقہ منتخب کر کے رقم بھیجیں۔ ٹرانزیکشن آئی ڈی درج کر کے جمع کروائیں، دکاندار کی تصدیق کے بعد کھاتہ فوراً اپڈیٹ ہو جائے گا۔",
      },
      {
        id: "faq-dispute",
        question: "What should I do if an entry in my ledger is wrong?",
        questionUrdu: "اگر کھاتے میں کسی اندراج میں غلطی ہو تو کیا کروں؟",
        answer: "In the 'Ledger' tab (/me/ledger), click on the entry and press 'Dispute Entry'. Choose the reason (e.g. wrong amount, already paid) and send it. The store owner will be alerted and will review and adjust the entry.",
        answerUrdu: "کھاتہ تفصیل میں متعلقہ اندراج کھول کر 'اعتراض درج کریں' پر کلک کریں۔ غلطی کی وجہ منتخب کریں اور بھیج دیں۔ دکاندار کے پاس نوٹس چلا جائے گا اور وہ کھاتے کی تصحیح کر دے گا۔",
      },
      {
        id: "faq-order",
        question: "How does grocery ordering work?",
        questionUrdu: "سودا سلف یا گروسری کا آرڈر کیسے دیا جاتا ہے؟",
        answer: "Browse products in 'Store Catalog' (/me/shop) or click 'Place New Order' in the Orders tab. You can add items to your basket, select Home Delivery or Counter Pickup, and specify your preferred delivery time slot.",
        answerUrdu: "دکان کا سامان والے صفحے سے اشیاء جھولی میں ڈالیں، گھر کا پتہ اور مناسب وقت چن کر آرڈر بھیج دیں۔ سامان آپ کے گھر پہنچا دیا جائے گا۔",
      },
      {
        id: "faq-promise",
        question: "What is 'Promise to Pay' (Wada-e-Adaigi)?",
        questionUrdu: "وعدہ ادائیگی کیا ہے؟",
        answer: "If you need more time to clear your balance, you can submit a promise date on the Pay tab. This informs the shopkeeper and prevents reminder alerts until your promised date.",
        answerUrdu: "اگر آپ کو ادائیگی کے لیے مزید وقت درکار ہو تو ادائیگی کے صفحے پر متوقع تاریخ لکھ کر بھیج دیں۔ دکاندار کو مطلع کر دیا جائے گا اور اس تاریخ تک یاد دہانیاں نہیں آئیں گی۔",
      },
    ],
  };
}
