import nodemailer from 'nodemailer';
import { readJson, writeJson } from './storage.js';

const EMAIL_CONFIG_FILE = 'email-config.json';
const DEFAULT_RECIPIENT = 'varshanvs06@gmail.com';

function isConfiguredValue(val) {
  return Boolean(
    val &&
      typeof val === 'string' &&
      val.trim() &&
      !val.trim().startsWith('your_') &&
      !val.trim().includes('YOUR_')
  );
}

function getEnvDefaults() {
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  const ejsServiceId = process.env.VITE_EMAILJS_SERVICE_ID?.trim() || '';
  const ejsTemplateId = process.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || '';
  const ejsPublicKey = process.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || '';

  const hasEnvSmtp = isConfiguredValue(smtpUser) && isConfiguredValue(smtpPass);
  const hasEnvEmailJs =
    isConfiguredValue(ejsServiceId) &&
    isConfiguredValue(ejsTemplateId) &&
    isConfiguredValue(ejsPublicKey);

  let provider = 'none';
  if (hasEnvSmtp) provider = 'smtp';
  else if (hasEnvEmailJs) provider = 'emailjs';

  return {
    provider,
    recipientEmail: process.env.MAIL_TO?.trim() || DEFAULT_RECIPIENT,
    smtp: {
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 465,
      secure: smtpPort === 465,
      user: smtpUser,
      pass: smtpPass,
    },
    emailjs: {
      serviceId: isConfiguredValue(ejsServiceId) ? ejsServiceId : '',
      templateId: isConfiguredValue(ejsTemplateId) ? ejsTemplateId : '',
      publicKey: isConfiguredValue(ejsPublicKey) ? ejsPublicKey : '',
    },
  };
}

export async function getRawEmailConfig() {
  const defaults = getEnvDefaults();
  const saved = await readJson(EMAIL_CONFIG_FILE, null);
  if (!saved) return defaults;

  return {
    provider: saved.provider || defaults.provider,
    recipientEmail: saved.recipientEmail || defaults.recipientEmail,
    smtp: {
      host: saved.smtp?.host || defaults.smtp.host,
      port: Number(saved.smtp?.port || defaults.smtp.port),
      secure:
        typeof saved.smtp?.secure === 'boolean'
          ? saved.smtp.secure
          : Number(saved.smtp?.port || defaults.smtp.port) === 465,
      user: saved.smtp?.user ?? defaults.smtp.user,
      pass: saved.smtp?.pass ?? defaults.smtp.pass,
    },
    emailjs: {
      serviceId: saved.emailjs?.serviceId ?? defaults.emailjs.serviceId,
      templateId: saved.emailjs?.templateId ?? defaults.emailjs.templateId,
      publicKey: saved.emailjs?.publicKey ?? defaults.emailjs.publicKey,
    },
  };
}

export function isSmtpReady(config) {
  return Boolean(
    config?.smtp?.host &&
      config?.smtp?.port &&
      isConfiguredValue(config?.smtp?.user) &&
      isConfiguredValue(config?.smtp?.pass) &&
      isConfiguredValue(config?.recipientEmail)
  );
}

export function isEmailJsReady(config) {
  return Boolean(
    isConfiguredValue(config?.emailjs?.serviceId) &&
      isConfiguredValue(config?.emailjs?.templateId) &&
      isConfiguredValue(config?.emailjs?.publicKey)
  );
}

export async function getAdminEmailConfig() {
  const config = await getRawEmailConfig();
  return {
    provider: config.provider,
    recipientEmail: config.recipientEmail,
    smtpReady: isSmtpReady(config),
    emailjsReady: isEmailJsReady(config),
    smtp: {
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      user: config.smtp.user,
      hasPassword: isConfiguredValue(config.smtp.pass),
    },
    emailjs: {
      serviceId: config.emailjs.serviceId,
      templateId: config.emailjs.templateId,
      publicKey: config.emailjs.publicKey,
    },
  };
}

export async function updateEmailConfig(input) {
  const current = await getRawEmailConfig();
  const nextPort = Number(input.smtp?.port || current.smtp.port || 465);

  const next = {
    provider: ['none', 'smtp', 'emailjs'].includes(input.provider)
      ? input.provider
      : current.provider,
    recipientEmail: String(
      input.recipientEmail || current.recipientEmail || DEFAULT_RECIPIENT
    ).trim(),
    smtp: {
      host: String(input.smtp?.host || current.smtp.host || 'smtp.gmail.com').trim(),
      port: Number.isFinite(nextPort) ? nextPort : 465,
      secure:
        typeof input.smtp?.secure === 'boolean'
          ? input.smtp.secure
          : nextPort === 465,
      user:
        input.smtp?.user !== undefined
          ? String(input.smtp.user).trim()
          : current.smtp.user,
      // Keep existing stored password if blank/undefined on update
      pass:
        input.smtp?.pass && String(input.smtp.pass).trim()
          ? String(input.smtp.pass).trim()
          : current.smtp.pass,
    },
    emailjs: {
      serviceId:
        input.emailjs?.serviceId !== undefined
          ? String(input.emailjs.serviceId).trim()
          : current.emailjs.serviceId,
      templateId:
        input.emailjs?.templateId !== undefined
          ? String(input.emailjs.templateId).trim()
          : current.emailjs.templateId,
      publicKey:
        input.emailjs?.publicKey !== undefined
          ? String(input.emailjs.publicKey).trim()
          : current.emailjs.publicKey,
    },
    updatedAt: new Date().toISOString(),
  };

  await writeJson(EMAIL_CONFIG_FILE, next);
  return getAdminEmailConfig();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendViaSmtp({ name, email, subject, message }, configOverride) {
  const config = configOverride || (await getRawEmailConfig());
  if (!isSmtpReady(config)) {
    throw new Error('SMTP credentials are incomplete.');
  }

  const transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });

  const mailOptions = {
    from: `"Portfolio Contact" <${config.smtp.user}>`,
    to: config.recipientEmail,
    replyTo: `"${name}" <${email}>`,
    subject: `[Portfolio Contact] ${subject} — from ${name}`,
    text: [
      `You received a new message from your portfolio contact form.`,
      ``,
      `Full Name : ${name}`,
      `Email     : ${email}`,
      `Subject   : ${subject}`,
      ``,
      `Message:`,
      message,
    ].join('\n'),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0b0f19; color: #e2e8f0; border: 1px solid #1e293b; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(90deg, #2563eb, #7c3aed); padding: 20px 24px;">
          <h2 style="margin: 0; color: #ffffff; font-size: 18px;">New Portfolio Contact Inquiry</h2>
        </div>
        <div style="padding: 24px;">
          <p style="margin: 0 0 16px; color: #94a3b8; font-size: 14px;">Submitted via your CSBS Portfolio website:</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
            <tr><td style="padding: 8px 0; color: #94a3b8; width: 110px;">Full Name</td><td style="padding: 8px 0; color: #f8fafc; font-weight: 600;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding: 8px 0; color: #94a3b8;">Email</td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}" style="color: #60a5fa;">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding: 8px 0; color: #94a3b8;">Subject</td><td style="padding: 8px 0; color: #f8fafc;">${escapeHtml(subject)}</td></tr>
          </table>
          <div style="background: #111827; border: 1px solid #1f2937; border-radius: 8px; padding: 16px;">
            <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8;">Message</p>
            <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; color: #e2e8f0; font-size: 14px;">${escapeHtml(message)}</p>
          </div>
        </div>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  return { messageId: info.messageId };
}
