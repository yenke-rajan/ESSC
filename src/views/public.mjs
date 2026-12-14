import { destinationSections, pageNav, values } from '../content/index.mjs';
import { contentList, getContent, settings } from '../db.mjs';
import { makeFormToken } from '../security.mjs';
import { strings } from '../content/strings.mjs';
import {
  bodyText, breadcrumb, button, external, flag, h, icon, imagePhoto, l, mapsEmbed, mapsHref,
  pathFor, publicPage, sectionHead, whatsappHref,
} from './shared.mjs';

export function context(locale, suffix) {
  const home = getContent('pages', 'home');
  return { locale, suffix, home, t: strings[locale], settings: settings(), destinations: contentList('destinations') };
}

const linkTo = (ctx, slug, hash = '') => pathFor(ctx.locale, slug) + hash;
const bookLink = ctx => linkTo(ctx, 'contact', '?type=counselling#counselling');
const destinationPath = (ctx, slug) => linkTo(ctx, 'destinations/' + slug);
const local = (ctx, value) => l(value, ctx.locale);

function destinationCards(ctx) {
  return `<div class="destination-grid">${ctx.destinations.map(item => `
    <a class="destination-card" data-reveal href="${destinationPath(ctx, item.slug)}">
      <div class="destination-photo">${imagePhoto(item.image, local(ctx, item.imageAlt), { extra:
    `width="1200" height="700" srcset="/media/${h(item.image)}-card.webp 630w, /media/${h(item.image)}.webp 1200w" sizes="(max-width: 680px) 46vw, (max-width: 1320px) 31vw, 390px"` })}
        <span class="destination-flag">${flag(item.flag)}</span>
      </div>
      <div class="destination-card-text">
        <h3>${h(local(ctx, item.title))}</h3>
        <p>${h(local(ctx, item.summary))}</p>
        <span class="text-link">${h(ctx.t.countryGuide)}</span>
      </div>
    </a>`).join('')}</div>`;
}

function serviceCards(ctx, items, detailed = false) {
  return `<div class="three-grid service-grid">${items.map(item => {
    const title = h(local(ctx, item.title));
    return `<article class="service-card" id="${h(item.slug)}" data-reveal>
      <span class="tile-icon">${icon(item.icon || 'graduation-cap')}</span>
      <h3>${detailed ? title : `<a href="${linkTo(ctx, 'services', '#' + item.slug)}">${title}</a>`}</h3>
      <p>${h(local(ctx, item.summary))}</p>
      ${detailed && item.body ? `<div class="service-detail">${bodyText(local(ctx, item.body))}</div>` : ''}
    </article>`;
  }).join('')}</div>`;
}

function directoryCards(ctx, entries, kind) {
  const university = kind === 'universities';
  return `<div class="three-grid directory-grid">${entries.map(item => {
    const country = ctx.destinations.find(destination => destination.slug === item.destination);
    const place = local(ctx, item.label) || local(ctx, country?.title);
    return `<article class="directory-card" data-reveal>
      <div class="directory-card-top">
        <span class="tile-icon">${icon(university ? 'landmark' : 'award')}</span>
        ${country ? `<span class="directory-flag" title="${h(local(ctx, country.title))}">${flag(country.flag)}</span>` : ''}
      </div>
      <p class="directory-place">${icon(university ? 'map-pin' : 'graduation-cap')}${h(place)}</p>
      <h3>${h(local(ctx, item.title))}</h3>
      <p>${h(local(ctx, item.summary))}</p>
      <a class="text-link" href="${h(item.url)}" ${external}>${h(university ? ctx.t.universitySite : ctx.t.scholarshipSite)}</a>
    </article>`;
  }).join('')}</div>`;
}

function editorialCards(ctx, entries, stories = false) {
  const slug = stories ? 'success-stories' : 'news';
  return `<div class="three-grid editorial-grid">${entries.map(item => `
    <article class="editorial-card" data-reveal>
      ${item.image ? `<div class="editorial-photo">${imagePhoto(item.image, '')}</div>` : ''}
      <div class="editorial-card-text">
        ${item.label && local(ctx, item.label) ? `<p class="eyebrow">${h(local(ctx, item.label))}</p>` : ''}
        <h3><a href="${linkTo(ctx, slug + '/' + item.slug)}">${h(local(ctx, item.title))}</a></h3>
        <p>${h(local(ctx, item.summary))}</p>
        <a class="text-link" href="${linkTo(ctx, slug + '/' + item.slug)}">${h(stories ? ctx.t.storyLink : ctx.t.articleLink)}</a>
      </div>
    </article>`).join('')}</div>`;
}

