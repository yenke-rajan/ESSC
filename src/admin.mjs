import express from 'express';
import { basename, dirname } from 'node:path';
import { contentTypes } from './content/index.mjs';
import {
  contentList, db, downloadableBackup, getContent, insertContent, notificationStats, report, settings,
  updateContent, updateSettings,
} from './db.mjs';
import { currentAdmin, limit, sameOrigin, signIn, signOut, updateOwnPassword, validCsrf } from './security.mjs';
import { readContent, readSettings, shortText } from './validation.mjs';
import {
  adminProblem, contentPage, editorPage, inquiriesPage, inquiryPage, loginPage, overviewPage, reportsPage, settingsPage,
} from './views/admin.mjs';

export const adminRouter = express.Router();
const parseForm = express.urlencoded({ extended: false, limit: '550kb', parameterLimit: 100 });
const statuses = ['new', 'read', 'resolved'];
const pageSize = 30;

function privateHeaders(res) {
  res.set({
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'same-origin',
  });
}

function nextPath(value) {
  return typeof value === 'string' && /^\/admin\/inquiries\/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(value) ? value : '/admin';
}

function message(req, res, status, title, text) {
  return res.status(status).send(adminProblem(req.admin, title, text));
}

function missing(req, res) {
  return message(req, res, 404, 'Page not found', 'Return to the admin overview and try a different page.');
}

adminRouter.use((req, res, next) => {
  privateHeaders(res);
  req.admin = currentAdmin(req);
  next();
});

adminRouter.get('/login', (req, res) => {
  const next = nextPath(req.query.next);
  if (req.admin) return res.redirect(303, next);
  res.send(loginPage({ next, changed: req.query.changed === '1' }));
});

adminRouter.post('/login', parseForm, async (req, res) => {
  const fields = req.body || {};
  const next = nextPath(fields.next);
  if (!sameOrigin(req)) {
    return res.status(403).send(loginPage({ next, error: 'This sign-in request expired. Open the sign-in page and try again.' }));
  }
  const email = shortText(fields.email).toLowerCase().slice(0, 254);
  const retry = limit('admin-login-ip', req.ip, 12, 900) ||
    limit('admin-login-account', email, 15, 900) ||
    limit('admin-login-global', 'site', 50, 60);
  if (retry) {
    res.set('Retry-After', String(retry));
    return res.status(429).send(loginPage({ email, next, error: 'Too many sign-in attempts. Wait before trying again.' }));
  }
  if (!await signIn(email, fields.password, req, res)) {
    return res.status(401).send(loginPage({ email, next, error: 'The email or password is incorrect.' }));
  }
  res.redirect(303, next);
});

adminRouter.use((req, res, next) => {
  if (!req.admin) {
    if (['GET', 'HEAD'].includes(req.method)) {
      const link = nextPath('/admin' + req.path);
      return res.redirect(303, '/admin/login' + (link === '/admin' ? '' : '?next=' + encodeURIComponent(link)));
    }
    return message(req, res, 401, 'Sign-in required', 'Sign in as an ESSC admin to continue.');
  }
  next();
});

adminRouter.use(parseForm);
adminRouter.use((req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !validCsrf(req)) {
    return message(req, res, 403, 'Request expired', 'Return to the admin page, reload it and try again.');
  }
  next();
});

adminRouter.post('/logout', (req, res) => {
  signOut(req, res);
  res.redirect(303, '/admin/login');
});

const allInquiries = db.prepare(`
  SELECT id, name, kind, status, destination, received FROM inquiries
  WHERE (? = 'all' OR status = ?) ORDER BY received DESC, id DESC LIMIT ? OFFSET ?
`);
const countInquiries = db.prepare("SELECT COUNT(*) AS total FROM inquiries WHERE (? = 'all' OR status = ?)");
const getInquiry = db.prepare(`
  SELECT inquiries.*, notification_outbox.sent_at, notification_outbox.attempts
  FROM inquiries LEFT JOIN notification_outbox ON notification_outbox.inquiry_id = inquiries.id
  WHERE inquiries.id = ?
`);
const changeStatus = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?');
const deleteInquiry = db.prepare('DELETE FROM inquiries WHERE id = ?');
const deleteContent = db.prepare('DELETE FROM content WHERE kind = ? AND slug = ?');

adminRouter.get('/', (req, res) => {
  const stats = {
    newInquiries: countInquiries.get('new', 'new').total,
    inquiries: countInquiries.get('all', 'all').total,
    views: report(30).rows.reduce((sum, row) => sum + row.views, 0),
    published: db.prepare("SELECT COUNT(*) AS total FROM content WHERE status = 'published'").get().total,
  };
  res.send(overviewPage(req.admin, stats, allInquiries.all('all', 'all', 6, 0), notificationStats()));
});

adminRouter.get('/inquiries', (req, res) => {
  const filter = statuses.includes(req.query.status) ? req.query.status : 'all';
  const total = countInquiries.get(filter, filter).total;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const requested = Number(req.query.page);
  const page = Number.isSafeInteger(requested) && requested >= 1 ? Math.min(requested, pages) : 1;
  const items = allInquiries.all(filter, filter, pageSize, (page - 1) * pageSize);
  res.send(inquiriesPage(req.admin, items, filter, page, pages, req.query.deleted === '1'));
});

adminRouter.get('/inquiries/:id', (req, res) => {
  const inquiry = getInquiry.get(req.params.id);
  if (!inquiry) return missing(req, res);
  res.send(inquiryPage(req.admin, inquiry, req.query.saved === '1'));
});

