import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const PLACEHOLDER_VALUES = new Set(["your-email@gmail.com", "your-app-password"]);

const isSmtpConfigured = () => {
  const { host, user, pass } = env.smtp;
  if (!host || !user || !pass) return false;
  if (PLACEHOLDER_VALUES.has(user) || PLACEHOLDER_VALUES.has(pass)) return false;
  return true;
};

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

/**
 * Send an email notification when a new project inquiry is submitted.
 * Skips gracefully if SMTP credentials are not configured.
 */
export async function sendInquiryNotification(inquiry) {
  if (!isSmtpConfigured()) {
    console.log("[Email] SMTP not configured; skipping inquiry notification email.");
    return;
  }

  const recipient = env.smtp.receiverEmail || env.smtp.user;

  try {
    const transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });

    await transporter.sendMail({
      from: `"DevSparks Inquiries" <${env.smtp.user}>`,
      to: recipient,
      replyTo: inquiry.email,
      subject: `New DevSparks Inquiry: ${inquiry.service} — ${inquiry.name}`,
      text: [
        `New project inquiry received`,
        `Name: ${inquiry.name}`,
        `Email: ${inquiry.email}`,
        `Service: ${inquiry.service}`,
        `Submitted: ${new Date(inquiry.createdAt).toISOString()}`,
        ``,
        `Message:`,
        inquiry.message,
      ].join("\n"),
      html: `
        <h2>New Project Inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(inquiry.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(inquiry.email)}</p>
        <p><strong>Service:</strong> ${escapeHtml(inquiry.service)}</p>
        <p><strong>Submitted:</strong> ${escapeHtml(new Date(inquiry.createdAt).toISOString())}</p>
        <hr />
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(inquiry.message).replaceAll("\n", "<br />")}</p>
      `,
    });
  } catch (error) {
    console.error(`[Email] Failed to send inquiry notification: ${error.message}`);
  }
}
