import crypto from "node:crypto";
import nodemailer from "nodemailer";

const WEBSITE_URL = "https://screwpumps.net";
const CONTACT_PHONE = "+91 80000 78677";
const BRAND_NAVY = "#003B5C";
const BRAND_YELLOW = "#FFD100";
const DELIVERY_TTL_MS = 30 * 60 * 1000;
const PHONE_PATTERN = /^(?=(?:\D*\d){7,15}\D*$)\+?[0-9][0-9\s().-]*$/;

const deliveryStates = new Map();
const deliveryLocks = new Map();
let transporter = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function displayValue(value) {
  return String(value ?? "").trim() || "Not Provided";
}

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function hasHeaderInjection(value) {
  return /[\r\n]/.test(value);
}

function formatSubmittedAt(date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function rows(enquiry) {
  return [
    ["First Name", enquiry.firstName],
    ["Last Name", enquiry.lastName],
    ["Email Address", enquiry.email],
    ["Phone Number", displayValue(enquiry.phone)],
    ["Enquiry Type", enquiry.enquiryType],
    ["Selected Pump or Product", displayValue(enquiry.product)],
    ["Subject", displayValue(enquiry.subject)],
    ["Message", enquiry.message],
    ["Submission Date and Time", formatSubmittedAt(enquiry.submittedAt)],
  ];
}

function textSummary(enquiry) {
  return rows(enquiry).map(([label, value]) => `${label}: ${displayValue(value)}`).join("\n");
}

function htmlSummary(enquiry) {
  return rows(enquiry).map(([label, value]) => `
    <tr>
      <td style="padding:12px 14px;border-bottom:1px solid #E5E5E5;color:#5F6B73;font-size:13px;font-weight:700;vertical-align:top;width:34%;">${escapeHtml(label)}</td>
      <td style="padding:12px 14px;border-bottom:1px solid #E5E5E5;color:#26343D;font-size:14px;line-height:1.55;white-space:pre-wrap;word-break:break-word;">${escapeHtml(displayValue(value))}</td>
    </tr>`).join("");
}

function layout(title, intro, summary, footer, customerFooter = false) {
  const footerMarkup = customerFooter
    ? `
      <tr><td style="padding:26px 28px;background:#F5F8FA;color:#26343D;">
        <h2 style="margin:0;color:#003B54;font-size:20px;line-height:1.3;">Need Further Assistance?</h2>
        <p style="margin:12px 0 20px;color:#4D5B63;font-size:14px;line-height:1.6;">For any further enquiries, technical assistance or additional information regarding your request, please contact our team using the details below.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          <tr>
            <td width="34" valign="middle" style="padding:9px 10px 9px 0;color:#003B54;font-size:18px;line-height:1;">&#9993;</td>
            <td valign="middle" style="padding:9px 0;border-bottom:1px solid #DCE7ED;font-size:14px;line-height:1.45;"><strong style="color:#003B54;">Email Us:</strong> <a href="mailto:info@pumpsquare.com" style="color:#003B54;text-decoration:none;">info@pumpsquare.com</a></td>
          </tr>
          <tr>
            <td width="34" valign="middle" style="padding:9px 10px 9px 0;color:#003B54;font-size:18px;line-height:1;">&#9742;</td>
            <td valign="middle" style="padding:9px 0;border-bottom:1px solid #DCE7ED;font-size:14px;line-height:1.45;"><strong style="color:#003B54;">Contact Number:</strong> <a href="tel:+918000078677" style="color:#003B54;text-decoration:none;">+91 80000 78677</a></td>
          </tr>
          <tr>
            <td width="34" valign="middle" style="padding:9px 10px 9px 0;color:#003B54;font-size:18px;line-height:1;">&#8599;</td>
            <td valign="middle" style="padding:9px 0;font-size:14px;line-height:1.45;"><strong style="color:#003B54;">Visit Our Website:</strong> <a href="https://www.screwpumps.net" style="color:#003B54;text-decoration:none;">www.screwpumps.net</a></td>
          </tr>
        </table>
        <p style="margin:22px 0 0;color:#4D5B63;font-size:14px;line-height:1.6;">Best Regards,<br /><strong style="color:#003B54;">Pumpsquare Systems LLP</strong></p>
      </td></tr>
      <tr><td style="padding:16px 28px;background:#003B54;color:#FFFFFF;font-size:12px;line-height:1.6;">This is an automatically generated email. Please do not reply to <a href="mailto:webmaster@pumpsquare.com" style="color:#FFFFFF;text-decoration:underline;">webmaster@pumpsquare.com</a>. For further enquiries or assistance, please contact <a href="mailto:info@pumpsquare.com" style="color:#FFFFFF;text-decoration:underline;">info@pumpsquare.com</a>.</td></tr>`
    : `<tr><td style="padding:20px 28px;background:#F5F8FA;color:#5F6B73;font-size:13px;line-height:1.6;">${footer}<br /><a href="${WEBSITE_URL}" style="color:${BRAND_NAVY};font-weight:700;text-decoration:none;">${WEBSITE_URL}</a> · ${CONTACT_PHONE}</td></tr>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:#F5F8FA;color:#26343D;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F8FA;padding:24px 12px;"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;background:#FFFFFF;border:1px solid #E5E5E5;">
      <tr><td style="padding:24px 28px;background:${BRAND_NAVY};border-bottom:5px solid ${BRAND_YELLOW};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="middle" style="padding:0 14px 0 0;">
              <img src="${WEBSITE_URL}/images/brand/pumpsquare-logo.png" width="52" height="52" alt="PUMP" style="display:block;width:52px;height:52px;object-fit:contain;border:1px solid rgba(255,255,255,.7);border-radius:6px;" />
            </td>
            <td valign="middle" style="padding:0;">
              <div style="color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:23px;font-weight:800;line-height:1;letter-spacing:-.025em;white-space:nowrap;">PUMPSQUARE<sup style="position:relative;top:-.35em;margin-left:1px;font-size:9px;line-height:0;">®</sup></div>
              <div style="margin-top:8px;color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;line-height:1;letter-spacing:6.6px;white-space:nowrap;">SYSTEMS LLP</div>
            </td>
          </tr>
        </table>
      </td></tr>
      <tr><td style="padding:30px 28px 12px;"><h1 style="margin:0;color:${BRAND_NAVY};font-size:24px;line-height:1.25;">${escapeHtml(title)}</h1><p style="margin:14px 0 0;color:#4D5B63;font-size:15px;line-height:1.65;">${escapeHtml(intro)}</p></td></tr>
      <tr><td style="padding:12px 28px 28px;">${summary}</td></tr>
      ${footerMarkup}
    </table>
  </td></tr></table>
</body></html>`;
}

function buildInternalEmail(enquiry) {
  const subject = `New Website Enquiry | ${displayValue(enquiry.firstName)} ${displayValue(enquiry.lastName)} | ${displayValue(enquiry.product)}`;
  const summary = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E5E5E5;border-collapse:collapse;">${htmlSummary(enquiry)}</table>`;
  return {
    subject,
    html: layout("New Website Enquiry", "A new enquiry has been submitted through the Pumpsquare website contact form.", summary, "This notification was sent to the Pumpsquare enquiry team."),
    text: `New Website Enquiry\n\n${textSummary(enquiry)}\n\nThis notification was sent to the Pumpsquare enquiry team.\n${WEBSITE_URL}\n${CONTACT_PHONE}`,
  };
}

function buildCustomerEmail(enquiry) {
  const subject = "Thank You for Your Enquiry | Pumpsquare Systems LLP";
  const summary = `<p style="margin:0 0 16px;color:#4D5B63;font-size:14px;line-height:1.6;">Your enquiry details are included below for your records.</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E5E5E5;border-collapse:collapse;">${htmlSummary(enquiry)}</table>`;
  return {
    subject,
    html: layout("Thank You for Your Enquiry", `Dear ${displayValue(enquiry.firstName)}, thank you for contacting Pumpsquare Systems LLP. We have received your enquiry and our team will contact you shortly.`, summary, "", true),
    text: `Dear ${displayValue(enquiry.firstName)},\n\nThank you for contacting Pumpsquare Systems LLP. We have received your enquiry and our team will contact you shortly.\n\nYour enquiry details:\n${textSummary(enquiry)}\n\nNeed Further Assistance?\nFor any further enquiries, technical assistance or additional information regarding your request, please contact our team using the details below.\n\nEmail Us: info@pumpsquare.com\nContact Number: +91 80000 78677\nVisit Our Website: https://www.screwpumps.net\n\nBest Regards,\nPumpsquare Systems LLP\n\nThis is an automatically generated email. Please do not reply to webmaster@pumpsquare.com. For further enquiries or assistance, please contact info@pumpsquare.com.`,
  };
}

function getMailConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM?.trim();
  const to = process.env.CONTACT_EMAIL?.trim();
  const bcc = (process.env.CONTACT_BCC || "").split(",").map((address) => address.trim()).filter(Boolean);

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass || !from || !to) return null;
  if (![from, to, ...bcc].every(isValidEmail)) return null;
  return { host, port, secure: process.env.SMTP_SECURE?.toLowerCase() === "true" || process.env.SMTP_SECURE === "1", user, pass, from, to, bcc };
}

