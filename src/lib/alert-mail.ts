// Emails the site owner a plain-text notice through the contact form's SMTP
// settings on Vercel. Used by /api/pipeline-alert/ (the pipeline and backend
// post there) and by the site alarm (src/lib/site-alarm.ts), which sends
// from inside the proxy so it still works when the backend is down.
import "server-only";
import nodemailer from "nodemailer";
import { logger } from "@/lib/logger";

export const ALERT_RECIPIENT = "jacob@jthomanalytics.com";

/** One line, no control characters, so it can't inject mail headers. */
export function cleanSubject(value: string) {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 150);
}

export type AlertMailResult = { sent: true } | { sent: false; reason: "not_configured" | "failed" };

/** Sends one email to ALERT_RECIPIENT. `prefix` is the bracketed tag that
 *  starts the subject, e.g. "JThom ALERT", which the owner's phone mail rule
 *  matches. Never throws. */
export async function sendAlertMail(prefix: string, subject: string, text: string): Promise<AlertMailResult> {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    logger.error("alert email not sent: email service not configured", { subject });
    return { sent: false, reason: "not_configured" };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || "587"),
      secure: process.env.EMAIL_SECURE === "true",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: ALERT_RECIPIENT,
      subject: `[${prefix}] ${cleanSubject(subject)}`,
      text: text.slice(0, 20000),
    });
    return { sent: true };
  } catch (error) {
    logger.error("alert email failed", {
      subject,
      reason: error instanceof Error ? error.message : String(error),
    });
    return { sent: false, reason: "failed" };
  }
}
