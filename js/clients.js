/* Our Clients page (our-clients.html): header behaviour, filters, section motion. */
(() => {
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);
window.clReady = true;   // tells the inline failsafe in <head> that the reveal styles may stay

/* smooth scrolling, same settings as the homepage */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: .105, wheelMultiplier: 1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
/* in-page links (Back to top, skip link) */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const el = $(a.getAttribute('href')); if (!el) return;
  e.preventDefault();
  const y = el.getBoundingClientRect().top + scrollY;
  lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
});

/* header: same behaviour as the homepage (menu, service dropdown, sticky state) */
const header = $('#header'), menu = $('.menu-toggle'), nav = $('#nav'), group = $('.service-nav'), toggle = $('.service-toggle');
const setMenu = o => { header.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close navigation' : 'Open navigation'); };
const setDrop = o => { group.classList.toggle('open', o); toggle.setAttribute('aria-expanded', o); };
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
toggle.addEventListener('click', () => setDrop(!group.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) { setMenu(false); setDrop(false); } });
document.addEventListener('pointerdown', e => { if (!header.contains(e.target)) { setMenu(false); setDrop(false); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); setDrop(false); } });
const upd = () => header.classList.toggle('scrolled', scrollY > 55);
addEventListener('scroll', upd, { passive: true }); upd();

const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

/* ---------- client filters (work with or without motion) ---------- */
const grid = $('.cl-dir__grid'), items = $$('.cl-dir__item', grid), btns = $$('.cl-filter__btn'), bar = $('.cl-filter__bar'), status = $('.cl-dir__status');
const cols = () => getComputedStyle(grid).gridTemplateColumns.split(' ').length;
const markCols = () => {                                   // which visible entries start a row (no divider on their left)
  const n = cols(); items.filter(li => !li.hidden).forEach((li, i) => li.dataset.col = i % n);
};
const moveBar = btn => {
  bar.style.width = btn.offsetWidth + 'px';
  bar.style.transform = `translateX(${btn.offsetLeft}px)`;   // bar lives inside the (scrollable) filter row
};
const show = (filter, animate) => {
  const match = li => filter === 'all' || li.dataset.cat === filter;
  const apply = () => {
    items.forEach(li => li.hidden = !match(li));
    markCols();
    const vis = items.filter(li => !li.hidden);
    status.textContent = `${vis.length} client${vis.length === 1 ? '' : 's'} shown`;
    if (animate) gsap.fromTo(vis, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, stagger: .06, ease: 'power2.out', clearProps: 'opacity,transform' });
    ScrollTrigger.refresh();
  };
  if (!animate) return apply();
  gsap.to(items.filter(li => !li.hidden), { opacity: 0, y: -6, duration: .18, ease: 'power1.in', overwrite: true, onComplete: apply });
};
btns.forEach(btn => btn.addEventListener('click', () => {
  if (btn.classList.contains('is-active')) return;
  btns.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
  moveBar(btn);
  btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  show(btn.dataset.filter, !reduced);
}));
const placeBar = () => { moveBar($('.cl-filter__btn.is-active')); markCols(); };
addEventListener('resize', placeBar); document.fonts.ready.then(placeBar); placeBar();

/* everything below is motion only; with reduced motion the page is shown as written */
if (reduced) return;
const ease = 'power3.out';
const once = (trigger, start = 'top 80%') => ({ trigger, start, once: true });

/* ---------- hero ---------- */
const hero = $('.cl-hero');
if (hero) {
  const media = $('.cl-hero__media', hero), img = $('img', media);
  const intro = () => gsap.timeline({ defaults: { ease } })
    .to(media, { opacity: 1, duration: .9, ease: 'power1.out' }, 0)
    .fromTo(img, { scale: 1.05 }, { scale: 1, duration: 1.2, ease: 'power2.out', clearProps: 'transform' }, 0)
    .to($('.cl-hero__title', hero), { opacity: 1, y: 0, duration: .8 }, .2);
  (img.complete ? Promise.resolve() : img.decode().catch(() => {})).then(() => document.fonts.ready)
    .then(() => requestAnimationFrame(() => requestAnimationFrame(intro)));
}

/* ---------- introduction ---------- */
const intro = $('.cl-intro');
if (intro) gsap.timeline({ scrollTrigger: once(intro), defaults: { ease, duration: .7 } })
  .fromTo($('.cl-intro__title', intro), { opacity: 0, x: -24 }, { opacity: 1, x: 0 }, 0)
  .fromTo($('.cl-intro__div', intro), { scaleY: 0 }, { scaleY: 1, ease: 'power2.inOut' }, .1)
  .fromTo($('.cl-intro__text', intro), { opacity: 0, x: 24 }, { opacity: 1, x: 0 }, .15);

/* ---------- directory: rows reveal as they scroll in ---------- */
gsap.set(items, { opacity: 0, y: 15 });
ScrollTrigger.batch(items, {
  start: 'top 90%', once: true,
  onEnter: batch => gsap.fromTo(batch, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: .55, stagger: .08, ease: 'power2.out', clearProps: 'opacity,transform' })
});
gsap.fromTo('.cl-filter', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6, ease, scrollTrigger: once('.cl-filter', 'top 92%') });

/* ---------- relationship note ---------- */
const rel = $('.cl-rel');
if (rel) gsap.timeline({ scrollTrigger: once(rel, 'top 85%'), defaults: { ease, duration: .7 } })
  .fromTo($('.cl-rel__box', rel), { opacity: 0, y: 18 }, { opacity: 1, y: 0 }, 0)
  .fromTo($('.cl-rel__title', rel), { opacity: 0, y: 14 }, { opacity: 1, y: 0 }, .15)
  .fromTo($('.cl-rel__div', rel), { scaleY: 0 }, { scaleY: 1, ease: 'power2.inOut' }, .25)
  .fromTo($('.cl-rel__text', rel), { opacity: 0, y: 14 }, { opacity: 1, y: 0 }, .3);

/* ---------- footer: same reveal as the homepage ---------- */
const ft = $('.ft');
if (ft) {
  const cols = $$('.ft__col', ft), heads = $$('.ft__h', ft);
  gsap.set(cols, { autoAlpha: 0, y: 18 }); gsap.set(heads, { '--ftl': 0 });
  ScrollTrigger.create({ trigger: ft, start: 'top 88%', once: true, onEnter: () => {
    gsap.timeline()
      .to(cols, { autoAlpha: 1, y: 0, duration: .6, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity,visibility' })
      .to(heads, { '--ftl': 1, duration: .6, stagger: .1, ease: 'power2.out' }, .2);
  } });
}

document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
})();
