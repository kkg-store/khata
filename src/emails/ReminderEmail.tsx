import * as React from "react";
import {
  Body,
  Container,
  Column,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";
import { EmailLanguageLayout } from "./ReceiptEmail";

export interface PaymentAccountOption {
  name: string;
  details: string;
}

export interface ReminderEmailProps {
  customerName?: string;
  customerUrduName?: string | null;
  khataNumber?: string;
  amountFormatted?: string;
  amountInUrduWords?: string | null;
  dueDateFormatted?: string | null;
  daysOverdue?: number;
  stage?: "STAGE_1_FRIENDLY" | "STAGE_2_POLITE" | "STAGE_3_FIRM" | "STAGE_4_FINAL";
  shopName?: string;
  shopFullName?: string;
  shopPhone?: string;
  shopAddress?: string | null;
  paymentMethods?: PaymentAccountOption[];
  payOnlineUrl?: string;
  publicStatementUrl?: string;
  layout?: EmailLanguageLayout;
}

export function ReminderEmail({
  customerName = "Muhammad Ali",
  customerUrduName = "محمد علی",
  khataNumber = "K-0104",
  amountFormatted = "Rs 14,850.00",
  amountInUrduWords = "چودہ ہزار آٹھ سو پچاس روپے",
  dueDateFormatted = "25 Nov 2026",
  daysOverdue = 5,
  stage = "STAGE_1_FRIENDLY",
  shopName = "KKGS",
  shopFullName = "Kamran Karyana General Store",
  shopPhone = "+92-300-1234567",
  shopAddress = "Main Bazaar, Pakistan",
  paymentMethods = [
    { name: "Easypaisa", details: "0300-1234567 (Kamran Ali)" },
    { name: "JazzCash", details: "0300-1234567 (Kamran Ali)" },
    { name: "Bank Alfalah", details: "0142-100234567 (Kamran Store)" },
  ],
  payOnlineUrl = "https://khata.kkgs.pk/me/pay",
  publicStatementUrl = "https://khata.kkgs.pk/me/statement",
  layout = "BILINGUAL",
}: ReminderEmailProps) {
  const isUrduOnly = layout === "UR";
  const isBilingual = layout === "BILINGUAL";

  // Stage copy mapping
  const stageHeaders: Record<string, { en: string; ur: string; badge: string; color: string }> = {
    STAGE_1_FRIENDLY: {
      en: "Friendly Khata Balance Update",
      ur: "کھاتے کی یاد دہانی",
      badge: "COURTESY REMINDER",
      color: "#2C423F",
    },
    STAGE_2_POLITE: {
      en: "Gentle Payment Reminder",
      ur: "ادائیگی برائے مہربانی",
      badge: "PAYMENT DUE",
      color: "#1D4ED8",
    },
    STAGE_3_FIRM: {
      en: "Overdue Balance Reminder",
      ur: "بقایا ادھار کی فوری ادائیگی",
      badge: "OVERDUE",
      color: "#B45309",
    },
    STAGE_4_FINAL: {
      en: "Important Notice: Outstanding Ledger Settlement",
      ur: "حتمی یاد دہانی برائے کھاتہ",
      badge: "FINAL NOTICE",
      color: "#B91C1C",
    },
  };

  const currentStage = stageHeaders[stage] || stageHeaders.STAGE_1_FRIENDLY;

  const previewText = `${currentStage.en} - ${amountFormatted} at ${shopFullName}`;

  return (
    <Html dir={isUrduOnly ? "rtl" : "ltr"} lang={isUrduOnly ? "ur" : "en"}>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerSection}>
            <Text style={{ ...badgeStyle, color: currentStage.color }}>
              {currentStage.badge} • {currentStage.ur}
            </Text>
            <Heading style={headingStyle}>{shopFullName}</Heading>
            <Text style={subheadingStyle}>
              {shopAddress} {shopPhone ? `• ${shopPhone}` : ""}
            </Text>
          </Section>

          {/* Salutation */}
          <Section style={customerSection}>
            <Text style={greetingText}>
              {isUrduOnly
                ? `السلام علیکم ${customerUrduName || customerName} صاحب!`
                : isBilingual
                  ? `Assalam-o-Alaikum ${customerName} (${customerUrduName || customerName})!`
                  : `Dear ${customerName},`}
            </Text>
            <Text style={bodyText}>
              {stage === "STAGE_4_FINAL"
                ? "This is an important reminder regarding your overdue khata balance. Please settle your account to continue receiving uninterrupted store credit."
                : "We hope this message finds you well. Here is a courteous update on your current outstanding balance with our store."}
            </Text>
          </Section>

          {/* Amount Due Card */}
          <Section style={{ ...amountCardStyle, borderTop: `4px solid ${currentStage.color}` }}>
            <Text style={amountCardLabel}>TOTAL OUTSTANDING BALANCE / کل واجب الادا رقم</Text>
            <Heading style={amountValueStyle}>{amountFormatted}</Heading>
            {amountInUrduWords && <Text style={amountUrduWords}>{amountInUrduWords}</Text>}
            <Text style={khataMetaText}>
              Khata #{khataNumber} • {daysOverdue && daysOverdue > 0 ? `${daysOverdue} days overdue` : "Due on time"}
            </Text>
          </Section>

          {/* Payment Channels */}
          {paymentMethods && paymentMethods.length > 0 && (
            <Section style={paymentMethodsSection}>
              <Text style={sectionTitle}>
                {isUrduOnly ? "ادائیگی کے طریقے" : "Payment Options / ادائیگی کے طریقے"}
              </Text>
              {paymentMethods.map((m, idx) => (
                <Row key={idx} style={paymentRowStyle}>
                  <Column style={{ width: "35%" }}>
                    <Text style={paymentNameText}>{m.name}</Text>
                  </Column>
                  <Column style={{ width: "65%" }}>
                    <Text style={paymentDetailsText}>{m.details}</Text>
                  </Column>
                </Row>
              ))}
            </Section>
          )}

          {/* Actions */}
          <Section style={actionSectionStyle}>
            <Row>
              <Column>
                {payOnlineUrl && (
                  <Link href={payOnlineUrl} style={primaryButtonStyle}>
                    {isUrduOnly ? "آن لائن ادائیگی کی رسید بھیجیں" : "Submit Payment Details"}
                  </Link>
                )}
                {publicStatementUrl && (
                  <div style={{ marginTop: "10px" }}>
                    <Link href={publicStatementUrl} style={statementLinkStyle}>
                      {isUrduOnly ? "مکمل کھاتے کی تفصیل دیکھیں →" : "View Full Statement Online →"}
                    </Link>
                  </div>
                )}
              </Column>
            </Row>
          </Section>

          <Hr style={dividerStyle} />

          {/* Urdu Polite Closing */}
          <Section style={{ direction: "rtl", textAlign: "right", marginBottom: "16px" }}>
            <Text style={urduClosingText}>
              اگر آپ ادائیگی پہلے ہی فرما چکے ہیں تو برائے مہربانی اس پیغام کو نظر انداز فرما دیں۔ جزاک اللہ خیراً!
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footerSectionStyle}>
            <Text style={footerFinePrint}>
              {shopFullName} • KKGS Khata Digital Ledger • Direct contact: {shopPhone}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function renderReminderPlainText(props: ReminderEmailProps): string {
  const methodsText = (props.paymentMethods || [])
    .map((m) => `  - ${m.name}: ${m.details}`)
    .join("\n");

  return `
${props.shopFullName || "Kamran Karyana General Store"}
Payment Reminder for Khata #${props.khataNumber || "—"}
--------------------------------------------------
Assalam-o-Alaikum ${props.customerName || "Customer"},

Your current balance is: ${props.amountFormatted}
${props.amountInUrduWords ? `Amount in words: ${props.amountInUrduWords}\n` : ""}${props.daysOverdue ? `Days Overdue: ${props.daysOverdue}\n` : ""}
PAYMENT OPTIONS:
${methodsText}

${props.payOnlineUrl ? `Submit Payment: ${props.payOnlineUrl}\n` : ""}${props.publicStatementUrl ? `View Statement: ${props.publicStatementUrl}\n` : ""}
If you have already paid, please disregard this reminder.
Contact: ${props.shopPhone || "+92-300-0000000"}
`.trim();
}

const mainStyle: React.CSSProperties = {
  backgroundColor: "#F8F2E4",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Nastaliq Urdu', Helvetica, Arial, sans-serif",
  padding: "32px 0",
  margin: 0,
};

const containerStyle: React.CSSProperties = {
  maxWidth: "540px",
  backgroundColor: "#FFFBF2",
  borderRadius: "16px",
  border: "1px solid #CFE0F1",
  overflow: "hidden",
  padding: "28px",
  margin: "0 auto",
  boxShadow: "0 4px 12px rgba(63, 114, 175, 0.06)",
};

const headerSection: React.CSSProperties = {
  marginBottom: "16px",
};

const badgeStyle: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "1px",
  margin: "0 0 4px 0",
};

