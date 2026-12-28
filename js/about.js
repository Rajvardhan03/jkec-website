/* About page (about.html): header behaviour + hero motion. Homepage keeps main.js. */
(() => {
const $ = (s, c = document) => c.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);

/* smooth scrolling, same settings as the homepage */
if (!reduced) {
  const lenis = new Lenis({ lerp: .105, wheelMultiplier: 1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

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

/* hero */
const hero = $('.ab-hero'); if (!hero) return;
const media = $('.ab-hero__media', hero), img = $('img', media), line = $('.ab-hero__mask > span', hero), sub = $('.ab-hero__sub', hero);
if (reduced) return;

const intro = () => gsap.timeline({ defaults: { ease: 'power3.out' } })
  .to(media, { opacity: 1, duration: 1, ease: 'power1.out' }, 0)
  .fromTo(img, { scale: 1.04 }, { scale: 1, duration: 1, ease: 'power2.out', clearProps: 'transform' }, 0)
  .to(line, { y: 0, duration: .9 }, .15)
  .fromTo(sub, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7 }, .35);
(img.complete ? Promise.resolve() : img.decode().catch(() => {})).then(() => document.fonts.ready)
  // wait for a couple of ticker frames so GSAP's clock is current (lagSmoothing is off for Lenis)
  .then(() => requestAnimationFrame(() => requestAnimationFrame(intro)));

/* very light parallax while the banner scrolls away */
gsap.to(media, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
})();
