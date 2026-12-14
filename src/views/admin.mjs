import { config } from '../config.mjs';
import { contentTypes, destinationSections, destinations, photoNames } from '../content/index.mjs';
import { button, h, icon, logo } from './shared.mjs';

const sections = [
  ['overview', '/admin', 'layout-dashboard', 'Overview'],
  ['inquiries', '/admin/inquiries', 'inbox', 'Inquiries'],
  ['testimonials', '/admin/testimonials', 'quote', 'Testimonials'],
  ['content', '/admin/content', 'files', 'Website content'],
  ['reports', '/admin/reports', 'chart-no-axes-column', 'Reports & analytics'],
  ['settings', '/admin/settings', 'settings', 'Website settings'],
];

const csrf = admin => `<input type="hidden" name="csrf" value="${h(admin.csrf)}">`;
const hidden = (name, value) => `<input type="hidden" name="${h(name)}" value="${h(value)}">`;
const action = (text, options = {}) => `<button type="submit" class="button button--${options.variant || 'primary'}">${options.glyph ? icon(options.glyph) : ''}${h(text)}</button>`;
const notice = (message, error = false) => message ?
  `<p class="form-alert form-alert--${error ? 'error' : 'success'}" role="${error ? 'alert' : 'status'}">${h(message)}</p>` : '';
const empty = message => `<p class="empty-state">${h(message)}</p>`;
const status = value => `<span class="status-pill status-pill--${h(value)}">${h(value)}</span>`;
const dateTime = new Intl.DateTimeFormat('en-NP', {
  timeZone: 'Asia/Kathmandu', dateStyle: 'medium', timeStyle: 'short',
});
const date = new Intl.DateTimeFormat('en-NP', { timeZone: 'Asia/Kathmandu', dateStyle: 'medium' });
const number = Intl.NumberFormat('en-NP');
const dateLabel = seconds => dateTime.format(seconds * 1000);
const destinationName = slug => destinations.find(item => item.slug === slug)?.title.en || 'Still exploring';
const contentUrl = type => type === 'testimonials' ? '/admin/testimonials' : '/admin/content?type=' + type;
const adminInput = (name, label, value = '', { type = 'text', required = false, max, min, placeholder, auto } = {}) => `
  <label class="field"><span>${h(label)}</span>
    <input type="${type}" name="${h(name)}" value="${h(value)}"${required ? ' required' : ''}${max ? ` maxlength="${max}"` : ''}${min ? ` minlength="${min}"` : ''}${placeholder ? ` placeholder="${h(placeholder)}"` : ''}${auto ? ` autocomplete="${auto}"` : ''}>
  </label>`;

function adminDocument(title, body, className = '') {
  return `<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow"><title>${h(title)} | ESSC Admin</title>
    <link rel="icon" href="/media/essc-icon.webp" type="image/webp">
    <link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/admin.css">
  </head><body class="admin-body ${className}">${body}</body></html>`;
}

function adminPage(admin, key, title, lead, main) {
  return adminDocument(title, `
    <a href="#admin-main" class="skip-link">Skip to content</a>
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <a class="brand admin-brand" href="/admin">${logo}<span>Administration</span></a>
        <nav aria-label="Admin navigation">${sections.map(([id, href, glyph, text]) => `
          <a href="${href}"${id === key ? ' class="active" aria-current="page"' : ''}>${icon(glyph)}<span>${h(text)}</span></a>`).join('')}
        </nav>
      </aside>
      <div class="admin-workspace">
        <header class="admin-topbar">
          <a href="/en" class="text-link">View website</a>
          <div class="admin-user">
            <span>${icon('user-round')}<span>${h(admin.email)}</span></span>
            <form method="post" action="/admin/logout">${csrf(admin)}${action('Sign out', { variant: 'outline' })}</form>
          </div>
        </header>
        <main class="admin-main" id="admin-main" tabindex="-1">
          <header class="admin-title"><h1>${h(title)}</h1>${lead ? `<p>${h(lead)}</p>` : ''}</header>
          ${main}
        </main>
      </div>
    </div>`);
}

