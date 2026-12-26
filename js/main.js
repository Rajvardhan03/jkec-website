/* JKEC homepage motion. GSAP + ScrollTrigger + SplitText + Flip + Lenis. */
(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 900;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- Smooth scrolling ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: .105, wheelMultiplier: 1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const header = $('#header');
const headerH = () => Math.round(Math.min(header.offsetHeight, innerWidth > 1020 ? clamp(innerWidth * .046, 64, 84) : 76));
const setOffset = () => document.documentElement.style.setProperty('--header-offset', headerH() + 'px');
setOffset(); addEventListener('resize', setOffset);
function goTo(target) {
  const full = ['energy-journey', 'impact', 'home'].includes(target.id);
  const y = target.getBoundingClientRect().top + scrollY - (full ? 0 : headerH() - 1);
  lenis ? lenis.scrollTo(y, { duration: 1.5 }) : scrollTo(0, y);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault(); if (sheet.open) closeSheet(() => goTo(t)); else goTo(t);
});

/* ---------- Header (original behaviour) ---------- */
{
  const menu = $('.menu-toggle'), nav = $('#nav'), group = $('.service-nav'), toggle = $('.service-toggle');
  const setMenu = o => { header.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close navigation' : 'Open navigation'); };
  const setDrop = o => { group.classList.toggle('open', o); toggle.setAttribute('aria-expanded', o); };
  menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  toggle.addEventListener('click', () => setDrop(!group.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) { setMenu(false); setDrop(false); } });
  document.addEventListener('pointerdown', e => { if (!header.contains(e.target)) { setMenu(false); setDrop(false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); setDrop(false); } });
  const upd = () => { header.classList.toggle('scrolled', scrollY > 55); $('.quick').classList.toggle('on', scrollY > innerHeight * .8); };
  addEventListener('scroll', upd, { passive: true }); upd();
  const links = $$('.navlink[href^="#"]', nav);
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    links.forEach(a => { const on = a.getAttribute('href') === '#' + x.target.id; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(s => io.observe(s));
}

/* ---------- Hero video (original behaviour) ---------- */
{
  const v = $('#banner'), b = $('#video-toggle'); let held = reduced; v.muted = true;
  if (reduced) { v.autoplay = false; v.pause(); }
  const sync = () => { if (!b) return; b.textContent = v.paused ? '▶' : 'Ⅱ'; b.setAttribute('aria-label', v.paused ? 'Play banner video' : 'Pause banner video'); };
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  if (b) b.addEventListener('click', () => { if (v.paused) { held = false; v.play().catch(sync); } else { held = true; v.pause(); } }); // index-2 has no toggle
  new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!held) v.play().catch(sync); } else v.pause(); }, { threshold: .06 }).observe($('.hero'));
  sync();
}

/* ---------- Headings and About ---------- */
if (!reduced) document.fonts.ready.then(() => {
  $$('[data-split]').forEach(h => SplitText.create(h, {
    type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
    onSplit: s => gsap.from(s.lines, { yPercent: 125, rotate: 2.5, transformOrigin: '0 100%', duration: 1.15, ease: 'expo.out', stagger: .11, scrollTrigger: { trigger: h, start: 'top 86%' } })
  }));
  aboutMotion();
  ScrollTrigger.refresh();
});
function aboutMotion() {
  const img = $('.about-stack img'), stack = $('.about-stack'), line = $('.about-line');
  const at = (trigger, start = 'top 82%') => ({ trigger, start, once: true });
  gsap.from('.about-label', { y: 18, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: at('.about-label', 'top 90%') });
  gsap.from([...$$('.about-text'), $('.about-copy .text-link')], { y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: .16, delay: .35, clearProps: 'transform,opacity', scrollTrigger: at('.about-text') });
  // image opens left to right behind a thin red line that rides its edge, then fades
  const tl = gsap.timeline({ scrollTrigger: at('.about-media', 'top 80%') });
  tl.fromTo(stack, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.inOut' }, 0)
    .fromTo(line, { left: '0%', xPercent: 0, opacity: 1 }, { left: '100%', xPercent: -100, duration: 1.6, ease: 'power3.inOut' }, 0)
    .to(line, { opacity: 0, duration: .35, ease: 'power1.out' }, 1.55);
  // slow parallax and a settling zoom inside the frame
  gsap.fromTo(img, { yPercent: -7, scale: 1.2 }, { yPercent: 7, scale: 1, ease: 'none', scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true } });
  // statistics
  gsap.from('.stat', { y: 36, opacity: 0, duration: 1, ease: 'power3.out', stagger: .14, clearProps: 'transform,opacity', scrollTrigger: at('.stats', 'top 88%') });
  $$('.stat strong').forEach((el, i) => {
    const trig = at('.stats', 'top 88%'), delay = i * .14 + .15;
    if (el.dataset.count) {
      const end = +el.dataset.count, suf = el.dataset.suffix || '', o = { v: 0 };
      el.textContent = '0' + suf;
      gsap.to(o, { v: end, duration: 2, delay, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; }, scrollTrigger: trig });
    } else {
      const sp = SplitText.create(el, { type: 'chars', mask: 'chars' });
      gsap.from(sp.chars, { yPercent: 115, duration: 1.1, delay, ease: 'expo.out', stagger: .07, onComplete: () => sp.revert(), scrollTrigger: trig });
    }
  });
}

/* ---------- Expertise ---------- */
{
  const items = $$('.svc'), imgs = $$('.exp-media img'), bar = $('.svc-bar');
  let open = 0, hover = 0, prevT = 0, by = 0, bh = 0, ty = 0, th = 0, until = 0, running = false;
  const paint = () => { bar.style.transform = `translateY(${by}px)`; bar.style.height = bh + 'px'; };
  const target = () => { const li = items[open]; ty = li.offsetTop; th = li.offsetHeight - 1; };
  const step = () => {
    target(); by += (ty - by) * .16; bh += (th - bh) * .16; paint();
    if (performance.now() > until && Math.abs(ty - by) < .4 && Math.abs(th - bh) < .4) { by = ty; bh = th; paint(); gsap.ticker.remove(step); running = false; }
  };
  const snap = () => { target(); by = ty; bh = th; paint(); };
  const glide = () => { if (reduced) return snap(); until = performance.now() + 750; if (!running) { running = true; gsap.ticker.add(step); } };
  function select(i, focus) {
    if (i !== open) {
      const prev = open; open = i;
      items.forEach((li, k) => { li.classList.toggle('is-active', k === i); $('button', li).setAttribute('aria-expanded', k === i); });
      // the outgoing photo stays opaque until the new one has faded in, so there is no dip to black
      imgs.forEach((im, k) => { im.classList.toggle('is-active', k === i); im.classList.toggle('is-prev', k === prev); });
      clearTimeout(prevT); prevT = setTimeout(() => imgs[prev].classList.remove('is-prev'), 1100);
      glide();
    }
    if (focus) $('button', items[i]).focus();
  }
  items.forEach((li, i) => {
    li.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(hover); hover = setTimeout(() => select(i), 90); });
    li.addEventListener('pointerleave', () => clearTimeout(hover));
    li.addEventListener('click', e => { if (!e.target.closest('.svc__go')) select(i); });
    $('button', li).addEventListener('keydown', e => {
      const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
      if (n === undefined) return; e.preventDefault(); select((n + items.length) % items.length, true);
    });
  });
  snap(); addEventListener('resize', snap); document.fonts.ready.then(snap);
  if (!reduced) {
    gsap.from('.exp-media', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.5, ease: 'power3.inOut', scrollTrigger: { trigger: '.exp-grid', start: 'top 80%', once: true } });
    gsap.from(items, { y: 34, opacity: 0, duration: 1, ease: 'power3.out', stagger: .12, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.exp-listwrap', start: 'top 82%', once: true } });
  }
}

