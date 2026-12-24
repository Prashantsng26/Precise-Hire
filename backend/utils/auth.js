import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 12;
const MAX_BCRYPT_BYTES = 72;
const DEV_FALLBACK_JWT_SECRET = 'precisehire-dev-only-jwt-secret-change-in-production';

let warnedDevSecret = false;

/**
 * Normalizes an email address for consistent storage and lookup.
 * @param {any} email
 * @returns {string}
 */
export function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

/**
 * Validates basic email format.
 * @param {any} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm || norm.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm);
}

/**
 * Validates password rules:
 * - Must be a non-empty string
 * - At least 12 characters
 * - At most 72 UTF-8 bytes (bcrypt input limit)
 *
 * @param {any} password
 * @returns {{ valid: boolean, error?: string }}
 */
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return { valid: false, error: 'Password is required' };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { valid: false, error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_BCRYPT_BYTES) {
    return { valid: false, error: `Password must not exceed ${MAX_BCRYPT_BYTES} bytes` };
  }
  return { valid: true };
}

/**
 * Hashes a password with bcryptjs after enforcing password length rules.
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  const check = validatePassword(password);
  if (!check.valid) {
    throw new Error(check.error);
  }
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Verifies a plaintext password against a stored bcrypt hash.
 * Rejects passwords over bcrypt's 72-byte limit immediately.
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, hash) {
  if (typeof password !== 'string' || typeof hash !== 'string' || !hash) {
    return false;
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_BCRYPT_BYTES) {
    return false;
  }
  return bcrypt.compare(password, hash);
}

/**
 * Returns whether self-service signup is enabled.
 * Disabled by default unless ALLOW_SIGNUP is explicitly 'true'.
 * @returns {boolean}
 */
export function isSignupAllowed() {
  return String(process.env.ALLOW_SIGNUP || '').trim().toLowerCase() === 'true';
}

/**
 * Resolves the JWT signing secret from environment variables.
 * Never falls back to a default in production.
 * @returns {string}
 */
export function getJwtSecret() {
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret.trim().length >= 32) {
    return envSecret.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set (minimum 32 characters) in production');
  }
  if (!warnedDevSecret && process.env.NODE_ENV !== 'test') {
    warnedDevSecret = true;
    console.warn('[AUTH] JWT_SECRET not set or under 32 characters; using development fallback secret. Set a 32+ character JWT_SECRET in production.');
  }
  return DEV_FALLBACK_JWT_SECRET;
}

/**
 * Parses JWT_EXPIRES_IN (e.g. "12h", "7d", "3600s", or integer seconds) into seconds.
 * Defaults to 12 hours (43200s).
 * @param {string|number} [raw]
 * @returns {number}
 */
export function parseJwtExpiresInSeconds(raw = process.env.JWT_EXPIRES_IN) {
  const defaultSeconds = 12 * 60 * 60; // 12h
  if (raw === undefined || raw === null || raw === '') return defaultSeconds;
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw);
  }
  if (typeof raw !== 'string') return defaultSeconds;
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    const n = parseInt(trimmed, 10);
    return n > 0 ? n : defaultSeconds;
  }
  const match = /^(\d+)([smhd])$/i.exec(trimmed);
  if (!match) return defaultSeconds;
  const value = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1, m: 60, h: 3600, d: 86400 };
  return value > 0 ? value * multipliers[unit] : defaultSeconds;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

/**
 * Signs an HS256 JWT.
 * @param {{ id: string, email: string, name?: string }} user
 * @param {{ secret?: string, expiresInSeconds?: number }} [options]
 * @returns {string}
 */
export function signJwt(user, options = {}) {
  const secret = options.secret || getJwtSecret();
  const ttl = options.expiresInSeconds ?? parseJwtExpiresInSeconds();
  const now = Math.floor(Date.now() / 1000);

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name || '',
    sessionVersion: Number.isInteger(user.sessionVersion) ? user.sessionVersion : 0,
    iat: now,
    exp: now + ttl
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

/**
 * Verifies an HS256 JWT and returns its decoded payload, or throws on invalid/expired tokens.
 * @param {string} token
 * @param {{ secret?: string }} [options]
 * @returns {{ sub: string, email: string, name: string, iat: number, exp: number }}
 */
export function verifyJwt(token, options = {}) {
  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('Missing token');
  }

  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed token');
  }

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlDecode(encodedHeader));
    payload = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw new Error('Invalid token encoding');
  }

  if (!header || header.alg !== 'HS256' || header.typ !== 'JWT') {
    throw new Error('Unsupported token header');
  }

  const secret = options.secret || getJwtSecret();
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(`${encodedHeader}.${encodedPayload}`).digest()
  );

  const actualBuf = Buffer.from(encodedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    throw new Error('Invalid token signature');
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= now) {
    throw new Error('Token expired');
  }

  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Invalid token subject');
  }

  return payload;
}
