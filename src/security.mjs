import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { config } from './config.mjs';
import { appSecret, db } from './db.mjs';

const derive = promisify(scrypt);
const scryptOptions = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const sessionDuration = 8 * 60 * 60;
const cookieName = config.secureCookie ? '__Host-essc-admin' : 'essc-admin';
const clock = () => Math.floor(Date.now() / 1000);
const digest = token => createHash('sha256').update(token).digest('hex');
const sign = value => createHmac('sha256', appSecret).update(value).digest('base64url');

export const isEmail = value => typeof value === 'string' && value.length <= 254 &&
  /^[A-Za-z0-9.!#$%&'*+/=?^_{}|~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(value) &&
  !value.includes('..');

export function safeHttps(value) {
  if (typeof value !== 'string' || !value || value.length > 1000) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function equal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function validPassword(password) {
  return typeof password === 'string' && password.length >= 14 && password.length <= 256;
}

export async function hashPassword(password) {
  if (!validPassword(password)) throw new Error('Use a password between 14 and 256 characters.');
  const salt = randomBytes(24).toString('hex');
  const hash = await derive(password, salt, 64, scryptOptions);
  return `scrypt:${salt}:${hash.toString('hex')}`;
}

const dummyHash = 'scrypt:' + 'a'.repeat(48) + ':' + '0'.repeat(128);

export async function verifyPassword(password, stored = dummyHash) {
  if (typeof password !== 'string' || password.length > 256) return false;
  const [, salt, expected] = stored.split(':');
  const key = await derive(password, salt, 64, scryptOptions);
  return equal(key.toString('hex'), expected);
}

const findAdmin = db.prepare("SELECT id, email, password_hash FROM admins WHERE email = ? AND role = 'admin'");
const findSession = db.prepare(`
  SELECT admins.id, admins.email, admins.role, sessions.csrf
  FROM sessions JOIN admins ON admins.id = sessions.admin_id
  WHERE sessions.token_hash = ? AND sessions.expires > ? AND admins.role = 'admin'
`);
const insertSession = db.prepare('INSERT INTO sessions (token_hash, admin_id, csrf, expires) VALUES (?, ?, ?, ?)');
const removeSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');

function sessionCookie(req) {
  const cookies = (req.get('cookie') || '').split(';').map(value => value.trim());
  const token = cookies.find(value => value.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(token || '') ? token : '';
}

const cookieOptions = { httpOnly: true, secure: config.secureCookie, sameSite: 'strict', path: '/' };

export function currentAdmin(req) {
  const token = sessionCookie(req);
  return token ? findSession.get(digest(token), clock()) : null;
}

export async function signIn(email, password, req, res) {
  const admin = isEmail(email) ? findAdmin.get(email) : null;
  const valid = await verifyPassword(password, admin?.password_hash);
  if (!admin || !valid) return false;
  const previous = sessionCookie(req);
  if (previous) removeSession.run(digest(previous));
  const token = randomBytes(32).toString('base64url');
  insertSession.run(digest(token), admin.id, randomBytes(32).toString('base64url'), clock() + sessionDuration);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionDuration * 1000 });
  return true;
}

export function signOut(req, res) {
  const token = sessionCookie(req);
  if (token) removeSession.run(digest(token));
  res.clearCookie(cookieName, cookieOptions);
}

export function changePassword(email, passwordHash) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const admin = findAdmin.get(email);
    if (!admin) throw new Error('Admin account could not be found.');
    db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(passwordHash, admin.id);
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(admin.id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export async function updateOwnPassword(email, current, next) {
  const admin = findAdmin.get(email);
  if (!admin || !validPassword(next) || !await verifyPassword(current, admin.password_hash)) return false;
  const nextHash = await hashPassword(next);
  db.exec('BEGIN IMMEDIATE');
  try {
    const changed = db.prepare('UPDATE admins SET password_hash = ? WHERE id = ? AND password_hash = ?')
      .run(nextHash, admin.id, admin.password_hash).changes === 1;
    if (changed) db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(admin.id);
    db.exec('COMMIT');
    return changed;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function sameOrigin(req) {
  const origin = req.get('origin');
  if (!origin || req.get('sec-fetch-site') === 'cross-site') return false;
  if (origin === config.baseUrl) return true;
  if (config.production) return false;
  try {
    const url = new URL(origin);
    return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
      url.port === String(config.port);
  } catch {
    return false;
  }
}

export function validCsrf(req) {
  return sameOrigin(req) && equal(req.body?.csrf, req.admin?.csrf);
}

const increment = db.prepare(`
  INSERT INTO rate_limits (key, hits, expires) VALUES (?, 1, ?)
  ON CONFLICT (key) DO UPDATE SET
    hits = CASE WHEN rate_limits.expires <= ? THEN 1 ELSE MIN(rate_limits.hits + 1, 20000) END,
    expires = CASE WHEN rate_limits.expires <= ? THEN excluded.expires ELSE rate_limits.expires END
  RETURNING hits, expires
`);

export function limit(bucket, subject, count, interval) {
  const time = clock();
  const state = increment.get(sign(bucket + ':' + subject), time + interval, time, time);
  return state.hits > count ? Math.max(1, state.expires - time) : 0;
}

export function makeFormToken(locale, source) {
  const token = clock() + '.' + randomBytes(16).toString('hex');
  return token + '.' + sign(['inquiry', locale, source, token].join(':'));
}

export function checkFormToken(value, locale, source) {
  if (typeof value !== 'string' || !/^\d{8,12}\.[a-f0-9]{32}\.[A-Za-z0-9_-]{43}$/.test(value)) return '';
  const [time, nonce, signature] = value.split('.');
  const age = clock() - Number(time);
  if (age < 1 || age > 4 * 60 * 60) return '';
  return equal(signature, sign(['inquiry', locale, source, time + '.' + nonce].join(':'))) ? nonce : '';
}