/* ---------- Our values: bento entrance, once ---------- */
{
  const sec = $('.values');
  if (sec && !reduced) {
    const once = (trigger, start = 'top 80%') => ({ trigger, start, once: true });
    gsap.timeline({ scrollTrigger: once(sec) })
      .from('.val-mask > span', { yPercent: 110, duration: .7, ease: 'power3.out' })
      .from('.val-intro', { y: 16, opacity: 0, duration: .6, ease: 'power2.out', clearProps: 'transform,opacity' }, .15);
    gsap.timeline({ scrollTrigger: once('.val-grid') })
      .from('.val-card--photo', { opacity: 0, scale: .97, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity' })
      .from('.val-card--light', { opacity: 0, x: 36, duration: .65, ease: 'power3.out', clearProps: 'transform,opacity' }, .15)
      .from('.val-card--dark', { opacity: 0, y: 32, duration: .65, ease: 'power3.out', clearProps: 'transform,opacity' }, .3)
      .from('.val-line', { scaleX: 0, duration: .45, ease: 'power2.out', stagger: .15, clearProps: 'transform' }, .45);
  }
}

/* ---------- Why choose JKEC: a circuit that comes alive with the scroll ---------- */
(() => {
  const sec = $('.why'); if (!sec) return;
  const stage = $('.why__stage', sec), svg = $('.why__wires', sec), items = $$('.why__item', sec);
  const NS = 'http://www.w3.org/2000/svg', HEAD = 30;
  // routes traced from the reference artwork (2098 x 749): from the tap on the conduit or box, along to each point
  const ROUTES = [
    { d: 'M1615,169 H1484 L1456,198 H790', node: [1615, 169] },
    { d: 'M1827,313 H1715 L1684,342 H860', node: [1827, 313] },
    { d: 'M1842,423 H1790 L1742,482 H950', node: [1842, 423] },
    { d: 'M1875,588 L1850,622 H1060', node: null }
  ];
  const mk = (tag, cls, parent) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); parent.appendChild(e); return e; };
  const wires = items.map(() => { const g = mk('g', '', svg); const w = { g, base: mk('path', 'w-base', g), lit: mk('path', 'w-lit', g), head: mk('path', 'w-head', g), amb: mk('path', 'w-head', g), node: mk('circle', 'w-node', g), L: 1 }; w.node.setAttribute('r', 6); return w; });
  const prog = items.map(() => reduced ? 1 : 0);
  let head = HEAD;
  function render() {
    wires.forEach((w, k) => {
      const p = prog[k];
      w.lit.style.strokeDashoffset = w.L * (1 - p);
      w.head.style.strokeDashoffset = head - p * w.L; w.head.style.opacity = p > .002 && p < .998 ? 1 : 0;
      w.g.classList.toggle('is-on', p > .01);
    });
  }
  function build() {
    const mob = innerWidth <= 760;
    if (mob) { // a rule under each point, current running in from the right
      const s = stage.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`); svg.setAttribute('preserveAspectRatio', 'none'); head = 22;
      wires.forEach((w, k) => { const r = items[k].getBoundingClientRect(), y = Math.round(r.bottom - s.top) - .5, x0 = r.left - s.left, x1 = s.width - 22; setD(w, `M${x1},${y} L${x0},${y}`); w.node.style.display = 'none'; });
    } else {
      svg.setAttribute('viewBox', '0 0 2098 749'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); head = HEAD;
      wires.forEach((w, k) => { const R = ROUTES[k]; setD(w, R.d); w.node.style.display = R.node ? '' : 'none'; if (R.node) { w.node.setAttribute('cx', R.node[0]); w.node.setAttribute('cy', R.node[1]); } });
    }
    render();
  }
  function setD(w, d) {
    [w.base, w.lit, w.head, w.amb].forEach(p => p.setAttribute('d', d));
    w.L = w.base.getTotalLength();
    w.lit.style.strokeDasharray = `${w.L} ${w.L + 10}`; w.head.style.strokeDasharray = w.amb.style.strokeDasharray = `${head} ${w.L + head}`;
    w.amb.style.opacity = 0;
  }
  build(); addEventListener('resize', build); document.fonts.ready.then(build);
  if (reduced) { sec.classList.add('is-live'); return; }

  // heading
  const once = { trigger: sec, start: 'top 80%', once: true };
  gsap.from($$('.why__mask > span', sec), { yPercent: 110, duration: .9, ease: 'power3.out', stagger: .1, scrollTrigger: once });
  gsap.from($('.why__rule', sec), { scaleX: 0, duration: .6, ease: 'power2.out', delay: .45, scrollTrigger: { ...once } });

  // tied to scroll: the box lamp comes on, then each pulse arrives and lights its point, top to bottom
  gsap.set(items, { '--on': 0 }); items.forEach(it => gsap.set($$('h3,p', it), { opacity: 0, y: 12 }));
  let done = false;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: sec, start: 'top 75%', end: 'bottom 92%', scrub: .8 },
    onUpdate() { sec.classList.toggle('is-live', this.progress() > .01); done = this.progress() > .999; }
  });
  items.forEach((it, k) => {
    const o = { p: 0 }, at = .15 + k;
    tl.to(o, { p: 1, duration: 1, ease: 'power1.inOut', onUpdate: () => { prog[k] = o.p; render(); } }, at)
      .to(it, { '--on': 1, duration: .35, ease: 'power2.out' }, at + .85)
      .to($$('h3,p', it), { opacity: 1, y: 0, duration: .45, stagger: .08, ease: 'power2.out' }, at + .88);
  });

  // a single pulse along one route (ambient, and on hover)
  const pulse = (k, dur = 1.1) => { const w = wires[k], o = { p: 0 }; gsap.to(o, { p: 1, duration: dur, ease: 'power1.inOut', onStart: () => { w.amb.style.opacity = 1; }, onUpdate: () => { w.amb.style.strokeDashoffset = head - o.p * w.L; }, onComplete: () => { w.amb.style.opacity = 0; } }); };
  items.forEach((it, k) => {
    it.addEventListener('pointerenter', () => { wires[k].g.classList.add('is-hot'); if (done) pulse(k, .8); });
    it.addEventListener('pointerleave', () => wires[k].g.classList.remove('is-hot'));
  });
  let on = false, timer = null;
  const loop = () => { timer = gsap.delayedCall(2.6 + Math.random() * 2.8, () => { if (on && done) pulse(Math.random() * items.length | 0); loop(); }); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !timer) loop(); else if (!on && timer) { timer.kill(); timer = null; } }).observe(sec);
})();

/* ---------- Energy journey: suspended cables, live current ---------- */
(() => {
  const sec = $('.journey'); if (!sec) return; // pages without the journey (index-2) skip it entirely
  const stage = $('.journey__stage'), world = $('.world'), cv = $('#wire'), ctx = cv.getContext('2d');
  const stns = $$('.stn'), lits = $$('.stn__lit'), caps = stns.map(s => $$('h3,p', s)), outro = $('.world__outro'), bar = $('.journey__bar i'), intro = $('.world__intro');
  // where the cable enters and leaves each model, and its path across it (fractions of the image)
  const A = [
    [[.03, .43], [.2, .5], [.36, .57], [.62, .6], [.885, .56]],
    [[.173, .34], [.325, .19], [.52, .22], [.72, .32], [.82, .36]],
    [[.347, .075], [.48, .12], [.62, .22], [.74, .3], [.87, .18]],
    [[.2, .13], [.36, .13], [.55, .24], [.68, .35], [.825, .375]]
  ];
  let W, H, dpr, total, y0, mw, mh, P = [], pyl = [], hit = [], start, end, p = 0, front = 0, cam = 0, last = 0, on = false, parts = [], fired = [], pyImg;
  const seg = (arr, a, b, sag, inside) => { const n = Math.max(6, Math.round(Math.abs(b[0] - a[0]) / 16)); for (let i = arr.length ? 1 : 0; i <= n; i++) { const t = i / n; arr.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) + sag * 4 * t * (1 - t), inside]); } };
  function pylon(h) {
    const c = document.createElement('canvas'), w = h * .52; c.width = w * dpr; c.height = h * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineCap = 'round';
    const X = w / 2, half = t => t < .5 ? lerp(h * .012, h * .034, t / .5) : lerp(h * .034, h * .13, (t - .5) / .5);
    const ln = (x1, y1, x2, y2, lw) => { g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    g.strokeStyle = '#a9b3b3'; const lv = [.02, .1, .18, .26, .34, .42, .5, .62, .77, .98];
    for (let i = 0; i < lv.length - 1; i++) { const a = lv[i], b = lv[i + 1]; for (const s of [-1, 1]) { ln(X + s * half(a), a * h, X + s * half(b), b * h, 2.1); ln(X + s * half(a), a * h, X - s * half(b), b * h, 1); } ln(X - half(b), b * h, X + half(b), b * h, 1); }
    [.12, .26, .4].forEach((t, i) => { const L = h * [.15, .2, .165][i]; for (const s of [-1, 1]) { ln(X + s * half(t), t * h, X + s * L, t * h, 2); ln(X + s * half(t - .055), (t - .055) * h, X + s * L, t * h, 1.3); ln(X + s * (half(t) + L) / 2, t * h, X + s * (half(t - .055) + L) / 2, (t - .027) * h, 1);
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#7a2b25' : '#5b1f1b'; g.fillRect(X + s * L - 3.2, t * h + 2 + k * 3.6, 6.4, 2.5); } } });
    return c;
  }
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; const m = small(), hd = headerH(); dpr = Math.min(devicePixelRatio || 1, m ? 2 : 1.75);
    cv.width = W * dpr; cv.height = H * dpr;
    mw = m ? Math.min(W * 1.12, (H - hd) * .82) : Math.min(W * .62, (H - hd) * 1.12); mh = mw * 470 / 836;
    const gap = m ? W * 1.0 : W * .64, base = m ? H * .76 : hd + (H - hd) * .77; y0 = base - mh;
    let x = m ? W * .92 : W * .8; const pos = [];
    stns.forEach((s, i) => { s.style.cssText = `left:${x}px;top:${y0}px;width:${mw}px`; pos.push(x); x += mw + (i < 3 ? gap : 0); });
    outro.style.left = x + (m ? W * .3 : W * .16) + 'px'; total = x + (m ? W * .3 : W * .16) + outro.offsetWidth + (m ? 24 : W * .16); world.style.width = total + 'px';
    const pt = (i, k, ph) => [pos[i] + A[i][k][0] * mw, y0 + A[i][k][1] * mh + (ph - 1) * 5];
    P = [[], [], []]; pyl = []; hit = pos.map((q, i) => q + A[i][0][0] * mw + (i ? 0 : mw * .3));
    const ph = Math.min(H * .56, mh * 1.32), py = y0 + mh * .93 - ph; pyImg = pylon(ph);
    for (let i = 0; i < 3; i++) pyl.push({ x: pos[i] + mw + gap / 2, y: py, h: ph });
    const oy = m ? H * .5 : base - mh * .28; start = m ? 24 : parseFloat(getComputedStyle(intro).left) + 6;
    for (let k = 0; k < 3; k++) {
      seg(P[k], [start, oy + (k - 1) * 5], pt(0, 0, k), m ? 26 : 34, 0);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) seg(P[k], pt(i, j, k), pt(i, j + 1, k), i === 3 ? 6 : 0, i < 2 ? 1 : 2);
        if (i < 3) { const q = pyl[i], t = [.12, .26, .4][k], s = -1, L = ph * [.15, .2, .165][k], ay = q.y + t * ph + 24; seg(P[k], pt(i, 4, k), [q.x + s * L, ay], ph * .13, 0); P[k].push([q.x, ay + 9, 0]); P[k].push([q.x - s * L, ay, 0]); seg(P[k], [q.x - s * L, ay], pt(i + 1, 0, k), ph * .13, 0); }
      }
      { const q = pt(3, 4, k), ex = outro.offsetLeft + W * .06, ey = H * (m ? .7 : .77) + (k - 1) * 5; for (let i = 1; i <= 40; i++) { const t = i / 40; P[k].push([lerp(q[0], ex, t), lerp(q[1], ey, 1 - Math.pow(1 - t, 2.4)), 0]); } } seg(P[k], P[k][P[k].length - 1], [total + 40, H * (m ? .7 : .77) + (k - 1) * 5], 0, 0);
    }
    end = total - (m ? W * .1 : W * .12); fired = fired.length ? fired : [0, 0, 0, 0]; update(p);
  }
  const yAt = (k, x) => { const a = P[k]; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const c = (lo + hi) >> 1; a[c][0] <= x ? lo = c : hi = c; } const A1 = a[lo], B1 = a[hi]; return lerp(A1[1], B1[1], clamp((x - A1[0]) / (B1[0] - A1[0] || 1))); };
  function update(v) {
    p = v; front = lerp(start, end, reduced ? 1 : v); cam = reduced ? 0 : clamp(front - W * (small() ? .6 : .56), 0, total - W);
    if (reduced) front = total + 50;
    world.style.transform = `translate3d(${-cam}px,0,0)`; bar.style.transform = `scaleX(${v})`;
    if (!reduced) { intro.style.opacity = 1 - ease((cam - W * .06) / (W * .4)); }
    stns.forEach((s, i) => {
      const l = ease((front - hit[i]) / (mw * .42)); lits[i].style.opacity = l; caps[i].forEach(c => c.style.opacity = .35 + .65 * l);
      if (front >= hit[i] && !fired[i]) { fired[i] = 1; if (on && !reduced) burst(hit[i], yAt(1, hit[i]), 34); } else if (front < hit[i]) fired[i] = 0;
    });
  }
  function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 60 + Math.random() * 300; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, l: .35 + Math.random() * .6, t: 0 }); } }
  function trace(k, a, b, inside) {
    const pts = P[k]; ctx.beginPath(); let go = false;
    for (let i = 1; i < pts.length; i++) {
      const A1 = pts[i - 1], B1 = pts[i]; if (B1[0] < a) continue; if (A1[0] > b) break;
      if (inside !== undefined && B1[2] !== inside) { go = false; continue; }
      const d = B1[0] - A1[0] || 1, s = clamp((a - A1[0]) / d), e = clamp((b - A1[0]) / d);
      if (!go) { ctx.moveTo(lerp(A1[0], B1[0], s), lerp(A1[1], B1[1], s)); go = true; }
      ctx.lineTo(lerp(A1[0], B1[0], e), lerp(A1[1], B1[1], e));
    }
  }
  const st = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
  const glow = (x, y, r, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,225,215,${a})`); g.addColorStop(.16, `rgba(249,29,29,${a * .75})`); g.addColorStop(1, 'rgba(249,29,29,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  function arc(x1, y1, x2, y2, j) { ctx.beginPath(); ctx.moveTo(x1, y1); for (let i = 1; i < 7; i++) { const t = i / 7; ctx.lineTo(lerp(x1, x2, t) + (Math.random() - .5) * j, lerp(y1, y2, t) + (Math.random() - .5) * j); } ctx.lineTo(x2, y2); }
  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0), T = now / 1000; last = now; const a = cam - 40, b = cam + W + 40;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(-cam, 0); ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'source-over';
    pyl.forEach(q => { const w = q.h * .52; if (q.x + w < a || q.x - w > b) return; ctx.globalAlpha = .4 + .6 * ease((front - q.x + 80) / 240); ctx.drawImage(pyImg, q.x - w / 2, q.y, w, q.h); }); ctx.globalAlpha = 1;
    // braided conductor: dark body, steel strand, top highlight
    for (let k = 0; k < 3; k++) { trace(k, a, b, 0); st('#1b2020', 4.4); st('#59625f', 2.6); ctx.setLineDash([3, 4]); st('#aeb6b3', 1); ctx.setLineDash([]); }
    // current
    ctx.globalCompositeOperation = 'lighter'; const f = Math.min(front, b);
    if (f > a) for (let k = 0; k < 3; k++) {
      const fl = .86 + .14 * Math.sin(T * 41 + k * 2.1) * Math.sin(T * 17 + k);
      for (const z of [0, 2]) { trace(k, a, f, z); st(`rgba(249,29,29,${.07 * fl})`, 24); st(`rgba(249,29,29,${.16 * fl})`, 11); st(`rgba(249,29,29,${.85 * fl})`, 3); st(`rgba(255,190,180,${.55 * fl})`, 1); }
      trace(k, a, f, 1); st(`rgba(249,29,29,${.05 * fl})`, 12); st(`rgba(249,29,29,${.4 * fl})`, 1.4);
      // surges, phase-shifted by a third like a three-phase supply
      const gap = 330, sp = 520, off = ((T * sp) + k * gap / 3) % gap;
      for (let x = Math.floor(a / gap) * gap + off; x < f; x += gap) { if (x < start) continue; const x0 = Math.max(start, x - 78); trace(k, x0, x); st('rgba(249,29,29,.35)', 9); trace(k, Math.max(start, x - 46), x); st('rgba(255,235,230,.95)', 2.2); glow(x, yAt(k, x), 17, .75); }
    }
    if (front > a && front < b && p > .001 && !reduced) {
      const ys = [0, 1, 2].map(k => yAt(k, front)); glow(front, ys[1], 120 + Math.random() * 26, .5);
      for (let k = 0; k < 3; k++) { glow(front, ys[k], 30, 1); if (Math.random() < .8) { const an = Math.random() * 6.283, r = 22 + Math.random() * 54; arc(front, ys[k], front + Math.cos(an) * r, ys[k] + Math.sin(an) * r, 15); st('rgba(249,40,40,.5)', 4); st('rgba(255,240,236,.9)', 1.1); } }
      if (Math.abs(ys[0] - ys[2]) < 90 || Math.random() < .25) { arc(front - 4, ys[0], front - 4, ys[2], 16); st('rgba(255,225,220,.7)', 1); }
      if (Math.random() < .5) burst(front, ys[Math.random() * 3 | 0], 1);
    }
    // small discharges where live conductors meet a tower or a terminal
    if (!reduced) [...pyl.map(q => q.x), ...hit].forEach(x => { if (x < front && x > a && x < b && Math.random() < .05) { const k = Math.random() * 3 | 0, y = yAt(k, x); arc(x, y, x + (Math.random() - .5) * 44, y - 10 - Math.random() * 26, 12); st('rgba(255,215,208,.8)', 1.1); glow(x, y, 26, .8); } });
    parts = parts.filter(q => (q.t += dt) < q.l); parts.forEach(q => { q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; const al = 1 - q.t / q.l; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * .022, q.y - q.vy * .022); st(`rgba(255,${120 + 110 * al | 0},${90 + 110 * al | 0},${al})`, 1.6); });
  }
  if (reduced) { // static, fully lit, sideways scroll
    const fit = () => { measure(); W = total; cv.style.width = total + 'px'; cv.style.height = H + 'px'; dpr = 1; cv.width = total; cv.height = H; draw(1000); }; fit(); addEventListener('resize', fit); stage.tabIndex = 0; return;
  }
  measure(); addEventListener('resize', measure); document.fonts.ready.then(measure);
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .5, animation: gsap.fromTo({ v: 0 }, { v: 0 }, { v: 1, ease: 'none', onUpdate() { update(this.targets()[0].v); } }) });
  new IntersectionObserver(e => { on = e[0].isIntersecting; }, { rootMargin: '10% 0px' }).observe(stage);
  gsap.ticker.add(() => { if (on) draw(performance.now()); });
})();

