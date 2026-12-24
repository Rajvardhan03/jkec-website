/* Sliding highlight for the pill navigation (index-2.html) */
(() => {
  const nav = document.getElementById('nav'); if (!nav) return;
  const pill = document.createElement('span'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill);
  const links = [...nav.querySelectorAll('.navlink')];
  const active = () => nav.querySelector('.navlink.active');
  let shown = null;
  const place = el => {
    if (!el || innerWidth <= 1020) { pill.style.opacity = 0; shown = null; return; }
    const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
    // jump into place the first time, slide after that
    if (!shown) { pill.style.transition = 'none'; requestAnimationFrame(() => pill.style.transition = ''); }
    pill.style.width = r.width + 'px';
    pill.style.transform = `translateX(${r.left - n.left - nav.clientLeft}px)`;
    pill.style.opacity = 1; shown = el;
  };
  links.forEach(a => { a.addEventListener('pointerenter', () => place(a)); a.addEventListener('focus', () => place(a)); });
  nav.addEventListener('pointerleave', () => place(active()));
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) place(active()); });
  new MutationObserver(() => { if (!nav.matches(':hover')) place(active()); }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => place(active()));
  document.fonts.ready.then(() => place(active()));
})();