export function loginPage({ email = '', error = '', next = '', changed = false } = {}) {
  return adminDocument('Sign in', `
    <main class="login-layout">
      <section class="login-box">
        <a class="brand" href="/en">${logo}</a>
        <div class="login-heading"><span class="tile-icon">${icon('lock-keyhole')}</span><h1>Admin sign-in</h1></div>
        <p>Sign in to manage the ESSC website and student inquiries.</p>
        ${notice(error, true)}${changed ? notice('Password updated. Sign in with your new password.') : ''}
        <form action="/admin/login" class="admin-form" method="post">
          ${hidden('next', next)}
          ${adminInput('email', 'Email address', email, { type: 'email', required: true, max: 254, auto: 'username' })}
          ${adminInput('password', 'Password', '', { type: 'password', required: true, max: 256, auto: 'current-password' })}
          ${action('Sign in', { glyph: 'log-in' })}
        </form>
        <a class="text-link" href="/en">Back to the ESSC website</a>
      </section>
    </main>`, 'admin-login');
}

export function adminProblem(admin, title, text) {
  return admin ? adminPage(admin, '', title, '', empty(text)) : adminDocument(title, `
    <main class="login-layout"><section class="login-box"><h1>${h(title)}</h1><p>${h(text)}</p>
    ${button('/admin/login', 'Back to sign-in', { variant: 'outline' })}</section></main>`);
}