function quotes(ctx, items) {
  return `<div class="three-grid quote-grid">${items.map(item => `
    <figure class="quote-card" data-reveal>
      ${icon('quote')}
      <blockquote>${h(local(ctx, item.summary))}</blockquote>
      <figcaption><strong>${h(local(ctx, item.title))}</strong><span>${h(local(ctx, item.label))}</span></figcaption>
    </figure>`).join('')}</div>`;
}

function valuesPanel(ctx) {
  return `
    <section class="why-section">
      <div class="container why-grid">
        <div class="why-intro" data-reveal>
          <p class="eyebrow">${h(ctx.t.whyEyebrow)}</p>
          <h2>${h(ctx.t.whyHeading)}</h2>
          <p>${h(local(ctx, ctx.home.body))}</p>
          ${button(bookLink(ctx), ctx.t.book, { variant: 'white', glyph: 'calendar-days' })}
        </div>
        <div class="value-list">
          ${values.map(([glyph, title, text]) => `<article class="value" data-reveal>
            <span class="tile-icon">${icon(glyph)}</span>
            <div><h3>${h(local(ctx, title))}</h3><p>${h(local(ctx, text))}</p></div>
          </article>`).join('')}
        </div>
      </div>
    </section>`;
}

function cta(ctx) {
  return `<aside class="container page-cta" data-reveal>
    <div><h2>${h(ctx.t.ctaTitle)}</h2><p>${h(ctx.t.ctaText)}</p></div>
    ${button(bookLink(ctx), ctx.t.book, { glyph: 'calendar-days' })}
  </aside>`;
}

function contactMethods(ctx) {
  const { t, settings } = ctx;
  const items = [
    ['map-pin', t.office, local(ctx, settings.address), mapsHref(settings), true],
    ['phone', t.phone, settings.phone, 'tel:' + settings.phoneLink, false],
    ['mail', t.email, settings.email, 'mailto:' + settings.email, false],
    ['message-circle', t.whatsapp, settings.whatsapp, whatsappHref(settings), true],
  ];
  return `<ul class="contact-methods">${items.map(([glyph, title, value, href, outside]) => `
    <li><a href="${h(href)}"${outside ? ' ' + external : ''}>
      <span class="tile-icon">${icon(glyph)}</span><span><strong>${h(title)}</strong><span>${h(value)}</span></span>
    </a></li>`).join('')}</ul>`;
}

