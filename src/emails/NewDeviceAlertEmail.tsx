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

export interface NewDeviceAlertEmailProps {
  userName?: string;
  userEmail: string;
  ipAddress: string;
  deviceType?: string;
  browser?: string;
  loginTimeFormatted: string;
  approxLocation?: string;
  securitySettingsUrl?: string;
  resetPasswordUrl?: string;
  supportEmail?: string;
}

export function NewDeviceAlertEmail({
  userName = "Store Owner",
  userEmail = "owner@kkgs.pk",
  ipAddress = "182.185.120.45",
  deviceType = "Android Smartphone",
  browser = "Chrome Mobile 124",
  loginTimeFormatted = "30 Nov 2026, 11:20 AM PKT",
  approxLocation = "Lahore, Pakistan",
  securitySettingsUrl = "https://khata.kkgs.pk/settings/security",
  resetPasswordUrl = "https://khata.kkgs.pk/reset-password",
  supportEmail = "security@kkgs.pk",
}: NewDeviceAlertEmailProps) {
  const previewText = `Security Alert: New sign-in detected on your KKGS Khata account (${ipAddress})`;

  return (
    <Html lang="en">
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={mainStyle}>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerSection}>
            <Text style={badgeStyle}>SECURITY ALERT • سیکیورٹی الرٹ</Text>
            <Heading style={headingStyle}>New Device Sign-in Detected</Heading>
            <Text style={subheadingStyle}>
              We noticed a recent login to your KKGS Khata account from an unrecognized device.
            </Text>
          </Section>

          {/* Details Box */}
          <Section style={detailsCardStyle}>
            <Row style={detailRowStyle}>
              <Column style={{ width: "40%" }}>
                <Text style={labelStyle}>ACCOUNT</Text>
              </Column>
              <Column style={{ width: "60%" }}>
                <Text style={valueStyle}>{userEmail}</Text>
              </Column>
            </Row>

            <Row style={detailRowStyle}>
              <Column style={{ width: "40%" }}>
                <Text style={labelStyle}>DATE & TIME</Text>
              </Column>
              <Column style={{ width: "60%" }}>
                <Text style={valueStyle}>{loginTimeFormatted}</Text>
              </Column>
            </Row>

            <Row style={detailRowStyle}>
              <Column style={{ width: "40%" }}>
                <Text style={labelStyle}>DEVICE & BROWSER</Text>
              </Column>
              <Column style={{ width: "60%" }}>
                <Text style={valueStyle}>
                  {deviceType} • {browser}
                </Text>
              </Column>
            </Row>

            <Row style={detailRowStyle}>
              <Column style={{ width: "40%" }}>
                <Text style={labelStyle}>IP ADDRESS</Text>
              </Column>
              <Column style={{ width: "60%" }}>
                <Text style={monoValueStyle}>{ipAddress}</Text>
              </Column>
            </Row>

            {approxLocation && (
              <Row style={detailRowStyle}>
                <Column style={{ width: "40%" }}>
                  <Text style={labelStyle}>APPROX. LOCATION</Text>
                </Column>
                <Column style={{ width: "60%" }}>
                  <Text style={valueStyle}>{approxLocation}</Text>
                </Column>
              </Row>
            )}
          </Section>

          {/* Advice / CTA */}
          <Section style={actionSectionStyle}>
            <Text style={actionTextStyle}>
              <strong>Was this you?</strong> If you recently logged in from this device, no action is needed.
            </Text>
            <Text style={actionWarningStyle}>
              <strong>Don&apos;t recognize this activity?</strong> Your credentials may be compromised. Immediately secure your account:
            </Text>
            <Row style={{ marginTop: "14px" }}>
              <Column>
                <Link href={resetPasswordUrl} style={dangerButtonStyle}>
                  Reset Password Immediately
                </Link>
              </Column>
            </Row>
            <Row style={{ marginTop: "10px" }}>
              <Column>
                <Link href={securitySettingsUrl} style={secondaryLinkStyle}>
                  Review Active Sessions & Two-Factor Authentication →
                </Link>
              </Column>
            </Row>
          </Section>

          <Hr style={dividerStyle} />

          {/* Urdu Security Notice */}
          <Section style={{ textAlign: "right", direction: "rtl", marginBottom: "16px" }}>
            <Text style={urduNoticeStyle}>
              اگر یہ لاگ ان آپ نے نہیں کیا، تو فوراً اپنا پاس ورڈ تبدیل کریں اور تمام پرانے سیشنز ختم کریں۔ رابطہ: {supportEmail}
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footerSectionStyle}>
            <Text style={footerFinePrint}>
              KKGS Khata • Automated Security Sentinel • Zero tracking pixels
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function renderNewDeviceAlertPlainText(props: NewDeviceAlertEmailProps): string {
  return `
SECURITY ALERT: New device sign-in detected for ${props.userEmail}
--------------------------------------------------
Time:     ${props.loginTimeFormatted}
Device:   ${props.deviceType || "Unknown"} (${props.browser || "Unknown"})
IP:       ${props.ipAddress}
Location: ${props.approxLocation || "Unknown"}

If this was you, you can safely ignore this message.

If this was NOT you, immediately reset your password and terminate sessions:
${props.resetPasswordUrl || "https://khata.kkgs.pk/reset-password"}

Security Settings:
${props.securitySettingsUrl || "https://khata.kkgs.pk/settings/security"}

KKGS Khata Digital Ledger Security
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
  marginBottom: "20px",
};

const badgeStyle: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "1px",
  color: "#B91C1C",
  margin: "0 0 6px 0",
};

const headingStyle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 800,
  color: "#1E293B",
  margin: "0 0 6px 0",
};

const subheadingStyle: React.CSSProperties = {
  fontSize: "13px",
  color: "#64748B",
  margin: 0,
  lineHeight: "1.4",
};

const detailsCardStyle: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  border: "1px solid #E2E8F0",
  padding: "16px",
  marginBottom: "20px",
};

const detailRowStyle: React.CSSProperties = {
  padding: "6px 0",
  borderBottom: "1px solid #F1F5F9",
};

const labelStyle: React.CSSProperties = {
  fontSize: "10px",
  fontWeight: 700,
  color: "#64748B",
  letterSpacing: "0.5px",
  margin: 0,
};

const valueStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#1E293B",
  fontWeight: 600,
  margin: 0,
};

const monoValueStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#1E293B",
  fontWeight: 700,
  fontFamily: "monospace",
  margin: 0,
};

const actionSectionStyle: React.CSSProperties = {
  marginBottom: "20px",
};

const actionTextStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#334155",
  margin: "0 0 8px 0",
};

const actionWarningStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#991B1B",
  margin: "0 0 12px 0",
};

const dangerButtonStyle: React.CSSProperties = {
  display: "inline-block",
  backgroundColor: "#B91C1C",
  color: "#FFFFFF",
  fontSize: "12px",
  fontWeight: 700,
  padding: "10px 18px",
  borderRadius: "8px",
  textDecoration: "none",
};

const secondaryLinkStyle: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#2C423F",
  textDecoration: "underline",
};

const dividerStyle: React.CSSProperties = {
  borderColor: "#CFE0F1",
  borderStyle: "dashed",
  margin: "20px 0 16px 0",
};

const urduNoticeStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#475569",
  lineHeight: "1.5",
  margin: 0,
};

const footerSectionStyle: React.CSSProperties = {
  textAlign: "center",
  borderTop: "1px solid #E2E8F0",
  paddingTop: "14px",
};

const footerFinePrint: React.CSSProperties = {
  fontSize: "10px",
  color: "#94A3B8",
  margin: 0,
};