function inquiryTable(items) {
  if (!items.length) return empty('No inquiries match this view.');
  return `<div class="table-wrap"><table class="admin-table">
    <thead><tr><th scope="col">Student</th><th scope="col">Destination</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Received (Nepal time)</th></tr></thead>
    <tbody>${items.map(item => `<tr>
      <td><a href="/admin/inquiries/${h(item.id)}">${h(item.name)}</a></td>
      <td>${h(destinationName(item.destination))}</td>
      <td>${item.kind === 'counselling' ? 'Counselling' : 'General inquiry'}</td>
      <td>${status(item.status)}</td><td>${h(dateLabel(item.received))}</td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function deliveryNote(mail) {
  const mode = config.smtp ? 'SMTP configured' : 'SMTP setup needed';
  const label = config.smtp ? (mail.retrying ? 'retrying' : 'sent') : 'draft';
  return `<section class="admin-panel notification-panel">
    <div class="admin-panel-head"><div><h2>Inquiry notifications</h2>
      <p>Inquiries are available immediately in the admin inbox. Email alerts are queued for delivery.</p></div>
      <span class="status-pill status-pill--${label}">${mode}</span></div>
    <dl class="admin-totals"><div><dt>Pending</dt><dd>${number.format(mail.pending)}</dd></div>
      <div><dt>Retrying</dt><dd>${number.format(mail.retrying)}</dd></div>
      <div><dt>Delivered</dt><dd>${number.format(mail.sent)}</dd></div></dl>
  </section>`;
}

export function overviewPage(admin, stats, latest, mail) {
  const metrics = [
    ['inbox', 'New inquiries', stats.newInquiries],
    ['messages-square', 'Total inquiries', stats.inquiries],
    ['chart-no-axes-column', 'Page views · 30 days', stats.views],
    ['files', 'Published content', stats.published],
  ];
  const main = `<div class="admin-metrics">
      ${metrics.map(([glyph, text, value]) => `<div class="admin-metric">
        <span class="tile-icon">${icon(glyph)}</span><strong>${number.format(value)}</strong><span>${h(text)}</span>
      </div>`).join('')}
    </div>
    <section class="admin-panel">
      <div class="admin-panel-head"><div><h2>Recent inquiries</h2><p>Messages from both public languages.</p></div>
        ${button('/admin/inquiries', 'Open inbox', { variant: 'outline' })}</div>
      ${inquiryTable(latest)}
    </section>${deliveryNote(mail)}`;
  return adminPage(admin, 'overview', 'Dashboard overview', 'Manage the public site and respond to study enquiries.', main);
}

function pagination(page, pages, href) {
  if (pages <= 1) return '';
  const links = [page > 1 ? button(href(page - 1), 'Previous', { variant: 'outline' }) : '',
    `<span>Page ${page} of ${pages}</span>`,
    page < pages ? button(href(page + 1), 'Next', { variant: 'outline' }) : ''];
  return `<nav class="pagination" aria-label="Pages">${links.join('')}</nav>`;
}

export function inquiriesPage(admin, rows, filter, page, pages, deleted) {
  const link = p => '/admin/inquiries?status=' + filter + '&page=' + p;
  return adminPage(admin, 'inquiries', 'Inquiries', 'Read counselling requests and general questions from the public forms.', `
    ${notice(deleted ? 'Inquiry deleted.' : '')}
    <div class="admin-filters" aria-label="Filter inquiries">
      ${[['all', 'All'], ['new', 'New'], ['read', 'Read'], ['resolved', 'Resolved']].map(([value, name]) => `
        <a href="/admin/inquiries?status=${value}"${value === filter ? ' class="selected" aria-current="page"' : ''}>${name}</a>`).join('')}
    </div>
    <section class="admin-panel">${inquiryTable(rows)}${pagination(page, pages, link)}</section>`);
}

export function inquiryPage(admin, inquiry, saved) {
  const id = '/admin/inquiries/' + inquiry.id;
  const fields = [
    ['Email', `<a href="mailto:${h(inquiry.email)}">${h(inquiry.email)}</a>`],
    ['Phone / WhatsApp', inquiry.phone ? `<a href="tel:${h(inquiry.phone.replace(/[^\d+]/g, ''))}">${h(inquiry.phone)}</a>` : '—'],
    ['Preferred destination', h(destinationName(inquiry.destination))],
    ['Form language', inquiry.locale === 'ne' ? 'Nepali' : 'English'],
    ['Received', h(dateLabel(inquiry.received)) + ' NPT'],
    ['Email alert', inquiry.sent_at ? 'Delivered · ' + h(dateLabel(inquiry.sent_at)) : inquiry.attempts ? 'Queued to retry' : 'Queued'],
  ];
  return adminPage(admin, 'inquiries', inquiry.name, inquiry.kind === 'counselling' ? 'Free counselling request' : 'General inquiry', `
    <a class="text-link admin-back" href="/admin/inquiries">Back to inquiries</a>
    ${notice(saved ? 'Inquiry status updated.' : '')}
    <section class="admin-panel">
      <dl class="admin-details">${fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <h2>Message</h2><p class="inquiry-message">${h(inquiry.message)}</p>
      <form action="${h(id)}" method="post" class="inline-form">
        ${csrf(admin)}
        <label class="field"><span>Status</span><select name="status">
          ${['new', 'read', 'resolved'].map(value => `<option value="${value}"${value === inquiry.status ? ' selected' : ''}>${value[0].toUpperCase() + value.slice(1)}</option>`).join('')}
        </select></label>${action('Save status')}
      </form>
      <details class="danger-box"><summary>Delete this inquiry</summary>
        <form action="${h(id)}/delete" method="post" class="admin-form">
          ${csrf(admin)}
          <label class="check-field"><input name="confirm" type="checkbox" value="yes" required> I want to permanently remove this inquiry from the inbox.</label>
          ${action('Delete inquiry', { variant: 'danger', glyph: 'trash-2' })}
        </form>
      </details>
    </section>`);
}

export function contentPage(admin, type, entries, saved, deleted) {
  const fixed = type === 'pages' || type === 'destinations';
  const testimonials = type === 'testimonials';
  const title = testimonials ? 'Testimonials' : 'Website content';
  const params = 'type=' + type;
  const editLink = item => '/admin/editor?' + params + '&slug=' + item.slug;
  return adminPage(admin, testimonials ? 'testimonials' : 'content', title, testimonials ?
    'Add, edit and publish testimonials shared with permission.' :
    'Edit the public site in English and Nepali. Publish entries when both languages are ready.', `
    ${notice(saved ? 'Your changes were saved.' : deleted ? 'The entry was deleted.' : '')}
    ${testimonials ? '' : `<nav class="admin-filters" aria-label="Content types">
      ${Object.entries(contentTypes).filter(([key]) => key !== 'testimonials').map(([key, name]) => `
        <a href="${contentUrl(key)}"${key === type ? ' class="selected" aria-current="page"' : ''}>${h(name)}</a>`).join('')}</nav>`}
    <section class="admin-panel">
      <div class="admin-panel-head"><h2>${h(contentTypes[type])}</h2>
        ${fixed ? '' : button('/admin/editor?' + params, testimonials ? 'Add testimonial' : 'Add entry', { glyph: 'plus' })}</div>
      ${entries.length ? `<div class="table-wrap"><table class="admin-table">
        <thead><tr><th scope="col">English title</th><th scope="col">Nepali title</th><th scope="col">Status</th><th scope="col">Order</th><th scope="col">Last updated</th></tr></thead>
        <tbody>${entries.map(item => `<tr>
          <td><a href="${h(editLink(item))}">${h(item.title.en.replace(/\n/g, ' '))}</a></td>
          <td lang="ne">${h(item.title.ne.replace(/\n/g, ' '))}</td>
          <td>${status(item.status)}</td><td>${h(item.position)}</td><td>${h(date.format(item.updated * 1000))}</td>
        </tr>`).join('')}</tbody></table></div>` : empty('No entries yet. Use the button above to add the first one.')}
    </section>`);
}

function option(value, label, selected) {
  return `<option value="${h(value)}"${value === selected ? ' selected' : ''}>${h(label)}</option>`;
}

function entryDefaults(entry) {
  const form = {};
  if (!entry) return form;
  for (const [key, value] of Object.entries(entry)) {
    if (typeof value === 'object' && value && 'en' in value) {
      form[key + '_en'] = value.en;
      form[key + '_ne'] = value.ne;
    } else if (typeof value === 'string' || typeof value === 'number') {
      form[key] = value;
    }
  }
  if (entry.facts) entry.facts.forEach((fact, i) => {
    form['fact' + i + '_en'] = fact.en;
    form['fact' + i + '_ne'] = fact.ne;
  });
  if (entry.sections) Object.entries(entry.sections).forEach(([key, section]) => {
    form[key + '_en'] = section.en;
    form[key + '_ne'] = section.ne;
  });
  form.consent = entry.consent ? 'yes' : '';
  return form;
}

function pairInput(values, key, label, { rows, max = 140, required = false } = {}) {
  return `<fieldset class="bilingual-field"><legend>${h(label)}</legend><div class="form-row">
    ${[['en', 'English'], ['ne', 'Nepali']].map(([locale, name]) => {
      const field = key + '_' + locale;
      const attrs = `name="${field}" maxlength="${max}"${required ? ' required' : ''} lang="${locale}"`;
      return `<label class="field"><span>${name}</span>${rows
        ? `<textarea ${attrs} rows="${rows}">${h(values[field])}</textarea>`
        : `<input ${attrs} value="${h(values[field])}">`}</label>`;
    }).join('')}</div></fieldset>`;
}

export function editorPage(admin, type, entry, { fields, error = '' } = {}) {
  const fixed = type === 'pages' || type === 'destinations';
  const testimonials = type === 'testimonials';
  const values = fields || entryDefaults(entry);
  const title = entry ? 'Edit ' + entry.title.en.replace(/\n/g, ' ') : (testimonials ? 'Add testimonial' : 'Add content');
  const longer = ['pages', 'services', 'articles', 'stories', 'jobs'].includes(type);
  const summary = testimonials ? 'Testimonial quote' : (type === 'team' ? 'Biography' : 'Summary');
  const linked = ['universities', 'scholarships'].includes(type);
  const consent = testimonials || type === 'stories';
  const options = `<label class="field"><span>Status</span><select name="status">
    ${option('draft', 'Draft', values.status || 'draft')}${option('published', 'Published', values.status)}
    </select></label>`;
  const cover = ['articles', 'stories'].includes(type) ? `<label class="field"><span>Cover photo</span>
    <select name="image">${option('', 'No cover photo', values.image)}${photoNames.map(image => option(image, image, values.image)).join('')}</select></label>` : '';
  const main = `
    <a class="text-link admin-back" href="${contentUrl(type)}">Back to ${h(contentTypes[type].toLowerCase())}</a>
    ${notice(error, true)}
    <form method="post" action="/admin/editor" class="admin-panel admin-form">
      ${csrf(admin)}${hidden('type', type)}${hidden('original', entry?.slug || '')}
      <div class="form-row">
        ${entry ? `<div class="read-only-field"><strong>URL slug</strong><code>${h(entry.slug)}</code></div>` :
        adminInput('slug', 'URL slug', values.slug || '', { required: true, max: 75, placeholder: 'example-entry' })}
        <label class="field"><span>Display order</span><input type="number" min="0" max="10000" step="1" name="position" required value="${h(values.position ?? 100)}"></label>
      </div>
      ${!fixed ? options : ''}
      ${pairInput(values, 'title', testimonials || type === 'team' ? 'Full name' : 'Title',
        { rows: type === 'pages' && entry?.slug === 'home' ? 2 : 0, required: true })}
      ${pairInput(values, 'summary', summary, { rows: 3, max: testimonials ? 1600 : 650, required: true })}
      ${(!fixed && type !== 'services') ? pairInput(values, 'label', testimonials ? 'Course or destination' : 'Subtitle', { max: 150 }) : ''}
      ${longer ? pairInput(values, 'body', type === 'pages' && entry?.slug === 'home' ? 'Homepage tagline' : 'Body',
        { rows: type === 'pages' && entry?.slug === 'home' ? 2 : 7, max: 12000 }) : ''}
      ${longer && ['pages', 'articles', 'stories'].includes(type) && entry?.slug !== 'home' ?
        '<p class="field-note">Use a blank line between paragraphs. Start a section heading with <code>## </code>.</p>' : ''}
      ${linked ? `<label class="field"><span>Destination</span><select name="destination" required>
        <option value="">Select a destination</option>${destinations.map(item => option(item.slug, item.title.en, values.destination)).join('')}</select></label>` : ''}
      ${linked || type === 'jobs' ? adminInput('url', linked ? 'Official website (HTTPS)' : 'Application URL (HTTPS)', values.url, { type: 'url', max: 1000 }) : ''}
      ${cover}
      ${type === 'destinations' ? `<h2>Destination guide</h2>
        ${['Currency', 'Language of study', 'Study options'].map((name, i) => pairInput(values, 'fact' + i, name, { max: 100, required: true })).join('')}
        ${destinationSections.map(([key, , label]) => pairInput(values, key, label.en, { rows: 4, max: 2200, required: true })).join('')}
        <h2>Official references</h2>
        ${[['educationUrl', 'Education'], ['tuitionUrl', 'Tuition'], ['scholarshipUrl', 'Scholarship'], ['visaUrl', 'Visa']].map(([key, label]) =>
    adminInput(key, label + ' source (HTTPS)', values[key], { type: 'url', required: true, max: 1000 })).join('')}` : ''}
      ${consent ? `<label class="check-field"><input type="checkbox" name="consent" value="yes"${values.consent === 'yes' ? ' checked' : ''}>
        The student has agreed to publication of this entry in both languages.</label>` : ''}
      ${action('Save changes', { glyph: 'save' })}
    </form>
    ${entry && !fixed ? `<details class="admin-panel danger-box"><summary>Delete this entry</summary>
      <form action="/admin/editor/delete" method="post" class="admin-form">
        ${csrf(admin)}${hidden('type', type)}${hidden('slug', entry.slug)}
        <label class="check-field"><input name="confirm" type="checkbox" value="yes" required> I want to permanently delete this entry.</label>
        ${action('Delete entry', { variant: 'danger', glyph: 'trash-2' })}
      </form>
    </details>` : ''}`;
  return adminPage(admin, testimonials ? 'testimonials' : 'content', title, contentTypes[type], main);
}

function reportsTable(rows) {
  if (!rows.length) return empty('No page views were recorded in this period.');
  return `<div class="table-wrap"><table class="admin-table">
    <thead><tr><th scope="col">Page</th><th scope="col">Language</th><th scope="col">Page views</th></tr></thead>
    <tbody>${rows.map(row => `<tr><td><a href="${h(row.path)}">${h(row.path)}</a></td>
      <td>${row.locale === 'en' ? 'English' : 'Nepali'}</td><td>${number.format(row.views)}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

export function reportsPage(admin, days, rows, inquiries) {
  const languages = { en: 0, ne: 0 };
  const paths = new Map();
  const dates = new Map();
  for (const row of rows) {
    languages[row.locale] += row.views;
    const match = paths.get(row.path) || { ...row, views: 0 };
    match.views += row.views;
    paths.set(row.path, match);
    dates.set(row.day, (dates.get(row.day) || 0) + row.views);
  }
  const top = Array.from(paths.values()).sort((a, b) => b.views - a.views).slice(0, 12);
  const recent = Array.from(dates.entries()).slice(0, 14);
  const peak = Math.max(1, ...recent.map(([, views]) => views));
  const main = `
    <div class="admin-filter-row"><nav class="admin-filters" aria-label="Reporting period">
      ${[7, 30, 90].map(period => `<a href="/admin/reports?days=${period}"${period === days ? ' class="selected" aria-current="page"' : ''}>${period} days</a>`).join('')}
    </nav>${button('/admin/reports.csv?days=' + days, 'Download CSV', { variant: 'outline', glyph: 'download' })}</div>
    <div class="admin-metrics admin-metrics--report">
      ${[['Total page views', languages.en + languages.ne], ['English views', languages.en], ['Nepali views', languages.ne],
    ['Inquiries', inquiries.length]].map(([label, value]) => `<div class="admin-metric"><strong>${number.format(value)}</strong><span>${label}</span></div>`).join('')}
    </div>
    <section class="admin-panel"><div class="admin-panel-head"><div><h2>Recent daily views</h2><p>Up to 14 days with recorded traffic, grouped in Nepal time.</p></div></div>
      ${recent.length ? `<ul class="report-bars">${recent.map(([day, views]) => `
        <li><span>${h(day)}</span><progress aria-label="Page views for ${h(day)}" max="${peak}" value="${views}">${views}</progress><strong>${number.format(views)}</strong></li>`).join('')}</ul>` : empty('No traffic has been recorded in this period.')}
    </section>
    <section class="admin-panel"><div class="admin-panel-head"><h2>Most viewed pages</h2></div>${reportsTable(top)}</section>
    <section class="admin-panel"><div class="admin-panel-head"><h2>Inquiry destinations</h2></div>
      ${inquiries.length ? `<dl class="admin-totals destination-totals">${[...destinations.map(item => item.slug), ''].map(slug => `
        <div><dt>${h(destinationName(slug))}</dt><dd>${number.format(inquiries.filter(item => item.destination === slug).length)}</dd></div>`).join('')}</dl>` :
    empty('No inquiries were received in this period.')}
    </section>`;
  return adminPage(admin, 'reports', 'Reports & analytics', 'Review aggregate page views and inquiry activity. No visitor tracking cookies are used.', main);
}

export function settingsPage(admin, values, { saved = false, error = '', passwordError = '' } = {}) {
  const formValues = { ...values, address_en: values.address?.en || values.address_en, address_ne: values.address?.ne || values.address_ne };
  const social = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['tiktok', 'TikTok']];
  return adminPage(admin, 'settings', 'Website settings', 'Update contact channels, social profiles and access settings.', `
    ${notice(saved ? 'Website settings were saved.' : '')}${notice(error, true)}
    <form class="admin-panel admin-form" action="/admin/settings" method="post">
      ${csrf(admin)}
      <h2>Contact details</h2>
      <div class="form-row">
        ${adminInput('email', 'Public email', values.email, { type: 'email', required: true, max: 254 })}
        ${adminInput('notificationEmail', 'Inquiry notification email', values.notificationEmail, { type: 'email', required: true, max: 254 })}
      </div>
      <div class="form-row">${adminInput('phone', 'Displayed office phone', values.phone, { type: 'tel', required: true, max: 26 })}
        ${adminInput('phoneLink', 'Dialling number with country code', values.phoneLink, { type: 'tel', required: true, max: 16 })}</div>
      ${adminInput('whatsapp', 'WhatsApp with country code', values.whatsapp, { type: 'tel', required: true, max: 24 })}
      ${pairInput(formValues, 'address', 'Office address', { max: 300, rows: 2, required: true })}
      ${adminInput('mapQuery', 'Google Maps address or place', values.mapQuery, { required: true, max: 240 })}
      <h2>Social profiles</h2>
      <p class="field-note">Add the official HTTPS profiles you want shown in the public footer.</p>
      <div class="form-row">${social.map(([key, name]) => adminInput(key, name, values[key], { type: 'url', max: 1000 })).join('')}</div>
      ${action('Save settings', { glyph: 'save' })}
    </form>
    <section class="admin-panel"><h2>Database backups</h2>
      <p class="field-note">The server creates a daily snapshot and keeps backups for ${config.backupKeep} days. Store downloaded snapshots securely.</p>
      ${button('/admin/backup', 'Download database snapshot', { variant: 'outline', glyph: 'download' })}
    </section>
    <form class="admin-panel admin-form" action="/admin/password" method="post">
      ${csrf(admin)}<h2>Change your password</h2>${notice(passwordError, true)}
      ${adminInput('current', 'Current password', '', { type: 'password', required: true, max: 256, auto: 'current-password' })}
      <div class="form-row">${adminInput('password', 'New password (at least 14 characters)', '', { type: 'password', required: true, min: 14, max: 256, auto: 'new-password' })}
        ${adminInput('confirm', 'Confirm new password', '', { type: 'password', required: true, min: 14, max: 256, auto: 'new-password' })}</div>
      ${action('Update password', { glyph: 'lock-keyhole' })}
    </form>
  `);
}