function getTransport() {
  const config = getMailConfig();
  if (!config) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
    });
  }
  return { config, transporter };
}

function pruneDeliveryState(now) {
  for (const [key, state] of deliveryStates) {
    if (now - state.updatedAt > DELIVERY_TTL_MS) deliveryStates.delete(key);
  }
}

function fingerprint(enquiry) {
  return crypto.createHash("sha256").update(JSON.stringify({ ...enquiry, submittedAt: undefined })).digest("hex");
}

export function validateContactPayload(payload) {
  if (isNonEmptyString(payload.website)) return { ok: false, code: "SPAM", fields: [] };

  const missing = ["firstName", "lastName", "email", "phone", "enquiryType", "message"].filter((field) => !isNonEmptyString(payload[field]));
  if (missing.length) return { ok: false, code: "VALIDATION", message: "Missing required fields.", fields: missing };

  const email = clean(payload.email, 254);
  if (!isValidEmail(email)) return { ok: false, code: "VALIDATION", message: "A valid email address is required.", fields: ["email"] };

  const enquiry = {
    firstName: clean(payload.firstName, 80),
    lastName: clean(payload.lastName, 80),
    email,
    phone: clean(payload.phone, 40),
    enquiryType: clean(payload.enquiryType, 80),
    product: isNonEmptyString(payload.product) && !["Not sure yet", "Not Sure Yet"].includes(payload.product.trim()) ? clean(payload.product, 120) : "",
    subject: clean(payload.subject, 200),
    message: clean(payload.message, 5000),
    submittedAt: new Date(),
  };

  if (!PHONE_PATTERN.test(enquiry.phone)) return { ok: false, code: "VALIDATION", message: "Please enter a valid phone number.", fields: ["phone"] };
  if ([enquiry.firstName, enquiry.lastName, enquiry.product, enquiry.subject].some(hasHeaderInjection)) return { ok: false, code: "VALIDATION", message: "Invalid form data.", fields: [] };
  return { ok: true, enquiry };
}

