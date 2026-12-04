import nodemailer from "nodemailer";
import { z } from "zod";

export type EmailProviderName = "brevo" | "gmail-smtp" | "resend" | "console";

export interface UnifiedSendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  from?: string;
  tags?: Record<string, string>;
}

export interface UnifiedSendEmailResult {
  success: boolean;
  provider: EmailProviderName;
  messageId?: string;
  error?: string;
}

const EmailEnvSchema = z.object({
  EMAIL_FROM: z.string().trim().min(3).default("KKGS Khata <noreply@kkgs.pk>"),
  BREVO_API_KEY: z.string().trim().optional(),
  GMAIL_SMTP_USER: z.string().trim().optional(),
  GMAIL_SMTP_PASS: z.string().trim().optional(),
  SMTP_HOST: z.string().trim().optional(),
  SMTP_PORT: z.string().trim().optional(),
  SMTP_USER: z.string().trim().optional(),
  SMTP_PASS: z.string().trim().optional(),
  RESEND_API_KEY: z.string().trim().optional(),
});

const PROVIDER_TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

function getValidatedEmailEnv() {
  const parsed = EmailEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid email environment configuration: ${issues}`);
  }
  const env = parsed.data;
  const hasBrevo = Boolean(env.BREVO_API_KEY);
  const hasGmail = Boolean((env.GMAIL_SMTP_USER || env.SMTP_USER) && (env.GMAIL_SMTP_PASS || env.SMTP_PASS));
  const hasResend = Boolean(env.RESEND_API_KEY);

  if (!hasBrevo && !hasGmail && !hasResend && process.env.NODE_ENV === "production") {
    throw new Error(
      "Missing email provider credentials in production. Set at least one of: BREVO_API_KEY, GMAIL_SMTP_USER + GMAIL_SMTP_PASS, or RESEND_API_KEY."
    );
  }
  return env;
}

function parseFromHeader(from: string): { name?: string; email: string } {
  const match = from.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, ""), email: match[2].trim() };
  }
  return { email: from.trim() };
}

async function withRetry<T>(fn: () => Promise<T>, label: string): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES) {
        const delayMs = 250 * (attempt + 1);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw new Error(`${label} failed after ${MAX_RETRIES + 1} attempts: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

async function sendViaBrevo(
  apiKey: string,
  from: string,
  opts: UnifiedSendEmailOptions
): Promise<string | undefined> {
  const sender = parseFromHeader(from);
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: opts.to }],
      subject: opts.subject,
      htmlContent: opts.html,
      textContent: opts.text,
    }),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo HTTP ${res.status}: ${body}`);
  }
  const data = (await res.json()) as { messageId?: string };
  return data.messageId;
}

async function sendViaGmailSmtp(
  user: string,
  pass: string,
  host: string,
  port: number,
  from: string,
  opts: UnifiedSendEmailOptions
): Promise<string | undefined> {
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    connectionTimeout: PROVIDER_TIMEOUT_MS,
    greetingTimeout: PROVIDER_TIMEOUT_MS,
    socketTimeout: PROVIDER_TIMEOUT_MS,
    auth: {
      user: user.trim(),
      pass: pass.replace(/\s+/g, ""),
    },
  });

  const info = await transporter.sendMail({
    from,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });
  return info.messageId;
}

async function sendViaResend(
  apiKey: string,
  from: string,
  opts: UnifiedSendEmailOptions
): Promise<string | undefined> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      tags: opts.tags
        ? Object.entries(opts.tags).map(([name, value]) => ({ name, value }))
        : undefined,
    }),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend HTTP ${res.status}: ${body}`);
  }
  const data = (await res.json()) as { id?: string };
  return data.id;
}

/**
 * Unified email sender with automatic fallback:
 * 1. Brevo API
 * 2. Gmail SMTP (Nodemailer)
 * 3. Resend API
 * 4. Console (development only)
 */
export async function sendEmail(
  options: UnifiedSendEmailOptions
): Promise<UnifiedSendEmailResult> {
  const env = getValidatedEmailEnv();
  const to = options.to.trim().toLowerCase();
  const from = options.from || env.EMAIL_FROM;
  const errors: string[] = [];

  // 1. Brevo (primary)
  if (env.BREVO_API_KEY) {
    try {
      const messageId = await withRetry(
        () => sendViaBrevo(env.BREVO_API_KEY!, from, { ...options, to }),
        "Brevo"
      );
      console.info(`[Email] Sent via brevo to=${to} messageId=${messageId ?? "ok"}`);
      return { success: true, provider: "brevo", messageId };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[Email] Brevo failed:", msg);
      errors.push(msg);
    }
  }

  // 2. Gmail SMTP (fallback)
  const smtpUser = env.GMAIL_SMTP_USER || env.SMTP_USER;
  const smtpPass = env.GMAIL_SMTP_PASS || env.SMTP_PASS;
  if (smtpUser && smtpPass) {
    const host = env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(env.SMTP_PORT || 465);
    try {
      const messageId = await withRetry(
        () => sendViaGmailSmtp(smtpUser, smtpPass, host, port, from, { ...options, to }),
        "Gmail SMTP"
      );
      console.info(`[Email] Sent via gmail-smtp to=${to} messageId=${messageId ?? "ok"}`);
      return { success: true, provider: "gmail-smtp", messageId };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[Email] Gmail SMTP failed:", msg);
      errors.push(msg);
    }
  }

  // 3. Resend (optional third)
  if (env.RESEND_API_KEY) {
    try {
      const messageId = await withRetry(
        () => sendViaResend(env.RESEND_API_KEY!, from, { ...options, to }),
        "Resend"
      );
      console.info(`[Email] Sent via resend to=${to} messageId=${messageId ?? "ok"}`);
      return { success: true, provider: "resend", messageId };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[Email] Resend failed:", msg);
      errors.push(msg);
    }
  }

  // 4. Development-only console fallback
  if (process.env.NODE_ENV !== "production") {
    console.info(`[Email Dev Console Fallback] To=${to} | Subject=${options.subject}\n${options.text}`);
    return { success: true, provider: "console" };
  }

  return {
    success: false,
    provider: "console",
    error: errors.join(" | ") || "All email providers failed",
  };
}