const headingStyle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 800,
  color: "#1E293B",
  margin: "0 0 4px 0",
};

const subheadingStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#64748B",
  margin: 0,
};

const customerSection: React.CSSProperties = {
  marginBottom: "16px",
};

const greetingText: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 700,
  color: "#1E293B",
  margin: "0 0 6px 0",
};

const bodyText: React.CSSProperties = {
  fontSize: "13px",
  color: "#475569",
  lineHeight: "1.5",
  margin: 0,
};

const amountCardStyle: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  border: "1px solid #E2E8F0",
  padding: "20px",
  textAlign: "center",
  marginBottom: "20px",
};

const amountCardLabel: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  color: "#64748B",
  letterSpacing: "0.5px",
  margin: "0 0 6px 0",
};

const amountValueStyle: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: 900,
  color: "#1E293B",
  fontFamily: "monospace",
  margin: "0 0 4px 0",
};

const amountUrduWords: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#2C423F",
  margin: "0 0 6px 0",
};

const khataMetaText: React.CSSProperties = {
  fontSize: "11px",
  color: "#64748B",
  margin: 0,
};

const paymentMethodsSection: React.CSSProperties = {
  backgroundColor: "#F1F5F9",
  borderRadius: "12px",
  padding: "16px",
  marginBottom: "20px",
  border: "1px solid #E2E8F0",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "11px",
  fontWeight: 700,
  color: "#334155",
  margin: "0 0 10px 0",
  letterSpacing: "0.5px",
};