adminRouter.post('/inquiries/:id', (req, res) => {
  if (!statuses.includes(req.body.status)) return message(req, res, 422, 'Choose a status', 'Use one of the available inquiry statuses.');
  if (!changeStatus.run(req.body.status, req.params.id).changes) return missing(req, res);
  res.redirect(303, '/admin/inquiries/' + encodeURIComponent(req.params.id) + '?saved=1');
});

adminRouter.post('/inquiries/:id/delete', (req, res) => {
  if (req.body.confirm !== 'yes') return message(req, res, 422, 'Confirm deletion', 'Confirm in the inquiry form before removing it.');
  if (!deleteInquiry.run(req.params.id).changes) return missing(req, res);
  res.redirect(303, '/admin/inquiries?deleted=1');
});

const validType = value => typeof value === 'string' && Object.hasOwn(contentTypes, value);
const fixedType = type => type === 'pages' || type === 'destinations';
const cmsUrl = type => type === 'testimonials' ? '/admin/testimonials' : '/admin/content?type=' + type;
const cmsNotice = (type, key) => cmsUrl(type) + (type === 'testimonials' ? '?' : '&') + key + '=1';

adminRouter.get('/content', (req, res) => {
  const type = validType(req.query.type) ? req.query.type : 'pages';
  if (type === 'testimonials') return res.redirect(303, '/admin/testimonials');
  res.send(contentPage(req.admin, type, contentList(type, true), req.query.saved === '1', req.query.deleted === '1'));
});

adminRouter.get('/testimonials', (req, res) => {
  res.send(contentPage(req.admin, 'testimonials', contentList('testimonials', true), req.query.saved === '1', req.query.deleted === '1'));
});

adminRouter.get('/editor', (req, res) => {
  const type = req.query.type;
  const slug = shortText(req.query.slug);
  if (!validType(type)) return missing(req, res);
  const entry = slug ? getContent(type, slug, true) : null;
  if (!entry && (slug || fixedType(type))) return missing(req, res);
  res.send(editorPage(req.admin, type, entry));
});

adminRouter.post('/editor', (req, res) => {
  const type = req.body.type;
  const slug = shortText(req.body.original);
  if (!validType(type)) return missing(req, res);
  const existing = slug ? getContent(type, slug, true) : null;
  if (!existing && (slug || fixedType(type))) return missing(req, res);
  const result = readContent(type, req.body, existing);
  if (result.error) return res.status(422).send(editorPage(req.admin, type, existing, { fields: req.body, error: result.error }));
  const save = existing ? updateContent : insertContent;
  if (!save(type, result.entry, result.status, result.position)) {
    return res.status(409).send(editorPage(req.admin, type, existing, { fields: req.body, error: 'That URL slug is already in use.' }));
  }
  res.redirect(303, cmsNotice(type, 'saved'));
});

adminRouter.post('/editor/delete', (req, res) => {
  const { type, slug, confirm } = req.body;
  if (!validType(type) || fixedType(type) || typeof slug !== 'string') return missing(req, res);
  if (confirm !== 'yes') return message(req, res, 422, 'Confirm deletion', 'Confirm in the editor before removing this entry.');
  if (!deleteContent.run(type, slug).changes) return missing(req, res);
  res.redirect(303, cmsNotice(type, 'deleted'));
});

const period = value => [7, 30, 90].includes(Number(value)) ? Number(value) : 30;

adminRouter.get('/reports', (req, res) => {
  const days = period(req.query.days);
  const { rows, inquiries } = report(days);
  res.send(reportsPage(req.admin, days, rows, inquiries));
});

function csvValue(value) {
  const text = String(value);
  return '"' + (/^[=+\-@\t\r]/.test(text) && !/^\d+$/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"';
}

adminRouter.get('/reports.csv', (req, res) => {
  const days = period(req.query.days);
  const items = report(days).rows;
  const csv = ['Date,Path,Language,Page views',
    ...items.map(row => [row.day, row.path, row.locale, row.views].map(csvValue).join(',')),
  ].join('\r\n') + '\r\n';
  res.attachment('essc-analytics-' + days + 'd.csv').type('text/csv').send('\uFEFF' + csv);
});

adminRouter.get('/settings', (req, res) => {
  res.send(settingsPage(req.admin, settings(), { saved: req.query.saved === '1' }));
});

adminRouter.post('/settings', (req, res) => {
  const result = readSettings(req.body);
  if (result.error) return res.status(422).send(settingsPage(req.admin, req.body, { error: result.error }));
  updateSettings(result.values);
  res.redirect(303, '/admin/settings?saved=1');
});

adminRouter.post('/password', async (req, res) => {
  const { current, password, confirm } = req.body;
  if (limit('password-change', String(req.admin.id), 8, 900)) {
    return res.status(429).send(settingsPage(req.admin, settings(), { passwordError: 'Too many attempts. Try again later.' }));
  }
  if (password !== confirm || !await updateOwnPassword(req.admin.email, current, password)) {
    return res.status(422).send(settingsPage(req.admin, settings(), {
      passwordError: 'Check your current password and use a matching new password of at least 14 characters.',
    }));
  }
  signOut(req, res);
  res.redirect(303, '/admin/login?changed=1');
});

adminRouter.get('/backup', async (req, res, next) => {
  const retry = limit('backup-download', String(req.admin.id), 4, 300);
  if (retry) {
    res.set('Retry-After', String(retry));
    return message(req, res, 429, 'Too many download requests', 'Wait a few minutes before requesting another database snapshot.');
  }
  const { path, cleanUp } = await downloadableBackup();
  const file = 'essc-' + new Date().toISOString().slice(0, 10) + '.sqlite';
  res.download(basename(path), file, { root: dirname(path) }, error => {
    cleanUp().catch(() => console.error('Could not clean up an ESSC snapshot.'));
    if (error && !res.headersSent) next(error);
  });
});

adminRouter.use(missing);

