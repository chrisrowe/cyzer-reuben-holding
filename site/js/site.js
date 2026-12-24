const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
clearTimeout(window.introFallback);

/* Slideshow */
const HOLD = 7000;
const FADE = 2200;
const hero = $('.hero');
const slidesEl = $('.slides');
const bar = $('.progress i');
let slides = $$('.slide');
let current = 0;
let timer;
let busy = false;
let paused = reduced.matches;
const zooms = new Map();

// A slow drift in on one image, then out on the next.
function zoom(i) {
  if (reduced.matches) return;
  const img = $('img', slides[i]);
  zooms.get(img)?.cancel();
  const frames = [{ transform: 'scale(1.01)' }, { transform: 'scale(1.09)' }];
  const a = img.animate(i % 2 ? frames.reverse() : frames, { duration: HOLD + FADE * 2, easing: 'linear', fill: 'both' });
  zooms.set(img, a);
  if (paused) a.pause();
}

function queue() {
  clearTimeout(timer);
  if (!paused && !document.hidden) timer = setTimeout(() => go(current + 1), HOLD);
}

async function go(to) {
  if (busy || slides.length < 2) return;
  busy = true;
  clearTimeout(timer);
  const next = (to + slides.length) % slides.length;
  try { await $('img', slides[next]).decode(); } catch { /* show it anyway */ }
  slides[current].classList.replace('is-active', 'is-leaving');
  slides[next].classList.add('is-active');
  zoom(next);
  bar.style.transform = `scaleX(${(next + 1) / slides.length})`;
  const old = current;
  current = next;
  setTimeout(() => {
    slides[old].classList.remove('is-leaving');
    busy = false;
    queue();
  }, reduced.matches ? 50 : FADE);
}

function setPaused(value) {
  paused = value;
  hero.classList.toggle('is-paused', paused);
  $('.pause').setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  zooms.forEach((a) => (paused ? a.pause() : a.playState === 'paused' && a.play()));
  queue();
}

// The other images wait until the first one and the fonts are in.
function loadSlides() {
  slidesEl.append($('template', slidesEl).content.cloneNode(true));
  slides = $$('.slide');
  $('.hero__controls').hidden = false;
  setPaused(paused);
}
if (document.readyState === 'complete') loadSlides();
else window.addEventListener('load', loadSlides, { once: true });

$('.arrow--next').addEventListener('click', () => go(current + 1));
$('.arrow--prev').addEventListener('click', () => go(current - 1));
$('.pause').addEventListener('click', () => setPaused(!paused));
document.addEventListener('visibilitychange', queue);

let touchX = null;
hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
hero.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 60) go(current + (dx < 0 ? 1 : -1));
}, { passive: true });

/* Entrance: the wordmark tracks in at full size, then settles into the header. */
async function entrance() {
  if (!root.classList.contains('anim')) return;
  const logo = $('.logo');
  const cover = document.createElement('div');
  cover.className = 'cover';
  document.body.append(cover);

  const box = logo.getBoundingClientRect();
  const scale = Math.min(2, (window.innerWidth - 56) / box.width);
  const x = window.innerWidth / 2 - (box.left + box.width / 2);
  const y = window.innerHeight / 2 - (box.top + box.height / 2);
  const centred = `translate(${x}px, ${y}px) scale(${scale})`;
  const hold = logo.animate([{ transform: centred }, { transform: centred }], { duration: 1, fill: 'both' });

  const letters = $$('path', logo).map((path) => {
    const b = path.getBBox();
    const spread = (b.x + b.width / 2 - 127.6) * 0.16;
    return path.animate(
      [{ transform: `translateX(${spread}px)`, opacity: 0 }, { opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }],
      { duration: 1700, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'both' },
    ).finished;
  });

  const first = $('.slide img');
  await Promise.all([...letters, Promise.race([first.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))])]);

  const move = { duration: 1500, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'both' };
  logo.animate([{ transform: centred }, { transform: 'none' }], move).finished.then((a) => { a.cancel(); hold.cancel(); });
  cover.animate([{ opacity: 1 }, { opacity: 0 }], { ...move, duration: 1700 }).finished.then(() => cover.remove());
  zoom(0);
  setTimeout(() => root.classList.add('is-in'), 850);
}
entrance().catch(() => { root.classList.remove('anim'); $('.cover')?.remove(); });

/* Reveal on scroll */
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-seen');
  seen.unobserve(e.target);
}), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach((el) => seen.observe(el));

/* Menu */
const menu = $('.menu');
const menuButton = $('.menu-button');
$$('.menu li, .menu__details > *').forEach((el, i) => el.style.setProperty('--i', i));
function toggleMenu(open) {
  root.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', open);
  menu.inert = !open;
}
menuButton.addEventListener('click', () => toggleMenu(!root.classList.contains('menu-open')));
$('.overlay').addEventListener('click', () => toggleMenu(false));
menu.addEventListener('click', (e) => { if (e.target.closest('a[href]')) toggleMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !root.classList.contains('menu-open')) return;
  toggleMenu(false);
  menuButton.focus();
});

/* Mailing list. Front end only: nothing is sent or stored. */
$('.join').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('input', e.target);
  const status = $('.join__status');
  const ok = input.value.trim() !== '' && input.validity.valid;
  input.setAttribute('aria-invalid', !ok);
  status.textContent = ok ? 'Thank you, we’ll let you know when the site is live.' : 'Please enter a valid email address.';
  if (ok) e.target.reset(); else input.focus();
});
