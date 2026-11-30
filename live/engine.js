/* Every neuron · live deck engine.
   One canvas fills the window. A scene is a living picture with a few "beats" (presses).
   Scenes draw in a 1600 x 900 frame that is scaled to fit; the background fills the whole window.

   A scene is { id, title, bg: 'dark' | 'paper', beats, durs?, notes: [...], enter?(S), draw(g, S), dom? }.
   In draw:  S.p(b)   eased 0..1 progress of beat b (0 before it is reached)
             S.q(b,d) the same, but always over d seconds (for text)
             S.t, S.dt, S.beat, S.mouse {x, y, down}, S.view {l, t, r, b} (the whole window, in frame units)
             S.user   values the presenter has dragged; cleared on every press
   Add ?play=N to the address to press next N times by itself (for testing).
   Keys: right / space next, left back, N notes, O overview, F full screen, T reset the clock.
   Add ?still to the address to switch all motion off (for screenshots).
   Pictures live in live/img/ (made by make_images.py). U.pic(g, 'name.jpg', x, y, w, h, {fit, alpha, r, blend})
   draws one and returns where it landed; U.loupe(g, S, 'name.jpg', box) is a magnifier under the pointer. */
(() => {
'use strict';
const VW = 1600, VH = 900;
const C = { paper: '#ECEAE2', ink: '#272727', gray: '#767676', line: '#B7B3A4', soft: '#D3CFC4',
            blue: '#00205B', blue2: '#5B7BB0', clay: '#C4694A', clay2: '#E2AE98', green: '#8E9F6E',
            dark: '#14100D', lit: '#E9C9A0', sky: '#8FB0E8', dim: '#9A8F80' };
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const $ = id => document.getElementById(id);
const cv = $('stage'), ctx = cv.getContext('2d'), dom = $('dom');
const STILL = new URLSearchParams(location.search).has('still');
const defs = [], st = [];
let plan = {};                                    /* minutes planned for each scene, set in index.html */
let W = 0, H = 0, DPR = 1, SC = 1, OX = 0, OY = 0;
let cur = 0, last = 0, trans = null, off = null, octx = null, active = null, downAt = null, clock0 = 0, idleT = 0;

/* ---------- helpers handed to scenes ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${clamp(a)})`; };
const fmt = n => Math.round(n).toLocaleString('en-US');
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* '{clay:two words}' inside a string draws those words in C.clay, so a headline can carry the colour of the data it names.
   Coloured text is always set from the left. */
function rich(g, str, x, y, o, lh, a) {
  const base = o.color || C.ink, sp = g.measureText(' ').width, lines = [];
  for (const para of str.split('\n')) {
    const words = [[]], re = /\{(\w+):([^}]*)\}/g; let i = 0, m;
    const put = (t, col) => t.split(' ').forEach((piece, k) => { if (k) words.push([]); if (piece) words[words.length - 1].push([piece, col]); });
    while ((m = re.exec(para))) { put(para.slice(i, m.index), base); put(m[2], C[m[1]] || base); i = re.lastIndex; }
    put(para.slice(i), base);
    let line = [], lw = 0;
    for (const w of words) {
      if (!w.length) continue;
      const ww = g.measureText(w.map(q => q[0]).join('')).width;
      if (o.maxW && line.length && lw + sp + ww > o.maxW) { lines.push(line); line = []; lw = 0; }
      lw += (line.length ? sp : 0) + ww; line.push(w);
    }
    lines.push(line);
  }
  const keep = g.globalAlpha; g.globalAlpha = keep * Math.min(1, a); g.textAlign = 'left';
  lines.forEach((line, k) => { let cx = x;
    for (const w of line) { for (const [piece, col] of w) { g.fillStyle = col; g.fillText(piece, cx, y + k * lh); cx += g.measureText(piece).width; } cx += sp; } });
  g.globalAlpha = keep;
  return lines.length * lh;
}
function text(g, str, x, y, o = {}) {
  const a = o.alpha == null ? 1 : o.alpha; if (a <= .004) return 0;
  const size = o.size || 28, lh = (o.lh || 1.24) * size;
  g.font = `${o.weight || 400} ${size}px ${FONT}`;
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  g.fillStyle = o.color || C.ink;
  if ('letterSpacing' in g) g.letterSpacing = (o.track != null ? o.track : (size >= 40 ? -size * .02 : 0)) + 'px';
  if (String(str).indexOf('{') >= 0) return rich(g, String(str), x, y, o, lh, a);
  const lines = [];
  for (const para of String(str).split('\n')) {
    if (!o.maxW) { lines.push(para); continue; }
    let line = '';
    for (const w of para.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (g.measureText(t).width > o.maxW && line) { lines.push(line); line = w; } else line = t;
    }
    lines.push(line);
  }
  const keep = g.globalAlpha; g.globalAlpha = keep * Math.min(1, a);
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh));
  g.globalAlpha = keep;
  return lines.length * lh;
}

