import { animate } from 'motion/mini';
import { inView, stagger } from 'motion';

document.documentElement.dataset.ready = 'true';

const navigation = document.querySelector('.public-nav');
const menu = document.querySelector('[data-menu]');
const groups = Array.from(document.querySelectorAll('.nav-group'));

function closeMenu() {
  if (!navigation || !menu) return;
  navigation.classList.remove('is-open');
  menu.setAttribute('aria-expanded', 'false');
}

if (menu && navigation) {
  menu.addEventListener('click', () => {
    const open = navigation.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  });
}

for (const group of groups) {
  group.addEventListener('toggle', () => {
    if (group.open) groups.filter(other => other !== group).forEach(other => { other.open = false; });
  });
}

document.addEventListener('click', event => {
  for (const group of groups) {
    if (group.open && !group.contains(event.target)) group.open = false;
  }
  if (!navigation?.contains(event.target) && !menu?.contains(event.target)) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = groups.find(group => group.open);
  if (open) {
    open.open = false;
    open.querySelector('summary')?.focus();
  } else if (navigation?.classList.contains('is-open')) {
    closeMenu();
    menu.focus();
  }
});

document.querySelector('[data-map]')?.addEventListener('click', event => {
  const trigger = event.currentTarget;
  const frame = document.createElement('iframe');
  frame.title = trigger.dataset.mapTitle;
  frame.src = trigger.dataset.map;
  frame.referrerPolicy = 'no-referrer';
  frame.allowFullscreen = true;
  const panel = trigger.closest('[data-map-panel]');
  panel.replaceChildren(frame);
  frame.focus();
});

for (const form of document.querySelectorAll('[data-inquiry]')) {
  const submit = form.querySelector('button[type=submit]');
  form.addEventListener('submit', () => {
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
  });
  window.addEventListener('pageshow', () => {
    submit.disabled = false;
    form.removeAttribute('aria-busy');
  });
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduced.matches && typeof IntersectionObserver !== 'undefined') {
  const hero = document.querySelectorAll('[data-hero]');
  if (hero.length) animate(hero, { opacity: [0.52, 1], transform: ['translateY(12px)', 'translateY(0px)'] },
    { duration: 0.5, delay: stagger(0.055), ease: [0.2, 0.7, 0.2, 1] });
  inView('[data-reveal]', node => {
    if (!reduced.matches && !node.contains(document.activeElement)) {
      animate(node, { opacity: [0.65, 1], transform: ['translateY(13px)', 'translateY(0px)'] },
        { duration: 0.4, ease: [0.2, 0.7, 0.2, 1] });
    }
  }, { amount: 0.09 });
}

