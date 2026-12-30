/* Our Work page (our-work.html): header behaviour, project gallery, filters, details modal. Data: js/work-data.js */
(() => {
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger, Flip);
window.wkReady = true;   // tells the inline failsafe in <head> that the reveal styles may stay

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

/* ---------- data → cards ---------- */
const P = window.JKEC_PROJECTS || [], CLIENTS = window.JKEC_CLIENTS || {};
const STATUS = { completed: 'Completed', 'in-hand': 'Work in hand' };
const grid = $('#wk-grid'), empty = $('#wk-empty'), statusEl = $('#wk-status');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14.5s4.8-4.6 4.8-8.1A4.8 4.8 0 0 0 3.2 6.4C3.2 9.9 8 14.5 8 14.5Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="6.4" r="1.7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11.5 5.5 16 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const loc = p => p.location || 'Location not published';

grid.innerHTML = P.map((p, i) => `<li class="wk-card" data-i="${i}">
 <div class="wk-card__media"><img src="${p.image}" alt="" width="720" height="401" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async">
  <div class="wk-card__cap"><span class="wk-card__client">${esc(p.client)}</span><h3 class="wk-card__title">${esc(p.title)}</h3></div></div>
 <div class="wk-card__body"><p class="wk-card__loc">${PIN}<span>${esc(loc(p))}</span></p><p class="wk-card__desc">${esc(p.summary)}</p>
  <button class="wk-card__more" type="button" aria-label="Project details: ${esc(p.title)}, ${esc(loc(p))}"><span>Project details</span>${ARROW}</button></div>
</li>`).join('');
const cards = $$('.wk-card', grid);

/* counts and client list come from the data */
const count = s => P.filter(p => s === 'all' || p.status === s).length;
$$('[data-count]').forEach(n => n.textContent = `(${count(n.dataset.count)})`);
const sel = $('#wk-client'), q = $('#wk-q');
Object.keys(CLIENTS).forEach(k => { const n = P.filter(p => p.client === k).length; if (n) sel.insertAdjacentHTML('beforeend', `<option value="${k}">${esc(k)} (${n})</option>`); });

/* ---------- filters: status + client + search, combined ---------- */
const hay = P.map(p => [p.title, p.client, CLIENTS[p.client], p.location, p.summary, p.description, p.client === 'North Bihar' ? 'NBPDCL' : ''].join(' ').toLowerCase());
let status = 'all';
const tabs = $$('.wk-tab'), line = $('.wk-tabs__line');
const moveLine = () => { const t = $('.wk-tab.is-active'); line.style.width = t.offsetWidth + 'px'; line.style.transform = `translateX(${t.offsetLeft}px)`; };
const match = i => {
  const p = P[i], words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return (status === 'all' || p.status === status) && (sel.value === 'all' || p.client === sel.value) && words.every(w => hay[i].includes(w));
};
const apply = () => {
  const show = cards.map((_, i) => match(i));
  const animate = !reduced && innerWidth > 600;            // phones: instant switch, no layout animation
  const state = animate ? Flip.getState(cards.filter(c => !c.hidden)) : null, h0 = grid.offsetHeight;
  // drop anything a previous, interrupted filter left behind so no card can stay faded or offset
  Flip.killFlipsOf(cards); gsap.killTweensOf([grid, ...cards]); gsap.set([grid, ...cards], { clearProps: 'all' });
  cards.forEach((c, i) => c.hidden = !show[i]);
  const h1 = grid.offsetHeight;
  const n = show.filter(Boolean).length;
  empty.hidden = n > 0;
  statusEl.textContent = `${n} project${n === 1 ? '' : 's'} shown`;
  if (state) {
    // cards are absolute while they move: hold the grid open so the footer glides instead of jumping
    gsap.fromTo(grid, { height: h0 }, { height: h1, duration: .6, ease: 'power3.inOut', clearProps: 'height' });
    Flip.from(state, { duration: .6, ease: 'power3.inOut', absolute: true, prune: true,
      onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .5, ease: 'power2.out', clearProps: 'opacity,transform' }),
      onLeave: els => gsap.to(els, { opacity: 0, scale: .97, duration: .3, ease: 'power1.in' }),
      onComplete: () => ScrollTrigger.refresh() });
  } else ScrollTrigger.refresh();
};
tabs.forEach(t => t.addEventListener('click', () => {
  if (t.classList.contains('is-active')) return;
  tabs.forEach(b => { const on = b === t; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
  status = t.dataset.status; moveLine(); apply();
}));
sel.addEventListener('change', apply);
let qt; q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(apply, 160); });
$('.wk-reset').addEventListener('click', () => { q.value = ''; sel.value = 'all'; tabs[0].classList.contains('is-active') ? apply() : tabs[0].click(); q.focus({ preventScroll: true }); });
addEventListener('resize', moveLine); document.fonts.ready.then(moveLine); moveLine();