/* One headline per beat, top left. null keeps the one before it. */
function headline(g, S, list, o = {}) {
  for (let b = 0; b < list.length; b++) {
    if (!list[b]) continue;
    let nb = b + 1; while (nb < list.length && list[nb] === null) nb++;
    const inn = S.q(b, .55), out = nb < list.length ? S.q(nb, .4) : 0, a = inn * (1 - out);
    if (a <= .004) continue;
    text(g, list[b], o.x || 88, (o.y || 122) + (1 - inn) * 14 - out * 10,
      { size: o.size || 50, weight: 700, color: o.color || (S.def.bg === 'paper' ? C.ink : C.paper), alpha: a, maxW: o.maxW || 1400, lh: 1.14 });
  }
}
const note = (g, S, str, a = 1) => text(g, str, 88, 858, { size: 20, color: S.def.bg === 'paper' ? C.gray : C.dim, alpha: a });

function rr(g, x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); g.beginPath(); g.roundRect(x, y, w, h, r); }
function arrow(g, x1, y1, x2, y2, color, lw = 3, both = false) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 5 + lw * 2.2;
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  const head = (x, y, an) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - h * Math.cos(an - .42), y - h * Math.sin(an - .42));
    g.lineTo(x - h * Math.cos(an + .42), y - h * Math.sin(an + .42)); g.closePath(); g.fill(); };
  head(x2, y2, a); if (both) head(x1, y1, a + Math.PI);
}

/* A control is something the presenter can drag. Scenes register them while drawing. */
function control(S, id, hit, drag) { S.controls.push({ id, hit, drag }); }
function slider(g, S, o) {            /* o: id, x, y, w, min, max, val, set, label, show, color, log, alpha */
  const a = o.alpha == null ? 1 : o.alpha; if (a <= .01) return;
  const paper = S.def.bg === 'paper', col = o.color || (paper ? C.blue : C.sky);
  const to = v => o.log ? Math.log(v / o.min) / Math.log(o.max / o.min) : (v - o.min) / (o.max - o.min);
  const from = t => o.log ? o.min * Math.pow(o.max / o.min, t) : o.min + t * (o.max - o.min);
  const k = clamp(to(o.val)), keep = g.globalAlpha; g.globalAlpha = keep * a;
  text(g, o.label, o.x, o.y - 26, { size: 21, color: paper ? C.gray : C.dim });
  text(g, o.show, o.x + o.w, o.y - 26, { size: 26, weight: 700, color: col, align: 'right' });
  g.lineCap = 'round'; g.lineWidth = 6;
  g.strokeStyle = paper ? C.soft : 'rgba(233,201,160,.22)'; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + o.w, o.y); g.stroke();
  g.strokeStyle = col; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + o.w * k, o.y); g.stroke();
  g.fillStyle = paper ? C.paper : C.dark; g.strokeStyle = col; g.lineWidth = 4;
  g.beginPath(); g.arc(o.x + o.w * k, o.y, 13, 0, 7); g.fill(); g.stroke();
  g.globalAlpha = keep;
  if (a > .6) control(S, o.id, (x, y) => x > o.x - 24 && x < o.x + o.w + 24 && Math.abs(y - o.y) < 30,
    x => o.set(from(clamp((x - o.x) / o.w))));
}
function handle(g, S, o) {            /* o: id, x, y, color, drag(x, y), alpha, r */
  const a = o.alpha == null ? 1 : o.alpha; if (a <= .01) return;
  const r = o.r || 14, pulse = 1 + .12 * Math.sin(S.t * 3.2), keep = g.globalAlpha; g.globalAlpha = keep * a;
  g.fillStyle = rgba(o.color, .18); g.beginPath(); g.arc(o.x, o.y, r * 1.9 * pulse, 0, 7); g.fill();
  g.fillStyle = S.def.bg === 'paper' ? C.paper : C.dark; g.strokeStyle = o.color; g.lineWidth = 4.5;
  g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.fill(); g.stroke();
  g.globalAlpha = keep;
  if (a > .6) control(S, o.id, (x, y) => Math.hypot(x - o.x, y - o.y) < r + 26, o.drag);
}

