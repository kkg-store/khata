import * as React from "react";
import {
  Body,
  Container,
  Column,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";

export interface ReceiptLineItem {
  description: string;
  quantity: number;
  unit: string;
  rateFormatted: string;
  amountFormatted: string;
}

export type EmailLanguageLayout = "EN" | "UR" | "BILINGUAL";

export interface ReceiptEmailProps {
  shopName?: string;
  shopFullName?: string;
  shopPhone?: string | null;
  shopAddress?: string | null;
  receiptNumber?: string;
  receiptDateFormatted?: string;
  receiptTypeTitle?: string;
  receiptTypeUrduTitle?: string;
  customerName?: string;
  customerUrduName?: string | null;
  customerPhone?: string | null;
  customerKhataNumber?: string;
  lines?: ReceiptLineItem[];
  amountFormatted?: string;
  amountInWords?: string | null;
  balanceBeforeFormatted?: string | null;
  balanceAfterFormatted?: string | null;
  publicReceiptUrl?: string;
  verifyCode?: string;
  qrCodeDataUrl?: string;
  footerNote?: string | null;
  layout?: EmailLanguageLayout;
}

export function ReceiptEmail({
  shopName = "KKGS",
  shopFullName = "Kamran Karyana General Store",
  shopPhone = "+92-300-0000000",
  shopAddress = "Main Bazaar, Pakistan",
  receiptNumber = "KKGS-2026-000142",
  receiptDateFormatted = "30 Nov 2026, 10:15 AM",
  receiptTypeTitle = "Payment Receipt",
  receiptTypeUrduTitle = "ادائیگی کی رسید",
  customerName = "Muhammad Ali",
  customerUrduName = "محمد علی",
  customerPhone = "0300-1234567",
  customerKhataNumber = "K-0104",
  lines = [
    {
      description: "Payment Received / Udhaar Wapsi",
      quantity: 1,
      unit: "entry",
      rateFormatted: "Rs 5,000.00",
      amountFormatted: "Rs 5,000.00",
    },
  ],
  amountFormatted = "Rs 5,000.00",
  amountInWords = "پانچ ہزار روپے",
  balanceBeforeFormatted = "Rs 14,850.00",
  balanceAfterFormatted = "Rs 9,850.00",
  publicReceiptUrl = "https://khata.kkgs.pk/r/example-token",
  verifyCode = "KKGS-VER-A1B2C3D4",
  qrCodeDataUrl,
  footerNote = "خریداری کا شکریہ! برائے مہربانی اپنا کھاتہ چیک رکھیں۔",
  layout = "BILINGUAL",
}: ReceiptEmailProps) {
  const isUrduOnly = layout === "UR";
  const isBilingual = layout === "BILINGUAL";

  const previewText = isUrduOnly
    ? `${receiptTypeUrduTitle} #${receiptNumber} - ${amountFormatted} (${shopName})`
    : `${receiptTypeTitle} #${receiptNumber} - ${amountFormatted} at ${shopName}`;

  return (
    <Html dir={isUrduOnly ? "rtl" : "ltr"} lang={isUrduOnly ? "ur" : "en"}>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerSection}>
            <Row>
              <Column>
                <Text style={brandBadge}>
                  {isUrduOnly
                    ? "ڈیجیٹل کھاتہ اور رسید"
                    : isBilingual
                      ? "DIGITAL KHATA • ڈیجیٹل کھاتہ"
                      : "DIGITAL PAPER LEDGER"}
                </Text>
                <Heading style={brandTitle}>{shopFullName}</Heading>
                <Text style={brandSubtitle}>
                  {shopAddress} {shopPhone ? `• ${shopPhone}` : ""}
                </Text>
              </Column>
            </Row>
          </Section>

          {/* Receipt Type Banner */}
          <Section style={typeBannerStyle}>
            <Text style={typeBannerText}>
              {isUrduOnly
                ? receiptTypeUrduTitle
                : isBilingual
                  ? `${receiptTypeTitle} / ${receiptTypeUrduTitle}`
                  : receiptTypeTitle}
            </Text>
          </Section>

          {/* Receipt Meta Strip */}
          <Section style={metaSection}>
            <Row>
              <Column style={{ width: "50%" }}>
                <Text style={metaLabel}>
                  {isUrduOnly ? "رسید نمبر" : isBilingual ? "RECEIPT NUMBER / رسید نمبر" : "RECEIPT NUMBER"}
                </Text>
                <Text style={metaValueMono}>{receiptNumber}</Text>
              </Column>
              <Column style={{ width: "50%", textAlign: isUrduOnly ? "left" : "right" }}>
                <Text style={metaLabel}>
                  {isUrduOnly ? "تاریخ اور وقت" : isBilingual ? "DATE & TIME / تاریخ" : "DATE & TIME"}
                </Text>
                <Text style={metaValue}>{receiptDateFormatted}</Text>
              </Column>
            </Row>
          </Section>

          <Hr style={dividerStyle} />

          {/* Customer Details */}
          <Section style={customerSection}>
            <Text style={metaLabel}>
              {isUrduOnly ? "گاہک کا نام" : isBilingual ? "CUSTOMER / خریدار" : "BILLED TO"}
            </Text>
            <Text style={customerNameStyle}>
              {customerUrduName && (isUrduOnly || isBilingual) ? `${customerName} (${customerUrduName})` : customerName}
            </Text>
            <Text style={customerMetaStyle}>
              Khata #{customerKhataNumber} {customerPhone ? `• ${customerPhone}` : ""}
            </Text>
          </Section>

          {/* Line Items Table */}
          <Section style={itemsSection}>
            <Row style={tableHeaderRow}>
              <Column style={{ width: "55%" }}>
                <Text style={tableHeaderLabel}>
                  {isUrduOnly ? "تفصیل اشیاء" : isBilingual ? "ITEM / تفصیل" : "ITEM / DETAIL"}
                </Text>
              </Column>
              <Column style={{ width: "20%", textAlign: "right" }}>
                <Text style={tableHeaderLabel}>
                  {isUrduOnly ? "تعداد" : isBilingual ? "QTY / تعداد" : "QTY"}
                </Text>
              </Column>
              <Column style={{ width: "25%", textAlign: "right" }}>
                <Text style={tableHeaderLabel}>
                  {isUrduOnly ? "رقم" : isBilingual ? "AMOUNT / رقم" : "AMOUNT"}
                </Text>
              </Column>
            </Row>

            {lines.map((line, idx) => (
              <Row key={idx} style={tableRow}>
                <Column style={{ width: "55%" }}>
                  <Text style={itemDesc}>{line.description}</Text>
                </Column>
                <Column style={{ width: "20%", textAlign: "right" }}>
                  <Text style={itemQty}>
                    {line.quantity} {line.unit}
                  </Text>
                </Column>
                <Column style={{ width: "25%", textAlign: "right" }}>
                  <Text style={itemAmount}>{line.amountFormatted}</Text>
                </Column>
              </Row>
            ))}
          </Section>

          <Hr style={dividerStyle} />

          {/* Financial Summary */}
          <Section style={summarySection}>
            <Row style={{ marginBottom: "6px" }}>
              <Column style={{ width: "60%" }}>
                <Text style={summaryLabel}>
                  {isUrduOnly
                    ? "کل رقم:"
                    : isBilingual
                      ? "Total Amount / کل رقم:"
                      : "Transaction Total:"}
                </Text>
              </Column>
              <Column style={{ width: "40%", textAlign: "right" }}>
                <Text style={summaryValueBold}>{amountFormatted}</Text>
              </Column>
            </Row>

            {amountInWords && (
              <Row style={{ marginBottom: "8px" }}>
                <Column>
                  <Text style={urduWordsText}>{amountInWords}</Text>
                </Column>
              </Row>
            )}

            {balanceBeforeFormatted && (
              <Row style={{ marginBottom: "6px" }}>
                <Column style={{ width: "60%" }}>
                  <Text style={summaryLabel}>
                    {isUrduOnly
                      ? "پہلا بقایا:"
                      : isBilingual
                        ? "Previous Balance / پہلا بقایا:"
                        : "Previous Balance:"}
                  </Text>
                </Column>
                <Column style={{ width: "40%", textAlign: "right" }}>
                  <Text style={summaryValue}>{balanceBeforeFormatted}</Text>
                </Column>
              </Row>
            )}

            {balanceAfterFormatted && (
              <Row style={netBalanceRow}>
                <Column style={{ width: "60%" }}>
                  <Text style={netBalanceLabel}>
                    {isUrduOnly
                      ? "بقایا ادھار:"
                      : isBilingual
                        ? "Remaining Udhaar / بقایا ادھار:"
                        : "Net Remaining Balance:"}
                  </Text>
                </Column>
                <Column style={{ width: "40%", textAlign: "right" }}>
                  <Text style={netBalanceValue}>{balanceAfterFormatted}</Text>
                </Column>
              </Row>
            )}
          </Section>

          {/* Online Link & QR Code */}
          <Section style={actionSection}>
            <Row>
              <Column style={{ verticalAlign: "middle" }}>
                <Text style={securityBadge}>
                  {isUrduOnly
                    ? "محفوظ ڈیجیٹل تصدیق شدہ رسید"
                    : "TAMPER-EVIDENT CRYPTOGRAPHIC RECEIPT"}
                </Text>
                <Text style={verifyCodeStyle}>
                  {isUrduOnly ? "تصدیقی کوڈ:" : "Verification Code:"} {verifyCode}
                </Text>
                <Link href={publicReceiptUrl} style={buttonStyle}>
                  {isUrduOnly ? "آن لائن رسید دیکھیں" : "View Full Receipt Online"}
                </Link>
              </Column>
              {qrCodeDataUrl && (
                <Column style={{ width: "100px", textAlign: "right" }}>
                  <Img
                    src={qrCodeDataUrl}
                    alt="Receipt Verification QR"
                    width="88"
                    height="88"
                    style={{ borderRadius: "8px", border: "1px solid #CFE0F1" }}
                  />
                </Column>
              )}
            </Row>
          </Section>

          {/* Footer Note */}
          <Section style={footerSection}>
            {footerNote && <Text style={footerTextStyle}>{footerNote}</Text>}
            <Text style={footerFinePrint}>
              {shopFullName} • KKGS Khata Digital Ledger.
              {" "}Zero floating-point calculation errors. No tracking pixels.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Plain text alternative for accessibility and fallback
export function renderReceiptPlainText(props: ReceiptEmailProps): string {
  const linesText = (props.lines || [])
    .map(
      (l) =>
        `- ${l.description} | ${l.quantity} ${l.unit} @ ${l.rateFormatted} = ${l.amountFormatted}`
    )
    .join("\n");

  return `
${props.shopFullName || "Kamran Karyana General Store"}
${props.shopAddress || ""} • ${props.shopPhone || ""}
--------------------------------------------------
${props.receiptTypeTitle || "Receipt"} / ${props.receiptTypeUrduTitle || "رسید"}
Receipt Number: ${props.receiptNumber}
Date & Time:    ${props.receiptDateFormatted}
Billed To:      ${props.customerName} (Khata #${props.customerKhataNumber})

ITEMS:
${linesText}
--------------------------------------------------
Transaction Total: ${props.amountFormatted}
${props.amountInWords ? `Amount in Words:  ${props.amountInWords}\n` : ""}${props.balanceBeforeFormatted ? `Previous Balance: ${props.balanceBeforeFormatted}\n` : ""}${props.balanceAfterFormatted ? `Remaining Udhaar: ${props.balanceAfterFormatted}\n` : ""}
Verification Code: ${props.verifyCode}
View Online:       ${props.publicReceiptUrl}
--------------------------------------------------
${props.footerNote || "خریداری کا شکریہ!"}
`.trim();
}

// Styling Constants (Clean Light Palette: Paper #F8F2E4, Pine #2C423F, Slate #1E293B)
const mainStyle: React.CSSProperties = {
  backgroundColor: "#F8F2E4",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', Helvetica, Arial, sans-serif",
  padding: "32px 0",
  margin: 0,
};

const containerStyle: React.CSSProperties = {
  maxWidth: "560px",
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

const brandBadge: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "1.5px",
  color: "#2C423F",
  textTransform: "uppercase",
  margin: "0 0 4px 0",
};

const brandTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 800,
  color: "#1E293B",
  margin: "0 0 4px 0",
  lineHeight: "1.2",
};

const brandSubtitle: React.CSSProperties = {
  fontSize: "12px",
  color: "#64748B",
  margin: 0,
};

const typeBannerStyle: React.CSSProperties = {
  backgroundColor: "#EBF3FA",
  borderRadius: "8px",
  padding: "8px 12px",
  marginBottom: "16px",
  border: "1px solid #CFE0F1",
};

const typeBannerText: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 700,
  color: "#2C423F",
  margin: 0,
  textAlign: "center",
};