function inquiryForm(ctx, source, state) {
  const { t, locale } = ctx;
  const fields = state.values || {};
  const booking = source === 'home';
  const kind = fields.kind === 'counselling' ? 'counselling' : 'general';
  const token = makeFormToken(locale, source);
  const selected = (value, current) => value === current ? ' selected' : '';
  let notice = '';
  if (state.error) notice = `<p class="form-alert form-alert--error" role="alert">${h(t[state.error] || t.formError)}</p>`;
  if (state.sent) notice = `<p class="form-alert form-alert--success" role="status">${icon('circle-check')}${h(t.formSent)}</p>`;
  return `
    <div class="inquiry-panel">
      ${booking ? '' : `<h2>${h(t.contactFormTitle)}</h2><p class="form-intro">${h(t.contactFormIntro)}</p>`}
      ${notice}
      <form action="${linkTo(ctx, 'inquiry')}" method="post" class="inquiry-form" data-inquiry>
        <input type="hidden" name="token" value="${token}">
        <input type="hidden" name="source" value="${source}">
        <div class="form-trap" aria-hidden="true"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
        ${booking ? '<input type="hidden" name="kind" value="counselling">' : `
          <label class="field"><span>${h(t.enquiryType)}</span>
            <select name="kind">
              <option value="general"${selected('general', kind)}>${h(t.generalInquiry)}</option>
              <option value="counselling"${selected('counselling', kind)}>${h(t.counsellingInquiry)}</option>
            </select>
          </label>`}
        <div class="form-row">
          <label class="field"><span>${h(t.fullName)} <span class="required" aria-hidden="true">*</span></span>
            <input name="name" placeholder="${h(t.namePlaceholder)}" autocomplete="name" value="${h(fields.name)}" required minlength="2" maxlength="100">
          </label>
          <label class="field"><span>${h(t.email)} <span class="required" aria-hidden="true">*</span></span>
            <input name="email" type="email" placeholder="${h(t.emailPlaceholder)}" autocomplete="email" value="${h(fields.email)}" required maxlength="254">
          </label>
        </div>
        <div class="form-row">
          <label class="field"><span>${h(t.phoneOptional)}</span>
            <input name="phone" type="tel" placeholder="${h(t.phonePlaceholder)}" autocomplete="tel" value="${h(fields.phone)}" maxlength="30">
          </label>
          <label class="field"><span>${h(t.interested)}</span>
            <select name="destination">
              <option value="">${h(t.noDestination)}</option>
              ${ctx.destinations.map(item => `<option value="${h(item.slug)}"${selected(item.slug, fields.destination)}>${h(local(ctx, item.title))}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="field"><span>${h(t.message)} <span class="required" aria-hidden="true">*</span></span>
          <textarea name="message" rows="4" placeholder="${h(t.messagePlaceholder)}" required minlength="5" maxlength="2000">${h(fields.message)}</textarea>
        </label>
        <label class="check-field"><input name="consent" type="checkbox" value="yes" required${state.consent ? ' checked' : ''}>
          <span>${h(t.consentBefore)} <a href="${linkTo(ctx, 'privacy')}" target="_blank" rel="noopener">${h(local(ctx, pageNav.privacy))}</a> ${h(t.consentAfter)}</span>
        </label>
        <button class="button button--primary" type="submit">${icon(booking ? 'calendar-days' : 'mail')}<span>${h(booking ? t.send : t.sendInquiry)}</span></button>
      </form>
    </div>`;
}

function counsellingSection(ctx, state) {
  const { t } = ctx;
  return `<section class="counselling-section" id="counselling">
    <div class="container counselling-grid">
      <div class="counselling-copy" data-reveal>
        <p class="eyebrow">${h(t.formLabel)}</p>
        <h2>${h(t.formTitle)}</h2>
        <p>${h(t.formIntro)}</p>
        <div class="counselling-perks"><span>${icon('map-pin')} ${h(t.online)}</span><span>${icon('messages-square')} ${h(t.personal)}</span></div>
        ${contactMethods(ctx)}
      </div>
      ${inquiryForm(ctx, 'home', state)}
    </div>
  </section>`;
}

export function renderHome(ctx, state = {}) {
  const { t, home } = ctx;
  const about = getContent('pages', 'about');
  const [first, ...rest] = local(ctx, home.title).split(/\r?\n/);
  const services = contentList('services').slice(0, 6);
  const universities = contentList('universities').slice(0, 3);
  const stories = contentList('stories').slice(0, 3);
  const testimonials = contentList('testimonials').slice(0, 3);
  const articles = contentList('articles').slice(0, 3);
  const quickLinks = [
    [t.quickSelection, 'graduation-cap', 'services#course-selection'],
    [t.quickApplications, 'clipboard-check', 'services#admissions'],
    [t.quickVisa, 'shield-check', 'visa-guidance'],
  ];
  const alt = ctx.locale === 'en' ? 'Nepali students working together in a university library' : 'विश्वविद्यालयको पुस्तकालयमा सँगै पढिरहेका नेपाली विद्यार्थी';
  const primary = `
    <section class="hero">
      <picture class="hero-media">
        <source media="(max-width: 660px)" srcset="/media/essc-campus-small.webp">
        ${imagePhoto('essc-campus', '', { eager: true, extra: 'width="2000" height="770"' })}
      </picture>
      <div class="hero-shade"></div>
      <div class="container hero-inner">
        <div class="hero-content">
          <p class="eyebrow hero-eyebrow" data-hero>${h(t.heroLabel)}</p>
          <h1 data-hero>${h(first)}${rest.length ? `<br><span>${h(rest.join(' '))}</span>` : ''}</h1>
          <p class="hero-tagline" data-hero>${h(local(ctx, home.body))}</p>
          <p class="hero-description" data-hero>${h(local(ctx, home.summary))}</p>
          <div class="hero-actions" data-hero>
            ${button('#counselling', t.book, { glyph: 'calendar-days' })}
            ${button('#study-destinations', t.explore, { variant: 'hero-outline', glyph: 'globe' })}
          </div>
        </div>
      </div>
    </section>
    <div class="quick-section">
      <div class="container quick-grid">
        ${quickLinks.map(([title, glyph, route]) => `<a class="quick-link" href="${linkTo(ctx, route)}"><span class="quick-icon">${icon(glyph)}</span><strong>${h(title)}</strong></a>`).join('')}
      </div>
    </div>
    <section class="section section--destinations" id="study-destinations">
      <div class="container">
        ${sectionHead(t.destinationEyebrow, t.destinationHeading, t.destinationIntro,
          button(linkTo(ctx, 'destinations'), t.allGuides, { variant: 'outline' }))}
        ${destinationCards(ctx)}
      </div>
    </section>
    <section class="section section--about">
      <div class="container about-grid">
        <div class="about-visual" data-reveal>
          ${imagePhoto('essc-library', alt)}
          <div class="about-caption"><span>${icon('map-pin')}</span><strong>${h(t.location)}</strong></div>
        </div>
        <div class="about-copy" data-reveal>
          <p class="eyebrow">${h(t.aboutEyebrow)}</p><h2>${h(t.aboutHeading)}</h2>
          <p class="about-lead">${h(local(ctx, about.summary))}</p>
          <div class="prose">${bodyText(local(ctx, about.body).split(/\n\s*\n/)[0])}</div>
          ${button(linkTo(ctx, 'about'), t.learnAbout, { variant: 'outline' })}
        </div>
      </div>
    </section>
    <section class="section section--soft" id="services">
      <div class="container">
        ${sectionHead(t.servicesEyebrow, t.servicesHeading, local(ctx, getContent('pages', 'services').summary),
          button(linkTo(ctx, 'services'), t.viewServices, { variant: 'outline' }))}
        ${serviceCards(ctx, services)}
      </div>
    </section>
    <section class="section" id="universities">
      <div class="container">
        ${sectionHead(t.universitiesEyebrow, t.universitiesHeading, local(ctx, getContent('pages', 'universities').summary),
          button(linkTo(ctx, 'universities'), t.viewUniversities, { variant: 'outline' }))}
        ${directoryCards(ctx, universities, 'universities')}
      </div>
    </section>
    ${valuesPanel(ctx)}
    <section class="section section--soft" id="student-stories">
      <div class="container">
        ${sectionHead(t.storiesEyebrow, t.storiesHeading, '', button(linkTo(ctx, 'success-stories'), t.viewStories, { variant: 'outline' }))}
        ${stories.length ? editorialCards(ctx, stories, true) : `
          <div class="student-note" data-reveal><span class="tile-icon">${icon('book-heart')}</span><p>${h(t.storiesEmpty)}</p>
            <a class="text-link" href="#counselling">${h(t.booking)}</a></div>`}
        <div class="testimonials-home" id="student-testimonials">
          ${sectionHead('', t.testimonialHeading, '', button(linkTo(ctx, 'testimonials'), t.viewTestimonials, { variant: 'outline' }))}
          ${testimonials.length ? quotes(ctx, testimonials) : `
            <div class="student-note" data-reveal><span class="tile-icon">${icon('quote')}</span><p>${h(t.testimonialEmpty)}</p></div>`}
        </div>
      </div>
    </section>
    <section class="section" id="latest-news">
      <div class="container">
        ${sectionHead(t.newsEyebrow, t.newsHeading, local(ctx, getContent('pages', 'news').summary),
          button(linkTo(ctx, 'news'), t.viewNews, { variant: 'outline' }))}
        ${editorialCards(ctx, articles)}
      </div>
    </section>
    ${counsellingSection(ctx, state)}`;
  return publicPage(ctx, { title: local(ctx, home.title), description: local(ctx, home.summary), content: primary });
}

function pageHero(ctx, page, layers = [], options = {}) {
  const title = local(ctx, page.title);
  return `<header class="page-hero${options.photo ? ' page-hero--image' : ''}">
    ${options.photo ? `<div class="page-hero-photo">${imagePhoto(options.photo, '', { eager: true })}</div>` : ''}
    <div class="container page-hero-inner">
      ${breadcrumb(ctx, [...layers, { label: title }])}
      ${options.eyebrow ? `<p class="eyebrow">${h(options.eyebrow)}</p>` : ''}
      <h1>${h(title)}</h1><p class="page-lead">${h(local(ctx, page.summary))}</p>
      ${options.actions || ''}
    </div>
  </header>`;
}

const ownBody = new Set(['about', 'universities', 'scholarships', 'visa-guidance', 'team', 'privacy', 'terms']);

function standard(ctx, page, content, includeCta = true) {
  const intro = !ownBody.has(page.slug) && local(ctx, page.body);
  const introduction = intro ? simpleSection(`<div class="prose directory-intro">${bodyText(intro)}</div>`, 'page-introduction') : '';
  return publicPage(ctx, {
    title: local(ctx, page.title), description: local(ctx, page.summary),
    content: pageHero(ctx, page) + introduction + content + (includeCta ? cta(ctx) : ''),
  });
}

function simpleSection(content, extra = '') {
  return `<section class="section ${extra}"><div class="container">${content}</div></section>`;
}

function filterDirectory(ctx, page, filters) {
  const { t, locale } = ctx;
  const universities = page.slug === 'universities';
  const query = filters.query || '';
  const destination = filters.destination || '';
  const search = query.toLocaleLowerCase(locale);
  const items = contentList(page.slug).filter(item => {
    if (destination && item.destination !== destination) return false;
    return !search || [item.title, item.label, item.summary].some(field =>
      ['en', 'ne'].some(lang => l(field, lang).toLocaleLowerCase(lang).includes(search)));
  });
  const format = new Intl.NumberFormat(locale);
  return simpleSection(`
    <p class="directory-intro">${h(local(ctx, page.body))}</p>
    <form method="get" class="directory-filter" action="${linkTo(ctx, page.slug)}" role="search">
      <label class="field"><span>${h(universities ? t.searchUniversity : t.searchScholarship)}</span>
        <div class="search-field">${icon('search')}<input type="search" name="q" value="${h(query)}" maxlength="100" placeholder="${h(t.search)}"></div>
      </label>
      <label class="field"><span>${h(t.interested)}</span>
        <select name="destination">
          <option value="">${h(t.allCountries)}</option>
          ${ctx.destinations.map(item => `<option value="${h(item.slug)}"${item.slug === destination ? ' selected' : ''}>${h(local(ctx, item.title))}</option>`).join('')}
        </select>
      </label>
      <button class="button button--primary" type="submit">${h(t.filter)}</button>
    </form>
    <p class="result-count">${format.format(items.length)} ${h(t.results)}</p>
    ${items.length ? directoryCards(ctx, items, page.slug) : `<p class="empty-state">${h(t.noResults)}</p>`}`);
}

function renderContact(ctx, page, state) {
  const { t } = ctx;
  const content = `
    <section class="section" id="counselling">
      <div class="container contact-grid">
        <div class="contact-details" id="office">
          <p class="eyebrow">${h(t.footerContact)}</p>
          <h2>${h(t.office)}</h2>
          ${contactMethods(ctx)}
          ${button(mapsHref(ctx.settings), t.directions, { variant: 'outline', glyph: 'map-pin', outside: true })}
        </div>
        ${inquiryForm(ctx, 'contact', state)}
      </div>
    </section>
    <section class="section section--soft map-section">
      <div class="container">
        <div class="map-panel" data-map-panel>
          <div class="map-placeholder">
            <span class="map-pin">${icon('map-pin')}</span><h2>${h(t.office)}</h2><p>${h(local(ctx, ctx.settings.address))}</p>
            <button type="button" class="button button--primary map-load" data-map="${h(mapsEmbed(ctx.settings))}" data-map-title="${h(t.mapTitle)}">${h(t.showMap)}</button>
            <a class="text-link" href="${h(mapsHref(ctx.settings))}" ${external}>${h(t.directions)}</a>
          </div>
        </div>
      </div>
    </section>`;
  return standard(ctx, page, content, false);
}

function renderAbout(ctx, page) {
  const { t } = ctx;
  const imageAlt = ctx.locale === 'en' ? 'Nepali students collaborating in a library' : 'पुस्तकालयमा मिलेर पढिरहेका नेपाली विद्यार्थी';
  return standard(ctx, page, simpleSection(`
    <div class="about-grid">
      <div class="about-visual">${imagePhoto('essc-library', imageAlt)}</div>
      <div class="about-copy">
        <p class="eyebrow">${h(t.aboutEyebrow)}</p><h2>${h(t.aboutHeading)}</h2>
        <div class="prose">${bodyText(local(ctx, page.body))}</div>
        ${button(linkTo(ctx, 'team'), local(ctx, pageNav.team), { variant: 'outline' })}
      </div>
    </div>`) + valuesPanel(ctx), false);
}

function renderVisa(ctx, page) {
  return standard(ctx, page, simpleSection(`
    <div class="prose directory-intro">${bodyText(local(ctx, page.body))}</div>
    <div class="three-grid directory-grid">
      ${ctx.destinations.map(entry => `<article class="directory-card" data-reveal>
        <div class="directory-card-top"><span class="tile-icon">${icon('shield-check')}</span>${flag(entry.flag)}</div>
        <h3>${h(local(ctx, entry.title))}</h3>
        <p>${h(local(ctx, entry.sections.visa))}</p>
        <a class="text-link" href="${h(entry.visaUrl)}" ${external}>${h(ctx.t.officialVisa)}</a>
        <a class="text-link" href="${destinationPath(ctx, entry.slug)}#application">${h(ctx.t.apply)}</a>
      </article>`).join('')}
    </div>`));
}

function publishedOrEmpty(items, render, empty, action = '') {
  return items.length ? render(items) : `<div class="empty-state"><p>${h(empty)}</p>${action}</div>`;
}

export function renderStandard(ctx, page, state = {}) {
  const { t } = ctx;
  const section = content => simpleSection(content);
  switch (page.slug) {
    case 'about':
      return renderAbout(ctx, page);
    case 'destinations':
      return standard(ctx, page, section(destinationCards(ctx)));
    case 'services':
      return standard(ctx, page, section(serviceCards(ctx, contentList('services'), true)));
    case 'universities':
    case 'scholarships':
      return standard(ctx, page, filterDirectory(ctx, page, state));
    case 'visa-guidance':
      return renderVisa(ctx, page);
    case 'news':
      return standard(ctx, page, section(editorialCards(ctx, contentList('articles'))));
    case 'success-stories':
      return standard(ctx, page, section(publishedOrEmpty(contentList('stories'),
        items => editorialCards(ctx, items, true), t.storiesEmpty)));
    case 'testimonials':
      return standard(ctx, page, section(publishedOrEmpty(contentList('testimonials'), items => quotes(ctx, items), t.testimonialEmpty)));
    case 'team': {
      const profiles = contentList('team');
      return standard(ctx, page, section(`
        <div class="prose directory-intro">${bodyText(local(ctx, page.body))}</div>
        ${profiles.length ? `<div class="three-grid">${profiles.map(person => `<article class="directory-card" data-reveal>
          <span class="tile-icon">${icon('user-round')}</span><h3>${h(local(ctx, person.title))}</h3>
          <p class="directory-place">${h(local(ctx, person.label))}</p><p>${h(local(ctx, person.summary))}</p></article>`).join('')}</div>` :
    button(bookLink(ctx), t.teamContact, { glyph: 'calendar-days' })}`), profiles.length > 0);
    }
    case 'careers': {
      const jobs = contentList('jobs');
      return standard(ctx, page, section(publishedOrEmpty(jobs, items => `<div class="job-grid">${items.map(job => `
        <article class="directory-card" data-reveal><span class="tile-icon">${icon('briefcase-business')}</span>
          <h3>${h(local(ctx, job.title))}</h3><p class="directory-place">${h(local(ctx, job.label))}</p>
          <p>${h(local(ctx, job.summary))}</p><div class="prose">${bodyText(local(ctx, job.body))}</div>
          ${button(job.url || 'mailto:' + ctx.settings.email, t.careersContact, { variant: 'outline', outside: Boolean(job.url) })}
        </article>`).join('')}</div>`, t.jobsEmpty, button(linkTo(ctx, 'contact'), t.careersContact, { variant: 'outline' }))), false);
    }
    case 'privacy':
    case 'terms':
      return standard(ctx, page, section(`<article class="prose legal-copy">${bodyText(local(ctx, page.body))}</article>`), false);
    case 'contact':
      return renderContact(ctx, page, state);
    default:
      return renderHome(ctx, state);
  }
}

export function renderDestination(ctx, item) {
  const { t, locale } = ctx;
  const countryLinks = {
    education: [item.educationUrl, t.officialStudy],
    tuition: [item.tuitionUrl, t.officialCosts],
    scholarships: [item.scholarshipUrl, t.officialScholarships],
    visa: [item.visaUrl, t.officialVisa],
  };
  const otherUniversities = contentList('universities').filter(university => university.destination === item.slug);
  const page = { title: item.title, summary: item.summary };
  const facts = [['wallet', t.currency], ['languages', t.languageFact], ['graduation-cap', t.studyOptions]];
  const detail = `
    ${pageHero(ctx, page, [{ path: linkTo(ctx, 'destinations'), label: local(ctx, pageNav.destinations) }], {
    photo: item.image, actions: `<div class="country-actions"><span class="country-flag">${flag(item.flag)}</span>
      ${button(bookLink(ctx), t.book, { glyph: 'calendar-days' })}</div>`,
  })}
    <div class="fact-strip"><div class="container fact-grid">
      ${facts.map(([glyph, label], index) => `<div class="fact">
        <span class="tile-icon">${icon(glyph)}</span><div><span>${h(label)}</span><strong>${h(local(ctx, item.facts[index]))}</strong></div>
      </div>`).join('')}
    </div></div>
    <section class="section">
      <div class="container guide-layout">
        <nav class="guide-nav" aria-label="${h(t.overview)}">
          <h2>${h(t.overview)}</h2>
          ${destinationSections.map(([key, , label]) => `<a href="#${key}">${h(l(label, locale))}</a>`).join('')}
        </nav>
        <div class="guide-content">
          ${destinationSections.map(([key, glyph, label]) => `
            <section class="guide-section" id="${key}" data-reveal>
              <div class="guide-heading"><span class="tile-icon">${icon(glyph)}</span><h2>${h(local(ctx, label))}</h2></div>
              <div class="prose">${bodyText(local(ctx, item.sections[key]))}</div>
              ${countryLinks[key] ? `<a class="text-link" href="${h(countryLinks[key][0])}" ${external}>${h(countryLinks[key][1])}</a>` : ''}
              ${key === 'institutions' ? `<a class="text-link" href="${linkTo(ctx, 'universities', '?destination=' + item.slug)}">${h(t.viewAllUniversities)}</a>` : ''}
            </section>`).join('')}
        </div>
      </div>
    </section>
    ${otherUniversities.length ? simpleSection(sectionHead('', t.relatedUniversities, '') +
    directoryCards(ctx, otherUniversities, 'universities'), 'section--soft') : ''}
    ${cta(ctx)}`;
  return publicPage(ctx, { title: local(ctx, page.title), description: local(ctx, page.summary), image: item.image, content: detail });
}

export function renderArticle(ctx, entry, isStory) {
  const parent = isStory ? 'success-stories' : 'news';
  return publicPage(ctx, {
    title: local(ctx, entry.title), description: local(ctx, entry.summary), image: entry.image || 'essc-campus',
    content: pageHero(ctx, entry, [{ path: linkTo(ctx, parent), label: local(ctx, pageNav[parent]) }],
      { eyebrow: local(ctx, entry.label) }) +
      simpleSection(`<article class="prose legal-copy">
        ${entry.image ? `<div class="article-photo">${imagePhoto(entry.image, '')}</div>` : ''}
        ${bodyText(local(ctx, entry.body))}
        <a class="text-link" href="${linkTo(ctx, parent)}">${h(isStory ? ctx.t.backToStories : ctx.t.backToNews)}</a>
      </article>`) + cta(ctx),
  });
}

export function renderProblem(ctx, missing = true) {
  const title = missing ? ctx.t.notFound : ctx.t.errorTitle;
  const summary = missing ? ctx.t.notFoundText : ctx.t.errorText;
  return publicPage(ctx, {
    title, description: summary, noindex: true,
    content: simpleSection(`<div class="empty-state empty-state--page"><span class="tile-icon">${icon('compass')}</span>
      <h1>${h(title)}</h1><p>${h(summary)}</p>${button(linkTo(ctx, ''), ctx.t.backHome)}</div>`),
  });
}

