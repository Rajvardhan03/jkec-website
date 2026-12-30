/* About page (about.html): header behaviour + section motion. Homepage keeps main.js. */
(() => {
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);
window.abReady = true;   // tells the inline failsafe in <head> that the reveal styles may stay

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

/* everything below is motion only; with reduced motion the page is shown as written */
if (reduced) return;
const ease = 'power3.out';
const once = (trigger, start = 'top 78%') => ({ trigger, start, once: true });
const drift = (img, box, amt = 5) => gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });

/* ---------- hero ---------- */
const hero = $('.ab-hero');
if (hero) {
  const media = $('.ab-hero__media', hero), img = $('img', media);
  const intro = () => gsap.timeline({ defaults: { ease } })
    .to(media, { opacity: 1, duration: 1.1, ease: 'power1.out' }, 0)
    .fromTo(img, { scale: 1.05 }, { scale: 1, duration: 1.4, ease: 'power2.out', clearProps: 'transform' }, 0)
    .to($('.ab-hero__mask > span', hero), { y: 0, duration: .9 }, .2)
    .fromTo($('.ab-hero__sub', hero), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7 }, .45);
  (img.complete ? Promise.resolve() : img.decode().catch(() => {})).then(() => document.fonts.ready)
    // wait a couple of frames so GSAP's clock is current (lagSmoothing is off for Lenis)
    .then(() => requestAnimationFrame(() => requestAnimationFrame(intro)));
  gsap.to(media, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- From 1981 ---------- */
const st = $('.ab-st');
if (st) {
  const media = $('.ab-st__media', st);
  gsap.timeline({ scrollTrigger: once(st), defaults: { ease } })
    .fromTo($$('.ab-st__line > span', st), { yPercent: 110 }, { yPercent: 0, duration: .9, stagger: .15 }, 0)
    .fromTo($('.ab-st__vline', st), { scaleY: 0 }, { scaleY: 1, duration: 1, ease: 'power2.inOut' }, .2)
    .fromTo($$('.ab-st__copy p', st), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8, stagger: .14 }, .35)
    .fromTo($('.ab-st__cline', st), { scaleY: 0 }, { scaleY: 1, duration: .9, ease: 'power2.inOut' }, .45);
  gsap.fromTo(media, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.15, ease: 'power3.inOut', scrollTrigger: once(media, 'top 88%') });
  drift($('img', media), media, 4);
}

/* ---------- founder + MD's desk ---------- */
const fd = $('.ab-fd');
if (fd) {
  const photo = $('.ab-fd__photo', fd), panel = $('.ab-fd__panel', fd);
  gsap.timeline({ scrollTrigger: once(fd, 'top 72%'), defaults: { ease } })
    .fromTo(photo, { clipPath: 'inset(5% 5% 5% 5%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut' }, 0)
    .fromTo($('img', photo), { scale: 1.06 }, { scale: 1, duration: 1.3, ease: 'power2.out', clearProps: 'transform' }, 0)
    .fromTo(panel, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .9 }, .35)
    .fromTo($('.ab-fd__accent', fd), { scaleX: 0 }, { scaleX: 1, duration: .6, ease: 'power2.inOut' }, .65)
    .fromTo($('.ab-fd__title', fd), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .8 }, .75)
    .fromTo($('.ab-fd__text', fd), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8 }, .87);
  const md = $('.ab-fd__md', fd);
  gsap.timeline({ scrollTrigger: once($('.ab-fd__rule', fd), 'top 85%'), defaults: { ease } })
    .fromTo($('.ab-fd__rule', fd), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.inOut' }, 0)
    .fromTo($('.ab-fd__mdtitle', md), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .8 }, .25)
    .fromTo($$('p', md), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7, stagger: .1 }, .35);
}

/* ---------- our journey ----------
   Desktop (when the panel fits under the header): .ab-jn-track gives the scroll distance and the
   section is a native position:sticky panel inside it (no GSAP pin). Progress is read straight from
   the track: the line completes in the first 80% of the track, the last 20% holds the finished timeline,
   then the sticky panel releases. Mobile / short screens: the same line, driven as the section passes. */