/* ---------- pictures ---------- */
const PICV = 3, IMG = {};
function img(name) {
  let im = IMG[name];
  if (!im) { im = IMG[name] = new Image(); im.src = 'img/' + name + '?v=' + PICV; }
  return im.complete && im.naturalWidth ? im : null;
}
/* o: fit 'contain' (default) or 'cover' · alpha · r corner radius · blend ('multiply' drops a white ground on paper,
   'screen' drops a black ground on dark) · zoom, fx, fy for cover · ax, ay to place a contained picture in its box */
function pic(g, name, x, y, w, h, o = {}) {
  const im = img(name), a = o.alpha == null ? 1 : o.alpha;
  if (!im || a <= .004) return null;
  const iw = im.naturalWidth, ih = im.naturalHeight;
  let dx = x, dy = y, dw = w, dh = h, sx = 0, sy = 0, sw = iw, sh = ih;
  if (o.fit === 'cover') {
    const s = Math.max(w / iw, h / ih) * (o.zoom || 1);
    sw = w / s; sh = h / s; sx = (iw - sw) * (o.fx == null ? .5 : o.fx); sy = (ih - sh) * (o.fy == null ? .5 : o.fy);
  } else {
    const s = Math.min(w / iw, h / ih); dw = iw * s; dh = ih * s;
    dx = x + (w - dw) * (o.ax == null ? .5 : o.ax); dy = y + (h - dh) * (o.ay == null ? .5 : o.ay);
  }
  g.save(); g.globalAlpha *= clamp(a);
  if (o.r) { rr(g, dx, dy, dw, dh, o.r); g.clip(); }
  if (o.blend) g.globalCompositeOperation = o.blend;
  g.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
  g.restore();
  return { x: dx, y: dy, w: dw, h: dh, sx, sy, sw, sh };
}
/* A magnifier over a picture that pic() has drawn. It follows the pointer; with o.auto it wanders when the pointer is away. */
function loupe(g, S, name, b, o = {}) {
  const im = img(name), a = o.alpha == null ? 1 : o.alpha; if (!im || !b || a <= .01) return;
  let mx = S.mouse.x, my = S.mouse.y;
  if (!(mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h)) {
    if (!o.auto) return;
    mx = b.x + b.w * (.5 + .3 * Math.sin(S.t * .43)); my = b.y + b.h * (.5 + .28 * Math.sin(S.t * .29 + 1.3));
  }
  const R = o.R || 120, z = o.zoom || 3, kx = b.sw / b.w, ky = b.sh / b.h;
  const ix = b.sx + (mx - b.x) * kx, iy = b.sy + (my - b.y) * ky;
  g.save(); g.globalAlpha *= a;
  g.beginPath(); g.arc(mx, my, R, 0, 7); g.clip();
  g.fillStyle = S.def.bg === 'paper' ? C.paper : C.dark; g.fillRect(mx - R, my - R, 2 * R, 2 * R);
  g.drawImage(im, ix - R * kx / z, iy - R * ky / z, 2 * R * kx / z, 2 * R * ky / z, mx - R, my - R, 2 * R, 2 * R);
  g.restore();
  g.save(); g.globalAlpha *= a; g.strokeStyle = o.color || (S.def.bg === 'paper' ? C.ink : C.paper); g.lineWidth = 3;
  g.beginPath(); g.arc(mx, my, R, 0, 7); g.stroke(); g.restore();
}
const credit = (g, S, str, a = 1) => text(g, str, 1512, 858, { size: 15, color: S.def.bg === 'paper' ? C.gray : C.dim, alpha: a * .9, align: 'right' });
const U = { VW, VH, C, FONT, STILL, clamp, lerp, ease, smooth, rgba, fmt, rng, text, headline, note, rr, arrow, control, slider, handle, img, pic, loupe, credit };

