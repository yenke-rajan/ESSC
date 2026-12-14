import express from 'express';
import compression from 'compression';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { adminRouter } from './admin.mjs';
import { config } from './config.mjs';
import { locales } from './content/strings.mjs';
import { contentList, db, getContent, housekeeping, recordPageView, saveInquiry, scheduledBackup } from './db.mjs';
import { deliverNotifications } from './notifications.mjs';
import { checkFormToken, limit, sameOrigin } from './security.mjs';
import { destinationKeys, readInquiry, shortText } from './validation.mjs';
import { context, renderArticle, renderDestination, renderHome, renderProblem, renderStandard } from './views/public.mjs';
import { adminProblem } from './views/admin.mjs';
import { h, pathFor } from './views/shared.mjs';

const publicPath = filename => fileURLToPath(new URL('../public/' + filename, import.meta.url));
const botAgent = /bot\b|crawler|spider|headless|uptime|lighthouse/i;
const csp = [
  "default-src 'self'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self' data:",
  "connect-src 'self'", 'frame-src https://www.google.com https://maps.google.com',
  "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy || false);
app.use(compression());
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': csp,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
  if (config.production) res.set('Strict-Transport-Security', 'max-age=31536000');
  next();
});

app.use('/assets', express.static(publicPath('assets'), { dotfiles: 'deny', maxAge: 0 }));
app.use('/build', express.static(publicPath('build'), { dotfiles: 'deny', maxAge: 0 }));
app.use('/media', express.static(publicPath('media'), { dotfiles: 'deny', maxAge: '1h' }));
app.use('/admin', adminRouter);
app.get('/healthz', (_req, res) => {
  db.prepare('SELECT 1').get();
  res.set('Cache-Control', 'no-store').type('text/plain').send('ok');
});
app.get('/', (_req, res) => res.redirect(302, '/en'));

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(config.index ?
    'User-agent: *\nDisallow: /admin\nSitemap: ' + config.baseUrl + '/sitemap.xml\n' :
    'User-agent: *\nDisallow: /\n');
});

