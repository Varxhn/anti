import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DATA_DIR, ensureDataDir, readJson, writeJson } from './storage.js';

const AUTH_FILE = 'auth.json';
const SECRET_FILE = 'session-secret.key';
export const SESSION_COOKIE_NAME = 'portfolio_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

let cachedSecret = null;
const loginAttempts = new Map();

async function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (cachedSecret) return cachedSecret;

  await ensureDataDir();
  const secretPath = path.join(DATA_DIR, SECRET_FILE);
  try {
    const existing = (await fs.readFile(secretPath, 'utf8')).trim();
    if (existing.length >= 32) {
      cachedSecret = existing;
      return cachedSecret;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  cachedSecret = crypto.randomBytes(32).toString('hex');
  await fs.writeFile(secretPath, cachedSecret, { encoding: 'utf8', mode: 0o600 });
  return cachedSecret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export async function getAdminRecord() {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envEmail && envPassword) {
    return {
      email: envEmail,
      passwordHash: hashPassword(envPassword),
      source: 'env',
    };
  }

  const stored = await readJson(AUTH_FILE, null);
  if (stored?.email && stored?.passwordHash) {
    return { ...stored, source: 'file' };
  }
  return null;
}

export async function createAdminAccount({ email, password }) {
  const existing = await getAdminRecord();
  if (existing) {
    throw new Error('Admin account is already configured.');
  }
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const record = {
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  await writeJson(AUTH_FILE, record);
  return { email: record.email };
}

export async function createSessionToken(email) {
  const secret = await getSessionSecret();
  const payload = Buffer.from(
    JSON.stringify({
      email,
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export async function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const secret = await getSessionSecret();
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );
    if (!decoded?.email || !decoded?.exp || Date.now() > decoded.exp) {
      return null;
    }
    return { email: decoded.email };
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
  );
}

export function checkLoginRateLimit(ip) {
  const now = Date.now();
  const maxAttempts = 8;
  const entry = loginAttempts.get(ip);

  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= maxAttempts) {
    const retryMinutes = Math.ceil((entry.resetAt - now) / 60000);
    return {
      allowed: false,
      retryMinutes,
    };
  }
  return { allowed: true };
}

export function recordFailedLogin(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(ip) {
  loginAttempts.delete(ip);
}

export async function requireAuth(req, res, next) {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    const session = await verifySessionToken(token);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    req.admin = session;
    return next();
  } catch (err) {
    return next(err);
  }
}