/* ---------- scene state ---------- */
function makeState(def, i) {
  const S = { def, i, beat: 0, r: new Float32Array(def.beats), t: 0, dt: 0, bt: 0, controls: [], user: {},
    mouse: { x: -1e4, y: -1e4, down: false }, view: { l: 0, t: 0, r: VW, b: VH }, d: {} };
  const dur = b => (def.durs && def.durs[b]) || .9;
  S.p = b => b < def.beats ? ease(S.r[b]) : 0;
  S.q = (b, d = .5) => b < def.beats ? ease(clamp(S.r[b] * dur(b) / d)) : 0;
  S.dur = dur;
  return S;
}
function enter(i, atEnd, beat) {
  const S = st[i];
  S.beat = beat != null ? clamp(beat, 0, S.def.beats - 1) : atEnd ? S.def.beats - 1 : 0;
  for (let b = 0; b < S.def.beats; b++) S.r[b] = (atEnd || beat != null) && b <= S.beat ? 1 : 0;
  if (S.beat === 0) S.r[0] = STILL ? 1 : 0;
  S.t = 0; S.bt = 0; S.user = {}; S.mouse.x = S.mouse.y = -1e4;
  if (S.def.enter) S.def.enter(S, U);
}
function tick(S, dt) {
  S.dt = dt; S.t += dt; S.bt += dt;
  for (let b = 0; b < S.def.beats; b++) {
    const target = b <= S.beat ? 1 : 0;
    if (STILL) { S.r[b] = target; continue; }
    const step = dt / S.dur(b);
    S.r[b] = target ? Math.min(1, S.r[b] + step) : Math.max(0, S.r[b] - step * 2.5);
  }
}
function drawScene(g, S) {
  g.save();
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = 1;
  g.fillStyle = S.def.bg === 'paper' ? C.paper : C.dark; g.fillRect(0, 0, W, H);
  g.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
  S.controls.length = 0;
  S.view.l = -OX / SC; S.view.t = -OY / SC; S.view.r = S.view.l + W / SC; S.view.b = S.view.t + H / SC;
  try { S.def.draw(g, S, U); } catch (e) { if (!S.err) { S.err = 1; console.error('scene', S.def.id, e); } }
  g.restore();
}

/* ---------- DOM layers (a scene may place one frame, such as the 3D viewer) ---------- */
function domLayer(S, visible) {
  const d = S.def.dom; if (!d) return;
  if (!S.el) {
    if (!visible) return;
    S.el = document.createElement('div');
    Object.assign(S.el.style, { left: d.x + 'px', top: d.y + 'px', width: d.w + 'px', height: d.h + 'px' });
    S.el.innerHTML = d.html; dom.appendChild(S.el);
  }
  const a = visible ? clamp(d.show(S)) : 0;
  S.el.style.opacity = a; S.el.style.display = a < .01 ? 'none' : 'block'; S.el.style.pointerEvents = a > .8 ? 'auto' : 'none';
}

