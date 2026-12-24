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
  const sync = () => { b.textContent = v.paused ? '▶' : 'Ⅱ'; b.setAttribute('aria-label', v.paused ? 'Play banner video' : 'Pause banner video'); };
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  b.addEventListener('click', () => { if (v.paused) { held = false; v.play().catch(sync); } else { held = true; v.pause(); } });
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
  const sec = $('.about'), stack = $('.about-stack'), imgs = $$('img', stack), paras = $$('.about-text');
  // words fill from pale to black as the copy is read
  const words = paras.map(p => SplitText.create(p, { type: 'words' }).words);
  const fill = (w, st) => gsap.fromTo(w, { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { scrub: .4, ...st } });
  // the photo opens out from a cropped frame as the section arrives
  gsap.fromTo(stack, { clipPath: 'inset(16% 26% 16% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top 92%', end: 'top 8%', scrub: true } });
  gsap.fromTo(imgs[0], { scale: 1.28 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    // hold the section while the copy fills in and the photos change
    fill(words[0], { trigger: sec, start: 'top 55%', end: 'top top' });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=150%', pin: true, anticipatePin: 1, scrub: true } });
    imgs.slice(1).forEach((im, i) => {
      // slanted wipe, the same angle as the bolt in the logo
      tl.fromTo(im, { clipPath: 'polygon(100% 0%,140% 0%,140% 100%,130% 100%)', scale: 1.22 }, { clipPath: 'polygon(-32% 0%,140% 0%,140% 100%,0% 100%)', scale: 1, duration: 4 }, i * 6)
        .fromTo(imgs[i], { xPercent: 0 }, { xPercent: -12, duration: 4 }, i * 6);
    });
    tl.fromTo(words[1], { opacity: .16 }, { opacity: 1, stagger: .2, duration: 1 }, 2);
    tl.to({}, { duration: .5 });
  });
  mm.add('(max-width: 900px)', () => {
    words.forEach((w, i) => fill(w, { trigger: paras[i], start: 'top 88%', end: 'bottom 62%' }));
  });
}
if (reduced) $$('.about-stack img').slice(1).forEach(i => i.remove());

/* ---------- Services ---------- */
{
  const panels = $$('.panel'); let open = 0, hover = 0;
  const loops = panels.map((p, i) => {
    const tl = gsap.timeline({ paused: true }), f = $$('.f path', p);
    if (reduced) { if (i === 3) wave(p, 0); return tl; }
    if (i === 3) {
      tl.to($('.rotor', p), { rotation: 360, svgOrigin: '70 60', duration: 2.4, ease: 'none', repeat: -1 }, 0);
      const s = { t: 0 }; tl.to(s, { t: Math.PI * 2, duration: 1.6, ease: 'none', repeat: -1, onUpdate: () => wave(p, s.t) }, 0);
    } else {
      f.forEach((l, k) => { l.setAttribute('pathLength', 100); l.style.strokeDasharray = '26 74'; tl.fromTo(l, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: i === 0 ? 1.5 : 1.8, ease: 'none', repeat: -1 }, k * .12); });
      if (i === 2) { tl.fromTo($('.panto', p), { x: -40 }, { x: 640, duration: 5, ease: 'none', repeat: -1 }, 0); tl.to($('.spark', p), { attr: { r: 8 }, duration: .07, repeat: -1, yoyo: true, repeatDelay: .23 }, 0); }
    }
    return tl;
  });
  function wave(p, t) {
    $$('.wave path', p).forEach((w, k) => { let d = ''; for (let x = 118; x <= 600; x += 7) d += (d ? 'L' : 'M') + x + ' ' + (60 - Math.sin((x - 118) / 34 - t + k * 2.094) * 40 * clamp((x - 118) / 90)).toFixed(1); w.setAttribute('d', d); });
  }
  let visible = false;
  const run = () => loops.forEach((l, i) => (visible && i === open) ? l.play() : l.pause());
  function select(i) {
    if (i === open) return; open = i;
    panels.forEach((p, k) => { p.classList.toggle('is-open', k === i); $('button', p).setAttribute('aria-expanded', k === i); });
    run(); if (small()) setTimeout(() => ScrollTrigger.refresh(), 850);
  }
  panels.forEach((p, i) => {
    p.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || small()) return; clearTimeout(hover); hover = setTimeout(() => select(i), 140); });
    p.addEventListener('pointerleave', () => clearTimeout(hover));
    const b = $('button', p); b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (i + d + 4) % 4; select(n); $('button', panels[n]).focus(); });
    if (!reduced) p.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = p.getBoundingClientRect(); gsap.to($('.panel__img', p), { x: ((e.clientX - r.left) / r.width - .5) * -22, y: ((e.clientY - r.top) / r.height - .5) * -14, duration: 1.1, ease: 'power3.out', overwrite: 'auto' }); });
  });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }, { threshold: .1 }).observe($('.panels'));
  if (!reduced && !small()) gsap.from(panels, { yPercent: 34, clipPath: 'inset(0% 0% 100% 0%)', duration: 1.25, ease: 'expo.out', stagger: .1, clearProps: 'transform,clipPath', scrollTrigger: { trigger: '.panels', start: 'top 84%' } });
}

