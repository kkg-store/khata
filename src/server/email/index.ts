import nodemailer from "nodemailer";
import { render } from "@react-email/render";
import { prisma } from "@/lib/db/prisma";
import { ReceiptDeliveryStatus } from "@/generated/prisma/enums";
import { ReceiptEmail, ReceiptEmailProps, renderReceiptPlainText } from "@/emails/ReceiptEmail";
import { NewDeviceAlertEmail, NewDeviceAlertEmailProps, renderNewDeviceAlertPlainText } from "@/emails/NewDeviceAlertEmail";
import { ReminderEmail, ReminderEmailProps, renderReminderPlainText } from "@/emails/ReminderEmail";
import { SendEmailOptions, SendEmailResult } from "@/lib/email/types";

/**
 * Checks if an email address is listed on the suppression table (bounced or complained)
 */
export async function isEmailSuppressed(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const suppressed = await prisma.emailSuppression.findUnique({
    where: { email: normalized },
  });
  return !!suppressed;
}

/**
 * Delivers an email using the configured transport (Resend API -> SMTP -> Console)
 */
export async function deliverEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const to = options.to.trim().toLowerCase();

  // Check suppression list first
  if (await isEmailSuppressed(to)) {
    return {
      success: false,
      error: `EMAIL_SUPPRESSED: ${to} is in suppression list due to previous bounce or complaint`,
      provider: "console",
    };
  }

  const providerName = (process.env.EMAIL_PROVIDER || "console").toLowerCase();
  const defaultFrom = process.env.EMAIL_FROM || "KKGS Khata <noreply@kkgs.pk>";
  const from = options.from || defaultFrom;

  // 1. Resend Transport
  if ((providerName === "resend" || process.env.RESEND_API_KEY) && process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: options.subject,
          html: options.html,
          text: options.text,
          tags: options.tags
            ? Object.entries(options.tags).map(([name, value]) => ({ name, value }))
            : undefined,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return {
          success: false,
          error: `Resend error (${res.status}): ${errText}`,
          provider: "resend",
        };
      }

      const json = (await res.json()) as { id?: string };
      return {
        success: true,
        messageId: json.id,
        provider: "resend",
      };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
        provider: "resend",
      };
    }
  }

  // 2. SMTP Transport
  if (providerName === "smtp" && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER.trim(),
          pass: process.env.SMTP_PASS.replace(/\s+/g, ""),
        },
      });

      const info = await transporter.sendMail({
        from,
        to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      return {
        success: true,
        messageId: info.messageId,
        provider: "smtp",
      };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
        provider: "smtp",
      };
    }
  }

  // 3. Safe local/development console fallback
  console.info(
    `[KKGS Email Console Preview]\nTo: ${to}\nFrom: ${from}\nSubject: ${options.subject}\n\n${options.text}`
  );
  return {
    success: true,
    messageId: `dev_${Date.now()}`,
    provider: "console",
  };
}

/**
 * Renders and sends a digital receipt email, recording delivery status in ReceiptDelivery
 */
export async function sendReceiptEmail(
  receiptId: string,
  recipientEmail: string,
  props: ReceiptEmailProps
): Promise<{ success: boolean; deliveryId?: string; error?: string }> {
  const html = await render(ReceiptEmail(props));
  const text = renderReceiptPlainText(props);
  const subject = `${props.receiptTypeTitle || "Receipt"} #${props.receiptNumber} - ${props.amountFormatted} (${props.shopName || "KKGS"})`;

  const masked = recipientEmail.replace(/(.{2})(.*)(@.*)/, "$1***$3");

  // Create queued delivery record
  const delivery = await prisma.receiptDelivery.create({
    data: {
      receiptId,
      channel: "EMAIL",
      toAddressMasked: masked,
      status: ReceiptDeliveryStatus.QUEUED,
      attempts: 1,
    },
  });

  const res = await deliverEmail({
    to: recipientEmail,
    subject,
    html,
    text,
    tags: { receiptId, receiptNumber: props.receiptNumber || "" },
  });

  if (res.success) {
    await prisma.receiptDelivery.update({
      where: { id: delivery.id },
      data: {
        status: ReceiptDeliveryStatus.SENT,
        providerMessageId: res.messageId,
        sentAt: new Date(),
      },
    });
    return { success: true, deliveryId: delivery.id };
  } else {
    await prisma.receiptDelivery.update({
      where: { id: delivery.id },
      data: {
        status: ReceiptDeliveryStatus.FAILED,
        error: res.error,
      },
    });
    return { success: false, deliveryId: delivery.id, error: res.error };
  }
}

/**
 * Sends a security alert email for new device logins
 */
export async function sendNewDeviceAlert(
  recipientEmail: string,
  props: NewDeviceAlertEmailProps
): Promise<SendEmailResult> {
  const html = await render(NewDeviceAlertEmail(props));
  const text = renderNewDeviceAlertPlainText(props);
  const subject = `Security Alert: New Sign-in to KKGS Khata (${props.ipAddress})`;

  return deliverEmail({
    to: recipientEmail,
    subject,
    html,
    text,
  });
}

/**
 * Sends a reminder email for an overdue khata balance
 */
export async function sendReminderEmail(
  recipientEmail: string,
  props: ReminderEmailProps
): Promise<SendEmailResult> {
  const html = await render(ReminderEmail(props));
  const text = renderReminderPlainText(props);
  const subject = `Payment Reminder: Khata #${props.khataNumber} - ${props.amountFormatted} (${props.shopName || "KKGS"})`;

  return deliverEmail({
    to: recipientEmail,
    subject,
    html,
    text,
  });
}