/* ---------- Our impact: the film flies forward, achievements arrive with it ---------- */
(() => {
  const v = $('#film'), feats = $$('.feat'), rail = $('.impact__rail i'), track = $('.impact__track'), D = 26;
  if (reduced) return;
  let want = 0, cur = 0, ready = false, on = false;
  const at = feats.map(f => +f.dataset.at), stop = at.map((t, i) => at[i + 1] ?? D + 3.4);
  function load() {
    if (v.dataset.done) return; v.dataset.done = 1; const src = small() ? v.dataset.srcSmall : v.dataset.src;
    const use = u => { v.src = u; v.load(); };
    v.addEventListener('loadeddata', () => { ready = true; }, { once: true });
    // a blob seeks smoothly on every host; opened straight from disk, the file itself does
    if (location.protocol === 'file:' || src.startsWith('data:') || src.startsWith('blob:')) use(src); else fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => use(URL.createObjectURL(b))).catch(() => use(src));
    const wake = () => v.play().then(() => v.pause()).catch(() => {}); addEventListener('touchstart', wake, { once: true, passive: true });
  }
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '260% 0px' }).observe(track);
  new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(track);
  const far = .12;
  function paint(t) {
    feats.forEach((f, i) => {
      const n = (t - at[i]) / (stop[i] - at[i]), last = i === feats.length - 1; let s, o;
      if (i === 0 && n < .3) { s = 1; o = 1; }
      else if (n < 0 || n > 1) { f.style.visibility = 'hidden'; return; }
      else if (n < .3) { const k = 1 - Math.pow(1 - n / .3, 3); s = lerp(far, .94, k); o = ease(n / .16); }
      else if (n < .74 || last) { s = lerp(.94, 1.05, clamp((n - .3) / .44)); o = 1; }
      else { const k = (n - .74) / .26; s = 1.05 + k * k * k * 5; o = 1 - ease(k * 1.25); }
      f.style.visibility = 'visible'; f.style.opacity = o; f.style.transform = `scale(${s.toFixed(4)})`;
    });
  }
  const film = !!$('.impact--film'); // index-2: text-free cinematic variant
  const len = () => film && v.duration ? v.duration - .06 : D;
  ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', onUpdate: s => { want = s.progress * len(); if (rail) rail.style.transform = `scaleX(${s.progress})`; }, onRefresh: s => { want = s.progress * len(); } });
  if (!film) {
    gsap.ticker.add((t, dt) => { if (!on) return; cur += (want - cur) * (1 - Math.exp(-dt / 110)); if (Math.abs(want - cur) < .004) cur = want; paint(cur); if (ready && !v.seeking && Math.abs(v.currentTime - cur) > .03) v.currentTime = Math.min(cur, (v.duration || D) - .06); });
    paint(0); return;
  }
  // smoother scrub: a softer, frame-rate independent glide, and a new seek only once the previous frame is on screen
  let shown = true, fps = 1 / 30;
  const frameDone = () => { shown = true; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(frameDone); };
  v.addEventListener('loadeddata', () => { v.requestVideoFrameCallback ? v.requestVideoFrameCallback(frameDone) : v.addEventListener('seeked', () => { shown = true; }); }, { once: true });
  v.addEventListener('seeked', () => { if (!v.requestVideoFrameCallback) shown = true; });
  gsap.ticker.add((t, dt) => {
    if (!on) return;
    cur += (want - cur) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - cur) < .002) cur = want;
    if (ready && shown && !v.seeking && Math.abs(v.currentTime - cur) > fps * .5) { shown = false; v.currentTime = Math.min(cur, len()); setTimeout(() => { shown = true; }, 120); }
  });
  // the film opens from a framed shot to full bleed on the way in, and settles back into the frame on the way out
  const stage = $('.impact__stage'), frame = m => `inset(${m ? '5% 22px' : '7% 6%'} round 8px)`;
  const mm = gsap.matchMedia();
  mm.add({ m: '(max-width: 900px)', d: '(min-width: 901px)' }, c => {
    const m = c.conditions.m;
    gsap.fromTo(stage, { clipPath: frame(m) }, { clipPath: 'inset(0% 0px round 0px)', ease: 'none', scrollTrigger: { trigger: track, start: 'top bottom', end: 'top top', scrub: .6 } });
    gsap.fromTo(v, { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: track, start: 'top bottom', end: 'top top', scrub: .6 } });
    gsap.fromTo(stage, { clipPath: 'inset(0% 0px round 0px)' }, { clipPath: frame(m), ease: 'none', immediateRender: false, scrollTrigger: { trigger: track, start: 'bottom bottom', end: 'bottom top', scrub: .6 } });
  });
})();