/* ---------- Energy journey: suspended cables, live current ---------- */
(() => {
  const sec = $('.journey'), stage = $('.journey__stage'), world = $('.world'), cv = $('#wire'), ctx = cv.getContext('2d');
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
  ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', onUpdate: s => { want = s.progress * D; rail.style.transform = `scaleX(${s.progress})`; }, onRefresh: s => { want = s.progress * D; } });
  gsap.ticker.add((t, dt) => { if (!on) return; cur += (want - cur) * (1 - Math.exp(-dt / 110)); if (Math.abs(want - cur) < .004) cur = want; paint(cur); if (ready && !v.seeking && Math.abs(v.currentTime - cur) > .03) v.currentTime = Math.min(cur, (v.duration || D) - .06); });
  paint(0);
})();

/* ---------- Our work ---------- */
const sheet = $('#sheet'); let from = null;
{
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

/* ---------- Contact ---------- */
{
  const f = $('#enquiry'), st = $('#status'), rules = [['name', '#e-name', v => v.trim() ? '' : 'Enter your name'], ['email', '#e-email', v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter an email address, such as name@company.com'], ['message', '#e-msg', v => v.trim() ? '' : 'Describe the project in a line or two']];
  const check = r => { const el = f.elements[r[0]], m = r[2](el.value), e = $(r[1]); e.textContent = m; el.setAttribute('aria-invalid', !!m); el.setAttribute('aria-describedby', e.id); return !m; };
  rules.forEach(r => f.elements[r[0]].addEventListener('input', () => { if (f.elements[r[0]].getAttribute('aria-invalid') === 'true') check(r); }));
  f.addEventListener('submit', e => {
    e.preventDefault(); const bad = rules.filter(r => !check(r)); if (bad.length) { f.elements[bad[0][0]].focus(); return; }
    const d = new FormData(f), body = `Hello JKEC team,\n\n${d.get('message')}\n\nService: ${d.get('service')}\nName: ${d.get('name')}\nEmail: ${d.get('email')}`;
    if (e.submitter?.value === 'wa') { st.textContent = 'WhatsApp is opening with your enquiry. Press send there to finish.'; const a = document.createElement('a'); a.href = 'https://wa.me/919799080907?text=' + encodeURIComponent(body); a.target = '_blank'; a.rel = 'noopener'; a.click(); }
    else { st.textContent = 'Your email app is opening with the enquiry. Press send there to finish.'; location.href = 'mailto:info@jkecllp.com?subject=' + encodeURIComponent('Project enquiry: ' + d.get('service')) + '&body=' + encodeURIComponent(body); }
  });
  $('#year').textContent = new Date().getFullYear();
}
addEventListener('load', () => ScrollTrigger.refresh());
})();