export async function sendContactEmails(enquiry) {
  pruneDeliveryState(Date.now());
  const mail = getTransport();
  if (!mail) return { ok: false, code: "NOT_CONFIGURED", message: "Email delivery is not configured." };

  const key = fingerprint(enquiry);
  const existingLock = deliveryLocks.get(key);
  if (existingLock) {
    try { await existingLock; return { ok: true }; } catch { return { ok: false, code: "SEND_FAILED" }; }
  }

  const state = deliveryStates.get(key) || { internalSent: false, customerSent: false, updatedAt: Date.now() };
  const internal = buildInternalEmail(enquiry);
  const customer = buildCustomerEmail(enquiry);
  const delivery = (async () => {
    if (!state.internalSent) {
      await mail.transporter.sendMail({ from: { name: "Pumpsquare Systems LLP", address: mail.config.from }, to: mail.config.to, bcc: mail.config.bcc.length ? mail.config.bcc : undefined, replyTo: enquiry.email, subject: internal.subject, text: internal.text, html: internal.html, messageId: `<enquiry-${key}@screwpumps.net>` });
      state.internalSent = true;
      state.updatedAt = Date.now();
      deliveryStates.set(key, state);
    }
    if (!state.customerSent) {
      await mail.transporter.sendMail({ from: { name: "Pumpsquare Systems LLP", address: mail.config.from }, to: enquiry.email, subject: customer.subject, text: customer.text, html: customer.html, messageId: `<confirmation-${key}@screwpumps.net>` });
      state.customerSent = true;
      state.updatedAt = Date.now();
      deliveryStates.set(key, state);
    }
  })();
  deliveryLocks.set(key, delivery);
  try {
    await delivery;
    return { ok: true };
  } catch (error) {
    deliveryStates.set(key, state);
    return { ok: false, code: "SEND_FAILED", error };
  } finally {
    deliveryLocks.delete(key);
  }
}
