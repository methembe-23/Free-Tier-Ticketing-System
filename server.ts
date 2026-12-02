import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, query, orderBy, limit as fbLimit, writeBatch, where, onSnapshot } from "firebase/firestore";
import nodemailer from "nodemailer";
import dns from "dns";
import crypto from "crypto";

dotenv.config();

// Helper to protect database queries against network hangs (especially on slow mobile connectivity)
async function promiseWithTimeout<T>(promise: Promise<T>, ms: number = 2500): Promise<T> {
  let timeoutId: any;
  const timeoutPromise = new Promise<T>((_resolve, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Database operation timed out - falling back"));
    }, ms);
  });
  return Promise.race([
    promise.then((res) => {
      clearTimeout(timeoutId);
      return res;
    }),
    timeoutPromise
  ]);
}

// Function to resolve whether SMTP connection should use SSL/TLS
function resolveSecure(secureEnv: string | undefined, port: number): boolean {
  if (port === 587) return false;
  if (port === 465) return true;
  if (secureEnv === "true") return true;
  if (secureEnv === "false") return false;
  return port === 465;
}

// Uniform anti-spam RFC headers for Gmail, Outlook, Exchange & Yahoo
function generateAntiSpamHeaders(toEmail: string, fromAddr: string, entityRef?: string) {
  const domain = fromAddr.includes('@') ? fromAddr.split('@')[1].replace(/>/g, '').trim() : 'unshaken.org';
  const messageId = `<unshaken.${Date.now()}.${crypto.randomBytes(6).toString('hex')}@${domain}>`;
  const nowUtc = new Date().toUTCString();

  return {
    'Message-ID': messageId,
    'Date': nowUtc,
    'MIME-Version': '1.0',
    'X-Mailer': 'Unshaken Music Ministry Mailer 3.0',
    'X-Auto-Response-Suppress': 'All',
    'Auto-Submitted': 'auto-generated',
    'List-Unsubscribe': `<mailto:${fromAddr}?subject=unsubscribe>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    'X-Entity-Ref-ID': `${toEmail}-${entityRef || Date.now()}`,
    'Feedback-ID': 'event-tickets:unshaken:web-tier',
    'X-Priority': '3',
    'Importance': 'Normal'
  };
}

// Unified, high-deliverability HTML template adhering to strict anti-spam & uniform headings standards
function buildUniformEmailHtml(params: {
  previewText: string;
  heading: string;
  subHeading?: string;
  recipientName: string;
  bodyParagraphs: string[];
  noticeBox?: {
    type: 'gate' | 'info' | 'warning';
    title: string;
    content: string;
  };
  ticketCard?: {
    qrCodeUrl?: string;
    ticketId: string;
    fullName: string;
    statusText: string;
    venue: string;
    doorsOpen: string;
    programStart: string;
  };
  ctaButton?: {
    label: string;
    url: string;
  };
  secondaryNote?: string;
  customSectionHtml?: string;
  customSignOffHtml?: string;
  includeChoirPhoto?: boolean;
  hostUrl: string;
}): string {
  const cleanHost = (params.hostUrl || process.env.APP_URL || "").replace(/\/+$/, "");
  const logoUrl = cleanHost ? `${cleanHost}/U30-3.png` : "/U30-3.png";
  const choirPhotoUrl = cleanHost ? `${cleanHost}/_LEO1641.jpeg` : "/_LEO1641.jpeg";

  const noticeHtml = params.noticeBox ? `
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 22px 0; border: 2px solid #be752a; border-radius: 12px; background-color: #fff9f0;">
      <tr>
        <td style="padding: 16px 20px;">
          <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 15px; font-weight: bold; color: #be752a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
            ${params.noticeBox.title}
          </div>
          <div style="font-size: 14px; line-height: 1.55; color: #3d2612;">
            ${params.noticeBox.content}
          </div>
        </td>
      </tr>
    </table>
  ` : '';

  const ticketCardHtml = params.ticketCard ? `
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 24px 0; border: 1px solid #be752a; border-radius: 16px; background-color: #fdfbf7;">
      <tr>
        <td style="padding: 24px; text-align: center;">
          ${params.ticketCard.qrCodeUrl ? `
            <div style="display: inline-block; padding: 10px; background-color: #ffffff; border: 1px solid #e7d8c5; border-radius: 12px; margin-bottom: 14px;">
              <img src="${params.ticketCard.qrCodeUrl}" alt="Ticket Passcode QR" width="160" height="160" style="display: block; width: 160px; height: 160px; border: 0;" />
            </div>
          ` : ''}
          <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; color: #786048; margin-bottom: 5px;">
            Ticket Security Passcode
          </div>
          <div style="display: inline-block; padding: 6px 18px; border-radius: 8px; background-color: #f5ebdc; border: 1px solid #be752a; font-family: 'Courier New', Courier, monospace; font-size: 17px; font-weight: bold; letter-spacing: 2px; color: #784310; margin-bottom: 16px;">
            ${params.ticketCard.ticketId}
          </div>
          
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top: 1px dashed #d5be9b; padding-top: 14px; font-size: 13px; text-align: left;">
            <tr>
              <td style="padding: 5px 0; font-weight: bold; color: #786048;">Passholder:</td>
              <td style="padding: 5px 0; font-weight: bold; color: #1a1a1a; text-align: right;">${params.ticketCard.fullName}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; font-weight: bold; color: #786048;">Admission Status:</td>
              <td style="padding: 5px 0; font-weight: bold; color: #15803d; text-align: right;">${params.ticketCard.statusText}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; font-weight: bold; color: #786048;">Venue:</td>
              <td style="padding: 5px 0; color: #1a1a1a; text-align: right;">${params.ticketCard.venue}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; font-weight: bold; color: #786048;">Schedule:</td>
              <td style="padding: 5px 0; color: #1a1a1a; text-align: right;">Doors ${params.ticketCard.doorsOpen} • Program ${params.ticketCard.programStart}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  ` : '';

  const ctaHtml = params.ctaButton ? `
    <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 28px auto;">
      <tr>
        <td align="center" bgcolor="#be752a" style="border-radius: 12px; background: linear-gradient(135deg, #be752a 0%, #a45e1b 100%);">
          <a href="${params.ctaButton.url}" target="_blank" style="font-size: 15px; font-family: 'Helvetica Neue', Arial, sans-serif; color: #ffffff; text-decoration: none; padding: 14px 28px; display: inline-block; font-weight: bold; letter-spacing: 0.5px;">
            ${params.ctaButton.label}
          </a>
        </td>
      </tr>
    </table>
  ` : '';

  const paragraphsHtml = params.bodyParagraphs.map(p => `
    <p class="body-text" style="font-size: 15px; line-height: 1.6; color: #1a1a1a; margin: 12px 0;">${p}</p>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${params.heading} - UNSHAKEN</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    :root {
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }
    body {
      background-color: #f8f5f0;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      font-family: 'Helvetica Neue', Arial, sans-serif;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      border: 0;
      height: auto;
      line-height: 100%;
      outline: none;
      text-decoration: none;
    }
    .email-container {
      background-color: #f8f5f0;
    }
    .email-card {
      background-color: #ffffff;
      color: #1a1a1a;
      border: 1px solid rgba(190,117,26,0.3);
    }
    .header-text {
      color: #be752a;
      font-family: Georgia, 'Times New Roman', serif;
    }
    .sub-text {
      color: #786048;
    }
    .body-text {
      color: #1a1a1a;
    }
    @media (prefers-color-scheme: dark) {
      body {
        background-color: #0c0703 !important;
      }
      .email-container {
        background-color: #0c0703 !important;
      }
      .email-card {
        background-color: #110805 !important;
        color: #f4ebd2 !important;
        border: 1px solid rgba(190,117,26,0.3) !important;
      }
      .header-text {
        color: #d0903c !important;
      }
      .sub-text {
        color: #ebd3a1 !important;
      }
      .body-text {
        color: #f4ebd2 !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; width: 100%; background-color: #f8f5f0;">
  <!-- Hidden preheader for inbox snippet (anti-spam preview text) -->
  <div style="display:none;font-size:1px;color:#f8f5f0;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${params.previewText}
    &zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
  </div>

  <table align="center" class="email-container" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: auto; background-color: #f8f5f0;">
    <tr>
      <td align="center" style="padding: 30px 15px;">
        <!--[if mso]>
        <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center" width="560" style="width: 560px;"><tr><td>
        <![endif]-->
        <table class="email-card" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #be752a; box-shadow: 0 4px 20px rgba(0,0,0,0.06);">
          <tr>
            <td style="padding: 36px 30px; text-align: left;">
              
              <!-- Brand Header (Uniform across all emails) -->
              <div style="text-align: center; margin-bottom: 24px;">
                <img src="${logoUrl}" alt="Unshaken 30th Anniversary Logo" width="100" style="width: 100px; height: auto; margin: 0 auto 12px auto; display: block;" />
                ${params.includeChoirPhoto ? `
                  <img src="${choirPhotoUrl}" alt="Unshaken Music Ministry Choir" width="480" style="width: 100%; max-width: 480px; border-radius: 12px; margin: 0 auto 18px auto; border: 1px solid #be752a; display: block;" />
                ` : ''}
                <div style="border-bottom: 1px dashed #be752a; padding-bottom: 18px;">
                  <h1 class="header-text" style="letter-spacing: 2px; margin: 0; font-size: 20px; font-weight: 900; text-transform: uppercase; color: #be752a;">UNSHAKEN Music Ministry</h1>
                  <p class="sub-text" style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin: 5px 0 0 0; color: #786048;">${params.subHeading || '30TH ANNIVERSARY LIVE CONCERT • #ROADTO30'}</p>
                </div>
              </div>

              <!-- Main Heading & Salutation -->
              <div style="margin-bottom: 18px;">
                <h2 class="header-text" style="margin: 0 0 14px 0; font-size: 19px; font-weight: bold; color: #be752a; letter-spacing: 0.5px;">
                  ${params.heading}
                </h2>
                <p class="body-text" style="font-size: 15px; font-weight: 600; line-height: 1.5; color: #1a1a1a; margin: 0;">
                  Dear ${params.recipientName},
                </p>
              </div>

              <!-- Body Paragraphs -->
              <div style="padding: 2px 0;">
                ${paragraphsHtml}
              </div>

              <!-- Optional Gate Notice Box -->
              ${noticeHtml}

              <!-- Optional Ticket Pass Card -->
              ${ticketCardHtml}

              <!-- Optional CTA Button -->
              ${ctaHtml}

              <!-- Optional Custom Section HTML -->
              ${params.customSectionHtml ? params.customSectionHtml : ''}

              <!-- Secondary Note -->
              ${params.secondaryNote ? `
                <p class="body-text" style="font-size: 13px; line-height: 1.5; color: #555555; word-break: break-all; margin: 16px 0;">
                  ${params.secondaryNote}
                </p>
              ` : ''}

              <!-- Sign-off -->
              <div style="margin-top: 24px; padding-top: 14px;">
                ${params.customSignOffHtml ? params.customSignOffHtml : `
                <p class="body-text" style="font-size: 15px; line-height: 1.6; color: #1a1a1a; margin: 0;">
                  Grace and peace,<br/><br/>
                  <strong class="header-text" style="font-size: 16px; color: #be752a;">Unshaken Music Ministry</strong>
                </p>
                `}
              </div>

              <!-- Footer (Uniform Address, Safe Sender Advice, & Unsubscribe) -->
              <div class="sub-text" style="margin-top: 28px; border-top: 1px dashed #be752a; text-align: center; color: #5a4838; font-size: 11px; padding-top: 20px; line-height: 1.6;">
                <p style="margin: 0; font-weight: 700; color: #be752a; letter-spacing: 1px;">UNSHAKEN MUSIC MINISTRY • #ROADTO30</p>
                <p style="margin: 3px 0 0 0; color: #786048;">7 Arts Theatre, Avondale, Harare, Zimbabwe</p>
                
                <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 14px; background-color: #f7f1e6; border-radius: 8px; text-align: left;">
                  <tr>
                    <td style="padding: 10px 14px; font-size: 11px; line-height: 1.5; color: #6e5843;">
                      <strong>💡 Safe Sender Tip:</strong> To ensure passes and entrance announcements reach your inbox and do not land in Spam (Gmail) or Junk (Outlook), please add our sender address to your Contacts or Safe Senders list.
                    </td>
                  </tr>
                </table>

                <p style="margin: 12px 0 0 0; font-size: 10px; color: #9c846e;">
                  You are receiving this official event notification regarding your registration for the Unshaken 30th Anniversary Concert. If you did not register, please <a href="${cleanHost}/api/unsubscribe" style="color: #be752a; text-decoration: underline;">unsubscribe</a> or delete this email.
                </p>
              </div>

            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

interface SmtpServerEntry {
  tier: 'primary' | 'secondary' | 'tertiary';
  label: string;
  user: string;
  fromAddr: string;
  transporter: nodemailer.Transporter;
  mailOptions: any;
}

interface SendEmailFailoverOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  isResend?: boolean;
  ticketId?: string;
  hostUrl?: string;
}

// Unified multi-tier SMTP failover dispatcher ensuring sender alignment & anti-spam compliance across Primary, Secondary, Tertiary
async function sendEmailWithFailover(options: SendEmailFailoverOptions) {
  const DISPLAY_NAME = "Unshaken Music Ministry";
  const entries: { primary?: SmtpServerEntry; secondary?: SmtpServerEntry; tertiary?: SmtpServerEntry } = {};

  // 1. Primary SMTP
  const primaryUser = process.env.SMTP_USER;
  const primaryPass = process.env.SMTP_PASS;
  if (primaryUser && primaryPass) {
    let host = process.env.SMTP_HOST || "smtp.gmail.com";
    if (host === "smt.gmail.com") host = "smtp.gmail.com";
    const port = parseInt(process.env.SMTP_PORT || "587");
    const secure = resolveSecure(process.env.SMTP_SECURE, port);
    const fromAddr = process.env.SMTP_FROM || primaryUser;
    const cleanFrom = fromAddr.includes("<") ? fromAddr.match(/<([^>]+)>/)?.[1] || primaryUser : fromAddr;
    const fromFormatted = `"${DISPLAY_NAME}" <${cleanFrom}>`;
    const headers = generateAntiSpamHeaders(options.to, cleanFrom, options.ticketId);

    entries.primary = {
      tier: 'primary',
      label: `Primary SMTP (${primaryUser})`,
      user: primaryUser,
      fromAddr: cleanFrom,
      transporter: nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user: primaryUser, pass: primaryPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 12000
      }),
      mailOptions: {
        from: fromFormatted,
        to: options.to,
        sender: cleanFrom,
        replyTo: options.replyTo || cleanFrom,
        subject: options.subject,
        text: options.text,
        html: options.html,
        headers
      }
    };
  }

  // 2. Secondary SMTP
  const secUser = process.env.SMTP_USER_SEC || process.env.SMTP_USER_2;
  const secPass = process.env.SMTP_PASS_SEC || process.env.SMTP_PASS_2;
  if (secUser && secPass) {
    let secHost = process.env.SMTP_HOST_SEC || process.env.SMTP_HOST_2 || process.env.SMTP_HOST || "smtp.gmail.com";
    if (secHost === "smt.gmail.com") secHost = "smtp.gmail.com";
    const secPort = parseInt(process.env.SMTP_PORT_SEC || process.env.SMTP_PORT_2 || process.env.SMTP_PORT || "587");
    const secSecure = resolveSecure(process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE, secPort);
    const fromAddr = process.env.SMTP_FROM_SEC || process.env.SMTP_FROM_2 || process.env.SMTP_FROM || secUser;
    const cleanFrom = fromAddr.includes("<") ? fromAddr.match(/<([^>]+)>/)?.[1] || secUser : fromAddr;
    const fromFormatted = `"${DISPLAY_NAME}" <${cleanFrom}>`;
    const headers = generateAntiSpamHeaders(options.to, cleanFrom, options.ticketId);

    entries.secondary = {
      tier: 'secondary',
      label: `Secondary SMTP (${secUser})`,
      user: secUser,
      fromAddr: cleanFrom,
      transporter: nodemailer.createTransport({
        host: secHost,
        port: secPort,
        secure: secSecure,
        auth: { user: secUser, pass: secPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 12000
      }),
      mailOptions: {
        from: fromFormatted,
        to: options.to,
        sender: cleanFrom,
        replyTo: options.replyTo || cleanFrom,
        subject: options.subject,
        text: options.text,
        html: options.html,
        headers
      }
    };
  }

  // 3. Tertiary SMTP
  const tertUser = process.env.SMTP_USER_3 || process.env.SMTP_USER_TERTIARY;
  const tertPass = process.env.SMTP_PASS_3 || process.env.SMTP_PASS_TERTIARY;
  if (tertUser && tertPass) {
    let tertHost = process.env.SMTP_HOST_3 || process.env.SMTP_HOST_TERTIARY || process.env.SMTP_HOST || "smtp.gmail.com";
    if (tertHost === "smt.gmail.com") tertHost = "smtp.gmail.com";
    const tertPort = parseInt(process.env.SMTP_PORT_3 || process.env.SMTP_PORT_TERTIARY || process.env.SMTP_PORT || "587");
    const tertSecure = resolveSecure(process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE_TERTIARY || process.env.SMTP_SECURE, tertPort);
    const fromAddr = process.env.SMTP_FROM_3 || process.env.SMTP_FROM_TERTIARY || tertUser;
    const cleanFrom = fromAddr.includes("<") ? fromAddr.match(/<([^>]+)>/)?.[1] || tertUser : fromAddr;
    const fromFormatted = `"${DISPLAY_NAME}" <${cleanFrom}>`;
    const headers = generateAntiSpamHeaders(options.to, cleanFrom, options.ticketId);

    entries.tertiary = {
      tier: 'tertiary',
      label: `Tertiary SMTP (${tertUser})`,
      user: tertUser,
      fromAddr: cleanFrom,
      transporter: nodemailer.createTransport({
        host: tertHost,
        port: tertPort,
        secure: tertSecure,
        auth: { user: tertUser, pass: tertPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 12000
      }),
      mailOptions: {
        from: fromFormatted,
        to: options.to,
        sender: cleanFrom,
        replyTo: options.replyTo || cleanFrom,
        subject: options.subject,
        text: options.text,
        html: options.html,
        headers
      }
    };
  }

  // Establish active sequence:
  // For Resend: Tertiary -> Secondary -> Primary
  // For Initial/Standard: Primary -> Secondary -> Tertiary
  const sequence: SmtpServerEntry[] = options.isResend
    ? ([entries.tertiary, entries.secondary, entries.primary].filter(Boolean) as SmtpServerEntry[])
    : ([entries.primary, entries.secondary, entries.tertiary].filter(Boolean) as SmtpServerEntry[]);

  // If no configured SMTP servers found, fall back to Ethereal test account
  if (sequence.length === 0) {
    console.log("SMTP variables not found. Falling back to Ethereal testing service.");
    const testAccount = await nodemailer.createTestAccount();
    const testTransporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    const info = await testTransporter.sendMail({
      from: `"Unshaken Music Ministry" <${testAccount.user}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      headers: generateAntiSpamHeaders(options.to, testAccount.user, options.ticketId)
    });
    console.log("Ethereal test message sent: %s", info.messageId);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log("Ethereal preview URL: %s", previewUrl);
    return { success: true, previewUrl, isResend: options.isResend, sequenceUsed: 'ethereal' };
  }

  const errors: string[] = [];
  const modeName = options.isResend ? "RESEND (Tertiary → Secondary → Primary)" : "STANDARD (Primary → Secondary → Tertiary)";

  for (let i = 0; i < sequence.length; i++) {
    const entry = sequence[i];
    const isFirstInSequence = i === 0;
    try {
      if (isFirstInSequence) {
        console.log(`[${modeName} Step 1/${sequence.length}] Attempting email to ${options.to} via ${entry.label}...`);
      } else {
        console.log(`[${modeName} Step ${i + 1}/${sequence.length} FAILOVER] Attempting failover send via ${entry.label}...`);
      }

      await entry.transporter.sendMail(entry.mailOptions);
      console.log(`Successfully dispatched email via ${entry.label}${!isFirstInSequence ? ' (failover active)' : ''}.`);
      return {
        success: true,
        failover: !isFirstInSequence,
        usedServer: entry.tier,
        isResend: options.isResend
      };
    } catch (err: any) {
      const errMsg = err.message || String(err);
      console.error(`${entry.label} failed: ${errMsg}`);
      errors.push(`${entry.label}: ${errMsg}`);
    }
  }

  const attemptedOrder = sequence.map(s => s.tier).join(" → ");
  throw new Error(`All SMTP servers failed for ${options.isResend ? 'resend' : 'standard'} email (Sequence: ${attemptedOrder}). Errors: ${errors.join("; ")}`);
}

// Function to send activation emails with high-fidelity visual and Ethereal test previews
async function sendConfirmationEmail(email: string, firstName: string, confirmLink: string, isResend: boolean = false) {
  let hostUrl = confirmLink;
  try {
    const parsedUrl = new URL(confirmLink);
    hostUrl = parsedUrl.origin;
  } catch (e) {
    hostUrl = confirmLink.substring(0, confirmLink.indexOf('/api/confirm'));
  }

  const subject = "UNSHAKEN 30th Anniversary — Your Concert Entrance Pass";
  const text = `Dear ${firstName},\n\nThank you for registering for the Unshaken Music Ministry 30th Anniversary Live Concert!\n\nTo finalize your registration and access your digital barcode ticket, please confirm your email address and activate your pass by visiting this link:\n${confirmLink}\n\nVenue: 7 Arts Theatre, Avondale, Harare, Zimbabwe.\nSchedule: Doors Open 05:00 PM CAT | Program Starts 06:00 PM CAT.\n\nPlease ensure you add this email address to your contacts or Safe Senders list so that future updates and your entrance ticket arrive directly in your inbox.\n\nIf you did not request this pass, you may safely ignore and delete this email.\n\nGrace and peace,\nUnshaken Music Ministry`;

  const html = buildUniformEmailHtml({
    previewText: `Confirm your email and activate your entrance pass for the Unshaken 30th Anniversary live concert.`,
    heading: "Concert Entrance Pass",
    subHeading: "REGISTRATION CONFIRMATION & PASS ACTIVATION",
    recipientName: firstName,
    bodyParagraphs: [
      `Thank you for registering for the Unshaken Music Ministry 30th Anniversary Live Concert! To finalize your registration and activate your digital admission barcode, please confirm your email address below.`,
      `Admission is allocated on a verified confirmation basis. Please confirm promptly to secure your attendance.`
    ],
    ctaButton: {
      label: "Activate Entry Ticket",
      url: confirmLink
    },
    secondaryNote: `If the button above does not work on your device, please copy and paste the following link into your web browser:<br/><a href="${confirmLink}" target="_blank" style="color: #be752a; text-decoration: underline;">${confirmLink}</a>`,
    includeChoirPhoto: true,
    hostUrl
  });

  return await sendEmailWithFailover({
    to: email,
    subject,
    text,
    html,
    isResend,
    hostUrl
  });
}

// Function to send official tickets to guests who activated their registration, with prominent gate arrival instructions
async function sendPostRegistrationTicketEmail(ticket: any, hostUrl: string) {
  const subject = `UNSHAKEN 30th Anniversary — Official Concert Ticket (Pass #${ticket.id})`;
  const viewLink = `${hostUrl}/?confirmedId=${ticket.id}&email=${encodeURIComponent(ticket.email)}`;

  const text = `Dear ${ticket.firstName} ${ticket.lastName},

Your registration for the Unshaken 30th Anniversary Live Concert is activated and confirmed!

==================================================
⚠️ IMPORTANT GATE ENTRANCE INSTRUCTIONS:
==================================================
Please present this ticket (either displayed on your mobile device screen or printed on paper) at the entrance gate of 7 Arts Theatre. Gate check-in ushers and security staff will scan your unique Ticket QR Code / Security Passcode for entry admission.

TICKET DETAILS:
• Passholder: ${ticket.firstName} ${ticket.lastName}
• Ticket Security Passcode: ${ticket.id}
• Status: Verified & Activated (Admit One)
• Venue: 7 Arts Theatre, Avondale, Harare, Zimbabwe
• Schedule: Doors Open 05:00 PM CAT | Program Starts 06:00 PM CAT

Access your live digital pass anytime:
${viewLink}

To ensure future event updates reach your inbox and do not land in Spam or Junk, please add our sender address to your Contacts or Safe Senders list.

Grace and peace,
Unshaken Music Ministry`;

  const html = buildUniformEmailHtml({
    previewText: `Official Ticket #${ticket.id} for ${ticket.firstName} ${ticket.lastName}. Please present this ticket at the gate of 7 Arts Theatre for entrance.`,
    heading: "Official Concert Ticket",
    subHeading: "ADMISSION PASS & GATE ENTRY INSTRUCTIONS",
    recipientName: `${ticket.firstName} ${ticket.lastName}`,
    bodyParagraphs: [
      `We are delighted to confirm that your entrance pass has been officially activated and reserved. Below is your official digital admission ticket for the Unshaken 30th Anniversary Live Concert.`,
      `Please arrive on time to secure your seat and join us as we begin an extraordinary evening of symphonic worship and praise.`
    ],
    noticeBox: {
      type: 'gate',
      title: '⚠️ Important: Present at Entrance Gate',
      content: `Please present this ticket (displayed on your smartphone or printed on paper) to the ushers at the entrance gate of <strong>7 Arts Theatre</strong>. Your unique QR code or security passcode will be scanned for gate check-in and entry admission.`
    },
    ticketCard: {
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(ticket.id)}&color=110805&bgcolor=ffffff`,
      ticketId: ticket.id,
      fullName: `${ticket.firstName} ${ticket.lastName}`,
      statusText: `✓ Verified & Activated`,
      venue: `7 Arts Theatre, Avondale, Harare, Zimbabwe`,
      doorsOpen: `05:00 PM CAT`,
      programStart: `06:00 PM CAT`
    },
    ctaButton: {
      label: "View & Save Digital Pass",
      url: viewLink
    },
    secondaryNote: `If you have trouble accessing your digital pass online, simply show this email or present your Ticket Passcode (${ticket.id}) at the gate.`,
    includeChoirPhoto: false,
    hostUrl
  });

  return await sendEmailWithFailover({
    to: ticket.email,
    subject,
    text,
    html,
    isResend: false,
    ticketId: ticket.id,
    hostUrl
  });
}

// Perform advanced verification on email structure, typos, and live DNS deliverability (MX & A records)
async function validateEmailDeliverability(email: string): Promise<{ valid: boolean; reason?: string }> {
  const trimmed = email.trim().toLowerCase();
  
  // 1. Structural Regex Check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, reason: "The email format is invalid. Please make sure there are no spaces and include '@' and '.'." };
  }

  const domain = trimmed.split("@")[1];

  // 2. Intelligent Typo-checking for common email domains
  const typos: { [key: string]: string } = {
    "gamil.com": "gmail.com",
    "gmial.com": "gmail.com",
    "gmaill.com": "gmail.com",
    "gamil.co": "gmail.com",
    "gmal.com": "gmail.com",
    "gmeil.com": "gmail.com",
    "hotmial.com": "hotmail.com",
    "hotmial.co.uk": "hotmail.co.uk",
    "yaho.com": "yahoo.com",
    "yaho.co.uk": "yahoo.co.uk",
    "outlook.con": "outlook.com",
    "msn.con": "msn.com",
    "wvi.or": "wvi.org",
    "gamil.or": "gmail.com",
    "gamil.net": "gmail.com"
  };

  if (typos[domain]) {
    return { valid: false, reason: `Are you sure your email is correct? Did you mean @${typos[domain]} instead of @${domain}?` };
  }

  // 3. DNS Verification of MX and A records
  return new Promise((resolve) => {
    // Attempt resolving MX records (most precise mail delivery route check)
    dns.resolveMx(domain, (err, mxRecords) => {
      if (err || !mxRecords || mxRecords.length === 0) {
        // Fallback check of A records
        dns.resolve(domain, "A", (errA, aRecords) => {
          if (errA || !aRecords || aRecords.length === 0) {
            resolve({
              valid: false,
              reason: `The domain '${domain}' does not exist or matches no active mail servers. Please enter a valid, active email address.`
            });
          } else {
            resolve({ valid: true });
          }
        });
      } else {
        resolve({ valid: true });
      }
    });
  });
}

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "tickets.json");
const CONFIG_FILE = path.join(process.cwd(), "config.json");
const FEEDBACK_FILE = path.join(process.cwd(), "feedback.json");

// Parse JSON request bodies
app.use(express.json());

let cachedConfig: any = null;

function loadConfig() {
  if (cachedConfig) {
    return cachedConfig;
  }
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(data);
      if (!parsed.doorsOpenTime) parsed.doorsOpenTime = "05:00 PM CAT";
      if (!parsed.programStartTime) parsed.programStartTime = "06:00 PM CAT";
      if (!parsed.systemLogs) parsed.systemLogs = [];
      cachedConfig = parsed;
      return parsed;
    }
  } catch (error) {}
  const defaultConfig = { maxTickets: 512, deadline: "2026-09-20T23:59:59Z", doorsOpenTime: "05:00 PM CAT", programStartTime: "06:00 PM CAT", systemLogs: [], whatsappLink: "", registrationsOpen: false };
  cachedConfig = defaultConfig;
  return defaultConfig;
}

async function saveConfig(config: any) {
  cachedConfig = config;
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
  } catch (error) {}

  if (db) {
    const configDocRef = doc(db, "settings", "event_config");
    await promiseWithTimeout(setDoc(configDocRef, config), 3000)
      .then(() => {
        console.log("Saved configuration to Firestore successfully.");
      })
      .catch((e) => {
        console.error("Failed to save configuration to Firestore:", e);
      });
  }
}


let lastConfigSync = 0;
async function syncConfig() {
  if (db && Date.now() - lastConfigSync > 15000) {
    lastConfigSync = Date.now();
    try {
      const docSnap = await promiseWithTimeout(getDoc(doc(db, "settings", "event_config")), 2000);
      if (docSnap && docSnap.exists()) {
        const data = docSnap.data();
        cachedConfig = {
          maxTickets: data.maxTickets !== undefined ? data.maxTickets : 512,
          deadline: data.deadline || "2026-09-20T23:59:59Z",
          doorsOpenTime: data.doorsOpenTime || "05:00 PM CAT",
          programStartTime: data.programStartTime || "06:00 PM CAT",
          systemLogs: data.systemLogs || [],
          whatsappLink: data.whatsappLink || "",
          registrationsOpen: data.registrationsOpen !== undefined ? data.registrationsOpen : false
        };
      }
    } catch(e) {}
  }
}

async function initializeConfig() {
  if (db) {
    try {
      const configDocRef = doc(db, "settings", "event_config");
      const docSnap = await promiseWithTimeout(getDoc(configDocRef), 3000);
      if (docSnap.exists()) {
        const data = docSnap.data();
        console.log("Loaded configuration from Firestore:", data);
        cachedConfig = {
          maxTickets: data.maxTickets !== undefined ? data.maxTickets : 512,
          deadline: data.deadline || "2026-09-20T23:59:59Z",
          doorsOpenTime: data.doorsOpenTime || "05:00 PM CAT",
          programStartTime: data.programStartTime || "06:00 PM CAT",
          systemLogs: data.systemLogs || [],
          whatsappLink: data.whatsappLink || "",
          registrationsOpen: data.registrationsOpen !== undefined ? data.registrationsOpen : false
        };
        // Sync to local config file
        try {
          fs.writeFileSync(CONFIG_FILE, JSON.stringify(cachedConfig, null, 2), "utf-8");
        } catch (e) {}
        return;
      } else {
        console.log("No configuration doc in Firestore. Saving local configuration to Firestore.");
        const local = loadConfig();
        await promiseWithTimeout(setDoc(configDocRef, local), 3000);
      }
    } catch (e) {
      console.error("Failed to load config from Firestore on startup:", e);
    }
  }
  loadConfig();
}

// Initialize Firebase dynamically (using Client SDK properly for Server proxy, since Admin SDK needs JSON credentials)
let db: any = null;
let isFirebaseQuotaExceeded = false;
let unsubscribeTicketsListener: (() => void) | null = null;
let unsubscribeFeedbackListener: (() => void) | null = null;
let ticketsListenerRetryTimeout: any = null;
let feedbackListenerRetryTimeout: any = null;

function setupTicketsListener() {
  if (!db) return;
  if (unsubscribeTicketsListener) {
    try { unsubscribeTicketsListener(); } catch (_) {}
    unsubscribeTicketsListener = null;
  }

  try {
    unsubscribeTicketsListener = onSnapshot(collection(db, "tickets"), (snapshot) => {
      isFirebaseQuotaExceeded = false;
      const tickets: any[] = [];
      snapshot.forEach(docSnap => {
        tickets.push({ id: docSnap.id, ...docSnap.data() });
      });
      // Sort in memory
      tickets.sort((a, b) => {
        const timeA = a.registeredAt ? new Date(a.registeredAt).getTime() : 0;
        const timeB = b.registeredAt ? new Date(b.registeredAt).getTime() : 0;
        return timeB - timeA;
      });
      globalTicketsCache = tickets;
      lastTicketsFetchTime = Date.now();
      saveTicketsLocal(tickets);
      console.log(`Firestore snapshot received: ${tickets.length} tickets cached.`);
    }, (error: any) => {
      const isQuota = error?.code === 'resource-exhausted' || error?.message?.includes('Quota exceeded');
      if (isQuota) {
        console.warn("Firestore quota limit hit, continuing with local persistent storage fallback:", error.message);
        isFirebaseQuotaExceeded = true;
      } else {
        console.warn("Firestore tickets stream reconnecting (transient stream reset/RST_STREAM):", error?.message || error);
      }
      
      if (unsubscribeTicketsListener) {
        try { unsubscribeTicketsListener(); } catch (_) {}
        unsubscribeTicketsListener = null;
      }
      if (ticketsListenerRetryTimeout) clearTimeout(ticketsListenerRetryTimeout);
      ticketsListenerRetryTimeout = setTimeout(() => {
        setupTicketsListener();
      }, isQuota ? 60000 : 5000);
    });
  } catch (err) {
    console.error("Error setting up tickets listener:", err);
  }
}

function setupFeedbackListener() {
  if (!db) return;
  if (unsubscribeFeedbackListener) {
    try { unsubscribeFeedbackListener(); } catch (_) {}
    unsubscribeFeedbackListener = null;
  }

  try {
    unsubscribeFeedbackListener = onSnapshot(collection(db, "feedback"), (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      localFeedbackInMemory = list;
      saveFeedbackLocalAsync(list).catch(() => {});
    }, (error: any) => {
      const isQuota = error?.code === 'resource-exhausted' || error?.message?.includes('Quota exceeded');
      console.warn("Firestore feedback stream reconnecting:", error?.message || error);
      if (unsubscribeFeedbackListener) {
        try { unsubscribeFeedbackListener(); } catch (_) {}
        unsubscribeFeedbackListener = null;
      }
      if (feedbackListenerRetryTimeout) clearTimeout(feedbackListenerRetryTimeout);
      feedbackListenerRetryTimeout = setTimeout(() => {
        setupFeedbackListener();
      }, isQuota ? 60000 : 5000);
    });
  } catch (err) {
    console.error("Error setting up feedback listener:", err);
  }
}

try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    const fbApp = initializeApp(firebaseConfig);
    db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);
    console.log("Firebase successfully initialized. Custom DB databaseId linked:", firebaseConfig.firestoreDatabaseId);

    // Setup resilient real-time listeners with automatic recovery
    setupTicketsListener();
    setupFeedbackListener();
  } else {
    console.warn("firebase-applet-config.json not found, running with local JSON fallback.");
  }
} catch (error) {
  console.error("Failed to initialize Firebase, fallback to local file system:", error);
}

// Thread-safe in-memory cache and serialized save queue for local DB stability under stress
let localTicketsInMemory: any[] | null = null;
let isWritingLocal = false;
const localWriteQueue: any[][] = [];

// Helper to load tickets from local JSON (warm cached in memory)
function loadTicketsLocal(): any[] {
  if (localTicketsInMemory) {
    return localTicketsInMemory;
  }
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      localTicketsInMemory = JSON.parse(data);
      return localTicketsInMemory!;
    }
  } catch (error) {
    console.error("Error reading local database file:", error);
  }
  localTicketsInMemory = [];
  return [];
}

// Low-level helper that performs serial asynchronous writing to prevent files clobbering
async function saveTicketsLocalAsync(tickets: any[]) {
  localTicketsInMemory = tickets;
  localWriteQueue.push(tickets);
  if (isWritingLocal) return;
  isWritingLocal = true;
  while (localWriteQueue.length > 0) {
    // Get the latest snapshot to write, draining previous intermediate queues
    const nextWrite = localWriteQueue[localWriteQueue.length - 1];
    localWriteQueue.length = 0;
    try {
      await fs.promises.mkdir(path.dirname(DB_FILE), { recursive: true });
      await fs.promises.writeFile(DB_FILE, JSON.stringify(nextWrite, null, 2), "utf-8");
    } catch (error) {
      console.error("Async write to local database failed:", error);
    }
  }
  isWritingLocal = false;
}

// Local persistence for voluntary anonymous feedback
let localFeedbackInMemory: any[] | null = null;
function loadFeedbackLocal(): any[] {
  if (localFeedbackInMemory) return localFeedbackInMemory;
  try {
    if (fs.existsSync(FEEDBACK_FILE)) {
      const data = fs.readFileSync(FEEDBACK_FILE, "utf-8");
      localFeedbackInMemory = JSON.parse(data);
      return localFeedbackInMemory || [];
    }
  } catch (e) {
    console.error("Error reading feedback file:", e);
  }
  localFeedbackInMemory = [];
  return [];
}

async function saveFeedbackLocalAsync(feedbackList: any[]) {
  localFeedbackInMemory = feedbackList;
  try {
    await fs.promises.mkdir(path.dirname(FEEDBACK_FILE), { recursive: true });
    await fs.promises.writeFile(FEEDBACK_FILE, JSON.stringify(feedbackList, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving feedback file:", e);
  }
}

async function loadAllFeedback(): Promise<any[]> {
  if (db && !isFirebaseQuotaExceeded) {
    try {
      const snapshot = await promiseWithTimeout(getDocs(collection(db, "feedback")), 4000);
      if (snapshot) {
        const list: any[] = [];
        snapshot.forEach(docSnap => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        saveFeedbackLocalAsync(list).catch(() => {});
        return list;
      }
    } catch (e: any) {
      if (e?.code === 'resource-exhausted') isFirebaseQuotaExceeded = true;
      console.warn("Firestore feedback read error, falling back to local:", e?.message || e);
    }
  }
  const local = loadFeedbackLocal();
  local.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  return local;
}

// Synchronizer wrapper compatible with existing signatures
function saveTicketsLocal(tickets: any[]) {
  saveTicketsLocalAsync(tickets);
  globalTicketsCache = tickets;
  lastTicketsFetchTime = Date.now();
}

let globalTicketsCache: any[] = [];
let lastTicketsFetchTime = 0;
const CACHE_TTL = 10000; // 10 seconds

// Universal unified helper to load all tickets (checks Firestore, falls back to local)
let loadAllTicketsPromise: Promise<any[]> | null = null;

async function loadAllTicketsInner(): Promise<any[]> {
  // If we have tickets in memory from onSnapshot or previous loads, return them
  if (globalTicketsCache.length > 0) {
     return globalTicketsCache;
  }
  // Otherwise fallback to local disk backup
  const fallback = loadTicketsLocal();
  if (fallback && fallback.length > 0) {
    globalTicketsCache = fallback;
    return fallback;
  }
  return [];
}

async function loadAllTickets(): Promise<any[]> {
  if (!loadAllTicketsPromise) {
    loadAllTicketsPromise = loadAllTicketsInner().finally(() => {
      loadAllTicketsPromise = null;
    });
  }
  return loadAllTicketsPromise;
}

// Generate unique ticket keys (e.g. UNSHAKEN-A1B2-C3D4)
function generateTicketId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // readable chars (avoiding O, 0, I, 1)
  const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `UNSHAKEN-${part1}-${part2}`;
}

// API: Check-in, health, and registration
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// API: Register email
const registrationLocks = new Set<string>();
app.post("/api/register", async (req, res) => {
  const reqEmail = req.body.email;
  if (reqEmail && typeof reqEmail === "string") {
    const key = reqEmail.trim().toLowerCase();
    if (registrationLocks.has(key)) {
      return res.status(429).json({ error: "Registration in progress." });
    }
    registrationLocks.add(key);
    res.on("finish", () => registrationLocks.delete(key));
    res.on("close", () => registrationLocks.delete(key));
  }
  try {
    const { email, firstName, lastName, phoneNumber, forceRetrieve } = req.body;
    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Email address is required." });
      return;
    }
    
    if (!forceRetrieve) {
      if (!firstName || typeof firstName !== "string") {
        res.status(400).json({ error: "First name is required." });
        return;
      }
      if (!lastName || typeof lastName !== "string") {
        res.status(400).json({ error: "Last name is required." });
        return;
      }
      if (!phoneNumber || typeof phoneNumber !== "string") {
        res.status(400).json({ error: "Phone number is required." });
        return;
      }
    }

    const trimmedEmail = email.trim().toLowerCase();
    
    // Validate live email deliverability (typos, format, DNS records)
    const emailCheck = await validateEmailDeliverability(trimmedEmail);
    if (!emailCheck.valid) {
      res.status(400).json({ error: emailCheck.reason });
      return;
    }

    const config = loadConfig();
    if (config.registrationsOpen !== true && !forceRetrieve) {
      res.status(403).json({ error: "Registrations are currently closed." });
      return;
    }

    // Check pre-existence in Firestore first, then local fallback
    let existingTicket: any = null;
    let firestoreSucceeded = false;
    if (db) {
      try {
        const q = query(collection(db, "tickets"), where("email", "==", trimmedEmail), fbLimit(1));
        const snapshot = await promiseWithTimeout(getDocs(q), 2500);
        firestoreSucceeded = true;
        if (snapshot && !snapshot.empty) {
          const docSnap = snapshot.docs[0];
          // Point read to bypass potential query index staleness right after a deletion
          const verifySnap = await promiseWithTimeout(getDoc(docSnap.ref), 2000);
          if (verifySnap && verifySnap.exists()) {
            existingTicket = { id: verifySnap.id, ...verifySnap.data() };
          }
        }
      } catch (e) {
        console.error("Firestore unique email search failed:", e);
      }
    }

    if (!existingTicket) {
      // Search local backup cache
      const localTickets = loadTicketsLocal();
      existingTicket = localTickets.find(t => t.email.toLowerCase() === trimmedEmail);
    }

    if (existingTicket) {
      if (req.body.forceRetrieve) {
        const isConfirmed = existingTicket.confirmed === true; // strictly check true
        const baseUrl = process.env.APP_URL || `${req.get('host')?.includes('localhost') ? 'http' : 'https'}://${req.get('host')}`;
        const confirmLink = `${baseUrl}/api/confirm?id=${existingTicket.id}`;
        try {
          let emailRes = null;
          if (req.body.resend) {
             emailRes = await sendConfirmationEmail(existingTicket.email, existingTicket.firstName, confirmLink, true);
          }
          res.json({
            ticket: existingTicket,
            retrieved: true,
            confirmed: isConfirmed,
            verificationSent: !!req.body.resend,
            previewUrl: emailRes ? (emailRes as any).previewUrl || null : null,
            message: isConfirmed
              ? "Ticket retrieved successfully."
              : (req.body.resend ? "Your ticket registration is pending confirmation. We have resent the confirmation link to your email." : "Your ticket registration is pending confirmation.")
          });
        } catch (mailError: any) {
          console.error("Resending email failed:", mailError);
          res.status(400).json({
            error: `Could not reach your email inbox: ${mailError.message}. Please check if your email address is correct and active.`
          });
        }
      } else {
        res.status(409).json({ error: "You have already registered with this email.", code: "ALREADY_REGISTERED" });
      }
      return;
    }
    
    if (req.body.forceRetrieve) {
      res.status(404).json({ error: "No ticket found for this email address." });
      return;
    }

    // Only count CONFIRMED claims against total capacity limit
    const allTickets = await loadAllTickets();
    const confirmedCount = allTickets.filter(t => t.confirmed === true).length;
    if (confirmedCount >= config.maxTickets) {
      res.status(400).json({ error: "All entry passes have been claimed limit reached." });
      return;
    }

    // Generate unique ticket
    let ticketId = generateTicketId();
    let idExists = true;
    let attempts = 0;
    while (idExists && attempts < 10) {
      attempts++;
      idExists = false;
      if (db) {
        try {
          const docSnap = await promiseWithTimeout(getDoc(doc(db, "tickets", ticketId)), 2500);
          if (docSnap && docSnap.exists()) {
            idExists = true;
          }
        } catch (e) {
          idExists = false; // fallback logic
        }
      }
      if (!idExists) {
        const localTickets = loadTicketsLocal();
        if (localTickets.some(t => t.id === ticketId)) {
          idExists = true;
        }
      }
      if (idExists) {
        ticketId = generateTicketId();
      }
    }

    const newTicket = {
      id: ticketId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: trimmedEmail,
      phoneNumber: phoneNumber.trim(),
      registeredAt: new Date().toISOString(),
      checkedIn: false,
      checkedInAt: null,
      confirmed: false
    };

    // Save to Firestore & local JSON
    if (db) {
      try {
        await promiseWithTimeout(setDoc(doc(db, "tickets", ticketId), {
          firstName: newTicket.firstName,
          lastName: newTicket.lastName,
          email: newTicket.email,
          phoneNumber: newTicket.phoneNumber,
          registeredAt: newTicket.registeredAt,
          checkedIn: newTicket.checkedIn,
          checkedInAt: newTicket.checkedInAt,
          confirmed: false
        }), 2500);
      } catch (e) {
        console.error("Firestore insert failed, using local only:", e);
      }
    }

    // Update local cache
    const currentLocal = loadTicketsLocal();
    currentLocal.push(newTicket);
    saveTicketsLocal(currentLocal);

    // Send verification email
    const baseUrl = process.env.APP_URL || `${req.get('host')?.includes('localhost') ? 'http' : 'https'}://${req.get('host')}`;
    const confirmLink = `${baseUrl}/api/confirm?id=${ticketId}`;
    try {
      const emailRes = await sendConfirmationEmail(trimmedEmail, newTicket.firstName, confirmLink, false);
      res.status(201).json({
        ticket: newTicket,
        retrieved: false,
        confirmed: false,
        previewUrl: (emailRes as any).previewUrl || null,
        message: "Ticket registered successfully! Check your email to confirm and download your ticket."
      });
    } catch (mailError: any) {
      console.error("Primary/Secondary email delivery failure. Rolling back ticket record:", mailError);
      // Delete the registered ticket so it doesn't leave trailing invalid records
      if (db) {
        try {
          await promiseWithTimeout(deleteDoc(doc(db, "tickets", ticketId)), 2500);
        } catch (delError) {
          console.error("Failed to delete from Firestore during rollback:", delError);
        }
      }
      const filteredTickets = loadTicketsLocal().filter(t => t.id !== ticketId);
      saveTicketsLocal(filteredTickets);

      res.status(400).json({
        error: `Could not deliver registration email to ${trimmedEmail} (${mailError.message || "Unknown mailer error"}). please enter a valid and active email address.`
      });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error occurred during registration." });
  }
});

// API: Confirm / active a ticket via Email Link
app.get("/api/confirm", async (req, res) => {
  try {
    const { id } = req.query;
    if (!id || typeof id !== "string") {
      res.status(400).send("<h1>Invalid ID format.</h1>");
      return;
    }

    // Load ticket
    const tickets = await loadAllTickets();
    const ticketIdx = tickets.findIndex(t => t.id === id);
    if (ticketIdx === -1) {
      res.status(404).send(`<html>
        <head>
          <title>Pass Not Found - UNSHAKEN</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light dark">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;1,600&family=Inter:wght@400;500;700;900&display=swap');
            :root {
              color-scheme: light dark;
              supported-color-schemes: light dark;
            }
            body {
              background-color: #f8f5f0;
              color: #1a1a1a;
              font-family: 'Inter', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
              box-sizing: border-box;
            }
            .card {
              text-align: center;
              border: 1px solid rgba(190,117,26,0.2);
              padding: 40px 30px;
              border-radius: 20px;
              max-width: 500px;
              background-color: #ffffff;
              box-shadow: 0 10px 40px rgba(0,0,0,0.05);
            }
            .u30-logo {
              width: 120px;
              height: 120px;
              margin: 0 auto 15px;
              object-fit: contain;
            }
            .title-brand {
              font-family: 'Cinzel', serif;
              font-weight: 900;
              text-transform: uppercase;
              color: #be752a;
              font-size: 14px;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            .subtitle {
              font-family: 'Inter', sans-serif;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 3px;
              color: #be752a;
              font-size: 11px;
              display: block;
              margin-bottom: 20px;
            }
            h1 {
              font-family: 'Cinzel', serif;
              color: #ef4444;
              font-size: 28px;
              margin-top: 0;
              margin-bottom: 12px;
              letter-spacing: 1px;
            }
            p {
              color: #4a4a4a;
              font-size: 15px;
              line-height: 1.6;
              margin-bottom: 35px;
              opacity: 0.9;
            }
            .btn {
              display: inline-block;
              padding: 14px 32px;
              background: linear-gradient(135deg, #ebd3a1 0%, #deae64 40%, #be752a 100%);
              color: #0c0703;
              text-decoration: none;
              border-radius: 30px;
              font-weight: 600;
              font-size: 14px;
              letter-spacing: 0.5px;
              box-shadow: 0 4px 15px rgba(190,117,42,0.25);
              transition: all 0.3s ease;
            }
            .btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(190,117,42,0.4);
            }
            @media (prefers-color-scheme: dark) {
              body {
                background-color: #0c0703;
                color: #f4ebd2;
              }
              .card {
                background-color: #0f0805;
                box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                border-color: rgba(190,117,26,0.3);
              }
              .title-brand {
                color: #d0903c;
              }
              p {
                color: #fca5a5;
              }
            }
          </style>
        </head>
        <body>
          <div class="card">
            <img src="/U30-4.png" alt="U30 Logo" class="u30-logo" />
            <div class="title-brand">UNSHAKEN MUSIC MINISTRY</div>
            <span class="subtitle">30th Anniversary Concert Pass</span>
            <h1>Pass Not Found</h1>
            <p>The registration ticket code is invalid or does not exist.</p>
            <a href="/" class="btn">Return to Home</a>
          </div>
        </body>
      </html>`);
      return;
    }

    const ticket = tickets[ticketIdx];

    if (!ticket.confirmed) {
      const config = loadConfig();
      const confirmedCount = tickets.filter(t => t.confirmed === true).length;
      if (confirmedCount >= config.maxTickets) {
        res.status(403).send(`<html>
        <head>
          <title>Event Full - UNSHAKEN</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light dark">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;1,600&family=Inter:wght@400;500;700;900&display=swap');
            :root {
              color-scheme: light dark;
              supported-color-schemes: light dark;
            }
            body {
              background-color: #f8f5f0;
              color: #1a1a1a;
              font-family: 'Inter', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
              box-sizing: border-box;
            }
            .card {
              text-align: center;
              border: 1px solid rgba(190,117,26,0.2);
              padding: 40px 30px;
              border-radius: 20px;
              max-width: 500px;
              background-color: #ffffff;
              box-shadow: 0 10px 40px rgba(0,0,0,0.05);
            }
            .u30-logo {
              width: 120px;
              height: 120px;
              margin: 0 auto 15px;
              object-fit: contain;
            }
            .title-brand {
              font-family: 'Cinzel', serif;
              font-weight: 900;
              text-transform: uppercase;
              color: #be752a;
              font-size: 14px;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            .subtitle {
              font-family: 'Inter', sans-serif;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 3px;
              color: #be752a;
              font-size: 11px;
              display: block;
              margin-bottom: 20px;
            }
            h1 {
              font-family: 'Cinzel', serif;
              color: #ef4444;
              font-size: 28px;
              margin-top: 0;
              margin-bottom: 12px;
              letter-spacing: 1px;
            }
            p {
              color: #4a4a4a;
              font-size: 15px;
              line-height: 1.6;
              margin-bottom: 35px;
              opacity: 0.9;
            }
            .btn {
              display: inline-block;
              padding: 14px 32px;
              background: linear-gradient(135deg, #ebd3a1 0%, #deae64 40%, #be752a 100%);
              color: #0c0703;
              text-decoration: none;
              border-radius: 30px;
              font-weight: 600;
              font-size: 14px;
              letter-spacing: 0.5px;
              box-shadow: 0 4px 15px rgba(190,117,42,0.25);
              transition: all 0.3s ease;
            }
            .btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(190,117,42,0.4);
            }
            @media (prefers-color-scheme: dark) {
              body {
                background-color: #0c0703;
                color: #f4ebd2;
              }
              .card {
                background-color: #0f0805;
                box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                border-color: rgba(190,117,26,0.3);
              }
              .title-brand {
                color: #d0903c;
              }
              p {
                color: #fca5a5;
              }
            }
          </style>
        </head>
        <body>
          <div class="card">
            <img src="/U30-4.png" alt="U30 Logo" class="u30-logo" />
            <div class="title-brand">UNSHAKEN MUSIC MINISTRY</div>
            <span class="subtitle">30th Anniversary Concert Pass</span>
            <h1>Event Full</h1>
            <p>Oh no, you just missed it! All spots have been claimed by those who confirmed their tickets a little earlier. We're completely full this time around, but keep an eye out, we hope to catch you at our next event!</p>
            <a href="/" class="btn">Return to Home</a>
          </div>
        </body>
      </html>`);
        return;
      }
    }

    ticket.confirmed = true;

    // Update in Firestore
    if (db) {
      try {
        await promiseWithTimeout(updateDoc(doc(db, "tickets", id), {
          confirmed: true
        }), 2500);
      } catch (e) {
        console.error("Firestore confirm update failed:", e);
      }
    }

    // Update in local cache
    const currentLocal = loadTicketsLocal();
    const localIdx = currentLocal.findIndex(t => t.id === id);
    if (localIdx !== -1) {
      currentLocal[localIdx].confirmed = true;
      saveTicketsLocal(currentLocal);
    }

    // Redirect back to frontend
    res.send(`<html>
        <head>
          <title>Pass Activated! - UNSHAKEN</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta name="color-scheme" content="light dark">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,600;1,600&family=Inter:wght@400;500;700;900&display=swap');
            :root {
              color-scheme: light dark;
              supported-color-schemes: light dark;
            }
            body {
              background-color: #f8f5f0;
              color: #1a1a1a;
              font-family: 'Inter', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
              box-sizing: border-box;
            }
            .card {
              text-align: center;
              border: 1px solid rgba(190,117,26,0.2);
              padding: 40px 30px;
              border-radius: 20px;
              max-width: 500px;
              background-color: #ffffff;
              box-shadow: 0 10px 40px rgba(0,0,0,0.05);
            }
            .u30-logo {
              width: 120px;
              height: 120px;
              margin: 0 auto 15px;
              object-fit: contain;
            }
            .title-brand {
              font-family: 'Cinzel', serif;
              font-weight: 900;
              text-transform: uppercase;
              color: #be752a;
              font-size: 14px;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            .subtitle {
              font-family: 'Inter', sans-serif;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 3px;
              color: #be752a;
              font-size: 11px;
              display: block;
              margin-bottom: 20px;
            }
            h1 {
              font-family: 'Cinzel', serif;
              color: #be752a;
              font-size: 28px;
              margin-top: 0;
              margin-bottom: 12px;
              letter-spacing: 1px;
            }
            p {
              color: #4a4a4a;
              font-size: 15px;
              line-height: 1.6;
              margin-bottom: 35px;
              opacity: 0.9;
            }
            .btn {
              display: inline-block;
              padding: 14px 32px;
              background: linear-gradient(135deg, #ebd3a1 0%, #deae64 40%, #be752a 100%);
              color: #0c0703;
              text-decoration: none;
              border-radius: 30px;
              font-weight: 600;
              font-size: 14px;
              letter-spacing: 0.5px;
              box-shadow: 0 4px 15px rgba(190,117,42,0.25);
              transition: all 0.3s ease;
            }
            .btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(190,117,42,0.4);
            }
            @media (prefers-color-scheme: dark) {
              body {
                background-color: #0c0703;
                color: #f4ebd2;
              }
              .card {
                background-color: #0f0805;
                box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                border-color: rgba(190,117,26,0.3);
              }
              .title-brand {
                color: #d0903c;
              }
              p {
                color: #ebd3a1;
              }
            }
          </style>
        </head>
        <body>
          <div class="card">
            <img src="/U30-4.png" alt="U30 Logo" class="u30-logo" />
            <div class="title-brand">UNSHAKEN MUSIC MINISTRY</div>
            <span class="subtitle">30th Anniversary Concert Pass</span>
            <h1>Pass Activated!</h1>
            <p>Your entry pass has been successfully activated and is now linked to your device.</p>
            <a href="/?confirmedId=${ticket.id}&email=${encodeURIComponent(ticket.email)}" class="btn">View the Pass</a>
          </div>
        </body>
      </html>`);
  } catch (e) {
    console.error(e);
    res.status(500).send("<h1>Internal Server Error</h1>");
  }
});

// API: Retrieve a ticket that was confirmed
app.get("/api/get-confirmed-ticket", async (req, res) => {
  try {
    const { id, email } = req.query;
    if (!id || typeof id !== "string") {
      res.status(400).json({ error: "Ticket ID is required" });
      return;
    }
    const tickets = await loadAllTickets();
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) {
      res.status(404).json({ error: "Ticket not found" });
      return;
    }
    if (email && ticket.email.toLowerCase() !== (email as string).toLowerCase()) {
      res.status(403).json({ error: "Unauthorized access" });
      return;
    }
    res.json({ ticket });
  } catch (e) {
    res.status(500).json({ error: "Server error occurred while retrieving confirmed ticket." });
  }
});

function isValidAdminPasskey(passkey: string | undefined): boolean {
  if (!passkey) return false;
  const validPasskeys = ["GadziriraTeramira", "Unshaken23@"];
  if (process.env.ADMIN_PASSWORD) {
    validPasskeys.push(process.env.ADMIN_PASSWORD);
  }
  return validPasskeys.includes(passkey);
}

// API: Test email configuration explicitly
app.post("/api/test-email", async (req, res) => {
  try {
    const { email, target, passkey } = req.body;
    if (passkey && !isValidAdminPasskey(passkey)) {
      return res.status(401).json({ error: "Unauthorized: Invalid passkey." });
    }
    if (!email) return res.status(400).json({ error: "Email is required" });

    const targetSmtp = target || 'primary';

    const testLink = process.env.APP_URL ? `${process.env.APP_URL}/api/confirm?id=test-123` : `https://${req.get('host')}/api/confirm?id=test-123`;

    if (targetSmtp === 'resend') {
      const resendRes = await sendConfirmationEmail(email, "System Administrator", testLink, true);
      return res.json({
        success: true,
        message: `Resend test email dispatched successfully! Sequence attempted: Tertiary → Secondary → Primary. Server utilized: ${resendRes.usedServer || 'fallback'}. Failover triggered: ${!!resendRes.failover}.`,
        details: resendRes
      });
    }

    if (targetSmtp === 'initial') {
      const initialRes = await sendConfirmationEmail(email, "System Administrator", testLink, false);
      return res.json({
        success: true,
        message: `Initial confirmation test email dispatched successfully! Sequence attempted: Primary → Secondary → Tertiary. Server utilized: ${initialRes.usedServer || 'fallback'}. Failover triggered: ${!!initialRes.failover}.`,
        details: initialRes
      });
    }
    
    let host, port, secure, user, pass, fromAddr;
    const DISPLAY_NAME = "Unshaken Music Ministry";

    if (targetSmtp === 'primary') {
      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return res.status(500).json({ error: "Primary SMTP credentials are not fully configured." });
      }
      host = process.env.SMTP_HOST === "smt.gmail.com" ? "smtp.gmail.com" : process.env.SMTP_HOST;
      port = parseInt(process.env.SMTP_PORT || "587");
      secure = resolveSecure(process.env.SMTP_SECURE, port);
      user = process.env.SMTP_USER;
      pass = process.env.SMTP_PASS;
      fromAddr = process.env.SMTP_FROM || user;
    } else if (targetSmtp === 'secondary') {
      if (!(process.env.SMTP_HOST_2 || process.env.SMTP_HOST_SEC) || !(process.env.SMTP_USER_2 || process.env.SMTP_USER_SEC) || !(process.env.SMTP_PASS_2 || process.env.SMTP_PASS_SEC)) {
        return res.status(500).json({ error: "Secondary SMTP credentials are not configured." });
      }
      host = process.env.SMTP_HOST_2 || process.env.SMTP_HOST_SEC || process.env.SMTP_HOST;
      if (host === "smt.gmail.com") host = "smtp.gmail.com";
      port = parseInt(process.env.SMTP_PORT_2 || process.env.SMTP_PORT_SEC || process.env.SMTP_PORT || "587");
      secure = resolveSecure(process.env.SMTP_SECURE_2 || process.env.SMTP_SECURE_SEC || process.env.SMTP_SECURE, port);
      user = process.env.SMTP_USER_2 || process.env.SMTP_USER_SEC;
      pass = process.env.SMTP_PASS_2 || process.env.SMTP_PASS_SEC;
      fromAddr = process.env.SMTP_FROM_2 || process.env.SMTP_FROM_SEC || process.env.SMTP_FROM || user;
    } else if (targetSmtp === 'tertiary') {
      if (!process.env.SMTP_USER_3 || !process.env.SMTP_PASS_3) {
        return res.status(500).json({ error: "Tertiary SMTP credentials are not configured." });
      }
      host = process.env.SMTP_HOST_3 || process.env.SMTP_HOST;
      if (host === "smt.gmail.com") host = "smtp.gmail.com";
      port = parseInt(process.env.SMTP_PORT_3 || process.env.SMTP_PORT || "587");
      secure = resolveSecure(process.env.SMTP_SECURE_3 || process.env.SMTP_SECURE, port);
      user = process.env.SMTP_USER_3;
      pass = process.env.SMTP_PASS_3;
      fromAddr = process.env.SMTP_FROM_3 || process.env.SMTP_FROM_TERTIARY || user;
    } else {
      return res.status(400).json({ error: "Invalid target SMTP specified." });
    }

    const cleanFrom = fromAddr.includes("<") ? fromAddr.match(/<([^>]+)>/)?.[1] || user : fromAddr;
    const fromFormatted = `"${DISPLAY_NAME}" <${cleanFrom}>`;
    const hostUrl = `${req.protocol}://${req.get("host")}`;
    
    const transporter = nodemailer.createTransport({
      host, port, secure,
      auth: { user, pass }
    });

    const headers = generateAntiSpamHeaders(email, cleanFrom, `test-${targetSmtp}`);
    const textContent = `Hello System Administrator,\n\nThis is a verified deliverability test dispatched via the ${targetSmtp.toUpperCase()} SMTP server (${user}).\n\nIf you are receiving this message in your main inbox (Gmail/Outlook), sender SPF alignment and deliverability headers are functioning correctly.\n\nGrace and peace,\nUnshaken Music Ministry`;

    const htmlContent = buildUniformEmailHtml({
      previewText: `Verified SMTP Deliverability Test via ${targetSmtp.toUpperCase()} server. SPF, DKIM, and anti-spam check.`,
      heading: `Mailer Verification (${targetSmtp.toUpperCase()})`,
      subHeading: `SMTP RELAY TEST • GMAIL & OUTLOOK ANTI-SPAM CHECK`,
      recipientName: "System Administrator",
      bodyParagraphs: [
        `This is a test email dispatched directly via the <strong>${targetSmtp.toUpperCase()}</strong> SMTP server (<code>${user}</code>).`,
        `If you received this message in your primary inbox on Gmail or Focused tab on Outlook without spam or junk warnings, the server alignment, SPF credentials, and anti-spam RFC headers are configured properly.`
      ],
      noticeBox: {
        type: 'info',
        title: 'Connection Status',
        content: `Relay Host: <strong>${host}:${port}</strong> (SSL/TLS: ${secure ? 'Active' : 'STARTTLS'})<br/>Authenticated Account: <strong>${user}</strong><br/>Sender Header: <strong>${fromFormatted}</strong>`
      },
      includeChoirPhoto: false,
      hostUrl
    });

    await transporter.sendMail({
      from: fromFormatted,
      to: email,
      sender: cleanFrom,
      replyTo: cleanFrom,
      subject: `UNSHAKEN 30th Anniversary — Mailer Verification (${targetSmtp.toUpperCase()})`,
      text: textContent,
      html: htmlContent,
      headers
    });

    res.json({ success: true, message: `Test email dispatched successfully using ${targetSmtp} settings.` });
  } catch (error: any) {
    console.error("Test email failed to send:", error);
    res.status(500).json({ error: "Delivery failed: " + (error.message || "Unknown error") });
  }
});

// API: Simulate high-density concurrent stress test (up to 2000 users) safely
app.post("/api/simulate-stress", async (req, res) => {
  try {
    const { count, passkey } = req.body;
    
    if (!isValidAdminPasskey(passkey)) {
      return res.status(403).json({ error: "Unauthorized: Invalid passkey." });
    }

    const testCount = Math.min(Math.max(parseInt(count || "1500"), 10), 2000);
    
    // Config capacity
    const config = loadConfig();
    // Dynamically scale simulation capacity relative to test volume to allow complete load testing of high-density DB & SMTP failovers
    const maxTickets = config.maxTickets || 512;

    // Load current confirmed count
    const currentTickets = await loadAllTickets();
    const initialConfirmed = currentTickets.filter(t => t.confirmed).length;
    let confirmedPool = initialConfirmed;

    // Setup simulation statistics
    const startTime = Date.now();
    let firestoreSuccesses = 0;
    let localCacheFailovers = 0;
    let dnsSuccesses = 0;
    let dnsFailures = 0;
    let primarySmtpCount = 0;
    let secondarySmtpCount = 0;
    let tertiarySmtpCount = 0;
    let emailFailureCount = 0;
    let successfulRegistrations = 0;
    let capacityRefundedRollbacks = 0;
    let capacityRejectedCount = 0;

    // Simulation events timeline log
    const events: Array<{ time: number; type: string; message: string }> = [];
    const addEvent = (type: string, message: string) => {
      events.push({ time: Date.now() - startTime, type, message });
    };

    addEvent("system", `Beginning high-concurrency stress simulation of ${testCount} simultaneous users...`);
    addEvent("system", `Active ticket capacity configuration: Limit=${maxTickets}. Currently Confirmed=${initialConfirmed}`);

    // High stress DNS & API server threshold triggers
    const dnsLimit = Math.floor(testCount * 0.45); // DNS starts throttling after 45% done
    const primarySmtpQuota = Math.floor(testCount * 0.15) || 200; // Quota threshold of primary SMTP account
    const secondarySmtpQuota = Math.floor(testCount * 0.70) || 1200; // Quota threshold of failover SMTP account
    const tertiarySmtpQuota = Math.floor(testCount * 0.95) || 2000; // Quota threshold of tertiary SMTP account

    // Build the concurrent batch sequence
    const simulationPromises = Array.from({ length: testCount }, async (_, idx) => {
      // 1. Simulate varying user cellular / fiber latency before hitting the server [50ms to 800ms]
      const networkLatency = Math.floor(Math.random() * 750) + 50;
      await new Promise(r => setTimeout(r, networkLatency));

      // Unique simulated identity
      const simId = `SIM-${Math.floor(100000 + Math.random() * 900000)}`;
      const simEmail = `worshipper.${simId.toLowerCase()}@example.org`;

      // 2. DNS Verification checks
      // Simulate that under extreme load, DNS queries occasionally drop/timeout (about 2% failure rate above threshold)
      if (idx > dnsLimit && Math.random() < 0.02) {
        dnsFailures++;
        return { success: false, reason: "DNS lookup timed out: DNS server under exceptional concurrent capacity stress." };
      }
      dnsSuccesses++;

      // 3. Capacity checks
      if (confirmedPool >= maxTickets) {
        capacityRejectedCount++;
        return { success: false, reason: "Event capacity limit reached. Registration rejected." };
      }

      // Simulate confirming 70% of registrations on-the-fly to test capacity capping
      const willConfirm = Math.random() < 0.7;

      // 4. Firestore vs. Local JSON fallback simulation
      // Above 150 concurrent connections, standard Firebase operations start slowing down / rate-limiting on spark tier
      const isFirestoreTimeout = idx > 150 && Math.random() < 0.15; // 15% timeout rate under high load
      if (!isFirestoreTimeout && db) {
        firestoreSuccesses++;
      } else {
        localCacheFailovers++;
        if (isFirestoreTimeout && idx % 100 === 0) {
          addEvent("database", `Firestore API operations timed out (>2500ms) for user ${simId} due to spark query limits. Fallback database loaded.`);
        }
      }

      // 5. SMTP Deliverability & Automatic fallback simulation
      let emailSuccess = false;
      let usedFailover = false;

      if (primarySmtpCount < primarySmtpQuota) {
        primarySmtpCount++;
        emailSuccess = true;
      } else {
        // Primary quota exceeded! Attempting dynamic secondary fallback
        if (secondarySmtpCount < secondarySmtpQuota) {
          secondarySmtpCount++;
          emailSuccess = true;
          usedFailover = true;
          if (secondarySmtpCount === 1) {
            addEvent("smtp_fallback", "⚠️ Primary SMTP daily limit reached (550: Quota exceeded). Dynamic failover activated - routing tickets to secondary SMTP router.");
          }
        } else if (tertiarySmtpCount < tertiarySmtpQuota) {
          tertiarySmtpCount++;
          emailSuccess = true;
          usedFailover = true;
          if (tertiarySmtpCount === 1) {
            addEvent("smtp_fallback_3", "⚠️ Secondary SMTP limit reached. Critical dynamic failover activated - routing to tertiary SMTP router.");
          }
        } else {
          emailFailureCount++;
          // Both email systems failed to send!
          if (emailFailureCount === 1) {
            addEvent("smtp_critical", "❌ CRITICAL: Primary, secondary, and tertiary SMTP mail services have exhausted their limits. Mail delivery failed.");
          }
        }
      }

      if (!emailSuccess) {
        // If email failed, the system rolls back the database registration record
        capacityRefundedRollbacks++;
        return { success: false, reason: "SMTP Delivery Failure. Ticket registration auto-refunded and rolled back." };
      }

      // Successful registration
      successfulRegistrations++;
      if (willConfirm) {
        confirmedPool++;
      }

      return { success: true, confirmed: willConfirm, usedFailover };
    });

    const results = await Promise.all(simulationPromises);

    const finishTime = Date.now();
    const duration = finishTime - startTime;

    addEvent("system", `Simulation complete in ${duration}ms.`);
    addEvent("statistics", `Final results: Success=${successfulRegistrations}, Failures=${results.filter(r => !r.success).length}`);

    res.json({
      success: true,
      testCount,
      durationMs: duration,
      stats: {
        firestoreSuccesses,
        localCacheFailovers,
        dnsSuccesses,
        dnsFailures,
        primarySmtpCount,
        secondarySmtpCount,
        tertiarySmtpCount,
        emailFailureCount,
        successfulRegistrations,
        capacityRefundedRollbacks,
        capacityRejectedCount,
        finalConfirmedCount: confirmedPool
      },
      events: events.slice(0, 100) // limit events log size
    });
  } catch (error: any) {
    console.error("Stress simulation endpoint error:", error);
    res.status(500).json({ error: error.message || "Simulation error occurred" });
  }
});

app.post("/api/transfer-ticket", async (req, res) => {
  try {
    const { ticketId, newEmail, newFirstName, newLastName } = req.body;
    if (!ticketId || !newEmail || !newFirstName || !newLastName) {
      res.status(400).json({ error: "Missing required fields for transfer." });
      return;
    }

    const trimmedEmail = newEmail.trim().toLowerCase();
    
    // Validate email deliverability
    const emailCheck = await validateEmailDeliverability(trimmedEmail);
    if (!emailCheck.valid) {
      res.status(400).json({ error: emailCheck.reason });
      return;
    }

    // Ensure new email isn't already registered
    const allTickets = await loadAllTickets();
    if (allTickets.some(t => t.email.toLowerCase() === trimmedEmail)) {
      res.status(409).json({ error: "The new email address is already registered." });
      return;
    }
    const existingTicket = allTickets.find(t => t.id === ticketId);
    if (!existingTicket) {
      res.status(404).json({ error: "Ticket not found." });
      return;
    }



    const oldEmail = existingTicket.email;

    // Update Firestore
    if (db) {
      try {
        await promiseWithTimeout(updateDoc(doc(db, "tickets", ticketId), {
          email: trimmedEmail,
          firstName: newFirstName.trim(),
          lastName: newLastName.trim(),
          // we could reset checkedIn or confirmed, but assuming it keeps confirmed status since it's a transfer
          // we'll keep confirmed: true, but maybe it requires a new confirmation? The prompt says "pass their ticket to another email address"
        }), 2500);
      } catch (e) {
        console.error("Firestore transfer update failed:", e);
      }
    }

    // Update local cache
    const currentLocal = loadTicketsLocal();
    const localIdx = currentLocal.findIndex(t => t.id === ticketId);
    if (localIdx !== -1) {
      currentLocal[localIdx].email = trimmedEmail;
      currentLocal[localIdx].firstName = newFirstName.trim();
      currentLocal[localIdx].lastName = newLastName.trim();
      saveTicketsLocal(currentLocal);
    }

    // Send the new ticket to the new email
    const baseUrl = process.env.APP_URL || `${req.get('host')?.includes('localhost') ? 'http' : 'https'}://${req.get('host')}`;
    // The ticket is already confirmed usually, so we just send them a link to view it. But our confirmation email acts as the delivery.
    // Let's just use the confirm link again, since if they are confirmed it just shows "already registered! here is your ticket"
    const confirmLink = `${baseUrl}/api/confirm?id=${ticketId}`;
    try {
      await sendConfirmationEmail(trimmedEmail, newFirstName.trim(), confirmLink, false);
    } catch (mailError) {
      console.error("Failed to send transfer email:", mailError);
    }

    res.json({ success: true, message: "Ticket transferred successfully." });
  } catch (e) {
    res.status(500).json({ error: "Server error occurred during ticket transfer." });
  }
});

// API: Fetch all tickets for Admin
app.get("/api/tickets", async (req, res) => {
  try {
    const tickets = await loadAllTickets();
    res.json(tickets);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load tickets." });
  }
});

app.get("/api/stats", async (req, res) => {
  try {
    await syncConfig();
    const tickets = await loadAllTickets();
    const config = loadConfig();
    const confirmedCount = tickets.filter(t => t.confirmed).length;
    res.json({
      totalTickets: tickets.length,
      checkedInCount: tickets.filter(t => t.checkedIn === true && t.confirmed === true).length,
      verifiedClaims: confirmedCount,
      remainingCapacity: Math.max(0, config.maxTickets - confirmedCount),
      maxTickets: config.maxTickets,
      deadline: config.deadline,
      doorsOpenTime: config.doorsOpenTime || "05:00 PM CAT",
      programStartTime: config.programStartTime || "06:00 PM CAT",
      whatsappLink: config.whatsappLink || "",
      systemLogs: config.systemLogs || [],
      registrationsOpen: config.registrationsOpen !== undefined ? config.registrationsOpen : false
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to load stats." });
  }
});

app.post("/api/admin/send-ticket-email", async (req, res) => {
  try {
    const { passkey, ticketId } = req.body;
    if (!isValidAdminPasskey(passkey)) {
      res.status(403).json({ error: "Invalid admin passkey." });
      return;
    }

    const currentLocal = loadTicketsLocal();
    const ticketIdx = currentLocal.findIndex(t => t.id === ticketId);
    
    if (ticketIdx === -1) {
      res.status(404).json({ error: "Ticket not found." });
      return;
    }
    
    const ticket = currentLocal[ticketIdx];
    
    const baseUrl = process.env.APP_URL || `${req.get('host')?.includes('localhost') ? 'http' : 'https'}://${req.get('host')}`;
    const confirmLink = `${baseUrl}/api/confirm?id=${ticket.id}`;
    
    await sendConfirmationEmail(ticket.email, ticket.firstName, confirmLink, true);
    
    currentLocal[ticketIdx].emailSent = true;
    saveTicketsLocal(currentLocal);

    if (db) {
      try {
        await promiseWithTimeout(updateDoc(doc(db, "tickets", ticketId), {
          emailSent: true
        }), 2500);
      } catch (e) {
        console.error("Firestore update failed for emailSent:", e);
      }
    }

    res.json({ success: true });
  } catch (e: any) {
    console.error("Send ticket email error:", e);
    res.status(500).json({ error: "Failed to send email: " + (e.message || "Unknown error") });
  }
});

app.post("/api/capacity", async (req, res) => {
  try {
    await syncConfig();
    const { passkey, maxTickets, deadline, doorsOpenTime, programStartTime, whatsappLink, registrationsOpen } = req.body;
    if (!isValidAdminPasskey(passkey)) {
      res.status(403).json({ error: "Invalid admin passkey." });
      return;
    }
    const config = loadConfig();
    if (!config.systemLogs) config.systemLogs = [];
    if (whatsappLink !== undefined && whatsappLink !== config.whatsappLink) {
      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `WhatsApp link updated`, type: `settings_update` });
      config.whatsappLink = whatsappLink;
    }
    if (registrationsOpen !== undefined && registrationsOpen !== config.registrationsOpen) {
      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `Registrations ${registrationsOpen ? "opened" : "closed"}`, type: "settings_update" });
      config.registrationsOpen = registrationsOpen;
    }
    if (maxTickets !== undefined && maxTickets !== config.maxTickets) {
      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `Capacity updated to ${maxTickets}`, type: 'capacity_update' });
      config.maxTickets = maxTickets;
    }
    if (deadline !== undefined && deadline !== config.deadline) {
      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `Deadline updated to ${deadline}`, type: 'deadline_update' });
      config.deadline = deadline;
    }
    if (doorsOpenTime !== undefined && doorsOpenTime !== config.doorsOpenTime) {
      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `Doors Open Time updated to ${doorsOpenTime}`, type: 'time_update' });
      config.doorsOpenTime = doorsOpenTime;
    }
    if (programStartTime !== undefined && programStartTime !== config.programStartTime) {
      config.systemLogs.push({ timestamp: new Date().toISOString(), message: `Program Start Time updated to ${programStartTime}`, type: 'time_update' });
      config.programStartTime = programStartTime;
    }
    // Limit to 50 logs
    if (config.systemLogs.length > 50) config.systemLogs = config.systemLogs.slice(-50);
    await saveConfig(config);
    lastConfigSync = Date.now();
    res.json({ success: true, maxTickets: config.maxTickets, deadline: config.deadline, doorsOpenTime: config.doorsOpenTime, programStartTime: config.programStartTime, registrationsOpen: config.registrationsOpen !== undefined ? config.registrationsOpen : false, whatsappLink: config.whatsappLink });
  } catch (e) {
    res.status(500).json({ error: "Failed to update max capacity." });
  }
});

