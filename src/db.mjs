import { mkdtemp, mkdir, readdir, rename, rm, rmdir, stat, unlink } from 'node:fs/promises';
import { chmodSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes, randomUUID } from 'node:crypto';
import { backup, DatabaseSync } from 'node:sqlite';
import { config } from './config.mjs';
import { company, initialContent } from './content/index.mjs';

const seconds = () => Math.floor(Date.now() / 1000);
const day = 86400;
const nepalDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' });

mkdirSync(config.dataDir, { recursive: true, mode: 0o700 });
export const db = new DatabaseSync(config.dbPath);
chmodSync(config.dbPath, 0o600);
db.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role = 'admin')
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    csrf TEXT NOT NULL,
    expires INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
  CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    hits INTEGER NOT NULL,
    expires INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS content (
    kind TEXT NOT NULL,
    slug TEXT NOT NULL,
    document TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
    position INTEGER NOT NULL DEFAULT 0,
    updated INTEGER NOT NULL,
    PRIMARY KEY (kind, slug)
  );
  CREATE INDEX IF NOT EXISTS content_order ON content(kind, status, position, slug);
  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    form_nonce TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    destination TEXT NOT NULL,
    message TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('counselling', 'general')),
    locale TEXT NOT NULL CHECK (locale IN ('en', 'ne')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'resolved')),
    received INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS inquiry_order ON inquiries(received DESC);
  CREATE TABLE IF NOT EXISTS notification_outbox (
    inquiry_id TEXT PRIMARY KEY REFERENCES inquiries(id) ON DELETE CASCADE,
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt INTEGER NOT NULL,
    sent_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS outbox_due ON notification_outbox(sent_at, next_attempt);
  CREATE TABLE IF NOT EXISTS page_views (
    day TEXT NOT NULL,
    path TEXT NOT NULL,
    locale TEXT NOT NULL,
    views INTEGER NOT NULL,
    PRIMARY KEY (day, path, locale)
  );
`);

function transaction(work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const settingGet = db.prepare('SELECT value FROM meta WHERE key = ?');
const settingInsert = db.prepare('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)');
const settingSet = db.prepare(`
  INSERT INTO meta (key, value) VALUES (?, ?)
  ON CONFLICT (key) DO UPDATE SET value = excluded.value
`);
const contentInsert = db.prepare(`
  INSERT OR IGNORE INTO content (kind, slug, document, status, position, updated) VALUES (?, ?, ?, ?, ?, ?)
`);

const defaults = {
  email: company.email,
  notificationEmail: company.email,
  phone: company.phone,
  phoneLink: company.phoneLink,
  whatsapp: company.whatsapp,
  address: company.address,
  mapQuery: company.mapQuery,
  facebook: '',
  instagram: '',
  linkedin: '',
  youtube: '',
  tiktok: '',
};

transaction(() => {
  settingInsert.run('app-secret', randomBytes(32).toString('hex'));
  settingInsert.run('settings', JSON.stringify(defaults));
  if (!settingGet.get('initial-content-v1')) {
    for (const [kind, entries] of Object.entries(initialContent)) {
      entries.forEach((entry, index) => {
        contentInsert.run(kind, entry.slug, JSON.stringify(entry), 'published', (index + 1) * 10, seconds());
      });
    }
    settingInsert.run('initial-content-v1', '1');
  }
});

export const appSecret = Buffer.from(settingGet.get('app-secret').value, 'hex');

export function settings() {
  return { ...defaults, ...JSON.parse(settingGet.get('settings').value) };
}

export function updateSettings(values) {
  settingSet.run('settings', JSON.stringify(values));
}

const selectContent = db.prepare('SELECT * FROM content WHERE kind = ? ORDER BY position, slug');
const selectPublished = db.prepare("SELECT * FROM content WHERE kind = ? AND status = 'published' ORDER BY position, slug");
const selectOne = db.prepare('SELECT * FROM content WHERE kind = ? AND slug = ?');

function unpack(row) {
  return row ? { ...JSON.parse(row.document), slug: row.slug, status: row.status, position: row.position, updated: row.updated } : null;
}

export function contentList(kind, includeDrafts = false) {
  return (includeDrafts ? selectContent : selectPublished).all(kind).map(unpack);
}

export function getContent(kind, slug, includeDrafts = false) {
  const row = selectOne.get(kind, slug);
  return row && (includeDrafts || row.status === 'published') ? unpack(row) : null;
}

export function insertContent(kind, entry, status, position) {
  return contentInsert.run(kind, entry.slug, JSON.stringify(entry), status, position, seconds()).changes === 1;
}

const contentUpdate = db.prepare(`
  UPDATE content SET document = ?, status = ?, position = ?, updated = ? WHERE kind = ? AND slug = ?
`);

export function updateContent(kind, entry, status, position) {
  return contentUpdate.run(JSON.stringify(entry), status, position, seconds(), kind, entry.slug).changes === 1;
}

const inquiryInsert = db.prepare(`
  INSERT OR IGNORE INTO inquiries (id, form_nonce, name, email, phone, destination, message, kind, locale, received)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const outboxInsert = db.prepare('INSERT INTO notification_outbox (inquiry_id, next_attempt) VALUES (?, ?)');

export function saveInquiry(inquiry, nonce) {
  const id = randomUUID();
  const now = seconds();
  transaction(() => {
    const saved = inquiryInsert.run(id, nonce, inquiry.name, inquiry.email, inquiry.phone, inquiry.destination,
      inquiry.message, inquiry.kind, inquiry.locale, now);
    if (saved.changes) outboxInsert.run(id, now);
  });
}

export function notificationStats() {
  return db.prepare(`
    SELECT
      COUNT(*) FILTER (WHERE sent_at IS NULL) AS pending,
      COUNT(*) FILTER (WHERE sent_at IS NULL AND attempts > 0) AS retrying,
      COUNT(*) FILTER (WHERE sent_at IS NOT NULL) AS sent
    FROM notification_outbox
  `).get();
}

const claimNotification = db.prepare(`
  UPDATE notification_outbox SET next_attempt = ?, attempts = attempts + 1
  WHERE inquiry_id = (
    SELECT inquiry_id FROM notification_outbox
    WHERE sent_at IS NULL AND next_attempt <= ?
    ORDER BY next_attempt, inquiry_id LIMIT 1
  )
  RETURNING inquiry_id, attempts
`);

export function claimDueNotification() {
  const now = seconds();
  return claimNotification.get(now + 300, now);
}

const finishNotification = db.prepare('UPDATE notification_outbox SET sent_at = ?, next_attempt = ? WHERE inquiry_id = ?');

export function notificationResult(id, attempts, sent) {
  const now = seconds();
  const delay = Math.min(3600, 30 * 2 ** Math.min(attempts, 7));
  finishNotification.run(sent ? now : null, sent ? now : now + delay, id);
}

const record = db.prepare(`
  INSERT INTO page_views (day, path, locale, views) VALUES (?, ?, ?, 1)
  ON CONFLICT (day, path, locale) DO UPDATE SET views = views + 1
`);

export function recordPageView(path, locale) {
  record.run(nepalDate.format(new Date()), path, locale);
}

export function report(days) {
  const start = nepalDate.format(new Date(Date.now() - (days - 1) * day * 1000));
  const rows = db.prepare(`
    SELECT day, path, locale, views FROM page_views WHERE day >= ? ORDER BY day DESC, views DESC, path
  `).all(start);
  const inquiries = db.prepare(`
    SELECT received, destination, kind FROM inquiries WHERE received >= ? ORDER BY received DESC
  `).all(Date.parse(start + 'T00:00:00+05:45') / 1000);
  return { rows, inquiries };
}

export function housekeeping() {
  const now = seconds();
  db.prepare('DELETE FROM rate_limits WHERE expires <= ?').run(now);
  db.prepare('DELETE FROM sessions WHERE expires <= ?').run(now);
  db.prepare('DELETE FROM inquiries WHERE received < ?').run(now - config.inquiryKeep * day);
  db.prepare('DELETE FROM page_views WHERE day < ?').run(nepalDate.format(new Date((now - 730 * day) * 1000)));
}

async function snapshot(path) {
  await backup(db, path);
  chmodSync(path, 0o600);
  return path;
}

export async function downloadableBackup() {
  const root = join(config.dataDir, 'downloads');
  await mkdir(root, { recursive: true, mode: 0o700 });
  const folder = await mkdtemp(join(root, 'snapshot-'));
  const path = join(folder, 'essc.sqlite');
  const cleanUp = async () => rm(path, { force: true }).then(() => rmdir(folder));
  try {
    await snapshot(path);
    return { path, cleanUp };
  } catch (error) {
    await cleanUp();
    throw error;
  }
}

export async function scheduledBackup({ force = false } = {}) {
  await mkdir(config.backupDir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const today = stamp.slice(0, 10);
  const pattern = /^essc-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z\.sqlite$/;
  const entries = (await readdir(config.backupDir)).filter(name => pattern.test(name));
  let path = entries.find(name => name.startsWith(`essc-${today}`));
  if (force || !path) {
    path = `essc-${stamp}.sqlite`;
    const partial = join(config.backupDir, path + '-' + randomUUID() + '.partial');
    try {
      await snapshot(partial);
      await rename(partial, join(config.backupDir, path));
    } catch (error) {
      await unlink(partial).catch(() => {});
      throw error;
    }
  }
  const cutoff = Date.now() - config.backupKeep * day * 1000;
  for (const name of entries) {
    const existing = join(config.backupDir, name);
    if ((await stat(existing)).mtimeMs < cutoff) await unlink(existing);
  }
  return join(config.backupDir, path);
}