const jn = $('.ab-jn'), track = $('.ab-jn-track');
if (jn && track) {
  const inner = $('.ab-jn__inner', jn), items = $$('.ab-jn__item', jn), dots = items.map(li => $('.ab-jn__dot', li));
  const fills = items.slice(0, -1).map(li => $('.ab-jn__fill', li));
  const DRAW = .8;
  gsap.fromTo($('.ab-jn__title', jn), { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: .8, ease, scrollTrigger: once(jn, 'top 82%') });

  const hh = () => gsap.utils.clamp(64, 84, innerWidth * .046);          // scrolled header height (matches --ab-hh)
  const stickyPad = () => gsap.utils.clamp(28, 48, innerWidth * .03);    // panel padding while sticky
  let sticky = false, wide = false, pos = [];                            // pos: node centres along the line, from node 1

  const layout = () => {                                                 // runs before every ScrollTrigger measurement
    wide = innerWidth > 1100;
    sticky = wide && inner.offsetHeight + stickyPad() * 2 + hh() <= innerHeight;
    track.classList.toggle('is-sticky', sticky);
  };
  const measure = () => {                                                // node positions from the real layout
    const c = dots.map(d => { const r = d.getBoundingClientRect(); return wide ? r.left + r.width / 2 : r.top + r.height / 2; });
    pos = c.map(v => v - c[0]);
  };
  const render = q => {
    const total = pos[pos.length - 1] || 1, d = q * total;
    fills.forEach((f, i) => gsap.set(f, { [wide ? 'scaleX' : 'scaleY']: gsap.utils.clamp(0, 1, (d - pos[i]) / (pos[i + 1] - pos[i])), [wide ? 'scaleY' : 'scaleX']: 1 }));
    items.forEach((li, i) => li.classList.toggle('is-on', q > 0 && d >= pos[i] - .5));
  };

  jn.classList.add('is-anim');
  ScrollTrigger.addEventListener('refreshInit', layout);
  layout();
  ScrollTrigger.create({
    trigger: track,
    start: () => sticky ? `top ${Math.round(hh())}px` : 'top 70%',     // sticky: when the panel meets the header
    end: () => 'bottom bottom',                                        // sticky: the moment the panel releases; else before the next section shows
    invalidateOnRefresh: true,
    onRefresh: self => { measure(); render(sticky ? Math.min(self.progress / DRAW, 1) : self.progress); },
    onUpdate: self => render(sticky ? Math.min(self.progress / DRAW, 1) : self.progress)
  });
}

/* ---------- vision & mission: scroll-linked vision → diagonal → mission ---------- */
const vm = $('.ab-vm');
if (vm) {
  const v = $('.ab-vm__item--vision', vm), m = $('.ab-vm__item--mission', vm);
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 761px)', narrow: '(max-width: 760px)' }, ctx => {
    const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: vm, start: 'top 80%', end: 'clamp(center 55%)', scrub: 1 } })
      .fromTo(v.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .12 }, 0);
    ctx.conditions.wide
      ? tl.fromTo(vm, { '--vm-d': 0 }, { '--vm-d': 1, duration: .7, ease: 'none' }, .35)
      : tl.fromTo('.ab-vm__hr', { scaleX: 0 }, { scaleX: 1, duration: .6, ease: 'none' }, .35);
    tl.fromTo(m.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .12 }, .8);
  });
}

/* ---------- quality: heading, photo wipe, steps light up one by one ---------- */
const qa = $('.ab-qa');
if (qa) {
  const media = $('.ab-qa__media', qa);
  qa.classList.add('is-anim');
  gsap.fromTo($('.ab-qa__title', qa), { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: .8, ease, scrollTrigger: once(qa) });
  gsap.timeline({ scrollTrigger: once(media, 'top 85%') })
    .fromTo(media, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.15, ease: 'power3.inOut' }, 0)
    .fromTo($('img', media), { scale: 1.04 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, 0);
  drift($('img', media), media, 4);
  $$('.ab-qa__item', qa).forEach(li => {
    const tl = gsap.timeline({ paused: true, defaults: { ease } })
      .fromTo($('.ab-qa__num', li), { opacity: .5 }, { opacity: 1, duration: .5 }, 0)
      .fromTo($('.ab-qa__step', li), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7 }, .08)
      .fromTo($('.ab-qa__line', li), { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power2.inOut' }, .16);
    ScrollTrigger.create({ trigger: li, start: 'top 84%',
      onEnter: () => { li.classList.add('is-on'); tl.play(); },
      onLeaveBack: () => { li.classList.remove('is-on'); tl.reverse(); } });
  });
}

/* ---------- certifications ---------- */
const ce = $('.ab-ce');
if (ce) {
  gsap.timeline({ scrollTrigger: once(ce, 'top 82%'), defaults: { ease } })
    .fromTo($('.ab-ce__title', ce), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .8 }, 0)
    .fromTo($$('.ab-ce__item h3', ce), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7, stagger: .12 }, .2)
    .fromTo($$('.ab-ce__div', ce), { scaleY: 0, scaleX: 1 }, { scaleY: 1, duration: .8, stagger: .12, ease: 'power2.inOut' }, .25);
}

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
