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

export interface ReceiptEmailProps {
  shopName: string;
  shopFullName: string;
  shopPhone?: string | null;
  shopAddress?: string | null;
  receiptNumber: string;
  receiptDateFormatted: string;
  receiptTypeTitle: string;
  customerName: string;
  customerPhone?: string | null;
  customerKhataNumber: string;
  lines: ReceiptLineItem[];
  amountFormatted: string;
  balanceBeforeFormatted?: string | null;
  balanceAfterFormatted?: string | null;
  publicReceiptUrl: string;
  verifyCode: string;
  qrCodeDataUrl?: string;
  footerNote?: string | null;
}

export function ReceiptEmail({
  shopName = "KKGS",
  shopFullName = "Kamran Karyana General Store",
  shopPhone = "+92-300-0000000",
  shopAddress = "Main Bazar, Pakistan",
  receiptNumber = "KKGS-R-2026-000123",
  receiptDateFormatted = "29 Nov 2026, 04:30 PM",
  receiptTypeTitle = "Payment Receipt",
  customerName = "Muhammad Ali",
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
  balanceBeforeFormatted = "Rs 14,850.00",
  balanceAfterFormatted = "Rs 9,850.00",
  publicReceiptUrl = "https://khata.kkgs.pk/r/example-token",
  verifyCode = "KKGS-VER-A1B2C3D4",
  qrCodeDataUrl,
  footerNote = "Thank you for settling your ledger balance promptly.",
}: ReceiptEmailProps) {
  const previewText = `${receiptTypeTitle} #${receiptNumber} - ${amountFormatted} at ${shopName}`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerSection}>
            <Row>
              <Column>
                <Text style={brandBadge}>DIGITAL PAPER LEDGER</Text>
                <Heading style={brandTitle}>{shopFullName}</Heading>
                <Text style={brandSubtitle}>
                  {shopAddress} {shopPhone ? `• ${shopPhone}` : ""}
                </Text>
              </Column>
            </Row>
          </Section>

          {/* Receipt Meta Strip */}
          <Section style={metaSection}>
            <Row>
              <Column style={{ width: "50%" }}>
                <Text style={metaLabel}>RECEIPT NUMBER</Text>
                <Text style={metaValueMono}>{receiptNumber}</Text>
              </Column>
              <Column style={{ width: "50%", textAlign: "right" }}>
                <Text style={metaLabel}>DATE & TIME</Text>
                <Text style={metaValue}>{receiptDateFormatted}</Text>
              </Column>
            </Row>
          </Section>

          <Hr style={dividerStyle} />

          {/* Customer Details */}
          <Section style={customerSection}>
            <Text style={metaLabel}>BILLED TO</Text>
            <Text style={customerNameStyle}>{customerName}</Text>
            <Text style={customerMetaStyle}>
              Khata #{customerKhataNumber} {customerPhone ? `• ${customerPhone}` : ""}
            </Text>
          </Section>

          {/* Line Items Table */}
          <Section style={itemsSection}>
            <Row style={tableHeaderRow}>
              <Column style={{ width: "55%" }}>
                <Text style={tableHeaderLabel}>ITEM / DETAIL</Text>
              </Column>
              <Column style={{ width: "20%", textAlign: "right" }}>
                <Text style={tableHeaderLabel}>QTY</Text>
              </Column>
              <Column style={{ width: "25%", textAlign: "right" }}>
                <Text style={tableHeaderLabel}>AMOUNT</Text>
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
                <Text style={summaryLabel}>Transaction Total:</Text>
              </Column>
              <Column style={{ width: "40%", textAlign: "right" }}>
                <Text style={summaryValueBold}>{amountFormatted}</Text>
              </Column>
            </Row>

            {balanceBeforeFormatted && (
              <Row style={{ marginBottom: "6px" }}>
                <Column style={{ width: "60%" }}>
                  <Text style={summaryLabel}>Previous Balance (Pehla Udhaar):</Text>
                </Column>
                <Column style={{ width: "40%", textAlign: "right" }}>
                  <Text style={summaryValue}>{balanceBeforeFormatted}</Text>
                </Column>
              </Row>
            )}

            {balanceAfterFormatted && (
              <Row style={netBalanceRow}>
                <Column style={{ width: "60%" }}>
                  <Text style={netBalanceLabel}>Net Remaining Balance (Baqaya):</Text>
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
                <Text style={securityBadge}>TAMPER-EVIDENT CRYPTOGRAPHIC RECEIPT</Text>
                <Text style={verifyCodeStyle}>Verification Code: {verifyCode}</Text>
                <Link href={publicReceiptUrl} style={buttonStyle}>
                  View Full Receipt Online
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
            <Text style={footerTextStyle}>
              {footerNote}
            </Text>
            <Text style={footerFinePrint}>
              This is an authentic computer-generated digital receipt issued by {shopFullName}.
              Zero floating-point calculation errors. Every transaction mathematically verified.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Plain text alternative
export function renderReceiptPlainText(props: ReceiptEmailProps): string {
  const linesText = props.lines
    .map(
      (l) =>
        `- ${l.description} | ${l.quantity} ${l.unit} @ ${l.rateFormatted} = ${l.amountFormatted}`
    )
    .join("\n");

  return `
${props.shopFullName}
${props.shopAddress || ""} • ${props.shopPhone || ""}
--------------------------------------------------
${props.receiptTypeTitle}
Receipt Number: ${props.receiptNumber}
Date & Time:    ${props.receiptDateFormatted}
Billed To:      ${props.customerName} (Khata #${props.customerKhataNumber})

ITEMS:
${linesText}
--------------------------------------------------
Transaction Total: ${props.amountFormatted}
${props.balanceBeforeFormatted ? `Previous Balance: ${props.balanceBeforeFormatted}\n` : ""}${props.balanceAfterFormatted ? `Net Balance Due:   ${props.balanceAfterFormatted}\n` : ""}
Verification Code: ${props.verifyCode}
View Online:       ${props.publicReceiptUrl}
--------------------------------------------------
${props.footerNote || ""}
`.trim();
}

// Styling Constants (Creamy Blue palette)
const mainStyle: React.CSSProperties = {
  backgroundColor: "#F8F2E4",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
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
  marginBottom: "20px",
};

const brandBadge: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "1.5px",
  color: "#3F72AF",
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
  margin: "0",
};

const metaSection: React.CSSProperties = {
  backgroundColor: "#F1F6FB",
  borderRadius: "10px",
  padding: "10px 14px",
  margin: "16px 0",
  border: "1px solid #CFE0F1",
};

const metaLabel: React.CSSProperties = {
  fontSize: "9px",
  fontWeight: 700,
  letterSpacing: "1px",
  color: "#64748B",
  textTransform: "uppercase",
  margin: "0 0 2px 0",
};

const metaValue: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#1E293B",
  margin: 0,
};

