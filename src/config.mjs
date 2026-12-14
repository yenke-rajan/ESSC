import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';

try {
  loadEnvFile();
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const env = process.env;

function integer(key, fallback, min, max) {
  const value = Number(env[key] ?? fallback);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${key} must be an integer from ${min} to ${max}.`);
  }
  return value;
}

const production = env.NODE_ENV === 'production';
const port = integer('PORT', 3000, 1, 65535);
const baseUrl = new URL(env.BASE_URL ?? `http://localhost:${port}`);
if (baseUrl.pathname !== '/' || baseUrl.search || baseUrl.hash || baseUrl.username || baseUrl.password) {
  throw new Error('BASE_URL must be the public site origin with no path or query.');
}
if (!['http:', 'https:'].includes(baseUrl.protocol) || (production && baseUrl.protocol !== 'https:')) {
  throw new Error('Production requires an HTTPS BASE_URL.');
}

const dataDir = resolve(env.DATA_DIR || 'data');

export const config = Object.freeze({
  production,
  port,
  host: env.HOST || '127.0.0.1',
  baseUrl: baseUrl.origin,
  trustProxy: integer('TRUST_PROXY_HOPS', 0, 0, 5),
  dataDir,
  dbPath: resolve(dataDir, 'essc.sqlite'),
  backupDir: resolve(dataDir, 'backups'),
  backupKeep: integer('BACKUP_RETENTION_DAYS', 14, 1, 365),
  inquiryKeep: integer('INQUIRY_RETENTION_DAYS', 365, 1, 3650),
  index: production && env.ALLOW_INDEXING === 'true',
  secureCookie: baseUrl.protocol === 'https:',
  smtp: env.SMTP_HOST && env.SMTP_FROM ? {
    host: env.SMTP_HOST,
    port: integer('SMTP_PORT', 587, 1, 65535),
    secure: env.SMTP_SECURE === 'true' || env.SMTP_PORT === '465',
    requireTLS: production && env.SMTP_SECURE !== 'true' && env.SMTP_PORT !== '465',
    ...(env.SMTP_USER && env.SMTP_PASS ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } } : {}),
    from: env.SMTP_FROM,
  } : null,
});