/* ---------- the loop ---------- */
function frame(ts) {
  const dt = Math.min(1, (ts - last) / 1000 || 0); last = ts;      /* real time, so a slow machine skips instead of lagging */
  const S = st[cur];
  tick(S, dt);
  if (trans) {
    trans.t += dt / .65; const A = st[trans.from];
    if (trans.t >= 1 || STILL) trans = null;
    else {
      tick(A, dt); drawScene(ctx, A); drawScene(octx, S);
      const e = ease(trans.t), s = 1 + .035 * (1 - e) * trans.dir;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = e;
      ctx.translate(cv.width / 2, cv.height / 2); ctx.scale(s, s); ctx.translate(-cv.width / 2, -cv.height / 2);
      ctx.drawImage(off, 0, 0); ctx.restore();
    }
  }
  if (!trans) drawScene(ctx, S);
  st.forEach((x, i) => domLayer(x, i === cur && !trans));
  if (performance.now() - idleT > 2600) document.body.classList.add('idle');
  if (!$('notes').hidden) meta();
  requestAnimationFrame(frame);
}

/* ---------- moving through the talk ---------- */
function go(i, atEnd, beat) {
  i = clamp(i, 0, defs.length - 1);
  if (i === cur) { if (beat != null) { enter(i, false, beat); sync(); } return; }
  trans = { from: cur, to: i, t: 0, dir: i > cur ? 1 : -1 }; cur = i; enter(i, atEnd, beat); sync();
}
function next() {
  if (!clock0) clock0 = performance.now();
  $('help').style.opacity = 0;
  const S = st[cur];
  if (S.beat < S.def.beats - 1) { S.beat++; S.bt = 0; S.user = {}; sync(); }
  else if (cur < defs.length - 1) go(cur + 1, false);
}
function prev() {
  const S = st[cur];
  if (S.beat > 0) { S.beat--; S.bt = 0; S.user = {}; sync(); }
  else if (cur > 0) go(cur - 1, true);
}
function meta() {
  const S = st[cur], el = $('notes'), s = clock0 ? Math.floor((performance.now() - clock0) / 1000) : 0;
  const mmss = x => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(Math.round(x) % 60).padStart(2, '0')}`;
  const by = 60 * defs.slice(0, cur + 1).reduce((t, d) => t + (plan[d.id] || 0), 0), late = s - by;
  el.querySelector('.meta').textContent = `${S.def.title}\nscene ${cur + 1} of ${defs.length} · press ${S.beat + 1} of ${S.def.beats}\n` +
    `${mmss(s)}` + (by ? `  ·  leave this scene by ${mmss(by)}` + (late > 30 ? `  ·  ${mmss(late)} behind` : '') : '');
  el.querySelector('.meta').style.whiteSpace = 'pre';
}
function sync() {
  const S = st[cur];
  history.replaceState(null, '', `#${cur + 1}.${S.beat + 1}`);
  $('notes').querySelector('p').textContent = (S.def.notes && S.def.notes[S.beat]) || '';
  meta();
  let done = 0, all = 0; defs.forEach((d, i) => { all += d.beats; if (i < cur) done += d.beats; }); done += S.beat + 1;
  $('bar').style.width = (100 * done / all) + '%';
  document.title = `${S.def.title} · Every neuron`;
}
function overview(show) {
  const el = $('over'); el.hidden = show == null ? !el.hidden : !show;
  if (el.hidden) return;
  el.innerHTML = '';
  defs.forEach((d, i) => {
    const b = document.createElement('button');
    const min = plan[d.id], by = defs.slice(0, i + 1).reduce((t, x) => t + (plan[x.id] || 0), 0);
    b.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span></span><small>${d.beats} ${d.beats > 1 ? 'presses' : 'press'}` +
      (min ? ` · ${min} min · done by ${Math.floor(by)}:${String(Math.round(by % 1 * 60)).padStart(2, '0')}` : '') + `</small>`;
    b.querySelector('span').textContent = d.title;
    if (i === cur) b.setAttribute('aria-current', 'true');
    b.onclick = () => { overview(false); go(i, false); };
    el.appendChild(b);
  });
}
function fromHash() {
  const m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash); if (!m) return false;
  go(+m[1] - 1, false, m[2] ? +m[2] - 1 : 0); return true;
}

/* ---------- input ---------- */
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  if (!off) { off = document.createElement('canvas'); octx = off.getContext('2d'); }
  off.width = cv.width; off.height = cv.height;
  SC = Math.min(W / VW, H / VH); OX = (W - VW * SC) / 2; OY = (H - VH * SC) / 2;
  dom.style.transform = `translate(${OX}px,${OY}px) scale(${SC})`;
}
const at = e => ({ x: (e.clientX - OX) / SC, y: (e.clientY - OY) / SC });
function wake() { idleT = performance.now(); document.body.classList.remove('idle'); }
function wire() {
  addEventListener('resize', resize);
  addEventListener('hashchange', fromHash);
  cv.addEventListener('pointerdown', e => {
    wake(); const S = st[cur], m = at(e); Object.assign(S.mouse, m, { down: true });
    downAt = { x: e.clientX, y: e.clientY };
    const c = S.controls.find(c => c.hit(m.x, m.y));
    if (c) { active = c.id; cv.setPointerCapture(e.pointerId); c.drag(m.x, m.y); }
  });
  cv.addEventListener('pointermove', e => {
    wake(); const S = st[cur], m = at(e); Object.assign(S.mouse, m);
    if (active) { const c = S.controls.find(c => c.id === active); if (c) c.drag(m.x, m.y); }
    cv.style.cursor = active || S.controls.some(c => c.hit(m.x, m.y)) ? 'grab' : '';
  });
  const up = e => {
    const S = st[cur]; S.mouse.down = false;
    if (active) { active = null; downAt = null; return; }
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 7) next();
    downAt = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', () => { active = null; downAt = null; });
  cv.addEventListener('pointerleave', () => { st[cur].mouse.x = st[cur].mouse.y = -1e4; });
  $('next').onclick = next; $('prev').onclick = prev;
  addEventListener('blur', () => setTimeout(() => { if (document.activeElement && document.activeElement.tagName === 'IFRAME') { document.activeElement.blur(); focus(); } }, 0));
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace' || k === 'ArrowUp') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, false);
    else if (k === 'End') go(defs.length - 1, false);
    else if (k === 'n' || k === 'N') { $('notes').hidden = !$('notes').hidden; sync(); }
    else if (k === 'o' || k === 'O') overview();
    else if (k === 'Escape') overview(false);
    else if (k === 't' || k === 'T') { clock0 = performance.now(); }
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
  });
}

window.deck = {
  U, C, add: d => defs.push(d),
  minutes(m) { plan = m; },
  order(ids) { defs.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); },      /* the talk's order is set in index.html */
  start() {
    defs.forEach((d, i) => st.push(makeState(d, i)));
    resize(); wire(); wake();
    cur = -1; const m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash);
    cur = m ? clamp(+m[1] - 1, 0, defs.length - 1) : 0;
    enter(cur, false, m && m[2] ? +m[2] - 1 : null); sync();
    setTimeout(() => { $('help').style.opacity = 0; }, 6000);
    const play = +new URLSearchParams(location.search).get('play');        /* ?play=3 presses next three times, for testing */
    if (play) { let n = 0; const id = setInterval(() => { next(); if (++n >= play) clearInterval(id); }, 2600); }
    requestAnimationFrame(frame);
  },
  go, next, prev, state: () => st[cur],
};
})();