const metaValueMono: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  fontFamily: "monospace",
  color: "#3F72AF",
  margin: 0,
};

const customerSection: React.CSSProperties = {
  margin: "16px 0",
};

const customerNameStyle: React.CSSProperties = {
  fontSize: "16px",
  fontWeight: 700,
  color: "#1E293B",
  margin: "2px 0",
};

const customerMetaStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#64748B",
  margin: 0,
};

const itemsSection: React.CSSProperties = {
  margin: "16px 0",
};

const tableHeaderRow: React.CSSProperties = {
  borderBottom: "1px solid #CFE0F1",
  paddingBottom: "6px",
  marginBottom: "8px",
};

const tableHeaderLabel: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "0.5px",
  color: "#64748B",
  textTransform: "uppercase",
  margin: 0,
};

const tableRow: React.CSSProperties = {
  padding: "6px 0",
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
  fontFamily: "monospace",
  color: "#1E293B",
  margin: 0,
};

const dividerStyle: React.CSSProperties = {
  borderColor: "#CFE0F1",
  margin: "16px 0",
};

const summarySection: React.CSSProperties = {
  margin: "16px 0",
};

const summaryLabel: React.CSSProperties = {
  fontSize: "12px",
  color: "#475569",
  margin: 0,
};

const summaryValue: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 500,
  fontFamily: "monospace",
  color: "#1E293B",
  margin: 0,
};

const summaryValueBold: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: 700,
  fontFamily: "monospace",
  color: "#1E293B",
  margin: 0,
};

const netBalanceRow: React.CSSProperties = {
  backgroundColor: "#E3EEF8",
  borderRadius: "8px",
  padding: "10px 12px",
  marginTop: "8px",
};

const netBalanceLabel: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  color: "#1E293B",
  margin: 0,
};

const netBalanceValue: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: 800,
  fontFamily: "monospace",
  color: "#2B6E4F",
  margin: 0,
};

const actionSection: React.CSSProperties = {
  backgroundColor: "#F1F6FB",
  borderRadius: "12px",
  border: "1px dashed #B5CFE8",
  padding: "16px",
  margin: "20px 0",
};

const securityBadge: React.CSSProperties = {
  fontSize: "9px",
  fontWeight: 700,
  letterSpacing: "1px",
  color: "#3F72AF",
  textTransform: "uppercase",
  margin: "0 0 4px 0",
};

const verifyCodeStyle: React.CSSProperties = {
  fontSize: "11px",
  fontFamily: "monospace",
  color: "#64748B",
  margin: "0 0 12px 0",
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: "#3F72AF",
  color: "#FFFBF2",
  borderRadius: "8px",
  padding: "9px 16px",
  fontSize: "12px",
  fontWeight: 600,
  textDecoration: "none",
  display: "inline-block",
};

const footerSection: React.CSSProperties = {
  marginTop: "20px",
  textAlign: "center",
};

const footerTextStyle: React.CSSProperties = {
  fontSize: "11px",
  color: "#64748B",
  margin: "0 0 6px 0",
};

const footerFinePrint: React.CSSProperties = {
  fontSize: "10px",
  color: "#94A3B8",
  margin: 0,
  lineHeight: "1.4",
};