const metaSection: React.CSSProperties = {
  marginBottom: "16px",
};

const metaLabel: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  color: "#64748B",
  letterSpacing: "0.5px",
  margin: "0 0 2px 0",
};

const metaValueMono: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 700,
  color: "#2C423F",
  fontFamily: "monospace",
  margin: 0,
};

const metaValue: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 500,
  color: "#334155",
  margin: 0,
};

const dividerStyle: React.CSSProperties = {
  borderColor: "#CFE0F1",
  borderStyle: "dashed",
  margin: "16px 0",
};

const customerSection: React.CSSProperties = {
  marginBottom: "16px",
};

const customerNameStyle: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 700,
  color: "#1E293B",
  margin: "0 0 2px 0",
};

const customerMetaStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#64748B",
  margin: 0,
};

const itemsSection: React.CSSProperties = {
  marginBottom: "16px",
};

const tableHeaderRow: React.CSSProperties = {
  borderBottom: "1px solid #CFE0F1",
  paddingBottom: "6px",
  marginBottom: "8px",
};

const tableHeaderLabel: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  color: "#64748B",
  letterSpacing: "0.5px",
  margin: 0,
};

const tableRow: React.CSSProperties = {
  padding: "4px 0",
};

const itemDesc: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#1E293B",
  margin: 0,
};