app.get('/sitemap.xml', (_req, res) => {
  const suffixes = [
    ...contentList('pages').map(item => item.slug === 'home' ? '' : item.slug),
    ...contentList('destinations').map(item => 'destinations/' + item.slug),
    ...contentList('articles').map(item => 'news/' + item.slug),
    ...contentList('stories').map(item => 'success-stories/' + item.slug),
  ];
  const pageUrl = (locale, path) => h(config.baseUrl + pathFor(locale, path));
  const entries = suffixes.flatMap(path => locales.map(locale => `
    <url><loc>${pageUrl(locale, path)}</loc>
      ${locales.map(lang => `<xhtml:link rel="alternate" hreflang="${lang}" href="${pageUrl(lang, path)}"/>`).join('')}
      <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl('en', path)}"/>
    </url>`));
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`);
});

function sendPublicPage(req, res, ctx, html) {
  if (req.method === 'GET' && !botAgent.test(req.get('user-agent') || '') &&
      !/prefetch/i.test(req.get('sec-purpose') || req.get('purpose') || '')) {
    recordPageView(pathFor(ctx.locale, ctx.suffix), ctx.locale);
  }
  res.send(html);
}

function publicFormPage(ctx, source, state) {
  return source === 'home' ? renderHome(ctx, state) : renderStandard(ctx, getContent('pages', 'contact'), state);
}

const publicForm = express.urlencoded({ extended: false, limit: '28kb', parameterLimit: 20 });
app.post('/:locale/inquiry', publicForm, (req, res, next) => {
  const { locale } = req.params;
  if (!locales.includes(locale)) return next();
  const fields = req.body || {};
  const source = fields.source === 'home' ? 'home' : 'contact';
  const slug = source === 'home' ? '' : 'contact';
  const ctx = context(locale, slug);
  const redirect = pathFor(locale, slug) + '?sent=1#counselling';
  res.set('Cache-Control', 'private, no-store');
  const { values, valid } = readInquiry(fields, locale);
  const retry = limit('inquiry-ip', req.ip, 8, 900);
  const fail = (status, error) => res.status(status).send(publicFormPage(ctx, source, { values, error, consent: fields.consent === 'yes' }));
  if (retry) {
    res.set('Retry-After', String(retry));
    return fail(429, 'formRate');
  }
  const nonce = checkFormToken(fields.token, locale, source);
  if (!sameOrigin(req) || !nonce) return fail(403, 'formTimeout');
  if (shortText(fields.website)) return res.redirect(303, redirect);
  if (!valid || (source === 'home' && values.kind !== 'counselling')) return fail(422, 'formError');
  saveInquiry(values, nonce);
  void deliverNotifications().catch(() => console.error('ESSC notification processing will retry.'));
  res.redirect(303, redirect);
});

app.get(/^\/(en|ne)(?:\/([a-z0-9/-]+))?\/?$/, (req, res) => {
  const locale = req.params[0];
  const suffix = (req.params[1] || '').replace(/\/$/, '');
  const ctx = context(locale, suffix);
  const [page, slug, ...extra] = suffix.split('/');
  let html;
  if (!suffix) {
    res.set('Cache-Control', 'private, no-store');
    html = renderHome(ctx, { sent: req.query.sent === '1' });
  } else if (!slug && extra.length === 0 && page !== 'home') {
    const entry = getContent('pages', page);
    const destination = shortText(req.query.destination);
    if (entry) {
      if (page === 'contact') res.set('Cache-Control', 'private, no-store');
      html = renderStandard(ctx, entry, {
        sent: req.query.sent === '1',
        values: { kind: req.query.type === 'counselling' ? 'counselling' : 'general' },
        destination: destinationKeys.has(destination) ? destination : '',
        query: shortText(req.query.q).slice(0, 100),
      });
    }
  } else if (slug && extra.length === 0) {
    if (page === 'destinations') {
      const entry = getContent('destinations', slug);
      if (entry) html = renderDestination(ctx, entry);
    } else if (page === 'news' || page === 'success-stories') {
      const isStory = page === 'success-stories';
      const entry = getContent(isStory ? 'stories' : 'articles', slug);
      if (entry) html = renderArticle(ctx, entry, isStory);
    }
  }
  if (!html) return res.status(404).send(renderProblem(ctx));
  sendPublicPage(req, res, ctx, html);
});

const localeFrom = pathname => /^\/ne(?:\/|$)/.test(pathname) ? 'ne' : 'en';

app.use((req, res) => {
  res.status(404).send(renderProblem(context(localeFrom(req.path), '')));
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status === 413 ? 413 : (error.status >= 400 && error.status < 500 ? 400 : 500);
  if (status === 500) console.error('ESSC request error:', error.code || error.name, error.stack?.split('\n')[1]?.trim());
  res.set('Cache-Control', 'no-store');
  if (req.path === '/admin' || req.path.startsWith('/admin/')) {
    return res.status(status).send(adminProblem(req.admin, 'Unable to complete the request', 'Check the submitted data and try again.'));
  }
  res.status(status).send(renderProblem(context(localeFrom(req.path), ''), false));
});

export function serve() {
  const server = app.listen(config.port, config.host, () => {
    console.log('ESSC website running at ' + config.baseUrl);
  });
  const runMaintenance = async () => {
    housekeeping();
    await scheduledBackup();
  };
  const maintain = () => runMaintenance().catch(() => console.error('ESSC scheduled database maintenance could not finish.'));
  const alert = () => deliverNotifications().catch(() => console.error('ESSC notification processing will retry.'));
  void maintain();
  void alert();
  const maintenanceTimer = setInterval(maintain, 60 * 60 * 1000).unref();
  const mailTimer = setInterval(alert, 30 * 1000).unref();
  server.on('close', () => {
    clearInterval(maintenanceTimer);
    clearInterval(mailTimer);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 5000).unref();
    });
  }
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) serve();