// API: Toggle Check-in status
app.post("/api/checkin", async (req, res) => {
  try {
    const { ticketId, checkedIn } = req.body;
    if (!ticketId) {
      res.status(400).json({ error: "Ticket ID is required for check-in." });
      return;
    }

    // Verify current status to prevent race conditions across multiple scanners
    let existingTicket: any = null;
    if (db) {
      try {
        const docRef = doc(db, "tickets", ticketId);
        const docSnap = await promiseWithTimeout(getDoc(docRef), 3000);
        if (docSnap && docSnap.exists()) {
          existingTicket = { id: docSnap.id, ...docSnap.data() };
        }
      } catch(e) { console.error(e); }
    }
    if (!existingTicket) {
      const allTickets = await loadAllTickets();
      existingTicket = allTickets.find(t => t.id === ticketId);
    }
    
    if (!existingTicket) {
      res.status(404).json({ error: "Ticket not found." });
      return;
    }

    if (checkedIn && !existingTicket.confirmed) {
      res.status(403).json({ error: "TICKET NOT VERIFIED: This guest has not confirmed their ticket. Please verify their email first." });
      return;
    }

    // if frontend wants to check-in, but it is already check-in, reject
    const now = new Date().toISOString();
    let updatedScanHistory = existingTicket.scanHistory || [];
    if (checkedIn) {
      updatedScanHistory = [...updatedScanHistory, now];
    } else {
      updatedScanHistory = [...updatedScanHistory, `[UNVERIFIED] ${now}`];
    }
    
    if (checkedIn && existingTicket.checkedIn) {
       // Update scan history anyway for audit trail
       if (db) {
         try {
           await promiseWithTimeout(updateDoc(doc(db, "tickets", ticketId), {
             scanHistory: updatedScanHistory
           }), 2500);
         } catch (e) {}
       }
       const tickets = loadTicketsLocal();
       const ticketIdx = tickets.findIndex(t => t.id === ticketId);
       if (ticketIdx !== -1) {
         tickets[ticketIdx].scanHistory = updatedScanHistory;
         saveTicketsLocal(tickets);
      globalTicketsCache = tickets;
      lastTicketsFetchTime = Date.now();
         existingTicket.scanHistory = updatedScanHistory;
       }
       res.status(409).json({ error: "ALREADY_VERIFIED", ticket: existingTicket });
       return;
    }

    const checkedInAt = checkedIn ? (existingTicket.checkedInAt || now) : null;

    // Update Firestore
    if (db) {
      try {
        await promiseWithTimeout(updateDoc(doc(db, "tickets", ticketId), {
          checkedIn: !!checkedIn,
          checkedInAt: checkedInAt,
          scanHistory: updatedScanHistory
        }), 2500);
      } catch (e) {
        console.error("Firestore check-in update failed:", e);
      }
    }

    // Update local copy cache
    const tickets = loadTicketsLocal();
    const ticketIdx = tickets.findIndex(t => t.id === ticketId);
    if (ticketIdx !== -1) {
      tickets[ticketIdx].checkedIn = !!checkedIn;
      tickets[ticketIdx].checkedInAt = checkedInAt;
      tickets[ticketIdx].scanHistory = updatedScanHistory;
      saveTicketsLocal(tickets);
      globalTicketsCache = tickets;
      lastTicketsFetchTime = Date.now();
      res.json({ success: true, ticket: tickets[ticketIdx] });
    } else {
      // Create representation
      const fallbackTicket = {
        id: ticketId,
        firstName: "Guest",
        lastName: "User",
        email: "guest@unshaken.org",
        registeredAt: new Date().toISOString(),
        checkedIn: !!checkedIn,
        checkedInAt: checkedInAt,
        scanHistory: updatedScanHistory
      };
      res.json({ success: true, ticket: fallbackTicket });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update check-in status." });
  }
});

// API: Update individual ticket (admin only)
app.put("/api/tickets/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { passkey, firstName, lastName, email } = req.body;
    
    if (!isValidAdminPasskey(passkey)) {
      res.status(403).json({ error: "Invalid admin passkey." });
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Verify email isn't in use by another ticket
    const allTickets = await loadAllTickets();
    const existingTicket = allTickets.find(t => t.id === id);
    if (!existingTicket) {
      res.status(404).json({ error: "Ticket not found." });
      return;
    }

    const emailConflict = allTickets.find(t => t.email.toLowerCase() === trimmedEmail && t.id !== id);
    if (emailConflict) {
      res.status(409).json({ error: "Email is already registered by another ticket." });
      return;
    }

    // Update Firestore
    if (db) {
      try {
        const updateData: any = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: trimmedEmail
        };

        await promiseWithTimeout(updateDoc(doc(db, "tickets", id), updateData), 2500);
      } catch (e) {
        console.error("Firestore update failed:", e);
      }
    }

    // Update Local Cache
    let localTickets = loadTicketsLocal();
    const idx = localTickets.findIndex(t => t.id === id);
    if (idx !== -1) {
      localTickets[idx].firstName = firstName.trim();
      localTickets[idx].lastName = lastName.trim();
      localTickets[idx].email = trimmedEmail;
      saveTicketsLocal(localTickets);
    }

    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update ticket." });
  }
});

