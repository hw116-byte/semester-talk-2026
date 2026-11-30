/* Three principles, staying nimble, the monthly lunch, the close. */
(() => {
'use strict';
const { add, U, C } = deck;
const { text, headline, note, credit, clamp, lerp, ease, smooth, rgba, fmt, rng, rr, pic } = U;
const STILL = new URLSearchParams(location.search).has('still');

/* ---------- three principles, each shown in our own system ---------- */
add({
  id: 'principles', title: 'Three principles', bg: 'paper', beats: 4,
  notes: [
    'Three principles came out of this semester, and each one is already in the design you just saw. The first: make it fungible. By fungible I mean this: whatever we build today, a much stronger AI next year should still be able to pick up and use. In our system that is one chip, repeated: eight in a head, sixty-four at 32K. No new part.',
    'Second: build with the next step in mind. Each design is also a decision about the step after it. The host board has had eight ports since its first version, and we use one.',
    'Third: close the loop. Design, build and test as one loop, and make it turn faster every time. Every board comes back from the factory in a frame with its own test points, so it can be powered and checked alone before it goes into a stack.',
    'And one caution. AI\'s work is still my work. If I cannot explain it, the person I hand it to can tell.\n[The fixture story, told aloud.]',
  ],
  draw(g, S) {
    const rows = [
      ['Make it fungible', 'fungible: next year\'s AI can still use it', 'one chip, repeated\n8 and 64 times'],
      ['Build with the next step in mind', 'each design also decides the step after it', 'eight host ports,\none in use'],
      ['Close the loop', 'design, build, test: one loop, faster every turn', 'every board returns\nin its own test frame'],
    ];
    rows.forEach(([name, say, ours], i) => {
      const a = S.q(i, .7), y = 272 + i * 150 + (1 - a) * 16; if (a <= .004) return;
      text(g, String(i + 1), 110, y + 22, { size: 84, weight: 700, color: C.blue2, alpha: a });
      text(g, name, 210, y, { size: 42, weight: 700, alpha: a });
      text(g, say, 210, y + 40, { size: 25, color: C.gray, alpha: a });
      text(g, 'ours', 1124, y + 2, { size: 20, color: C.gray, align: 'right', alpha: a });
      text(g, ours, 1124, y + 34, { size: 25, weight: 700, color: C.blue, align: 'right', alpha: a, lh: 1.2 });
      const px = 1200, py = y - 46, ph = 128;
      if (i === 0) for (let k = 0; k < 8; k++) {                  /* the same chip, eight times; one is lifted out and put back */
        const turn = Math.floor(S.t / 1.6) % 8, u = (S.t / 1.6) % 1, lift = k === turn ? -16 * Math.sin(Math.PI * u) : 0;
        pic(g, 'die_small.jpg', px + (k % 4) * 78, py + Math.floor(k / 4) * 66 + lift, 72, 60, { fit: 'cover', alpha: a, r: 2 });
      }
      else if (i === 1) pic(g, 'host_top.jpg', px, py - 8, 312, ph + 16, { alpha: a, blend: 'multiply', ax: 0 });
      else pic(g, 'frame_frontend.jpg', px, py - 14, 312, ph + 28, { alpha: a, blend: 'multiply', ax: 0 });
    });
    const c = S.q(3, .7);
    if (c > .004) {
      g.globalAlpha = c; g.fillStyle = C.clay; rr(g, 88, 722 + (1 - c) * 14, 1424, 104, 12); g.fill();
      text(g, 'One caution: AI\'s work is still my work.', 124, 788 + (1 - c) * 14, { size: 44, weight: 700, color: C.paper });
      g.globalAlpha = 1;
    }
    headline(g, S, ['Three principles. Each one is already in {blue:our design}.']);
  },
});

/* ---------- stay nimble ---------- */
add({
  id: 'nimble', title: 'Stay nimble', bg: 'dark', beats: 3,
  notes: [
    'In business they ask what your edge is. Soon every lab has the same model, the most advanced one. So the model is not an edge.',
    'What is left is how fast we can turn. The ring is the goal. The large body is a plan that cannot change. The small one can.\n(Move the pointer: the goal follows it.)',
    'And the goal will keep moving, faster every year. Look at the two numbers: how far each one is from the goal, on average. Our edge is to be the small one: nimble, able to change and adapt.',
  ],
  enter(S) {
    S.d = { goal: { x: 800, y: 500 }, heavy: { x: 500, y: 560, vx: 0, vy: 0, trail: [], err: 0 }, light: { x: 1100, y: 430, vx: 0, vy: 0, trail: [], err: 0 }, hop: 0, R: rng(11), mx: -1, my: -1, own: 0 };
  },
  draw(g, S) {
    const d = S.d, m = S.mouse, dt = Math.min(S.dt, .04), same = S.q(0, .8) * (1 - S.q(1, .5)), run = S.q(1, .8);
    if (same > .004) {                                            /* everyone has the same model */
      for (let i = 0; i < 9; i++) {
        const x = 240 + i * 140, y = 500, a = same * smooth(0, .5, S.p(0) * 1.6 - i * .07);
        g.strokeStyle = rgba(C.sky, a); g.lineWidth = 5; g.beginPath(); g.arc(x, y, 44, 0, 7); g.stroke();
        g.fillStyle = rgba(C.sky, a * (.55 + .25 * Math.sin(S.t * 2 + i * .0))); g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill();
      }
      text(g, 'nine labs · one model', 800, 640, { size: 26, color: C.dim, align: 'center', alpha: same });
    }
    if (run > .004) {
      if (m.x > -1e3 && (m.x !== d.mx || m.y !== d.my)) { d.own = S.t; d.mx = m.x; d.my = m.y; }
      const mine = m.x > -1e3 && S.t - d.own < 2.5, every = S.beat >= 2 ? 1.05 : 1.9;
      if (mine) { d.goal.x = m.x; d.goal.y = m.y; d.hop = S.t; }
      else if (S.t - d.hop > every) { d.hop = S.t; d.goal.x = 260 + d.R() * 1080; d.goal.y = 290 + d.R() * 440; }
      const chase = (b, k, c) => {
        b.vx += (k * (d.goal.x - b.x) - c * b.vx) * dt; b.vy += (k * (d.goal.y - b.y) - c * b.vy) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        b.trail.push(b.x, b.y); if (b.trail.length > 90) b.trail.splice(0, 2);
        b.err += (Math.hypot(d.goal.x - b.x, d.goal.y - b.y) - b.err) * Math.min(1, dt / 4);
      };
      chase(d.heavy, 2.4, 1.2); chase(d.light, 70, 15);
      const trail = (b, col, w) => { for (let i = 2; i < b.trail.length; i += 2) { g.strokeStyle = rgba(col, run * .5 * i / b.trail.length); g.lineWidth = w * i / b.trail.length;
        g.beginPath(); g.moveTo(b.trail[i - 2], b.trail[i - 1]); g.lineTo(b.trail[i], b.trail[i + 1]); g.stroke(); } };
      g.lineCap = 'round'; trail(d.heavy, C.clay, 26); trail(d.light, C.sky, 9);
      g.globalAlpha = run;
      g.strokeStyle = C.paper; g.lineWidth = 3; g.beginPath(); g.arc(d.goal.x, d.goal.y, 26 + 3 * Math.sin(S.t * 4), 0, 7); g.stroke();
      g.beginPath(); g.moveTo(d.goal.x - 9, d.goal.y); g.lineTo(d.goal.x + 9, d.goal.y); g.moveTo(d.goal.x, d.goal.y - 9); g.lineTo(d.goal.x, d.goal.y + 9); g.stroke();
      text(g, 'the goal', d.goal.x, d.goal.y - 42, { size: 22, color: C.paper, align: 'center' });
      g.fillStyle = C.clay; g.beginPath(); g.arc(d.heavy.x, d.heavy.y, 46, 0, 7); g.fill();
      text(g, 'a plan that cannot change', d.heavy.x, d.heavy.y + 80, { size: 22, color: C.clay, align: 'center' });
      g.fillStyle = C.sky; g.beginPath(); g.arc(d.light.x, d.light.y, 12, 0, 7); g.fill();
      text(g, 'nimble', d.light.x + 22, d.light.y + 8, { size: 22, weight: 700, color: C.sky });
      const sc = S.q(2, .8);
      if (sc > .004) {
        g.globalAlpha = sc;
        text(g, 'average distance from the goal', 110, 790, { size: 22, color: C.dim });
        text(g, fmt(d.heavy.err), 110, 850, { size: 54, weight: 700, color: C.clay });
        text(g, fmt(d.light.err), 300, 850, { size: 54, weight: 700, color: C.sky });
      }
      g.globalAlpha = 1;
    }
    headline(g, S, ['Soon every lab has {sky:the same model}.', 'The edge is how fast we can turn.', 'The goal keeps moving. Stay {sky:light}.']);
    text(g, 'move the pointer: the goal follows it', 1510, 866, { size: 20, color: C.dim, align: 'right', alpha: run });
  },
});

/* ---------- a monthly AI lunch ---------- */
add({
  id: 'lunch', title: 'A monthly AI lunch', bg: 'paper', beats: 3,
  notes: [
    'So, one small proposal for the lab. We all use AI, a lot, and each of us differently. We almost never talk about it.',
    'Once a month, over lunch: how each of us uses it in daily work. What worked, and what did not.',
    'And when a new model comes out, we do not wait for the month. We meet and ask one question: what should it change in how we build our system? That is how a lab stays nimble.',
  ],
  draw(g, S) {
    const rows = [
      ['Today', 'everyone uses AI\neach of us a different way'],
      ['Once a month', 'what worked\nwhat did not'],
      ['When a new model comes out', 'what should it change\nin how we build?'],
    ];
    rows.forEach(([k, say], i) => {
      const a = S.q(i, .7), y = 292 + i * 176 + (1 - a) * 16;
      text(g, k, 110, y, { size: 26, weight: 700, color: i === 2 ? C.clay : C.blue2, alpha: a });
      text(g, say, 110, y + 52, { size: 42, weight: 700, alpha: a, lh: 1.2 });
    });
    /* twelve months around a table; a new model adds a meeting between two of them */
    const cx = 1300, cy = 520, R = 150, a0 = S.q(0, .9), on = Math.floor(S.t / .7) % 12, fresh = S.q(2, .8);
    g.globalAlpha = a0; g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) {
      const an = -Math.PI / 2 + i / 12 * Math.PI * 2, lit = S.beat >= 1 && i === on;
      g.fillStyle = lit ? C.blue : C.soft; g.beginPath(); g.arc(cx + R * Math.cos(an), cy + R * Math.sin(an), lit ? 17 : 12, 0, 7); g.fill();
    }
    text(g, 'twelve lunches', cx, cy + 6, { size: 26, weight: 700, color: C.gray, align: 'center', alpha: S.q(1, .8) });
    if (fresh > .004) {
      const an = -Math.PI / 2 + 4.5 / 12 * Math.PI * 2, x = cx + R * Math.cos(an), y = cy + R * Math.sin(an);
      g.globalAlpha = fresh; g.fillStyle = rgba(C.clay, .22); g.beginPath(); g.arc(x, y, 26 + 5 * Math.sin(S.t * 4), 0, 7); g.fill();
      g.fillStyle = C.clay; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
      text(g, 'a new model', x + 4, y + 54, { size: 22, weight: 700, color: C.clay, align: 'center' });
    }
    g.globalAlpha = 1;
    headline(g, S, ['We all use AI, and we almost never compare notes.', 'A proposal: once a month, over lunch, we do.', 'When {clay:a new model} comes out, we do not wait for the month.']);
  },
});

/* ---------- the close: Cajal's drawing, lit in eight steps ---------- */
const AT = (() => { const a = []; let t = .9; for (let k = 0; k < 8; k++) { t += 1.35 * Math.pow(.78, k); a.push(t); } return a; })();
add({
  id: 'close', title: 'Eight steps', bg: 'dark', beats: 2, durs: [1.2, 1],
  notes: [
    'So here is the whole talk on one picture. This is Cajal again. The small lit spot is what we can read today.',
    'From one head to every neuron is eight steps of times eight. If every step takes as long as the last, we are back on the straight line to 2203. Each one has to be faster than the last. AI shortens what it can see. Our part is to shorten the rest, and to stay nimble enough to keep changing.\n(Let the eight steps run before you say thank you.)',
  ],
  enter(S) { S.d = { k: 0, lit: 0, flash: -9 }; },
  draw(g, S) {
    const d = S.d, on = S.beat >= 1, tb = on ? (STILL ? 99 : S.bt) : 0;
    let k = 0; while (k < 8 && tb >= AT[k]) k++;
    if (k !== d.k) { d.flash = S.t; d.k = k; }
    const a = S.q(0, 1), b = S.q(1, .8);
    /* the drawing, dim; the part inside the lit circle is bright; the circle grows with each step */
    const bx = 900, by = 170, bw = 660, bh = bw * 1218 / 1496, cx = bx + bw * .5, cy = by + bh * .52, Rmax = 440;
    const target = on ? (k === 0 ? 26 : 26 + (Rmax - 26) * Math.pow(k / 8, 1.25)) : 26;
    d.lit = STILL ? target : lerp(d.lit || 26, target, Math.min(1, S.dt * 5));
    pic(g, 'cajal_round.png', bx, by, bw, bh, { alpha: .14 * a });
    for (let i = 0; i < 5; i++) {
      g.save(); g.beginPath(); g.arc(cx, cy, d.lit * (1 - i * .09) + 4, 0, 7); g.clip();
      pic(g, 'cajal_round.png', bx, by, bw, bh, { alpha: .2 * a });
      g.restore();
    }
    const fl = clamp(1 - (S.t - d.flash) / .7);
    g.strokeStyle = rgba(C.sky, (.35 + .65 * fl) * a * (1 - smooth(.86, 1, d.lit / Rmax))); g.lineWidth = 2 + 5 * fl; g.beginPath(); g.arc(cx, cy, d.lit + 4, 0, 7); g.stroke();
        text(g, 'From one head to every neuron', 110, 236, { size: 28, color: C.lit, alpha: a });
    text(g, 'Eight steps.', 108, 336 + (1 - a) * 14, { size: 96, weight: 700, color: C.paper, alpha: a });
    text(g, 'Each one faster\nthan the last.', 108, 440 + (1 - b) * 14, { size: 86, weight: 700, color: C.sky, alpha: b, lh: 1.08 });
    const n = 4096 * Math.pow(8, k);
    text(g, n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' million' : fmt(n), 110, 664, { size: 60, weight: 700, color: C.sky, alpha: a });
    text(g, k === 0 ? 'channels · one head, today' : k < 8 ? `channels · after step ${k}` : 'every neuron in a human brain is 86 billion', 112, 704, { size: 24, color: C.dim, alpha: a });
    for (let i = 0; i < 8; i++) { g.fillStyle = i < k ? C.sky : 'rgba(233,201,160,.22)'; g.globalAlpha = a; rr(g, 112 + i * 46, 732, 36, 8, 4); g.fill(); }
    g.globalAlpha = 1;
    text(g, 'Weinan Wang · Howard Wang', 112, 812, { size: 26, color: C.paper, alpha: b * .85 });
    text(g, 'Drawing: Santiago Ramón y Cajal', 112, 866, { size: 15, color: C.dim, alpha: a * .9 });
  },
});
})();