const paymentRowStyle: React.CSSProperties = {
  padding: "4px 0",
};

const paymentNameText: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  color: "#1E293B",
  margin: 0,
};

const paymentDetailsText: React.CSSProperties = {
  fontSize: "12px",
  color: "#334155",
  fontFamily: "monospace",
  margin: 0,
};

const actionSectionStyle: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "20px",
};

const primaryButtonStyle: React.CSSProperties = {
  display: "inline-block",
  backgroundColor: "#2C423F",
  color: "#FFFFFF",
  fontSize: "13px",
  fontWeight: 700,
  padding: "10px 20px",
  borderRadius: "8px",
  textDecoration: "none",
};

const statementLinkStyle: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#2C423F",
  textDecoration: "underline",
};

const dividerStyle: React.CSSProperties = {
  borderColor: "#CFE0F1",
  borderStyle: "dashed",
  margin: "16px 0",
};

const urduClosingText: React.CSSProperties = {
  fontSize: "12px",
  color: "#475569",
  lineHeight: "1.6",
  margin: 0,
};

const footerSectionStyle: React.CSSProperties = {
  textAlign: "center",
  borderTop: "1px solid #E2E8F0",
  paddingTop: "12px",
};

const footerFinePrint: React.CSSProperties = {
  fontSize: "10px",
  color: "#94A3B8",
  margin: 0,
};
