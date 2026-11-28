import "dotenv/config";
import { hash } from "@node-rs/argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  PermissionKey,
  PrismaClient,
  ReminderStage,
  ReminderTriggerType,
  TemplateLanguage,
  UserRole,
  WalletType,
} from "../src/generated/prisma/client";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL must be set to run prisma db seed.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const ALL_PERMISSIONS = Object.values(PermissionKey);

const ROLE_DEFAULTS: Record<UserRole, PermissionKey[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  OWNER: ALL_PERMISSIONS,
  MANAGER: ALL_PERMISSIONS.filter((p) => p !== PermissionKey.DELETE_ENTRIES),
  STAFF: [
    PermissionKey.VIEW_BALANCES,
    PermissionKey.CREATE_ENTRIES,
    PermissionKey.MANAGE_INVENTORY,
    PermissionKey.MANAGE_ORDERS,
  ],
  ACCOUNTANT: [
    PermissionKey.VIEW_BALANCES,
    PermissionKey.VIEW_PROFIT,
    PermissionKey.VIEW_REPORTS,
    PermissionKey.EXPORT_DATA,
  ],
  DELIVERY: [],
  CUSTOMER: [],
};

async function main() {
  const adminEmail = (process.env.SUPER_ADMIN_EMAIL ?? "admin@kkgs.pk").toLowerCase();
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD ?? "ChangeMeStrongPassword123!";
  const adminName = process.env.SUPER_ADMIN_NAME ?? "KKGS Super Admin";

  const adminPasswordHash = await hash(adminPassword);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: UserRole.SUPER_ADMIN, name: adminName },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: adminPasswordHash,
      role: UserRole.SUPER_ADMIN,
      emailVerified: new Date(),
    },
  });

  const ownerEmail = (process.env.SEED_OWNER_EMAIL ?? "owner@kkgs.pk").toLowerCase();
  const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? "ChangeMeOwnerPass123!";
  const ownerName = process.env.SEED_OWNER_NAME ?? "Kamran (KKGS Owner)";
  const ownerPasswordHash = await hash(ownerPassword);

  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {},
    create: {
      email: ownerEmail,
      name: ownerName,
      passwordHash: ownerPasswordHash,
      role: UserRole.OWNER,
      emailVerified: new Date(),
    },
  });

  // Plans
  const freeTrialPlan = await prisma.plan.upsert({
    where: { code: "FREE_TRIAL" },
    update: {},
    create: {
      code: "FREE_TRIAL",
      name: "14-Day Free Trial",
      priceMonthlyPaisa: 0n,
      limitsJson: { maxParties: 200, maxStaff: 3, monthlyReminders: 500 },
      featuresJson: { pos: true, reminders: true, customerPortal: true },
    },
  });

  await prisma.plan.upsert({
    where: { code: "KKGS_STANDARD" },
    update: {},
    create: {
      code: "KKGS_STANDARD",
      name: "KKGS Standard",
      priceMonthlyPaisa: 150000n,
      limitsJson: { maxParties: 1000, maxStaff: 10, monthlyReminders: 3000 },
      featuresJson: { pos: true, reminders: true, customerPortal: true, inventory: true },
    },
  });

  await prisma.plan.upsert({
    where: { code: "KKGS_PRO" },
    update: {},
    create: {
      code: "KKGS_PRO",
      name: "KKGS Pro",
      priceMonthlyPaisa: 300000n,
      limitsJson: { maxParties: 10000, maxStaff: 50, monthlyReminders: 25000 },
      featuresJson: { pos: true, reminders: true, customerPortal: true, inventory: true, ai: true, driveBackup: true },
    },
  });

  // Feature Flags
  const flags = [
    { key: "WHATSAPP_CLOUD_API", description: "Automated WhatsApp Cloud API template reminders", isGlobalEnabled: false },
    { key: "SMS_REMINDERS", description: "Automated paid SMS reminder fallback", isGlobalEnabled: false },
    { key: "WHATSAPP_BALANCE_BOT", description: "Customer WhatsApp 'balance' query bot", isGlobalEnabled: false },
    { key: "AI_NL_QUERY", description: "Natural language ledger queries via Claude/Gemini", isGlobalEnabled: true },
    { key: "OCR_REGISTER_IMPORT", description: "Handwritten register photo OCR import", isGlobalEnabled: true },
    { key: "LOYALTY_PROGRAM", description: "Customer loyalty points program", isGlobalEnabled: true },
    { key: "GOOGLE_DRIVE_BACKUP", description: "Encrypted Google Drive shop backups", isGlobalEnabled: true },
    { key: "GLOBAL_REMINDER_KILL_SWITCH", description: "Emergency global pause for all automatic reminders", isGlobalEnabled: false },
  ];

  for (const flag of flags) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: flag,
    });
  }

  // Default KKGS Shop
  const shop = await prisma.shop.upsert({
    where: { slug: "kkgs" },
    update: {},
    create: {
      slug: "kkgs",
      ownerId: owner.id,
      isActive: true,
    },
  });

  await prisma.shopSettings.upsert({
    where: { shopId: shop.id },
    update: {},
    create: {
      shopId: shop.id,
      name: "KKGS",
      fullName: "Kamran Karyana General Store",
      phone: "+92-300-0000000",
      address: "Main Bazaar, Pakistan",
      tagline: "Aap ka bharosa, hamari pehchan",
      timezone: "Asia/Karachi",
      lateFeeEnabled: false,
      lateFeeFlatPaisa: 0n,
      themeColors: { primary: "#15803d", accent: "#0f766e" },
      paymentDetails: {
        easypaisa: { title: "Kamran Karyana General Store", number: "0300-0000000" },
        jazzcash: { title: "Kamran Karyana General Store", number: "0300-0000000" },
        bank: { bankName: "Meezan Bank", title: "Kamran Karyana General Store", iban: "" },
      },
    },
  });

  await prisma.shopMember.upsert({
    where: { shopId_userId: { shopId: shop.id, userId: owner.id } },
    update: {},
    create: {
      shopId: shop.id,
      userId: owner.id,
      role: UserRole.OWNER,
      isActive: true,
    },
  });

  await prisma.subscription.upsert({
    where: { shopId: shop.id },
    update: {},
    create: {
      shopId: shop.id,
      planId: freeTrialPlan.id,
      status: "TRIALING",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  // Role Permission Matrix
  for (const role of [UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.ACCOUNTANT, UserRole.DELIVERY]) {
    const allowedSet = new Set(ROLE_DEFAULTS[role]);
    for (const permission of ALL_PERMISSIONS) {
      await prisma.rolePermission.upsert({
        where: { shopId_role_permission: { shopId: shop.id, role, permission } },
        update: {},
        create: {
          shopId: shop.id,
          role,
          permission,
          allowed: allowedSet.has(permission),
        },
      });
    }
  }

  // Default Wallet Accounts
  const wallets = [
    { name: "Cash Drawer", type: WalletType.CASH, isDefault: true },
    { name: "KKGS Easypaisa", type: WalletType.EASYPAISA, isDefault: false },
    { name: "KKGS JazzCash", type: WalletType.JAZZCASH, isDefault: false },
  ];
  for (const w of wallets) {
    await prisma.walletAccount.upsert({
      where: { shopId_name: { shopId: shop.id, name: w.name } },
      update: {},
      create: { shopId: shop.id, ...w },
    });
  }

  // Default Party Tags
  const tags = [
    { name: "Mohalla A", color: "#0284c7" },
    { name: "Regular", color: "#15803d" },
    { name: "Wholesale", color: "#7c3aed" },
    { name: "Relatives", color: "#d97706" },
    { name: "Risky", color: "#dc2626" },
  ];
  for (const tag of tags) {
    await prisma.partyTag.upsert({
      where: { shopId_name: { shopId: shop.id, name: tag.name } },
      update: {},
      create: { shopId: shop.id, ...tag },
    });
  }

  // Default Quiet Hours & Reminder Channel Config
  await prisma.quietHours.upsert({
    where: { shopId: shop.id },
    update: {},
    create: {
      shopId: shop.id,
      timezone: "Asia/Karachi",
      startHour: 21,
      endHour: 9,
      skipPrayerWindows: true,
      ramadanAfterIftar: true,
      fridayJummaPause: true,
    },
  });

  await prisma.reminderChannelConfig.upsert({
    where: { shopId: shop.id },
    update: {},
    create: {
      shopId: shop.id,
      globalShopEnabled: true,
      dryRunMode: false,
      inAppEnabled: true,
      pushEnabled: true,
      emailEnabled: true,
      whatsappCloudEnabled: false,
      smsEnabled: false,
      readyToSendQueueEnabled: true,
      maxPerCustomerPerWeek: 3,
      minGapHours: 24,
      dailyShopLimit: 200,
    },
  });

  // Default Reminder Rules
  const rules = [
    { code: "DUE_BEFORE_3D", name: "3 Days Before Due", triggerType: ReminderTriggerType.BEFORE_DUE, offsetDays: -3, stage: ReminderStage.STAGE_1_FRIENDLY },
    { code: "DUE_BEFORE_1D", name: "1 Day Before Due", triggerType: ReminderTriggerType.BEFORE_DUE, offsetDays: -1, stage: ReminderStage.STAGE_1_FRIENDLY },
    { code: "DUE_ON_DATE", name: "On Due Date", triggerType: ReminderTriggerType.ON_DUE, offsetDays: 0, stage: ReminderStage.STAGE_2_POLITE },
    { code: "OVERDUE_1D", name: "1 Day Overdue", triggerType: ReminderTriggerType.AFTER_DUE, offsetDays: 1, stage: ReminderStage.STAGE_2_POLITE },
    { code: "OVERDUE_3D", name: "3 Days Overdue", triggerType: ReminderTriggerType.AFTER_DUE, offsetDays: 3, stage: ReminderStage.STAGE_3_FIRM },
    { code: "OVERDUE_7D_WEEKLY", name: "7 Days+ Weekly Overdue", triggerType: ReminderTriggerType.AFTER_DUE, offsetDays: 7, repeatEveryDays: 7, maxCountPerEntry: 6, stage: ReminderStage.STAGE_4_FINAL },
    { code: "INSTALLMENT_DUE", name: "Installment Due", triggerType: ReminderTriggerType.INSTALLMENT_DUE, offsetDays: 0, stage: ReminderStage.STAGE_1_FRIENDLY },
    { code: "INSTALLMENT_OVERDUE", name: "Installment Overdue", triggerType: ReminderTriggerType.INSTALLMENT_OVERDUE, offsetDays: 1, stage: ReminderStage.STAGE_3_FIRM },
    { code: "CHEQUE_APPROACHING", name: "Cheque Due Soon", triggerType: ReminderTriggerType.CHEQUE_APPROACHING, offsetDays: -2, stage: ReminderStage.STAGE_1_FRIENDLY },
    { code: "CHEQUE_BOUNCED", name: "Cheque Bounced", triggerType: ReminderTriggerType.CHEQUE_BOUNCED, offsetDays: 0, stage: ReminderStage.STAGE_3_FIRM },
    { code: "MISSED_PROMISE", name: "Missed Promise to Pay", triggerType: ReminderTriggerType.MISSED_PROMISE, offsetDays: 1, stage: ReminderStage.STAGE_2_POLITE },
    { code: "OVER_CREDIT_LIMIT", name: "Balance Above Credit Limit", triggerType: ReminderTriggerType.OVER_CREDIT_LIMIT, offsetDays: 0, stage: ReminderStage.STAGE_2_POLITE },
    { code: "MONTHLY_SETTLEMENT", name: "Monthly Hisaab Kitaab", triggerType: ReminderTriggerType.MONTHLY_SETTLEMENT, offsetDays: 0, stage: ReminderStage.STAGE_1_FRIENDLY },
    { code: "WIN_BACK_30D", name: "30+ Day Inactive Win-Back", triggerType: ReminderTriggerType.WIN_BACK, offsetDays: 30, stage: ReminderStage.STAGE_1_FRIENDLY },
  ];

  for (const rule of rules) {
    await prisma.reminderRule.upsert({
      where: { shopId_code: { shopId: shop.id, code: rule.code } },
      update: {},
      create: { shopId: shop.id, ...rule },
    });
  }

  // 12 Escalating Reminder Templates (4 stages × 3 languages)
  const templates: Array<{ stage: ReminderStage; language: TemplateLanguage; subject: string; body: string }> = [
    {
      stage: ReminderStage.STAGE_1_FRIENDLY,
      language: TemplateLanguage.EN,
      subject: "{shopName} — Friendly Payment Reminder",
      body: "Assalam-o-Alaikum {name}, friendly reminder from {shopName}: your khata balance is {balance}, due on {dueDate}. Pay easily here: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_1_FRIENDLY,
      language: TemplateLanguage.ROMAN_UR,
      subject: "{shopName} — Pyar Bhari Yaad Dehani",
      body: "Assalam-o-Alaikum {name} sahab, {shopName} ki taraf se yaad dehani hai ke aap ke khate mein {balance} baqi hain (tareekh: {dueDate}). Adaigi ke liye link: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_1_FRIENDLY,
      language: TemplateLanguage.UR,
      subject: "{shopName} — ادائیگی کی یاد دہانی",
      body: "السلام علیکم {name}، {shopName} کی طرف سے یاد دہانی: آپ کے کھاتے میں {balance} واجب الادا ہیں (آخری تاریخ: {dueDate})۔ ادائیگی لنک: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_2_POLITE,
      language: TemplateLanguage.EN,
      subject: "{shopName} — Polite Payment Follow-Up",
      body: "Assalam-o-Alaikum {name}, your balance of {balance} at {shopName} (due {dueDate}) is pending. Kindly clear it at your convenience: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_2_POLITE,
      language: TemplateLanguage.ROMAN_UR,
      subject: "{shopName} — Khata Adaigi Ki Guzarish",
      body: "Assalam-o-Alaikum {name} sahab, {shopName} par aap ka {balance} baqi hai (tareekh: {dueDate}). Barah-e-meharbani jald ada kar dein: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_2_POLITE,
      language: TemplateLanguage.UR,
      subject: "{shopName} — ادائیگی کی گزارش",
      body: "السلام علیکم {name}، {shopName} پر آپ کا {balance} بقایا ہے (تاریخ: {dueDate})۔ براہِ کرم جلد ادائیگی فرمائیں: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_3_FIRM,
      language: TemplateLanguage.EN,
      subject: "{shopName} — Overdue Balance Notice",
      body: "Dear {name}, your {shopName} khata balance of {balance} is overdue since {dueDate}. Please arrange payment today to keep credit active: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_3_FIRM,
      language: TemplateLanguage.ROMAN_UR,
      subject: "{shopName} — Baqaya Raqam Ki Fauri Yaad Dehani",
      body: "Mohtaram {name}, {shopName} ke {balance} tareekh {dueDate} se overdue hain. Khata jari rakhne ke liye aaj hi adaigi karein: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_3_FIRM,
      language: TemplateLanguage.UR,
      subject: "{shopName} — واجب الادا رقم کی فوری اطلاع",
      body: "محترم {name}، {shopName} کی رقم {balance} تاریخ {dueDate} سے واجب الادا ہے۔ براہِ کرم آج ہی ادائیگی یقینی بنائیں: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_4_FINAL,
      language: TemplateLanguage.EN,
      subject: "{shopName} — Final Payment Notice",
      body: "Final notice from {shopName}: {name}, please settle your overdue balance of {balance} (due {dueDate}) immediately or contact the store: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_4_FINAL,
      language: TemplateLanguage.ROMAN_UR,
      subject: "{shopName} — Aakhri Yaad Dehani",
      body: "{shopName} ki taraf se aakhri ittila: {name} sahab, apni baqaya raqam {balance} (tareekh: {dueDate}) fauran ada karein ya dukan par rabta karein: {payLink}",
    },
    {
      stage: ReminderStage.STAGE_4_FINAL,
      language: TemplateLanguage.UR,
      subject: "{shopName} — حتمی یاد دہانی",
      body: "{shopName} کی جانب سے حتمی اطلاع: {name}، براہِ کرم اپنی واجب الادا رقم {balance} (تاریخ: {dueDate}) فوری طور پر ادا کریں یا دکان پر رابطہ کریں: {payLink}",
    },
  ];

  for (const tpl of templates) {
    await prisma.reminderTemplate.upsert({
      where: {
        shopId_stage_language: {
          shopId: shop.id,
          stage: tpl.stage,
          language: tpl.language,
        },
      },
      update: {},
      create: { shopId: shop.id, ...tpl },
    });
  }

  console.log("KKGS Khata database seeded successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
