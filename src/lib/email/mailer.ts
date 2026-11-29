import nodemailer from "nodemailer";

export interface ShopBrandingForEmail {
  name: string;
  fullName: string;
  phone?: string | null;
  address?: string | null;
  tagline?: string | null;
  primaryColor?: string;
}

const DEFAULT_BRANDING: ShopBrandingForEmail = {
  name: "KKGS",
  fullName: "Kamran Karyana General Store",
  phone: "+92-300-0000000",
  address: "Pakistan",
  tagline: "Trusted Digital Khata & Store",
  primaryColor: "#15803d",
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function deliverEmail(to: string, subject: string, html: string, text: string): Promise<void> {
  const provider = process.env.EMAIL_PROVIDER ?? "console";
  const from = process.env.EMAIL_FROM ?? "KKGS Khata <noreply@kkgs.pk>";

  if (provider === "resend" && process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Resend error (${res.status}): ${errBody}`);
    }
    return;
  }

  if (provider === "smtp" && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    const cleanUser = process.env.SMTP_USER.trim();
    const cleanPass = process.env.SMTP_PASS.replace(/\s+/g, "");
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: {
        user: cleanUser,
        pass: cleanPass,
      },
    });

    try {
      await transporter.sendMail({ from, to, subject, html, text });
      return;
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error("[KKGS Mailer Error]:", errMsg);
      if (
        errMsg.includes("535") ||
        errMsg.includes("BadCredentials") ||
        errMsg.includes("EAUTH") ||
        errMsg.includes("Username and Password not accepted")
      ) {
        throw new Error(
          `Gmail SMTP Authentication Failed (535 BadCredentials): Gmail rejected username "${process.env.SMTP_USER}". Please verify your SMTP_USER and 16-character Google App Password in Vercel.`
        );
      }
      throw new Error(`Email delivery failed: ${errMsg}`);
    }
  }

  // Safe local dev fallback when SMTP/Resend isn't configured yet
  console.info(`[KKGS Mail Preview] To=${to} | Subject=${subject}\n${text}`);
}

export async function sendOtpEmail(params: {
  to: string;
  recipientName: string;
  otpCode: string;
  purpose: "SIGNUP_VERIFY" | "NEW_DEVICE_LOGIN" | "PASSWORD_RESET";
  branding?: Partial<ShopBrandingForEmail>;
}) {
  const brand = { ...DEFAULT_BRANDING, ...params.branding };
  const color = /^#[0-9a-fA-F]{6}$/.test(brand.primaryColor ?? "") ? brand.primaryColor! : "#15803d";

  const purposeTitle =
    params.purpose === "PASSWORD_RESET"
      ? "Password Reset Verification Code"
      : params.purpose === "NEW_DEVICE_LOGIN"
        ? "New Device Login Verification"
        : "Verify Your Email Address";

  const purposeUrdu =
    params.purpose === "PASSWORD_RESET"
      ? "پاس ورڈ تبدیل کرنے کا کوڈ"
      : params.purpose === "NEW_DEVICE_LOGIN"
        ? "نئی ڈیوائس سے لاگ اِن کی تصدیق"
        : "ای میل تصدیق کا کوڈ";

  const subject = `${brand.name} Khata — ${params.otpCode} (${purposeTitle})`;
  const text = `${brand.fullName} (${brand.name} Khata)\n${purposeTitle}\n\nYour 6-digit verification code is: ${params.otpCode}\nThis code expires in 10 minutes. Never share it with anyone.\n\nSupport: ${brand.phone ?? ""}`;

  const html = `
  <!DOCTYPE html>
  <html lang="en">
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
      <tr>
        <td style="background:${color};padding:22px 24px;color:#ffffff;">
          <div style="font-size:20px;font-weight:700;">${escapeHtml(brand.name)} Khata</div>
          <div style="font-size:13px;opacity:0.92;margin-top:2px;">${escapeHtml(brand.fullName)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 24px;">
          <p style="margin:0 0 8px;font-size:16px;font-weight:600;">${escapeHtml(purposeTitle)}</p>
          <p dir="rtl" style="margin:0 0 18px;font-size:16px;color:#334155;">${escapeHtml(purposeUrdu)}</p>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
            Assalam-o-Alaikum <strong>${escapeHtml(params.recipientName)}</strong>,<br/>
            Use the 6-digit verification code below to continue to <strong>${escapeHtml(brand.fullName)}</strong>:
          </p>
          <div style="margin:20px 0;padding:18px;text-align:center;background:#f8fafc;border:2px dashed ${color};border-radius:12px;">
            <span style="font-size:34px;font-weight:800;letter-spacing:10px;color:#0f172a;font-family:monospace;">${escapeHtml(params.otpCode)}</span>
          </div>
          <p style="margin:0;font-size:13px;color:#64748b;line-height:1.5;">
            • This code expires in <strong>10 minutes</strong>.<br/>
            • Never share this OTP with anyone, including store staff.<br/>
            • If you did not request this code, please ignore this email or reset your password.
          </p>
        </td>
      </tr>
      <tr>
        <td style="background:#f8fafc;padding:14px 24px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;">
          ${escapeHtml(brand.fullName)} ${brand.phone ? `• ${escapeHtml(brand.phone)}` : ""} ${brand.address ? `• ${escapeHtml(brand.address)}` : ""}
        </td>
      </tr>
    </table>
  </body>
  </html>`;

  await deliverEmail(params.to, subject, html, text);
}

export async function sendNewDeviceAlertEmail(params: {
  to: string;
  recipientName: string;
  deviceLabel: string;
  ipAddress: string;
  timeKarachi: string;
  branding?: Partial<ShopBrandingForEmail>;
}) {
  const brand = { ...DEFAULT_BRANDING, ...params.branding };
  const color = /^#[0-9a-fA-F]{6}$/.test(brand.primaryColor ?? "") ? brand.primaryColor! : "#15803d";
  const subject = `${brand.name} Khata — New Device Login Alert`;
  const text = `New login detected on your ${brand.fullName} account.\nDevice: ${params.deviceLabel}\nIP: ${params.ipAddress}\nTime (PKT): ${params.timeKarachi}\nIf this wasn't you, change your password and log out from all devices immediately.`;

  const html = `
  <!DOCTYPE html>
  <html lang="en">
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
      <tr>
        <td style="background:${color};padding:20px 24px;color:#ffffff;">
          <div style="font-size:19px;font-weight:700;">${escapeHtml(brand.name)} Khata — Security Alert</div>
          <div style="font-size:13px;opacity:0.92;">${escapeHtml(brand.fullName)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 12px;font-size:15px;">Hello <strong>${escapeHtml(params.recipientName)}</strong>,</p>
          <p style="margin:0 0 16px;font-size:14px;color:#334155;">A new device signed into your ${escapeHtml(brand.name)} Khata account:</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;font-size:13px;line-height:1.7;">
            <div><strong>Device:</strong> ${escapeHtml(params.deviceLabel)}</div>
            <div><strong>IP Address:</strong> ${escapeHtml(params.ipAddress)}</div>
            <div><strong>Time (Asia/Karachi):</strong> ${escapeHtml(params.timeKarachi)}</div>
          </div>
          <p style="margin:16px 0 0;font-size:13px;color:#b91c1c;">
            If this wasn't you, open <strong>Security Settings</strong> immediately to change your password and log out from all devices.
          </p>
        </td>
      </tr>
    </table>
  </body>
  </html>`;

  await deliverEmail(params.to, subject, html, text);
}
