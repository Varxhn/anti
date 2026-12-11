import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import {
  aboutData,
  certificationsData,
  educationData,
  experienceData,
  personalInfo,
  projectsData,
  skillCategories,
} from '../src/data/portfolioData.js';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  clearSessionCookie,
  createAdminAccount,
  createSessionToken,
  getAdminRecord,
  parseCookies,
  recordFailedLogin,
  requireAuth,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  verifyPassword,
  verifySessionToken,
} from './lib/auth.js';
import {
  getAdminEmailConfig,
  getRawEmailConfig,
  isEmailJsReady,
  isSmtpReady,
  sendViaSmtp,
  updateEmailConfig,
} from './lib/emailService.js';
import { deleteFileIfExists, readJson, writeJson } from './lib/storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });
dotenv.config({ path: path.join(ROOT_DIR, '.env.local'), override: true });

const MESSAGES_FILE = 'messages.json';
const PORTFOLIO_FILE = 'portfolio.json';

function getDefaultPortfolio() {
  return {
    personalInfo,
    aboutData,
    educationData,
    skillCategories,
    projectsData,
    certificationsData,
    experienceData,
  };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// ---------------- Auth Routes ----------------
app.get('/api/auth/session', async (req, res, next) => {
  try {
    const admin = await getAdminRecord();
    if (!admin) {
      return res.json({
        authenticated: false,
        setupRequired: true,
        user: null,
      });
    }

    const cookies = parseCookies(req.headers.cookie);
    const session = await verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    return res.json({
      authenticated: Boolean(session),
      setupRequired: false,
      user: session ? { email: session.email } : null,
    });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/auth/setup', async (req, res, next) => {
  try {
    const existing = await getAdminRecord();
    if (existing) {
      return res.status(409).json({ error: 'Admin account already exists.' });
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid admin email.' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 8 characters long.' });
    }

    const created = await createAdminAccount({ email, password });
    const token = await createSessionToken(created.email);
    setSessionCookie(res, token);
    return res.status(201).json({ ok: true, user: { email: created.email } });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      return res.status(429).json({
        error: `Too many login attempts. Try again in ${rate.retryMinutes} minute(s).`,
      });
    }

    const admin = await getAdminRecord();
    if (!admin) {
      return res.status(400).json({
        error: 'Admin account is not set up yet. Complete initial setup first.',
      });
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (email !== admin.email || !verifyPassword(password, admin.passwordHash)) {
      recordFailedLogin(ip);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    clearFailedLogins(ip);
    const token = await createSessionToken(admin.email);
    setSessionCookie(res, token);
    return res.json({ ok: true, user: { email: admin.email } });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ---------------- Public Portfolio & Contact Routes ----------------
app.get('/api/portfolio', async (_req, res, next) => {
  try {
    const stored = await readJson(PORTFOLIO_FILE, null);
    return res.json(stored || getDefaultPortfolio());
  } catch (err) {
    return next(err);
  }
});

app.post('/api/contact', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }
    if (subject.length < 3) {
      return res.status(400).json({ error: 'Subject is required.' });
    }
    if (message.length < 10) {
      return res
        .status(400)
        .json({ error: 'Message must be at least 10 characters.' });
    }

    const emailConfig = await getRawEmailConfig();
    const deliveryToken = crypto.randomBytes(16).toString('hex');
    const record = {
      id: crypto.randomUUID(),
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      deliveryProvider: emailConfig.provider,
      emailStatus: 'pending',
      errorDetail: '',
      deliveryToken,
    };

    const messages = await readJson(MESSAGES_FILE, []);

    if (emailConfig.provider === 'smtp' && isSmtpReady(emailConfig)) {
      try {
        await sendViaSmtp({ name, email, subject, message }, emailConfig);
        record.emailStatus = 'sent';
        messages.unshift(record);
        await writeJson(MESSAGES_FILE, messages);
        return res.json({
          ok: true,
          id: record.id,
          delivered: true,
          provider: 'smtp',
          recipientEmail: emailConfig.recipientEmail,
        });
      } catch (smtpErr) {
        record.emailStatus = 'failed';
        record.errorDetail = smtpErr?.message || 'SMTP send failed.';
        messages.unshift(record);
        await writeJson(MESSAGES_FILE, messages);
        return res.status(502).json({
          ok: false,
          id: record.id,
          delivered: false,
          provider: 'smtp',
          error: `Email delivery failed: ${record.errorDetail}`,
        });
      }
    }

    if (emailConfig.provider === 'emailjs' && isEmailJsReady(emailConfig)) {
      messages.unshift(record);
      await writeJson(MESSAGES_FILE, messages);
      return res.json({
        ok: true,
        id: record.id,
        delivered: false,
        provider: 'emailjs',
        deliveryToken,
        recipientEmail: emailConfig.recipientEmail,
        emailjsConfig: {
          serviceId: emailConfig.emailjs.serviceId,
          templateId: emailConfig.emailjs.templateId,
          publicKey: emailConfig.emailjs.publicKey,
        },
      });
    }

    record.emailStatus = 'not_configured';
    record.errorDetail =
      'Neither EmailJS nor Gmail SMTP is configured yet.';
    messages.unshift(record);
    await writeJson(MESSAGES_FILE, messages);
    return res.status(503).json({
      ok: false,
      id: record.id,
      delivered: false,
      provider: 'none',
      savedToInbox: true,
      error:
        'Your inquiry was saved to the Admin Inbox, but live email delivery is not configured yet. Please sign in to /admin to configure EmailJS or Gmail SMTP.',
    });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/contact/:id/delivery', async (req, res, next) => {
  try {
    const { id } = req.params;
    const deliveryToken = String(req.body?.deliveryToken || '');
    const emailStatus = req.body?.status === 'sent' ? 'sent' : 'failed';
    const errorDetail = String(req.body?.errorDetail || '');

    const messages = await readJson(MESSAGES_FILE, []);
    const index = messages.findIndex((m) => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    if (!deliveryToken || messages[index].deliveryToken !== deliveryToken) {
      return res.status(403).json({ error: 'Invalid delivery token.' });
    }

    messages[index].emailStatus = emailStatus;
    messages[index].errorDetail = errorDetail;
    delete messages[index].deliveryToken;
    await writeJson(MESSAGES_FILE, messages);

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// ---------------- Protected Admin Routes ----------------
app.get('/api/admin/messages', requireAuth, async (_req, res, next) => {
  try {
    const messages = await readJson(MESSAGES_FILE, []);
    const sanitized = messages.map(({ deliveryToken: _t, ...rest }) => rest);
    return res.json({ messages: sanitized });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/admin/messages/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const messages = await readJson(MESSAGES_FILE, []);
    const idx = messages.findIndex((m) => m.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    messages[idx].read = Boolean(req.body?.read);
    await writeJson(MESSAGES_FILE, messages);
    const { deliveryToken: _t, ...sanitized } = messages[idx];
    return res.json({ message: sanitized });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/admin/messages/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const messages = await readJson(MESSAGES_FILE, []);
    const nextMessages = messages.filter((m) => m.id !== id);
    if (nextMessages.length === messages.length) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    await writeJson(MESSAGES_FILE, nextMessages);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/admin/email-config', requireAuth, async (_req, res, next) => {
  try {
    const config = await getAdminEmailConfig();
    return res.json(config);
  } catch (err) {
    return next(err);
  }
});

app.put('/api/admin/email-config', requireAuth, async (req, res, next) => {
  try {
    const updated = await updateEmailConfig(req.body || {});
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/admin/email-test', requireAuth, async (_req, res, _next) => {
  try {
    const config = await getRawEmailConfig();
    if (config.provider === 'smtp') {
      if (!isSmtpReady(config)) {
        return res.status(400).json({
          error: 'Please fill in SMTP host, port, email, and App Password first.',
        });
      }
      await sendViaSmtp(
        {
          name: 'Admin Test',
          email: config.recipientEmail,
          subject: 'Portfolio Email Service Test (SMTP)',
          message:
            'This is a test email from your Portfolio Admin dashboard confirming Gmail SMTP delivery works.',
        },
        config
      );
      return res.json({
        ok: true,
        provider: 'smtp',
        detail: `Test email sent via SMTP to ${config.recipientEmail}.`,
      });
    }

    if (config.provider === 'emailjs') {
      if (!isEmailJsReady(config)) {
        return res.status(400).json({
          error:
            'Please fill in EmailJS Service ID, Template ID, and Public Key first.',
        });
      }
      return res.json({
        ok: true,
        provider: 'emailjs',
        emailjsConfig: {
          serviceId: config.emailjs.serviceId,
          templateId: config.emailjs.templateId,
          publicKey: config.emailjs.publicKey,
        },
        recipientEmail: config.recipientEmail,
      });
    }

    return res.status(400).json({
      error: 'Select either Gmail / SMTP or EmailJS as your active provider first.',
    });
  } catch (err) {
    return res.status(502).json({
      error: err?.message || 'Test email delivery failed.',
    });
  }
});

app.get('/api/admin/portfolio', requireAuth, async (_req, res, next) => {
  try {
    const stored = await readJson(PORTFOLIO_FILE, null);
    return res.json(stored || getDefaultPortfolio());
  } catch (err) {
    return next(err);
  }
});

app.put('/api/admin/portfolio', requireAuth, async (req, res, next) => {
  try {
    const incoming = req.body;
    if (!incoming?.personalInfo || !incoming?.aboutData) {
      return res.status(400).json({ error: 'Invalid portfolio payload.' });
    }
    const defaults = getDefaultPortfolio();
    const merged = {
      ...defaults,
      ...incoming,
    };
    await writeJson(PORTFOLIO_FILE, merged);
    return res.json(merged);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/admin/portfolio/reset', requireAuth, async (_req, res, next) => {
  try {
    await deleteFileIfExists(PORTFOLIO_FILE);
    return res.json(getDefaultPortfolio());
  } catch (err) {
    return next(err);
  }
});

// Static production serving (when running built dist/)
const DIST_DIR = path.join(ROOT_DIR, 'dist');
try {
  await fs.access(DIST_DIR);
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} catch {
  // dist/ not built yet during dev-only runs
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => {
  console.log(`Portfolio API server running on http://localhost:${PORT}`);
});
