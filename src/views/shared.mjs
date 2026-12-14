import { readFileSync } from 'node:fs';
import { config } from '../config.mjs';
import { company, pageNav } from '../content/index.mjs';

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const h = value => String(value ?? '').replace(/[&<>"']/g, char => escapes[char]);
export const l = (value, locale) => typeof value === 'object' && value ? value[locale] || '' : value || '';
export const pathFor = (locale, suffix = '') => '/' + locale + (suffix ? '/' + suffix : '');

const icons = new Map();
export function icon(name) {
  if (!/^[a-z0-9-]+$/.test(name)) return '';
  if (!icons.has(name)) {
    try {
      const svg = readFileSync(new URL(`../../node_modules/lucide-static/icons/${name}.svg`, import.meta.url), 'utf8');
      icons.set(name, svg.replace('<svg', '<svg aria-hidden="true" focusable="false"').replace('class="lucide ', 'class="icon lucide '));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      icons.set(name, '');
    }
  }
  return icons.get(name);
}

export function bodyText(value) {
  return String(value || '').trim().split(/\n\s*\n/).filter(Boolean).map(block => {
    if (block.startsWith('## ')) {
      const [heading, ...text] = block.slice(3).split('\n');
      return `<section class="prose-section"><h2>${h(heading)}</h2>${text.length ? '<p>' + h(text.join('\n')) + '</p>' : ''}</section>`;
    }
    return '<p>' + h(block) + '</p>';
  }).join('');
}

export const logo = '<img class="brand-logo" src="/media/essc-logo.webp" width="480" height="226" alt="Everest Study Solution Consultancy (ESSC)">';
export const flag = code => `<img class="flag" src="/build/flags/${h(code)}.svg" width="24" height="18" alt="">`;
export const external = 'target="_blank" rel="noopener noreferrer"';
export const whatsappHref = settings => 'https://wa.me/' + settings.whatsapp.replace(/[^\d]/g, '');
export const mapsHref = settings => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(settings.mapQuery);
export const mapsEmbed = settings => 'https://www.google.com/maps?q=' + encodeURIComponent(settings.mapQuery) + '&output=embed';

export function button(href, label, { variant = 'primary', glyph = '', outside = false } = {}) {
  return `<a class="button button--${variant}" href="${h(href)}"${outside ? ' ' + external : ''}>${glyph ? icon(glyph) : ''}<span>${h(label)}</span></a>`;
}

export function sectionHead(label, title, lead, action = '') {
  return `<div class="section-head" data-reveal>
    <div>${label ? `<p class="eyebrow">${h(label)}</p>` : ''}
    <h2>${h(title)}</h2>${lead ? `<p class="section-lead">${h(lead)}</p>` : ''}</div>${action}
  </div>`;
}

export function imagePhoto(image, alt, { classes = '', eager = false, extra = '' } = {}) {
  if (!image) return '';
  return `<img class="${h(classes)}" src="/media/${h(image)}.webp" alt="${h(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} ${extra}>`;
}

export function nav(ctx) {
  const { locale, t, settings, suffix, destinations } = ctx;
  const first = suffix.split('/')[0] || 'home';
  const translatedPath = pathFor(locale === 'en' ? 'ne' : 'en', suffix);
  const translate = (className = '') => `<a class="language-link ${className}" href="${h(translatedPath)}" lang="${locale === 'en' ? 'ne' : 'en'}" aria-label="${h(t.language)}">
    ${icon('languages')}<span>${locale === 'en' ? 'नेपाली' : 'English'}</span>
  </a>`;
  const keys = ['universities', 'scholarships', 'visa-guidance', 'success-stories', 'testimonials', 'news', 'team', 'careers'];
  const navLink = key => `<a class="nav-link${first === key ? ' is-active' : ''}" href="${pathFor(locale, key === 'home' ? '' : key)}"${first === key ? ' aria-current="page"' : ''}>${h(l(pageNav[key], locale))}</a>`;
  const subLink = (href, text, prefix = '') => `<a href="${h(href)}">${prefix}<span>${h(text)}</span></a>`;
  return `
  <a class="skip-link" href="#main">${h(t.skip)}</a>
  <div class="utility">
    <div class="container utility-inner">
      <div class="utility-contact">
        <a href="tel:${h(settings.phoneLink)}">${icon('phone')} <span>${h(settings.phone)}</span></a>
        <a class="utility-email" href="mailto:${h(settings.email)}">${icon('mail')} <span>${h(settings.email)}</span></a>
      </div>
      <div class="utility-right">
        <a class="utility-location" href="${pathFor(locale, 'contact')}#office">${icon('map-pin')} <span>${h(t.location)}</span></a>
        ${translate()}
      </div>
    </div>
  </div>
  <header class="site-header">
    <div class="container navbar">
      <a class="brand" href="${pathFor(locale)}" aria-label="ESSC · ${h(l(pageNav.home, locale))}">${logo}</a>
      <button type="button" class="menu-toggle" data-menu aria-controls="public-navigation" aria-expanded="false">${icon('menu')}<span>${h(t.menu)}</span></button>
      <nav class="public-nav" id="public-navigation" aria-label="${h(t.navigation)}">
        ${navLink('home')}${navLink('about')}${navLink('services')}
        <details class="nav-group">
          <summary class="nav-link${first === 'destinations' ? ' is-active' : ''}">${h(l(pageNav.destinations, locale))} ${icon('chevron-down')}</summary>
          <div class="nav-panel destinations-panel">
            ${subLink(pathFor(locale, 'destinations'), t.allDestinations, icon('globe'))}
            ${destinations.map(item => subLink(pathFor(locale, 'destinations/' + item.slug), l(item.title, locale), flag(item.flag))).join('')}
          </div>
        </details>
        <details class="nav-group">
          <summary class="nav-link${keys.includes(first) ? ' is-active' : ''}">${h(t.resources)} ${icon('chevron-down')}</summary>
          <div class="nav-panel">
            ${keys.map(key => subLink(pathFor(locale, key), l(pageNav[key], locale))).join('')}
          </div>
        </details>
        ${navLink('contact')}
      </nav>
      <div class="nav-cta">${button(pathFor(locale, 'contact') + '?type=counselling#counselling', t.booking, { glyph: 'calendar-days' })}</div>
    </div>
  </header>`;
}

const socials = {
  facebook: ['Facebook', 'facebook'],
  instagram: ['Instagram', 'instagram'],
  linkedin: ['LinkedIn', 'linkedin'],
  youtube: ['YouTube', 'youtube'],
  tiktok: ['TikTok', 'music-2'],
};

export function footer(ctx) {
  const { locale, t, settings } = ctx;
  const local = key => pathFor(locale, key);
  const links = keys => keys.map(key => `<li><a href="${local(key)}">${h(l(pageNav[key], locale))}</a></li>`).join('');
  const socialLinks = Object.entries(socials).filter(([key]) => settings[key]).map(([key, [name, glyph]]) =>
    `<a class="social" href="${h(settings[key])}" aria-label="${name}" ${external}>${icon(glyph)}</a>`).join('');
  return `
    <footer class="site-footer" id="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <a class="brand footer-logo" href="${local('')}">${logo}</a>
          <p class="footer-company">${h(company.name)}</p>
          <p>${h(l(ctx.home.body, locale))}</p>
          ${socialLinks ? `<div class="social-list" aria-label="${h(t.follow)}">${socialLinks}</div>` : ''}
        </div>
        <div><h2>${h(t.footerExplore)}</h2><ul>${links(['about', 'services', 'team', 'success-stories', 'testimonials', 'careers'])}</ul></div>
        <div><h2>${h(t.footerSupport)}</h2><ul>${links(['destinations', 'universities', 'scholarships', 'visa-guidance', 'news'])}</ul></div>
        <div><h2>${h(t.footerContact)}</h2>
          <ul class="footer-address">
            <li>${icon('map-pin')} <a href="${h(mapsHref(settings))}" ${external}>${h(l(settings.address, locale))}</a></li>
            <li>${icon('phone')} <a href="tel:${h(settings.phoneLink)}">${h(settings.phone)}</a></li>
            <li>${icon('mail')} <a href="mailto:${h(settings.email)}">${h(settings.email)}</a></li>
            <li>${icon('message-circle')} <a href="${h(whatsappHref(settings))}" ${external}>${h(settings.whatsapp)}</a></li>
          </ul>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Kathmandu' }).format(new Date())} ESSC. ${h(t.copyright)}</span>
        <div>
          <a href="${local('privacy')}">${h(l(pageNav.privacy, locale))}</a>
          <a href="${local('terms')}">${h(l(pageNav.terms, locale))}</a>
          <a href="/admin">${h(t.adminLogin)}</a>
          <a class="footer-credit" href="https://opsagora.com/" lang="en" ${external}>Developed by OpsAgora</a>
        </div>
      </div>
    </footer>
    <a class="whatsapp-button" href="${h(whatsappHref(settings))}" aria-label="${h(t.whatsappChat)}" title="${h(t.whatsappChat)}" ${external}>
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.07 2a9.88 9.88 0 0 0-8.63 14.68L2 22l5.47-1.43A9.91 9.91 0 1 0 12.07 2Zm0 17.98a8.2 8.2 0 0 1-4.19-1.15l-.3-.17-3.24.84.87-3.15-.2-.32a8.19 8.19 0 1 1 7.06 3.95Zm4.49-6.11c-.25-.13-1.46-.72-1.68-.8-.23-.08-.39-.13-.56.12-.16.25-.64.8-.78.97-.14.17-.29.19-.54.06-.24-.12-1.05-.38-1.99-1.22a7.47 7.47 0 0 1-1.38-1.72c-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.16.04-.31-.02-.43l-.75-1.81c-.19-.48-.39-.41-.54-.42h-.48c-.16 0-.43.06-.66.31-.23.24-.86.84-.86 2.04 0 1.21.88 2.37 1 2.53.13.17 1.73 2.64 4.2 3.7.59.25 1.04.4 1.4.51.59.19 1.13.16 1.55.1.48-.08 1.47-.61 1.67-1.18.21-.57.21-1.06.15-1.16-.07-.11-.23-.18-.48-.3Z"/></svg>
    </a>`;
}

export function publicPage(ctx, { title, description, image = 'essc-campus', content, noindex = false }) {
  const { locale, suffix, settings } = ctx;
  const cleanTitle = title.replace(/\s+/g, ' ').trim();
  const homeName = locale === 'en' ? 'ESSC Study Abroad Consultancy' : 'ईएसएससी विदेश अध्ययन परामर्श';
  const docTitle = cleanTitle + ' | ' + (suffix ? 'ESSC' : homeName);
  const canonical = config.baseUrl + pathFor(locale, suffix);
  const structured = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: company.name,
    alternateName: company.shortName,
    url: config.baseUrl,
    logo: config.baseUrl + '/media/essc-logo.webp',
    email: settings.email,
    telephone: settings.phoneLink,
    address: l(settings.address, locale),
    sameAs: Object.keys(socials).map(key => settings[key]).filter(Boolean),
  }).replaceAll('<', '\\u003c');
  return `<!doctype html>
    <html lang="${locale}">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="theme-color" content="#071e43">
      <title>${h(docTitle)}</title>
      <meta name="description" content="${h(description)}">
      <meta name="robots" content="${noindex || !config.index ? 'noindex, nofollow' : 'index, follow'}">
      <link rel="canonical" href="${h(canonical)}">
      <link rel="alternate" hreflang="en" href="${h(config.baseUrl + pathFor('en', suffix))}">
      <link rel="alternate" hreflang="ne" href="${h(config.baseUrl + pathFor('ne', suffix))}">
      <link rel="alternate" hreflang="x-default" href="${h(config.baseUrl + pathFor('en', suffix))}">
      <meta property="og:type" content="website">
      <meta property="og:title" content="${h(docTitle)}">
      <meta property="og:description" content="${h(description)}">
      <meta property="og:url" content="${h(canonical)}">
      <meta property="og:image" content="${h(config.baseUrl)}/media/${h(image)}.webp">
      <meta property="og:locale" content="${locale === 'en' ? 'en_US' : 'ne_NP'}">
      <meta name="twitter:card" content="summary_large_image">
      <link rel="icon" href="/media/essc-icon.webp" type="image/webp">
      <link rel="stylesheet" href="/assets/site.css">
      <link rel="preload" as="font" href="/build/${locale === 'en' ? 'manrope' : 'noto-devanagari'}.woff2" type="font/woff2" crossorigin>
      <script type="application/ld+json">${structured}</script>
      <script src="/build/site.js" defer></script>
    </head>
    <body>
      ${nav(ctx)}
      <main id="main" tabindex="-1">${content}</main>
      ${footer(ctx)}
    </body>
    </html>`;
}

export function breadcrumb(ctx, layers) {
  const home = l(pageNav.home, ctx.locale);
  return `<nav class="breadcrumbs" aria-label="${ctx.locale === 'en' ? 'Breadcrumb' : 'पृष्ठ मार्ग'}">
    <a href="${pathFor(ctx.locale)}">${h(home)}</a>
    ${layers.map(({ path, label }) => `<span class="breadcrumb-divider" aria-hidden="true">/</span>${path ?
      `<a href="${h(path)}">${h(label)}</a>` : `<span aria-current="page">${h(label)}</span>`}`).join('')}
  </nav>`;
}