/* ---------- Our work ---------- */
const sheet = $('#sheet'); let from = null;
if ($('#rail')) { // index.html: the sideways project rail
  const rail = $('#rail'), cards = $$('.card'), prev = $('#prev'), next = $('#next');
  const par = () => {
    prev.disabled = rail.scrollLeft < 3; next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 3;
    if (!reduced) cards.forEach(c => { if (c.hidden) return; const r = c.getBoundingClientRect(); if (r.right < -80 || r.left > innerWidth + 80) return; const k = clamp((r.left + r.width / 2) / innerWidth, -.3, 1.3) - .5; $('img', c).style.transform = `translateX(${(k * -11).toFixed(2)}%)`; });
  };
  const step = d => { const c = cards.find(x => !x.hidden); if (c) rail.scrollBy({ left: d * (c.offsetWidth + 24), behavior: reduced ? 'auto' : 'smooth' }); };
  prev.onclick = () => step(-1); next.onclick = () => step(1);
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
  rail.addEventListener('scroll', par, { passive: true }); addEventListener('resize', par); par();
  let down = null, moved = 0, vel = 0, glide = null;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; glide?.kill(); down = { x: e.clientX, s: rail.scrollLeft }; moved = 0; vel = 0; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - down.x; if (Math.abs(d) > 5) rail.classList.add('drag'); vel = lerp(vel, e.movementX, .5); moved = Math.max(moved, Math.abs(d)); rail.scrollLeft = down.s - d; });
  addEventListener('pointerup', () => { if (!down) return; down = null; if (moved > 5) glide = gsap.to(rail, { scrollLeft: rail.scrollLeft - vel * 16, duration: 1, ease: 'power3.out', onComplete: () => rail.classList.remove('drag') }); });
  rail.addEventListener('click', e => { const c = e.target.closest('.card'); if (!c) return; if (moved > 5) { moved = 0; e.preventDefault(); return; } openSheet(c); });
  const btns = $$('.filters button');
  btns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter; btns.forEach(x => x.setAttribute('aria-pressed', x === b)); glide?.kill(); rail.classList.remove('drag');
    const state = reduced ? null : Flip.getState(cards); rail.scrollLeft = 0;
    cards.forEach(c => c.hidden = !(f === 'all' || c.dataset.cat === f || c.dataset.status === f));
    if (state) Flip.from(state, { duration: .75, ease: 'power3.inOut', stagger: .03, scale: true, absoluteOnLeave: true, onEnter: el => gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', clearProps: 'all' }), onLeave: el => gsap.to(el, { opacity: 0, duration: .25 }), onComplete: () => { gsap.set(cards, { clearProps: 'transform,opacity,position,width,height,top,left' }); par(); } }); else par();
  }));
  if (!reduced) gsap.from(cards.slice(0, 4), { x: 180, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .09, clearProps: 'transform,opacity', scrollTrigger: { trigger: rail, start: 'top 82%' } });
}
/* ---------- Our work, index-2: filtered showcase, three projects at a time ---------- */
if ($('#pw-grid')) {
  const sec = $('.pw'), grid = $('#pw-grid'), cards = $$('.card', grid), btns = $$('.pw-filters button', sec), bar = $('.pw-filters__bar', sec);
  const prevB = $('.pw-prev', sec), nextB = $('.pw-next', sec), cur = $('.pw-count b', sec), tot = $('.pw-count span', sec);
  const swipe = () => innerWidth <= 700;
  let filter = 'all', page = 0, pages = [], busy = false;
  const match = c => filter === 'all' || c.dataset.cat === filter || c.dataset.status === filter;
  // split into groups of at most three, as even as possible (4 -> 2 + 2, 11 -> 3 + 3 + 3 + 2)
  const chunk = list => { if (swipe()) return [list]; const n = Math.ceil(list.length / 3) || 1, out = []; let i = 0; for (let k = 0; k < n; k++) { const size = Math.ceil((list.length - i) / (n - k)); out.push(list.slice(i, i + size)); i += size; } return out; };
  function layout() {
    pages = chunk(cards.filter(match)); page = Math.min(page, pages.length - 1);
    const show = pages[page] || [];
    cards.forEach(c => { const i = show.indexOf(c); c.hidden = i < 0; c.style.order = i < 0 ? '' : i; c.classList.toggle('is-feature', i === 0); });
    grid.dataset.n = swipe() ? 'all' : show.length;
    cur.textContent = page + 1; tot.textContent = pages.length;
    prevB.disabled = page === 0; nextB.disabled = page >= pages.length - 1;
    if (swipe()) grid.scrollLeft = 0;
    return show;
  }
  const moveBar = (b, now) => { const to = { x: b.offsetLeft, width: b.offsetWidth }; reduced || now ? gsap.set(bar, to) : gsap.to(bar, { ...to, duration: .55, ease: 'power3.inOut' }); };
  const reveal = (list, d = 0) => {
    if (reduced) return;
    list.forEach((c, i) => {
      gsap.fromTo($('.card__img', c), { clipPath: 'inset(100% 0% 0% 0%)', y: 30 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1, ease: 'expo.out', delay: d + i * .12, clearProps: 'clipPath,transform' });
      gsap.fromTo($$('.pw-card__body > *', c), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .06, delay: d + .25 + i * .12, clearProps: 'transform,opacity' });
    });
  };
  // filters: projects re-flow into place with Flip
  btns.forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true' || busy) return;
    btns.forEach(x => x.setAttribute('aria-pressed', x === b)); moveBar(b); filter = b.dataset.filter; page = 0;
    if (reduced) return void layout();
    const state = Flip.getState(cards, { props: 'opacity' }), h0 = grid.offsetHeight; layout(); busy = true;
    const h1 = grid.offsetHeight; gsap.fromTo(grid, { height: h0 }, { height: h1, duration: .7, ease: 'power3.inOut', clearProps: 'height' }); // no jump while cards fly
    Flip.from(state, { duration: .7, ease: 'power3.inOut', absolute: true, stagger: .03, scale: false,
      onEnter: els => gsap.fromTo(els, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', stagger: .06, delay: .2 }),
      onLeave: els => gsap.to(els, { opacity: 0, y: -12, duration: .3, ease: 'power1.in' }),
      onComplete: () => { gsap.set(cards, { clearProps: 'transform,opacity,position,width,height,top,left' }); busy = false; } });
  }));
  // pages: the current group steps aside, the next one is unmasked
  const go = d => {
    const to = page + d; if (busy || to < 0 || to >= pages.length) return;
    const out = pages[page]; page = to;
    if (reduced) return void layout();
    busy = true;
    gsap.to(out, { opacity: 0, x: -36 * d, duration: .35, ease: 'power2.in', stagger: .05, onComplete: () => { gsap.set(out, { clearProps: 'opacity,transform' }); reveal(layout()); busy = false; } });
  };
  prevB.addEventListener('click', () => go(-1)); nextB.addEventListener('click', () => go(1));
  grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openSheet(c); });
  let wasSwipe = swipe();
  addEventListener('resize', () => { if (swipe() !== wasSwipe) { wasSwipe = swipe(); page = 0; layout(); } moveBar(btns.find(x => x.getAttribute('aria-pressed') === 'true'), true); });
  layout(); moveBar(btns[0], true); document.fonts.ready.then(() => moveBar(btns.find(x => x.getAttribute('aria-pressed') === 'true'), true));
  if (!reduced) {
    const st = { trigger: sec, start: 'top 78%', once: true };
    gsap.from($('.pw-mask > span', sec), { yPercent: 110, duration: .9, ease: 'power3.out', scrollTrigger: st });
    gsap.from([$('.pw-label', sec), ...btns, bar], { opacity: 0, y: 10, duration: .5, ease: 'power2.out', stagger: .06, delay: .2, scrollTrigger: { ...st } });
    const first = cards.filter(c => !c.hidden);
    first.forEach(c => { gsap.set($('.card__img', c), { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set($$('.pw-card__body > *', c), { opacity: 0 }); });
    ScrollTrigger.create({ trigger: grid, start: 'top 82%', once: true, onEnter: () => reveal(first) });
  }
}
const inset = r => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`;
function openSheet(c) {
  from = c; const im = $('img', c); $('.sheet__img img').src = im.src;
  $('#sheet-title').textContent = $('.card__title', c).textContent; $('.sheet__scope').textContent = c.dataset.scope;
  $('.sheet__status').textContent = c.dataset.status === 'live' ? 'In progress' : 'Completed';
  $('[data-f=client]').textContent = $('.card__meta span', c).textContent; $('[data-f=place]').textContent = c.dataset.place; $('[data-f=cat]').textContent = $(`[data-filter=${c.dataset.cat}]`).textContent;
  const r = $('.card__img', c).getBoundingClientRect(); sheet.showModal(); sheet.scrollTop = 0; lenis?.stop();
  if (reduced) return;
  gsap.fromTo(sheet, { clipPath: inset(r) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: .95, ease: 'expo.inOut', clearProps: 'clipPath' });
  gsap.fromTo('.sheet__img img', { scale: 1.3 }, { scale: 1, duration: 1.3, ease: 'expo.out', delay: .2 });
  gsap.fromTo('.sheet__body > *', { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .07, delay: .55 });
}
function closeSheet(then) {
  const end = () => { sheet.close(); sheet.style.clipPath = ''; lenis?.start(); from && $('button', from).focus({ preventScroll: true }); then && then(); };
  if (reduced || !from) return end();
  gsap.killTweensOf(sheet); gsap.fromTo(sheet, { clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: inset($('.card__img', from).getBoundingClientRect()), duration: .6, ease: 'expo.inOut', onComplete: end });
}
$('.sheet__close').onclick = () => closeSheet(); sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });

/* ---------- Clients: endless rows that lean into the scroll ---------- */
if (!reduced) $$('.marquee').forEach(m => {
  const ul = $('ul', m), dir = +m.dataset.dir, logos = m.classList.contains('marquee--logos'); let x = 0, w = 0, boost = 0, hold = 1, on = false; const uls = [ul];
  const fill = () => { w = ul.offsetWidth; const n = Math.ceil(innerWidth / w) + 1; while (uls.length < n + 1) { const c = ul.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(i => i.alt = ''); m.append(c); uls.push(c); } };
  fill(); addEventListener('resize', fill); document.fonts.ready.then(fill); addEventListener('load', fill);
  let over = false; m.addEventListener('pointerenter', e => over = e.pointerType === 'mouse'); m.addEventListener('pointerleave', () => over = false);
  new IntersectionObserver(e => on = e[0].isIntersecting).observe(m);
  gsap.ticker.add((t, dt) => { if (!on || !w) return; hold += ((over ? 0 : 1) - hold) * .08; boost += (Math.min(9, Math.abs(lenis?.velocity || 0) * .16) - boost) * .1; x = (x + (logos ? .075 : .06) * dt * hold * (1 + boost)) % w; const tx = dir > 0 ? -x : x - w; uls.forEach(u => u.style.transform = `translate3d(${tx.toFixed(2)}px,0,0)`); });
});

/* ---------- Our clients, index-2: logos step in one at a time ---------- */
if ($('.cl-track')) {
  const sec = $('.cl'), track = $('.cl-track', sec);
  let on = false, busy = false, timer = null;
  // shift by one slot; a clone of the leaving logo walks in on the right, then the original takes its place
  const step = () => {
    if (busy) return; busy = true;
    const first = track.firstElementChild, ghost = first.cloneNode(true);
    ghost.setAttribute('aria-hidden', 'true'); $('img', ghost).alt = ''; track.append(ghost);
    gsap.to(track, { x: -first.offsetWidth, duration: 1.1, ease: 'power2.inOut', onComplete: () => { track.append(first); ghost.remove(); gsap.set(track, { x: 0 }); busy = false; } });
  };
  const loop = () => { timer = gsap.delayedCall(2.6, () => { if (on && !document.hidden) step(); loop(); }); };
  if (!reduced) {
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !timer) loop(); else if (!on && timer) { timer.kill(); timer = null; } }).observe(sec);
    const st = { trigger: sec, start: 'top 82%', once: true };
    gsap.from($('.cl-mask > span', sec), { yPercent: 110, duration: .9, ease: 'power3.out', scrollTrigger: st });
    gsap.from($$('img', track), { opacity: 0, y: 14, duration: .7, ease: 'power2.out', stagger: .08, delay: .2, clearProps: 'opacity,transform', scrollTrigger: { ...st } });
  }
}

/* ---------- Call to action, index-2: the line is drawn, then current runs through the transformer ---------- */
if ($('.cta')) {
  const sec = $('.cta'), parts = $$('.cta__wire .cw path, .cta__wire .cw rect', sec), pulse = $('.cw-pulse', sec), tx = $('.cw-tx', sec);
  if (!reduced) {
    const st = { trigger: sec, start: 'top 80%', once: true };
    gsap.timeline({ scrollTrigger: st })
      .from($('.cta__mask > span', sec), { yPercent: 105, opacity: 0, duration: .9, ease: 'power3.out' })
      .from($('.cta__rule', sec), { scaleY: 0, duration: .5, ease: 'power2.out' }, .35)
      .from([$('.cta__text', sec), $('.cta__btn', sec)], { opacity: 0, y: 14, duration: .6, ease: 'power3.out', stagger: .14, clearProps: 'opacity,transform' }, .45);
    // draw the single-line diagram from left to right
    const draw = gsap.timeline({ paused: true });
    parts.forEach(el => {
      const L = el.getTotalLength(), b = el.getBBox();
      gsap.set(el, { strokeDasharray: L, strokeDashoffset: L });
      draw.to(el, { strokeDashoffset: 0, duration: Math.max(.3, b.width / 1042 * 1.8), ease: 'none' }, b.x / 1042 * 1.8);
    });
    gsap.set(pulse, { opacity: 0 });
    const PL = pulse.getTotalLength(), HEAD = 26;
    pulse.style.strokeDasharray = `${HEAD} ${PL + HEAD}`;
    let on = false, timer = null, ready = false;
    const run = () => {
      const o = { p: 0 };
      gsap.to(o, { p: 1, duration: 2.6, ease: 'power1.inOut', onStart: () => gsap.set(pulse, { opacity: 1 }),
        onUpdate: () => { pulse.style.strokeDashoffset = HEAD - o.p * PL; const x = pulse.getPointAtLength(Math.max(0, o.p * PL - HEAD / 2)).x; tx.classList.toggle('is-lit', x > 548 && x < 604); },
        onComplete: () => { gsap.set(pulse, { opacity: 0 }); tx.classList.remove('is-lit'); } });
    };
    const loop = () => { timer = gsap.delayedCall(4.5, () => { if (on && ready) run(); loop(); }); };
    ScrollTrigger.create({ ...st, start: 'top 85%', onEnter: () => draw.play().then(() => { ready = true; run(); }) });
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !timer) loop(); else if (!on && timer) { timer.kill(); timer = null; } }).observe(sec);
  }
}

/* ---------- Contact (index.html form) ---------- */
if ($('#enquiry')) {
  const f = $('#enquiry'), st = $('#status'), rules = [['name', '#e-name', v => v.trim() ? '' : 'Enter your name'], ['email', '#e-email', v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter an email address, such as name@company.com'], ['message', '#e-msg', v => v.trim() ? '' : 'Describe the project in a line or two']];
  const check = r => { const el = f.elements[r[0]], m = r[2](el.value), e = $(r[1]); e.textContent = m; el.setAttribute('aria-invalid', !!m); el.setAttribute('aria-describedby', e.id); return !m; };
  rules.forEach(r => f.elements[r[0]].addEventListener('input', () => { if (f.elements[r[0]].getAttribute('aria-invalid') === 'true') check(r); }));
  f.addEventListener('submit', e => {
    e.preventDefault(); const bad = rules.filter(r => !check(r)); if (bad.length) { f.elements[bad[0][0]].focus(); return; }
    const d = new FormData(f), body = `Hello JKEC team,\n\n${d.get('message')}\n\nService: ${d.get('service')}\nName: ${d.get('name')}\nEmail: ${d.get('email')}`;
    if (e.submitter?.value === 'wa') { st.textContent = 'WhatsApp is opening with your enquiry. Press send there to finish.'; const a = document.createElement('a'); a.href = 'https://wa.me/919799080907?text=' + encodeURIComponent(body); a.target = '_blank'; a.rel = 'noopener'; a.click(); }
    else { st.textContent = 'Your email app is opening with the enquiry. Press send there to finish.'; location.href = 'mailto:info@jkecllp.com?subject=' + encodeURIComponent('Project enquiry: ' + d.get('service')) + '&body=' + encodeURIComponent(body); }
  });
}
$('#year').textContent = new Date().getFullYear();

/* ---------- Contact, index-2: underline form, sent through the visitor's email app ---------- */
if ($('#ct-form')) {
  const sec = $('.ct'), f = $('#ct-form'), st = $('#ct-status');
  const rules = [
    ['name', v => v.trim().length >= 2 ? '' : 'Enter your name'],
    ['email', v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address, such as name@company.com'],
    ['phone', v => { const d = v.replace(/\D/g, ''); return /^[+\d\s()-]+$/.test(v.trim()) && d.length >= 10 && d.length <= 13 ? '' : 'Enter a phone number with at least 10 digits, such as +91 97990 80907'; }],
    ['service', v => v ? '' : 'Choose the service you need'],
    ['message', v => v.trim().length >= 10 ? '' : 'Describe the project in a line or two']
  ];
  const err = n => $('#ce-' + (n === 'message' ? 'msg' : n));
  const check = ([n, test]) => { const el = f.elements[n], m = test(el.value); err(n).textContent = m; el.setAttribute('aria-invalid', !!m); return !m; };
  rules.forEach(r => { const el = f.elements[r[0]]; el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { if (el.getAttribute('aria-invalid') === 'true') check(r); }); el.addEventListener('blur', () => { if (el.value) check(r); }); });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const bad = rules.filter(r => !check(r));
    if (bad.length) { f.elements[bad[0][0]].focus(); st.textContent = bad.length === 1 ? 'One field needs attention.' : bad.length + ' fields need attention.'; return; }
    const d = new FormData(f), body = `Hello JKEC team,\n\n${d.get('message').trim()}\n\nService: ${d.get('service')}\nName: ${d.get('name').trim()}\nEmail: ${d.get('email').trim()}\nPhone: ${d.get('phone').trim()}`;
    st.textContent = 'Your email app is opening with the enquiry filled in. Press send there to finish.';
    location.href = 'mailto:info@jkecllp.com?subject=' + encodeURIComponent('Project enquiry: ' + d.get('service')) + '&body=' + encodeURIComponent(body);
  });
  if (!reduced) {
    const at = { trigger: sec, start: 'top 78%', once: true };
    gsap.timeline({ scrollTrigger: at })
      .from($('.ct__mask > span', sec), { yPercent: 110, duration: .8, ease: 'power3.out' })
      .from([...$$('.ct__lines li', sec), ...$$('.ct__addr', sec)], { opacity: 0, y: 14, duration: .55, ease: 'power2.out', stagger: .08, clearProps: 'opacity,transform' }, .2)
      .from($('.ct__map', sec), { opacity: 0, duration: .8, ease: 'power1.out', clearProps: 'opacity' }, .5)
      .from(f, { opacity: 0, y: 28, duration: .8, ease: 'power3.out', clearProps: 'opacity,transform' }, .15)
      .fromTo($('.ct__accent', sec), { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: .5, ease: 'power2.out' }, .35)
      .from($('.ct__accent', sec), { y: 60, duration: .9, ease: 'power3.out' }, .35);
  }
}
/* ---------- Footer (.ft): one-time column reveal + underline draw ---------- */
if ($('.ft')) {
  const ft = $('.ft'), cols = $$('.ft__col', ft), heads = $$('.ft__h', ft);
  if (!reduced) {
    gsap.set(cols, { autoAlpha: 0, y: 18 }); gsap.set(heads, { '--ftl': 0 });
    ScrollTrigger.create({ trigger: ft, start: 'top 88%', once: true, onEnter: () => {
      gsap.timeline()
        .to(cols, { autoAlpha: 1, y: 0, duration: .6, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity,visibility' })
        .to(heads, { '--ftl': 1, duration: .6, stagger: .1, ease: 'power2.out' }, .2);
    } });
  }
}
addEventListener('load', () => ScrollTrigger.refresh());
})();