// API: Delete individual ticket (admin only)
app.delete("/api/tickets/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { passkey } = req.body;
    
    if (!isValidAdminPasskey(passkey)) {
      res.status(403).json({ error: "Invalid admin passkey." });
      return;
    }

    if (db) {
      try {
        console.log("Deleting ticket from Firestore:", id); await promiseWithTimeout(deleteDoc(doc(db, "tickets", id)), 2500); console.log("Deleted from Firestore!");
      } catch (e) {
        console.error("Firestore document delete failed:", e); return res.status(500).json({ error: "Failed to delete from Firestore: " + e.message });
      }
    }

    const currentLocal = loadTicketsLocal();
    const updatedLocal = currentLocal.filter(t => t.id !== id);
    saveTicketsLocal(updatedLocal);

    res.json({ success: true, message: "Ticket deleted successfully." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to delete ticket." });
  }
});

app.post("/api/tickets/bulk-delete", async (req, res) => {
  try {
    const { ids, passkey } = req.body;
    
    if (!isValidAdminPasskey(passkey)) {
      res.status(403).json({ error: "Invalid admin passkey." });
      return;
    }

    if (!ids || !Array.isArray(ids)) {
      res.status(400).json({ error: "Invalid ticket IDs." });
      return;
    }

    if (db) {
      try {
        const batch = writeBatch(db);
        ids.forEach(id => {
          batch.delete(doc(db, "tickets", id));
        });
        await batch.commit();
      } catch (e) {
        console.error("Firestore batch delete failed:", e);
        return res.status(500).json({ error: "Failed to bulk delete from Firestore: " + e.message });
      }
    }

    const currentLocal = loadTicketsLocal();
    const updatedLocal = currentLocal.filter(t => !ids.includes(t.id));
    saveTicketsLocal(updatedLocal);

    res.json({ success: true, message: "Tickets deleted successfully." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to bulk delete tickets." });
  }
});

// API: Clear/Reset DB (optional admin action with passcode protection)
app.post("/api/tickets/clear", async (req, res) => {
  try {
    const { passkey } = req.body;
    if (!isValidAdminPasskey(passkey)) {
      res.status(403).json({ error: "Invalid admin passkey." });
      return;
    }

    // Clear Firestore collection
    if (db) {
      try {
        const snapshot = await getDocs(collection(db, "tickets"));
        const batch = writeBatch(db);
        snapshot.forEach(docSnap => {
          batch.delete(docSnap.ref);
        });
        await batch.commit();
      } catch (e) {
        console.error("Firestore database clear failed:", e);
      }
    }

    saveTicketsLocal([]);
    res.json({ success: true, message: "All registrations cleared successfully." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to clear tickets." });
  }
});

// API: Export to CSV
app.get("/api/export-csv", async (req, res) => {
  try {
    const tickets = await loadAllTickets();
    let csvContent = "Ticket ID,First Name,Last Name,Phone Number,Email,Registered At,Checked In,Checked In At\n";
    
    tickets.forEach(t => {
      const registeredAtStr = new Date(t.registeredAt).toLocaleString();
      const checkedInAtStr = t.checkedInAt ? new Date(t.checkedInAt).toLocaleString() : "N/A";
      const sanitizedEmail = t.email.replace(/"/g, '""');
      const sanitizedPhone = (t.phoneNumber || "N/A").replace(/"/g, '""');
      const sanitizedFirst = t.firstName.replace(/"/g, '""');
      const sanitizedLast = t.lastName.replace(/"/g, '""');
      csvContent += `"${t.id}","${sanitizedFirst}","${sanitizedLast}","${sanitizedPhone}","${sanitizedEmail}","${registeredAtStr}","${t.checkedIn ? 'Yes' : 'No'}","${checkedInAtStr}"\n`;
    });

    res.setHeader("Content-type", "text/csv");
    res.setHeader("Content-disposition", "attachment; filename=unshaken_concert_tickets.csv");
    res.status(200).send(csvContent);
  } catch (e) {
    console.error(e);
    res.status(500).send("Error exporting CSV");
  }
});

// Serve assets


// Voluntary Anonymous Feedback Endpoints
app.post("/api/feedback", async (req, res) => {
  try {
    const { response, rating, highlight, email, phoneNumber, phone } = req.body;
    if (!response || typeof response !== "string" || response.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your thoughts before submitting." });
    }

    const cleanResponse = response.trim();
    const cleanRating = typeof rating === "number" && rating >= 1 && rating <= 5 ? rating : null;
    const cleanHighlight = typeof highlight === "string" ? highlight.trim() : null;
    const cleanEmail = (typeof email === "string" && email.includes("@")) ? email.trim().toLowerCase() : null;
    let cleanPhone = (typeof phoneNumber === "string" && phoneNumber.trim())
      ? phoneNumber.trim()
      : (typeof phone === "string" && phone.trim() ? phone.trim() : null);

    if (!cleanPhone && cleanResponse) {
      const match = cleanResponse.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
      if (match) cleanPhone = match[0].trim();
    }

    const feedbackId = `fb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newFeedback = {
      id: feedbackId,
      email: cleanEmail,
      phoneNumber: cleanPhone,
      response: cleanResponse,
      rating: cleanRating,
      highlight: cleanHighlight,
      createdAt: now
    };

    // 1. Save local
    const local = loadFeedbackLocal();
    local.unshift(newFeedback);
    await saveFeedbackLocalAsync(local);

    // 2. Save Firestore
    if (db && !isFirebaseQuotaExceeded) {
      try {
        const docRef = doc(db, "feedback", feedbackId);
        await promiseWithTimeout(setDoc(docRef, newFeedback), 3000);
      } catch (e: any) {
        if (e?.code === 'resource-exhausted') isFirebaseQuotaExceeded = true;
        console.warn("Firestore feedback save error (saved locally):", e?.message || e);
      }
    }

    return res.json({
      success: true,
      message: "Thank you! Your feedback has been received."
    });
  } catch (e: any) {
    console.error("Error submitting feedback:", e);
    return res.status(500).json({ error: "Failed to submit feedback. Please try again." });
  }
});

app.get("/api/admin/feedback", async (req, res) => {
  try {
    const passkey = (req.query.passkey as string) || (req.headers["x-admin-passkey"] as string);
    if (!isValidAdminPasskey(passkey)) {
      return res.status(401).json({ error: "Unauthorized: Invalid admin passkey" });
    }
    const [rawFeedback, allTickets] = await Promise.all([
      loadAllFeedback(),
      loadAllTickets()
    ]);

    const ticketEmailMap = new Map<string, any>();
    allTickets.forEach(t => {
      if (t.email) {
        ticketEmailMap.set(t.email.trim().toLowerCase(), t);
      }
    });

    const enrichedFeedback = rawFeedback.map(f => {
      const emailTrim = f.email ? f.email.trim().toLowerCase() : null;
      const matched = emailTrim ? ticketEmailMap.get(emailTrim) : null;
      let phone = f.phoneNumber || f.phone || matched?.phoneNumber || matched?.phone || null;
      if (!phone && f.response) {
        const match = f.response.match(/(?:\+?263|0)[0-9\s-]{8,12}[0-9]/);
        if (match) phone = match[0].trim();
      }
      return {
        ...f,
        phoneNumber: phone || null,
        guestName: matched ? `${matched.firstName} ${matched.lastName}`.trim() : null
      };
    });

    return res.json({ success: true, count: enrichedFeedback.length, feedback: enrichedFeedback });
  } catch (e: any) {
    console.error("Error fetching feedback:", e);
    return res.status(500).json({ error: "Failed to load feedback" });
  }
});

app.post(["/api/admin/clear-feedback", "/api/admin/feedback/reset"], async (req, res) => {
  try {
    const passkey = req.body?.passkey || (req.headers["x-admin-passkey"] as string) || (req.query.passkey as string);
    if (!isValidAdminPasskey(passkey)) {
      return res.status(401).json({ error: "Unauthorized: Invalid admin passkey" });
    }
    await saveFeedbackLocalAsync([]);
    localFeedbackInMemory = [];
    if (db && !isFirebaseQuotaExceeded) {
      try {
        const snapshot = await getDocs(collection(db, "feedback"));
        const batch = writeBatch(db);
        snapshot.forEach(docSnap => batch.delete(docSnap.ref));
        await batch.commit();
      } catch (e: any) {
        if (e?.code === 'resource-exhausted') isFirebaseQuotaExceeded = true;
        console.warn("Failed to clear Firestore feedback:", e?.message || e);
      }
    }
    return res.json({ success: true, message: "All survey and feedback responses have been wiped successfully." });
  } catch (e: any) {
    console.error("Error clearing feedback:", e);
    return res.status(500).json({ error: "Failed to clear feedback" });
  }
});

let thankYouTask = {
  isRunning: false,
  total: 0,
  sent: 0,
  failed: 0,
  completed: false,
};

app.get("/api/admin/thank-you-status", async (req, res) => {
  res.json(thankYouTask);
});

// Post-Registration communication background task state
let postRegistrationTask = {
  isRunning: false,
  total: 0,
  sent: 0,
  failed: 0,
  completed: false,
};

app.get("/api/admin/post-registration-status", async (req, res) => {
  res.json(postRegistrationTask);
});

// Endpoint to send activated tickets with gate entrance instructions
app.post("/api/admin/send-post-registration-tickets", async (req, res) => {
  try {
    const { passkey } = req.body;
    if (!isValidAdminPasskey(passkey)) {
      return res.status(401).json({ error: "Unauthorized: Invalid admin passkey" });
    }

    if (postRegistrationTask.isRunning) {
      return res.status(400).json({ error: "Post-registration ticket task is already in progress." });
    }

    const hostUrl = `${req.protocol}://${req.get("host")}`;
    const tickets = await loadAllTickets();
    
    // Only send to confirmed / activated tickets
    const activatedGuests = tickets.filter(t => t.confirmed === true);
    
    if (activatedGuests.length === 0) {
      return res.status(400).json({ error: "No activated ticket holders found." });
    }

    // Initialize background task
    postRegistrationTask = {
      isRunning: true,
      total: activatedGuests.length,
      sent: 0,
      failed: 0,
      completed: false,
    };

    // Process in background with rate-limiting delay
    setTimeout(async () => {
      for (const guest of activatedGuests) {
        try {
          if (!guest.email) {
            postRegistrationTask.failed++;
            continue;
          }
          await sendPostRegistrationTicketEmail(guest, hostUrl);
          postRegistrationTask.sent++;
          
          // Delay to prevent SMTP burst flags and ensure reliable inbox placement
          await new Promise(resolve => setTimeout(resolve, 250));
        } catch (e) {
          console.error(`Failed to send post-registration ticket to ${guest.email}:`, e);
          postRegistrationTask.failed++;
        }
      }
      postRegistrationTask.isRunning = false;
      postRegistrationTask.completed = true;
    }, 0);

    return res.json({ 
      success: true, 
      message: `Started dispatching official tickets to ${activatedGuests.length} activated guests. Monitor progress in settings.`,
      task: postRegistrationTask
    });

  } catch (e: any) {
    console.error("Error sending post-registration ticket emails:", e);
    return res.status(500).json({ error: e.message || "Failed to send post-registration ticket emails" });
  }
});

// RFC 8058 compliant One-Click & Mailto unsubscribe routes
app.get("/api/unsubscribe", (req, res) => {
  res.send(`<!DOCTYPE html>
  <html>
    <head>
      <title>Email Preferences - Unshaken Music Ministry</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f5f0; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; }
        .card { background: #ffffff; max-width: 480px; padding: 40px 30px; border-radius: 18px; border: 1px solid #be752a; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
        h1 { color: #be752a; font-family: Georgia, serif; font-size: 22px; margin-top: 0; }
        p { color: #4a4a4a; font-size: 14px; line-height: 1.6; }
        .btn { display: inline-block; margin-top: 18px; padding: 12px 28px; background-color: #be752a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>Preferences Updated</h1>
        <p>You have been unsubscribed from non-critical email updates. Any verified event entrance passes linked to your tickets remain active and admitted at the gate.</p>
        <a href="/" class="btn">Return to Unshaken Portal</a>
      </div>
    </body>
  </html>`);
});

app.post("/api/unsubscribe", (req, res) => {
  res.status(200).send("Unsubscribed successfully");
});

async function sendThankYouEmail(email: string, firstName: string, lastName: string, hostUrl: string) {
  const subject = "UNSHAKEN 30th Anniversary — With Overflowing Gratitude & Love ❤️";
  const fullName = `${firstName}${lastName ? ' ' + lastName : ''}`;
  const emailToken = Buffer.from(email.trim().toLowerCase()).toString('base64url');
  const surveyUrl = `${hostUrl}/?feedback=true&u=${emailToken}`;

  const text = `Dearest ${fullName},

From the very depths of our hearts, THANK YOU for being such an indispensable, cherished part of the Unshaken family! Whether you joined us lifting your voice in adoration or stood with us in love and prayer across the miles, your presence and fellowship have made our 30th Anniversary milestone an unforgettable altar of praise.

Thirty years of ministry is a living testimony of God’s relentless faithfulness and unmerited grace. Every song raised, every hand lifted, and every quiet prayer whispered was an offering of thanksgiving to the Lord who has kept us steadfast, unmovable, and firmly anchored on the Rock.

Our prayer over you today is found in Numbers 6:24–26:
"The Lord bless you and keep you; The Lord make His face shine upon you, and be gracious to you; The Lord lift up His countenance upon you, and give you peace."

Where there has been weariness, may His spirit restore you. Where there has been uncertainty, may His joy and unwavering love anchor your soul.

As we celebrate this milestone together, have you listened to our brand new album, TERAMIRA? 🙏🏾

In our mother tongue, "Teramira" carries the sacred charge: "Persevere, stay anchored, and hold fast." Whatever season you find yourself walking through right now, let the music remind you to trust, believe, and hold on to Jesus through every storm. ❤️

🎧 Listen to TERAMIRA here:
🔗 https://push.fm/fl/rfar7owf

Share it with someone who needs this message of comfort and steadfast hope today. 🙌🏾

==================================================
💬 CONCERT SURVEY (1–5 STARS & FEEDBACK)
==================================================
Rate 1 to 5 stars, then answer: How did the concert go for you? Any feedback?
We would love to hear your thoughts and reflections! Please take a moment to rate the concert and answer our quick survey on our web app. Feel free to answer however you like with as much detail as you wish.

✍️ Rate 1–5 stars & take the quick survey here:
🔗 ${surveyUrl}

"Therefore, my beloved brethren, be steadfast, immovable, always abounding in the work of the Lord, knowing that your labor is not in vain in the Lord." — 1 Corinthians 15:58

With all our deepest love, prayers, and gratitude,

The Unshaken Music Ministry Family
30 Years of Symphonic Praise • Anchored on the Rock

#Unshaken30 #Teramira #UnshakenMusicMinistry`;

  const albumShowcaseHtml = `
    <!-- Luxury TERAMIRA Album Showcase Card -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 26px 0; border: 2px solid #be752a; border-radius: 16px; background: #fffdf9; box-shadow: 0 6px 24px rgba(190,117,42,0.12); overflow: hidden;">
      <tr>
        <td style="padding: 28px 24px; text-align: center;">
          <!-- Gold Ribbon Badge -->
          <div style="display: inline-block; padding: 5px 16px; border-radius: 20px; background: linear-gradient(135deg, #be752a 0%, #945318 100%); color: #ffffff; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 14px;">
            ✦ 30TH ANNIVERSARY SPECIAL RELEASE ✦
          </div>
          
          <!-- Album Title & Subtitle -->
          <h3 style="font-family: Georgia, 'Times New Roman', serif; font-size: 28px; font-weight: 900; letter-spacing: 3px; color: #be752a; margin: 0 0 6px 0; text-transform: uppercase;">
            TERAMIRA
          </h3>
          <p style="font-size: 12px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; color: #786048; margin: 0 0 16px 0;">
            His Grace • Our Journey • Our Song
          </p>

          <!-- Decorative Divider -->
          <div style="width: 50px; height: 2px; background: #be752a; margin: 0 auto 16px auto; border-radius: 2px;"></div>

          <!-- Sweet Heartfelt Album Message -->
          <p style="font-size: 15px; line-height: 1.6; color: #3d2612; margin: 0 0 20px 0; font-style: italic;">
            “Let the music remind you to trust, believe, and hold on to Jesus through every storm.” ❤️
          </p>

          <!-- Gold Call to Action Button -->
          <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 18px auto 14px auto;">
            <tr>
              <td align="center" bgcolor="#be752a" style="border-radius: 28px; background: linear-gradient(135deg, #be752a 0%, #8c4710 100%); box-shadow: 0 4px 14px rgba(190,117,42,0.35);">
                <a href="https://push.fm/fl/rfar7owf" target="_blank" style="font-size: 15px; font-family: 'Helvetica Neue', Arial, sans-serif; color: #ffffff; text-decoration: none; padding: 14px 34px; display: inline-block; font-weight: bold; letter-spacing: 0.5px;">
                  🎧 Listen to TERAMIRA Album Here
                </a>
              </td>
            </tr>
          </table>

          <!-- Direct Link -->
          <p style="font-size: 12px; color: #786048; margin: 12px 0 0 0; word-break: break-all;">
            🔗 Direct Stream Link: <a href="https://push.fm/fl/rfar7owf" target="_blank" style="color: #be752a; font-weight: bold; text-decoration: underline;">https://push.fm/fl/rfar7owf</a>
          </p>

          <!-- Sharing Encouragement -->
          <div style="margin-top: 20px; padding-top: 14px; border-top: 1px dashed rgba(190,117,42,0.3); font-size: 13px; color: #5a4028; line-height: 1.5;">
            Share it with someone who needs this message today. 🙌🏾<br/>
            <span style="font-size: 11px; font-weight: bold; color: #be752a; letter-spacing: 1px; display: inline-block; margin-top: 6px;">
              #Unshaken30 &nbsp;•&nbsp; #Teramira &nbsp;•&nbsp; #UnshakenMusicMinistry
            </span>
          </div>
        </td>
      </tr>
    </table>

    <!-- Voluntary 1-Question Anonymous Survey Card -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 26px 0; border: 2px solid #be752a; border-radius: 16px; background: linear-gradient(180deg, #fffdfa 0%, #faf3e8 100%); box-shadow: 0 6px 20px rgba(190,117,42,0.12); overflow: hidden;">
      <tr>
        <td style="padding: 26px 22px; text-align: center;">
          <div style="display: inline-block; padding: 4px 16px; border-radius: 18px; background-color: #f3e5d3; color: #784310; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 12px;">
            💬 GUEST SURVEY: RATE 1–5 STARS & REFLECTIONS
          </div>
          <h4 style="font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: bold; color: #be752a; margin: 0 0 10px 0; letter-spacing: 0.5px;">
            How did the concert go for you? Any feedback?
          </h4>
          <p style="font-size: 14px; line-height: 1.6; color: #3d2612; margin: 0 0 18px 0;">
            Rate the concert 1 to 5 stars, then answer: <em>How did the concert go for you? Any feedback?</em> We would love to hear your thoughts and reflections on our web app.
          </p>
          
          <!-- Voluntary Feedback Survey Button -->
          <table role="presentation" border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 0 auto 16px auto;">
            <tr>
              <td align="center" bgcolor="#be752a" style="border-radius: 30px; background: linear-gradient(135deg, #be752a 0%, #8c4710 100%); box-shadow: 0 4px 16px rgba(190,117,42,0.35);">
                <a href="${surveyUrl}" target="_blank" style="font-size: 15px; font-family: 'Helvetica Neue', Arial, sans-serif; color: #ffffff; text-decoration: none; padding: 14px 36px; display: inline-block; font-weight: bold; letter-spacing: 0.5px; border-radius: 30px;">
                  ✍️ Rate 1–5 Stars & Share Feedback
                </a>
              </td>
            </tr>
          </table>
          
          <p style="font-size: 12px; color: #786048; margin: 0; line-height: 1.5; word-break: break-all;">
            🔗 Direct Survey Link: <a href="${surveyUrl}" target="_blank" style="color: #be752a; font-weight: bold; text-decoration: underline;">${surveyUrl}</a>
          </p>
        </td>
      </tr>
    </table>

    <!-- Scripture Anchor Box -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 22px 0; border-left: 3px solid #be752a; background-color: #faf5ed; border-radius: 0 10px 10px 0;">
      <tr>
        <td style="padding: 16px 20px;">
          <p style="font-family: Georgia, 'Times New Roman', serif; font-size: 14px; line-height: 1.6; color: #5a3d24; margin: 0; font-style: italic;">
            “Therefore, my beloved brethren, be steadfast, immovable, always abounding in the work of the Lord, knowing that your labor is not in vain in the Lord.”
          </p>
          <p style="font-size: 12px; font-weight: bold; color: #be752a; margin: 8px 0 0 0; text-align: right;">
            — 1 Corinthians 15:58
          </p>
        </td>
      </tr>
    </table>
  `;

  const customSignOffHtml = `
    <div style="margin-top: 26px; padding-top: 16px; border-top: 1px dashed rgba(190,117,42,0.3);">
      <p class="body-text" style="font-size: 15px; line-height: 1.6; color: #1a1a1a; margin: 0 0 4px 0;">
        With all our deepest love, prayers, and gratitude,
      </p>
      <p style="margin: 10px 0 0 0;">
        <strong class="header-text" style="font-size: 18px; color: #be752a; letter-spacing: 0.5px;">The Unshaken Music Ministry Family</strong><br/>
        <span class="sub-text" style="font-size: 12px; color: #786048; font-style: italic;">30 Years of Symphonic Praise • Anchored on the Rock</span>
      </p>
    </div>
  `;

  const html = buildUniformEmailHtml({
    previewText: `With overflowing gratitude from Unshaken Music Ministry. Listen to our new 30th Anniversary album, TERAMIRA, and share your feedback.`,
    heading: "A Heartfelt Thank You & Milestone Celebration",
    subHeading: "30 YEARS OF GOD’S FAITHFULNESS • HIS GRACE • OUR JOURNEY • OUR SONG",
    recipientName: fullName,
    bodyParagraphs: [
      `From the very depths of our hearts, <strong>thank you</strong> for being a cherished, indispensable part of the Unshaken family. Whether you joined us in the auditorium lifting your voice in adoration or stood with us in spirit and fervent prayer across the miles, your presence, warmth, and love have made our 30th Anniversary celebration an unforgettable milestone of praise.`,
      `Thirty years of music ministry is a living testimony of God’s relentless faithfulness and unmerited grace. Every song sung, every hand lifted, and every quiet prayer whispered was an altar of thanksgiving to the Lord who has kept us steadfast, unmovable, and firmly anchored on the Rock.`,
      `Our heartfelt prayer over you today is found in <em>Numbers 6:24–26</em>: May the Lord richly bless you and keep you; may His face shine brightly upon you and be gracious to you; may the Lord lift up His countenance upon your home and grant you His supernatural peace. Where there is weariness, may His spirit restore you; and where there is longing, may His joy be your unwavering strength.`,
      `As we celebrate this milestone together, our hearts are overflowing with songs born from this very heartbeat of steadfast faith. We warmly ask: <strong>have you listened to our new album, TERAMIRA?</strong> 🙏🏾`,
      `In our language, <em>Teramira</em> is a sacred, comforting cry: <em>“Persevere. Stand firm. Cling to Jesus.”</em> Whatever season you find yourself walking through right now, let this music wrap around your soul and remind you to trust, believe, and hold on to Jesus through every storm. ❤️`,
      `<strong>Voluntary Survey: How did the concert go for you? Any feedback? 💬</strong><br/>Your personal reflections, testimonies, and reviews mean so much to our ministry! We invite you to answer our quick, <strong>voluntary 1-question survey</strong> on our app. Feel free to answer however you like with as much detail as you wish.`
    ],
    customSectionHtml: albumShowcaseHtml,
    customSignOffHtml: customSignOffHtml,
    includeChoirPhoto: true,
    hostUrl
  });

  return await sendEmailWithFailover({
    to: email,
    subject,
    text,
    html,
    isResend: false,
    hostUrl
  });
}

app.post("/api/admin/send-thank-you-emails", async (req, res) => {
  try {
    const { passkey } = req.body;
    if (!isValidAdminPasskey(passkey)) {
      return res.status(401).json({ error: "Unauthorized: Invalid admin passkey" });
    }

    if (thankYouTask.isRunning) {
      return res.status(400).json({ error: "Task is already running." });
    }

    const hostUrl = `${req.protocol}://${req.get("host")}`;
    const tickets = await loadAllTickets();
    
    // Send to everyone on the verified list (all confirmed guests)
    const verifiedGuests = tickets.filter(t => Boolean(t.confirmed));
    
    if (verifiedGuests.length === 0) {
      return res.status(400).json({ error: "No guests found on the verified list." });
    }

    // Initialize task
    thankYouTask = {
      isRunning: true,
      total: verifiedGuests.length,
      sent: 0,
      failed: 0,
      completed: false,
    };

    // Send emails in background
    setTimeout(async () => {
      for (const guest of verifiedGuests) {
        try {
          if (!guest.email) {
            thankYouTask.failed++;
            continue;
          }
          await sendThankYouEmail(guest.email, guest.firstName, guest.lastName, hostUrl);
          thankYouTask.sent++;
          
          // Small staggered delay to prevent rate limits (e.g. 1000ms delay between emails)
          await new Promise(resolve => setTimeout(resolve, 250));
        } catch (e) {
          console.error(`Failed to send thank you to ${guest.email}:`, e);
          thankYouTask.failed++;
        }
      }
      thankYouTask.isRunning = false;
      thankYouTask.completed = true;
      // emails finished
    }, 0);

    return res.json({ 
      success: true, 
      message: `Started sending thank you emails to ${verifiedGuests.length} verified guests. Check status for progress.`,
      task: thankYouTask
    });

  } catch (e: any) {
    console.error("Error sending thank you emails:", e);
    return res.status(500).json({ error: e.message || "Failed to send thank you emails" });
  }
});

async function setupServer() {
  await initializeConfig();

  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Static assets for production build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
