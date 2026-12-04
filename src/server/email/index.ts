import { render } from "@react-email/render";
import { sendEmail } from "@/lib/email/send-email";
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

  const result = await sendEmail({
    to,
    from: options.from,
    subject: options.subject,
    html: options.html,
    text: options.text,
    tags: options.tags,
  });

  return {
    success: result.success,
    messageId: result.messageId,
    error: result.error,
    provider: result.provider === "gmail-smtp" ? "smtp" : result.provider,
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