/* ---------- project details modal (native <dialog>: focus trap + Escape) ---------- */
const dlg = $('#wk-modal'), panel = $('.wk-modal__panel', dlg), veil = $('.wk-modal__veil', dlg), mImg = $('#wk-m-img');
let lastFocus = null, closing = false;
const openModal = i => {
  const p = P[i]; lastFocus = document.activeElement; closing = false;
  mImg.src = p.imageLarge; mImg.alt = `Project photo listed for ${p.title}`;
  $('#wk-m-client').textContent = !CLIENTS[p.client] ? p.client : CLIENTS[p.client].startsWith(p.client) ? CLIENTS[p.client] : `${CLIENTS[p.client]} (${p.client})`;
  $('#wk-m-title').textContent = p.title;
  $('#wk-m-loc').textContent = loc(p);
  $('#wk-m-status').textContent = STATUS[p.status];
  $('#wk-m-desc').textContent = p.description;
  const bar = innerWidth - document.documentElement.clientWidth;            // keep the page from shifting when its scrollbar goes
  dlg.showModal(); dlg.scrollTop = 0;
  document.body.style.paddingRight = bar ? bar + 'px' : ''; document.documentElement.classList.add('wk-lock'); lenis?.stop();
  if (reduced) return;
  gsap.killTweensOf([veil, panel, mImg]);
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power1.out' }, 0)
    .fromTo(panel, { opacity: 0, y: 34, scale: .98 }, { opacity: 1, y: 0, scale: 1, duration: .55, clearProps: 'transform' }, .05)
    .fromTo('.wk-modal__media', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .75, ease: 'power3.inOut', clearProps: 'clipPath' }, .1)
    .fromTo(mImg, { scale: 1.06 }, { scale: 1, duration: .9, clearProps: 'transform' }, .1);
};
const finishClose = () => { dlg.close(); document.documentElement.classList.remove('wk-lock'); document.body.style.paddingRight = ''; lenis?.start(); lastFocus?.focus({ preventScroll: true }); closing = false; };
const closeModal = () => {
  if (closing || !dlg.open) return; closing = true;
  if (reduced) return finishClose();
  gsap.timeline({ onComplete: finishClose })
    .to(panel, { opacity: 0, y: 18, duration: .25, ease: 'power2.in' }, 0)
    .to(veil, { opacity: 0, duration: .28, ease: 'power1.in' }, .04);
};
dlg.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });          // Escape
dlg.addEventListener('click', e => { if (e.target === dlg || e.target === veil) closeModal(); });   // outside click
$('.wk-modal__close', dlg).addEventListener('click', closeModal);
grid.addEventListener('click', e => {
  const card = e.target.closest('.wk-card'); if (!card) return;
  if (e.target.closest('.wk-card__media, .wk-card__more')) openModal(+card.dataset.i);
});

/* everything below is motion only; with reduced motion the page is shown as written */
if (reduced) return;
const ease = 'power3.out';
const once = (trigger, start = 'top 82%') => ({ trigger, start, once: true });

/* ---------- hero: clip-path reveal, settle from 1.08, masked title, light parallax ---------- */
const hero = $('.wk-hero');
if (hero) {
  const media = $('.wk-hero__media', hero), img = $('img', media);
  const intro = () => gsap.timeline()
    .to(media, { clipPath: 'inset(0% 0 0% 0)', duration: .9, ease: 'power3.inOut' }, 0)
    .fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.4, ease: 'power2.out', clearProps: 'transform' }, 0)
    .to($('.wk-hero__title .wk-mask > span', hero), { y: 0, duration: .85, ease }, .35);
  (img.complete ? Promise.resolve() : img.decode().catch(() => {})).then(() => document.fonts.ready)
    .then(() => requestAnimationFrame(() => requestAnimationFrame(intro)));
  gsap.fromTo(media, { yPercent: 0 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- introduction ---------- */
const introS = $('.wk-intro');
if (introS) gsap.timeline({ scrollTrigger: once(introS), defaults: { ease } })
  .fromTo($('.wk-intro__title .wk-mask > span', introS), { yPercent: 110 }, { yPercent: 0, duration: .85 }, 0)
  .fromTo($('.wk-intro__text', introS), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7 }, .2)
  .fromTo($('.wk-intro__rule', introS), { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power2.inOut' }, .25);

/* ---------- cards: each row reveals as it enters (image wipe bottom → top, then caption and text) ---------- */
ScrollTrigger.batch(cards, {
  start: 'top 90%', once: true, batchMax: 3, interval: .08,
  onEnter: batch => batch.forEach((card, i) => {
    const media = $('.wk-card__media', card), at = i * .09;
    gsap.timeline()
      .fromTo(media, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .8, ease: 'power3.inOut', clearProps: 'clipPath' }, at)
      .fromTo($('img', media), { scale: 1.06 }, { scale: 1, duration: .9, ease: 'power2.out', clearProps: 'transform' }, at)
      .fromTo([$('.wk-card__client', card), $('.wk-card__title', card)], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .55, stagger: .07, ease, clearProps: 'opacity,transform' }, at + .3)
      .fromTo($('.wk-card__body', card), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .55, ease, clearProps: 'opacity,transform' }, at + .4);
  })
});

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