const itemQty: React.CSSProperties = {
  fontSize: "11px",
  color: "#64748B",
  margin: 0,
};

const itemAmount: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  color: "#1E293B",
  fontFamily: "monospace",
  margin: 0,
};

const summarySection: React.CSSProperties = {
  marginBottom: "20px",
};

const summaryLabel: React.CSSProperties = {
  fontSize: "12px",
  color: "#64748B",
  margin: 0,
};

const summaryValue: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#334155",
  fontFamily: "monospace",
  margin: 0,
};

const summaryValueBold: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 800,
  color: "#1E293B",
  fontFamily: "monospace",
  margin: 0,
};

const urduWordsText: React.CSSProperties = {
  fontSize: "12px",
  color: "#2C423F",
  fontWeight: 600,
  margin: "0 0 4px 0",
  textAlign: "right",
};

const netBalanceRow: React.CSSProperties = {
  backgroundColor: "#E8F5E9",
  borderRadius: "8px",
  padding: "8px 12px",
  border: "1px solid #C8E6C9",
  marginTop: "8px",
};

const netBalanceLabel: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  color: "#1B5E20",
  margin: 0,
};

const netBalanceValue: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: 800,
  color: "#1B5E20",
  fontFamily: "monospace",
  margin: 0,
};

const actionSection: React.CSSProperties = {
  backgroundColor: "#F1F5F9",
  borderRadius: "12px",
  padding: "16px",
  marginBottom: "20px",
  border: "1px solid #CFE0F1",
};

const securityBadge: React.CSSProperties = {
  fontSize: "9px",
  fontWeight: 700,
  letterSpacing: "0.5px",
  color: "#1B5E20",
  margin: "0 0 4px 0",
};

const verifyCodeStyle: React.CSSProperties = {
  fontSize: "11px",
  fontWeight: 700,
  fontFamily: "monospace",
  color: "#2C423F",
  margin: "0 0 10px 0",
};

const buttonStyle: React.CSSProperties = {
  display: "inline-block",
  backgroundColor: "#2C423F",
  color: "#FFFFFF",
  fontSize: "12px",
  fontWeight: 700,
  padding: "8px 16px",
  borderRadius: "8px",
  textDecoration: "none",
};

const footerSection: React.CSSProperties = {
  textAlign: "center",
  borderTop: "1px solid #CFE0F1",
  paddingTop: "16px",
};

const footerTextStyle: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#2C423F",
  margin: "0 0 6px 0",
};

const footerFinePrint: React.CSSProperties = {
  fontSize: "10px",
  color: "#94A3B8",
  margin: 0,
  lineHeight: "1.4",
};
