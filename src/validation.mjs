import { contentTypes, destinationSections, destinations, photoNames } from './content/index.mjs';
import { isEmail, safeHttps } from './security.mjs';

export const destinationKeys = new Set(destinations.map(item => item.slug));
export const shortText = value => typeof value === 'string' ? value.trim() : '';
const bilingual = (form, name) => ({
  en: shortText(form[name + '_en']),
  ne: shortText(form[name + '_ne']),
});
const within = (pair, max, min = 0) => Object.values(pair).every(value => value.length >= min && value.length <= max);
const countries = new Set(['universities', 'scholarships']);
const consentTypes = new Set(['stories', 'testimonials']);
const longerTypes = new Set(['pages', 'services', 'articles', 'stories', 'jobs']);
const urlFields = ['educationUrl', 'tuitionUrl', 'scholarshipUrl', 'visaUrl'];

export function readContent(kind, form, existing) {
  const slug = existing?.slug || shortText(form.slug).toLowerCase();
  const title = bilingual(form, 'title');
  const summary = bilingual(form, 'summary');
  const locked = kind === 'pages' || kind === 'destinations';
  const status = locked || form.status === 'published' ? 'published' : 'draft';
  const position = Number(form.position);
  const entry = { ...existing, slug, title, summary };
  delete entry.status;
  delete entry.position;
  delete entry.updated;
  if (!Object.hasOwn(contentTypes, kind) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 75 ||
      !within(title, 140, 2) || !within(summary, kind === 'testimonials' ? 1600 : 650, 5) ||
      !Number.isInteger(position) || position < 0 || position > 10000) {
    return { error: 'Enter a title and summary in both languages and a valid display order.' };
  }
  if (longerTypes.has(kind)) {
    entry.body = bilingual(form, 'body');
    const min = ['articles', 'stories'].includes(kind) && status === 'published' ? 20 : 0;
    if (!within(entry.body, 12000, min)) return { error: 'Check the body text in both languages.' };
  }
  if (!locked && kind !== 'services') {
    entry.label = bilingual(form, 'label');
    if (!within(entry.label, 150)) return { error: 'Keep the subtitle under 150 characters.' };
  }
  if (countries.has(kind)) {
    entry.destination = shortText(form.destination);
    if (!destinationKeys.has(entry.destination)) return { error: 'Choose a destination.' };
  }
  if (countries.has(kind) || kind === 'jobs') {
    const requested = shortText(form.url);
    entry.url = safeHttps(requested);
    if ((requested || (countries.has(kind) && status === 'published')) && !entry.url) {
      return { error: 'Enter a valid HTTPS link.' };
    }
  }
  if (kind === 'articles' || kind === 'stories') {
    entry.image = photoNames.includes(form.image) ? form.image : '';
  }
  if (kind === 'destinations') {
    entry.sections = {};
    for (const [key] of destinationSections) {
      const section = bilingual(form, key);
      if (!within(section, 2200, 10)) return { error: 'Complete all nine sections in English and Nepali.' };
      entry.sections[key] = section;
    }
    entry.facts = [0, 1, 2].map(index => bilingual(form, 'fact' + index));
    if (entry.facts.some(value => !within(value, 100, 2))) return { error: 'Complete all three country facts in both languages.' };
    for (const key of urlFields) {
      entry[key] = safeHttps(shortText(form[key]));
      if (!entry[key]) return { error: 'Use HTTPS addresses for all four official sources.' };
    }
  }
  if (consentTypes.has(kind)) {
    entry.consent = form.consent === 'yes';
    if (status === 'published' && !entry.consent) return { error: 'Confirm permission to publish this student’s information.' };
  }
  return { entry, status, position };
}

const socialFields = {
  facebook: ['facebook.com', 'fb.com'],
  instagram: ['instagram.com'],
  linkedin: ['linkedin.com'],
  youtube: ['youtube.com', 'youtu.be'],
  tiktok: ['tiktok.com'],
};

export function readSettings(form) {
  const values = Object.fromEntries(['email', 'notificationEmail', 'phone', 'phoneLink', 'whatsapp', 'mapQuery'].map(key => [
    key, shortText(form[key]),
  ]));
  values.address = bilingual(form, 'address');
  if (!isEmail(values.email) || !isEmail(values.notificationEmail)) return { error: 'Enter valid contact and notification addresses.' };
  if (!/^\+[1-9]\d{6,14}$/.test(values.phoneLink) || !/^\+[1-9][\d ()-]{6,23}$/.test(values.whatsapp) ||
      !/^[+\d ().-]{5,26}$/.test(values.phone)) {
    return { error: 'Enter valid phone numbers. Include the + country code in the dialling and WhatsApp numbers.' };
  }
  if (!within(values.address, 300, 5) || values.mapQuery.length < 5 || values.mapQuery.length > 240) {
    return { error: 'Enter both versions of the address and the Google Maps search text.' };
  }
  for (const [key, domains] of Object.entries(socialFields)) {
    const value = shortText(form[key]);
    const url = safeHttps(value);
    if (value && (!url || !domains.some(domain => {
      const host = new URL(url).hostname;
      return host === domain || host.endsWith('.' + domain);
    }))) return { error: 'Enter an HTTPS profile URL for each social network you use.' };
    values[key] = url;
  }
  return { values };
}

const asciiDigits = value => value.replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 2406));

export function readInquiry(form, locale) {
  const fields = ['name', 'email', 'phone', 'destination', 'message', 'kind'];
  const values = Object.fromEntries(fields.map(key => [key, shortText(form[key]).slice(0, 3000)]));
  values.email = values.email.toLowerCase();
  values.phone = asciiDigits(values.phone);
  const digits = values.phone.replace(/\D/g, '');
  const phoneValid = !values.phone || (/^[+\d ().-]{7,30}$/.test(values.phone) && digits.length >= 7 && digits.length <= 15);
  values.locale = locale;
  const valid = values.name.length >= 2 && values.name.length <= 100 && isEmail(values.email) && phoneValid &&
    values.message.length >= 5 && values.message.length <= 2000 &&
    (!values.destination || destinationKeys.has(values.destination)) &&
    ['counselling', 'general'].includes(values.kind) && form.consent === 'yes';
  return { values, valid };
}

