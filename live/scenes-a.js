/* The question, how far it is, the pace, and the two measures of a step. */
(() => {
'use strict';
const { add, U, C } = deck;
const { text, headline, note, credit, clamp, lerp, ease, smooth, rgba, fmt, rng, rr, arrow, slider, handle, pic, img } = U;

/* ---------- the question: Cajal's neuron, lit where the pointer is ---------- */
add({
  id: 'question', title: 'The question', bg: 'dark', beats: 2, durs: [1.4, 1],
  notes: [
    'This is the title of a paper from 2019. Lan and Chong are two of its authors. Their answer was that physics allows it, for mouse cortex, and they listed what has to be solved. The drawing is one neuron, by Cajal.\n(Move the pointer over the neuron: it lights up.)',
    'They wrote that list before AI could help. This talk asks the same question again, now that it can. Weinan and I will take it in turns.',
  ],
  draw(g, S) {
    const a = S.q(0, 1.2), b = S.q(1, .9), m = S.mouse;
    const bx = 1140, by = 36, bh = 828, bw = bh * 890 / 1693;
    /* a light travels from the dendrites, through the cell body, down the axon; the pointer takes it over */
    const u = (S.t * .16) % 1;
    let lx = bx + bw * (.5 + .16 * Math.sin(u * 9)), ly = by + bh * (.06 + .88 * u);
    if (m.x > bx - 160 && m.x < bx + bw + 160 && m.y > 0 && m.y < 900) { lx = m.x; ly = m.y; }
    pic(g, 'cajal_neuron.png', bx, by, bw, bh, { alpha: .3 * a });
    for (let i = 0; i < 6; i++) {                                 /* a soft-edged pool of light */
      g.save(); g.beginPath(); g.arc(lx, ly, 250 - i * 36, 0, 7); g.clip();
      pic(g, 'cajal_neuron.png', bx, by, bw, bh, { alpha: .2 * a });
      g.restore();
    }
    text(g, 'Can one concurrently record\nelectrical spikes from every neuron\nin a mammalian brain?', 108, 300 + (1 - a) * 16,
      { size: 62, weight: 700, color: C.paper, alpha: a, lh: 1.14 });
    text(g, 'Kleinfeld, Luan, Mitra, Robinson, Sarpeshkar, Shepard, Xie and Harris · Neuron, 2019', 112, 536, { size: 21, color: C.dim, alpha: a });
    text(g, 'In the age of AI.', 108, 680 + (1 - b) * 14, { size: 78, weight: 700, color: C.lit, alpha: b });
    text(g, 'Weinan Wang · Howard Wang', 112, 750, { size: 26, color: C.paper, alpha: b * .85 });
    text(g, 'Drawing: Santiago Ramón y Cajal · scan: Wellcome Collection, CC BY 4.0', 112, 858, { size: 15, color: C.dim, alpha: a * .9 });
  },
});

/* ---------- how far: zoom out four times ---------- */
function lattice(g, color, spacing, ox, oy, alpha, x, y, w, h) {
  if (alpha <= .004) return;
  const keep = g.globalAlpha, dots = smooth(4.5, 8, spacing);
  g.fillStyle = color;
  if (dots < 1) { g.globalAlpha = keep * alpha * (1 - dots) * .3; g.fillRect(x, y, w, h); }      /* too fine to see one by one */
  if (dots > 0) {
    const side = spacing * .54, pad = (spacing - side) / 2;
    const sx = ox + Math.floor((x - ox) / spacing + 1e-6) * spacing, sy = oy + Math.floor((y - oy) / spacing + 1e-6) * spacing;
    g.globalAlpha = keep * alpha * dots; g.beginPath();
    for (let cx = sx; cx < x + w - spacing * .4; cx += spacing) for (let cy = sy; cy < y + h - spacing * .4; cy += spacing) g.rect(cx + pad, cy + pad, side, side);
    g.fill();
  }
  g.globalAlpha = keep;
}
const big = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e7 ? (n / 1e6).toFixed(1) + ' million' : fmt(n);
add({
  id: 'zoom', title: 'How far it is', bg: 'dark', beats: 5, durs: [1, 2.2, 2.2, 2.2, 2.6],
  notes: [
    'Every square here is one channel. This is one of our heads: 64 by 64, 4,096 channels. It is what we designed this semester. On the right is the road: real brains, in order of size.',
    'Zoom out until the picture holds 64 times as many. That is six doublings. We are now past a fruit fly, which has about 140,000 neurons. The picture is its whole brain, every neuron traced, published in 2024.',
    'Again. Seventeen million.',
    'Again. A billion. A mouse brain, 71 million, is behind us.',
    'Once more: 69 billion. A human brain has 86 billion, just above. Four zooms, 24 doublings. On this picture one head is smaller than a pixel. That is how far it is.',
  ],
  draw(g, S) {
    const v = S.view, z = S.p(1) + S.p(2) + S.p(3) + S.p(4), a0 = S.q(0, .9);
    const cx = 400, cy = 505, S0 = 440, s = S0 * Math.pow(8, -z), g0 = S0 / 64;
    const j = Math.floor(Math.min(z, 3.9999)), f = z - j;
    const origin = lev => { let o = [cx - s / 2, cy - s / 2];        /* each coarser block holds 8 x 8 of the finer ones */
      for (let L = 3; L <= lev; L++) { const gp = g0 * Math.pow(8, L - 1 - z); o = [o[0] - 3 * gp, o[1] - 3 * gp]; } return o; };
    const sp = lev => g0 * Math.pow(8, lev - z);
    const layers = [[j, 1 - f], [j + 1, f]];
    for (const [lev, al] of layers) { const o = origin(lev); lattice(g, C.lit, sp(lev), o[0], o[1], .34 * al * a0, v.l, v.t, v.r - v.l, v.b - v.t); }
    /* the head: the part we record */
    const side = Math.max(s, 3.2), hx = cx - side / 2, hy = cy - side / 2;
    g.fillStyle = C.dark; g.fillRect(hx, hy, side, side);
    if (s > 9) for (const [lev, al] of layers) { const o = origin(lev); lattice(g, C.sky, sp(lev), o[0], o[1], al * a0, hx, hy, side, side); }
    g.fillStyle = rgba(C.sky, smooth(70, 10, s) * a0); g.fillRect(hx, hy, side, side);
    const tag = smooth(150, 40, s);
    if (tag > .01) {
      g.strokeStyle = rgba(C.sky, .75 * tag); g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy, Math.max(side * .9, 15) + 3 * Math.sin(S.t * 2.6), 0, 7); g.stroke();
      g.beginPath(); g.moveTo(cx - 14, cy + 18); g.lineTo(cx - 92, cy + 122); g.stroke();
      text(g, 'one head', cx - 98, cy + 156, { size: 26, weight: 700, color: C.sky, alpha: tag, align: 'center' });
      text(g, 'smaller than a pixel here', cx - 98, cy + 188, { size: 21, color: C.sky, alpha: S.q(4, 2.4) * .9, align: 'center' });
    }
    /* the road on the right: real brains, in order of size */
    const shade = g.createLinearGradient(680, 0, 900, 0); shade.addColorStop(0, rgba(C.dark, 0)); shade.addColorStop(1, rgba(C.dark, .95));
    g.fillStyle = shade; g.fillRect(680, v.t, v.r - 680, v.b - v.t);
    const N = 4096 * Math.pow(64, z), Y = n => 770 - (Math.log2(n) - 12) / 24.32 * 520, X = 1000;
    g.globalAlpha = a0;
    g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(233,201,160,.2)'; g.beginPath(); g.moveTo(X, Y(4096)); g.lineTo(X, Y(86e9)); g.stroke();
    g.strokeStyle = C.sky; g.beginPath(); g.moveTo(X, Y(4096)); g.lineTo(X, Y(N)); g.stroke();
    const marks = [[4096, 'one head', '4,096'], [14e4, 'fruit fly', '140,000'], [71e6, 'mouse', '71 million'], [86e9, 'human brain', '86 billion']];
    for (const [n, name, count] of marks) {
      const on = N >= n * .999, y = Y(n);
      g.strokeStyle = on ? C.paper : C.dim; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 12, y); g.lineTo(X + 12, y); g.stroke();
      text(g, name, X + 30, y + 3, { size: 25, weight: 700, color: on ? C.paper : C.dim });
      text(g, count, X + 30, y + 31, { size: 21, color: C.dim });
    }
    g.globalAlpha = 1;
    const near = n => smooth(-.9, .25, Math.log2(N / n));              /* a picture lights up as the count reaches it */
    const px = 1236;
    for (let k = 0; k < 8; k++) pic(g, 'die_small.jpg', px + (k % 4) * 59, 718 + Math.floor(k / 4) * 51, 55, 47, { fit: 'cover', alpha: a0, r: 2 });
    pic(g, 'fly.png', px, 584, 250, 126, { alpha: a0 * (.2 + .8 * near(14e4)) });
    pic(g, 'mouse.jpg', px, 358, 320, 222, { alpha: a0 * (.2 + .8 * near(71e6)), blend: 'screen' });
    pic(g, 'human.png', px, 150, 330, 191, { alpha: a0 * (.25 + .75 * near(30e9)) });
    g.globalAlpha = a0;
    g.fillStyle = C.sky; g.beginPath(); g.arc(X, Y(N), 9, 0, 7); g.fill();
    text(g, big(N), X - 28, Y(N) + 11, { size: 34, weight: 700, color: C.sky, align: 'right' });
    text(g, `${Math.round(z * 6)} of 24 doublings`, X - 28, Y(N) + 42, { size: 21, color: C.dim, align: 'right' });
    g.globalAlpha = 1;
    headline(g, S, ['{sky:One head} records 4,096 channels.', 'Zoom out 64 times: past a fruit fly.', 'Again: 17 million.',
      'Again: a billion. Past a mouse.', 'Again: 69 billion. A human brain has 86.'], { maxW: 900 });
    note(g, S, 'each zoom holds 64 times as many: six doublings · 4,096 × 2²⁴ = 68.7 billion', a0);
    text(g, 'fly: FlyWire, Dorkenwald et al., Nature 2024, CC BY 4.0 · mouse: NIH · human: Gray\'s Anatomy', 88, 880, { size: 14, color: C.dim, alpha: a0 * .85 });
  },
});

/* ---------- the pace: real recordings, their trend, and what each arrival date would demand ---------- */
const D_NOW = Math.log2(5376), D_ALL = Math.log2(86e9), LEFT = D_ALL - D_NOW;      /* 23.9 doublings to go */
const REC = [[1959, 1], [1993, 148], [2003, 247], [2017, 700], [2019, 2000],       /* neurons recorded at once, with electrodes */
             [2017.5, 384, 1], [2019.6, 3072, 1], [2021.3, 30000, 1], [2022.8, 2304, 1]];   /* electrode channels in one system */
const RUNGS = [[1, 'One neuron', 'first recorded, 1959', 'cajal_neuron.png'], [302, 'Worm', '302', 'worm.jpg'], [14e4, 'Fruit fly', '140,000', 'fly.png'],
               [71e6, 'Mouse', '71 million', 'mouse.jpg', 'screen'], [86e9, 'Human brain', '86 billion', 'human.png']];
const SAME = '#5A5750';                                                           /* the colour of "the same pace as before" */
add({
  id: 'pace', title: 'The pace', bg: 'paper', beats: 4, durs: [1.8, 2.2, 2, 2],
  notes: [
    'Every dot is a real recording made with electrodes. Round dots are neurons recorded at once. Squares are the channels of one system. The scale is logarithmic, so a steady doubling is a straight line. From one neuron in 1959, the published trend is one doubling every 7.4 years. Our system, 5,376 channels, sits above that line. On the right are the same brains as before, each at the height of its neuron count.',
    'To every neuron in a human brain is 24 more doublings. Watch the time axis stretch. At 7.4 years each, we arrive in 2203.',
    'To arrive in 2050 the line has to bend. Each doubling must come faster than the one before: one a year on average. The old pace now leaves the picture on the right.\n(You can drag the dot along the top line to any year.)',
    'People in AI talk about 2030. For us that is 24 doublings in four years: one every two months. A straight line cannot do it. The doubling time itself has to shrink. These curves are not forecasts. They show what each date would demand.',
  ],
  draw(g, S) {
    const v = S.view, a0 = S.q(0, .8), L = 190, R = 1090, B = 780, T = 300, PAN = 1150;
    const xEnd = lerp(lerp(lerp(2040, 2212, S.p(1)), 2068, S.p(2)), 2040, S.p(3)), wide = smooth(100, 160, xEnd - 1955);
    const X = yr => L + (yr - 1955) / (xEnd - 1955) * (R - L), Y = d => B - d / D_ALL * (B - T), Yn = n => Y(Math.log2(n));

    /* the dark side: the ladder of brains, each at the height of its neuron count */
    g.globalAlpha = a0; g.fillStyle = C.dark; g.fillRect(PAN, v.t, v.r - PAN, v.b - v.t); g.globalAlpha = 1;
    text(g, 'neurons in one brain', PAN + 46, 212, { size: 20, color: C.dim, alpha: a0 });
    for (const [n, name, count, im, blend] of RUNGS) {
      const y = Yn(n), top = n > 1e10;
      g.globalAlpha = a0; g.lineCap = 'butt'; g.setLineDash(top ? [] : [5, 7]);
      g.strokeStyle = top ? C.ink : C.line; g.lineWidth = top ? 2 : 1.3; g.beginPath(); g.moveTo(L, y); g.lineTo(PAN, y); g.stroke();
      g.strokeStyle = top ? C.paper : 'rgba(233,201,160,.4)'; g.beginPath(); g.moveTo(PAN, y); g.lineTo(PAN + 34, y); g.stroke();
      g.setLineDash([]); g.globalAlpha = 1;
      pic(g, im, PAN + 46, y - 52, 150, 104, { alpha: a0, blend, r: im === 'worm.jpg' ? 6 : 0 });
      text(g, name, PAN + 216, y + 2, { size: 25, weight: 700, color: C.paper, alpha: a0 });
      text(g, count, PAN + 216, y + 30, { size: 20, color: C.dim, alpha: a0 });
    }

    /* axes: thin, and quieter than the data */
    g.globalAlpha = a0; g.strokeStyle = C.ink; g.lineWidth = 2;
    g.beginPath(); g.moveTo(L, T); g.lineTo(L, B + 26); g.lineTo(R, B + 26); g.stroke();
    for (const [n, lab] of [[1, '1'], [1e3, '1 thousand'], [1e6, '1 million'], [1e9, '1 billion']]) {
      const y = Yn(n); g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(L - 8, y); g.lineTo(L, y); g.stroke();
      text(g, lab, L - 16, y + 7, { size: 21, color: C.gray, align: 'right' });
    }
    g.save(); g.translate(50, 610); g.rotate(-Math.PI / 2); text(g, 'recorded at once', 0, 0, { size: 22, color: C.gray, align: 'center' }); g.restore();
    const tick = (yr, al, bold) => {
      const x = X(yr); if (x > R + 1 || al <= .01) return;
      g.globalAlpha = a0 * al; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x, B + 26); g.lineTo(x, B + 34); g.stroke();
      text(g, String(yr), x, B + 62, { size: 21, color: bold ? C.ink : C.gray, weight: bold ? 700 : 400, align: 'center' });
    };
    tick(1960, 1); tick(2000, 1); tick(2026, 1, true);
    for (const yr of [1980, 2040, 2060]) tick(yr, 1 - wide);
    for (const yr of [2050, 2100, 2150, 2200]) tick(yr, wide);
    const ox = X(2026), oy = Y(D_NOW);
    g.globalAlpha = a0; g.strokeStyle = C.line; g.lineWidth = 1.4; g.setLineDash([2, 6]); g.beginPath(); g.moveTo(ox, T); g.lineTo(ox, B + 26); g.stroke(); g.setLineDash([]);

    /* the data, clipped to the plot: a line that leaves the frame is cut at its edge */
    g.save(); g.beginPath(); g.rect(L - 14, 0, R - L + 14, 900); g.clip();
    const h = S.p(0), hy = 67 / 7.4, ends = [];
    g.globalAlpha = a0; g.strokeStyle = C.gray; g.lineWidth = 2.6; g.setLineDash([9, 7]);
    g.beginPath(); g.moveTo(X(1959), Y(0)); g.lineTo(X(1959 + 67 * h), Y(hy * h)); g.stroke(); g.setLineDash([]);
    [[2203, 1, SAME], [2050, 2, C.blue], [2030, 3, C.clay]].forEach(([year, b, col], k) => {
      const show = S.p(b); if (show <= .001) return;
      const mine = k === S.beat - 1, yr = mine && S.user.year != null ? S.user.year : year, Tt = yr - 2026, acc = (LEFT - Tt / 7.4) / (Tt * Tt), pale = S.q(b + 1, .6);
      g.globalAlpha = a0 * lerp(1, .38, pale); g.strokeStyle = col; g.lineWidth = lerp(5, 3, pale); g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(ox, oy);
      for (let i = 1; i <= 90; i++) { const s = Tt * show * i / 90; g.lineTo(X(2026 + s), Y(D_NOW + s / 7.4 + acc * s * s)); }
      g.stroke(); g.lineCap = 'butt';
      ends.push({ yr, col, pale, show, Tt, acc, mine, last: k === S.beat - 2 });
    });
    for (const [yr, n, sq] of REC) {                              /* each recording appears as the trend line reaches its year */
      const al = smooth(0, .08, h - (yr - 1959) / 67 + .05); if (al <= .01) continue;
      const x = X(yr), y = Yn(n); g.globalAlpha = a0 * al; g.strokeStyle = C.ink; g.lineWidth = 1.8; g.beginPath();
      if (sq) { g.fillStyle = C.paper; g.rect(x - 8, y - 8, 16, 16); } else { g.fillStyle = SAME; g.arc(x, y, 9, 0, 7); }
      g.fill(); g.stroke();
    }
    const here = smooth(.9, 1, h);
    g.globalAlpha = a0 * here; g.fillStyle = C.blue; g.strokeStyle = C.ink; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(ox, oy - 15); g.lineTo(ox + 13, oy); g.lineTo(ox, oy + 15); g.lineTo(ox - 13, oy); g.closePath(); g.fill(); g.stroke();
    g.restore(); g.globalAlpha = 1;

    /* labels, set on the plot */
    text(g, 'our system', ox + 20, oy + 36, { size: 23, weight: 700, color: C.blue, alpha: a0 * here });
    text(g, '5,376 channels', ox + 20, oy + 63, { size: 21, color: C.blue, alpha: a0 * here });
    const ang = Math.atan2(Y(hy) - Y(0), X(2026) - X(1959)), la = a0 * smooth(.5, 1, h) * (1 - wide);
    g.save(); g.translate(X(1996), Y(hy * 37 / 67) + 30); g.rotate(ang);
    text(g, 'trend: one doubling every 7.4 years', 0, 0, { size: 21, color: C.gray, align: 'center', alpha: la }); g.restore();
    g.globalAlpha = a0; g.strokeStyle = C.ink; g.lineWidth = 1.8;
    g.fillStyle = SAME; g.beginPath(); g.arc(L + 40, T + 50, 9, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C.paper; g.beginPath(); g.rect(L + 32, T + 78, 16, 16); g.fill(); g.stroke(); g.globalAlpha = 1;
    text(g, 'neurons, recorded with electrodes', L + 62, T + 57, { size: 21, color: C.ink, alpha: a0 });
    text(g, 'channels in one electrode system', L + 62, T + 93, { size: 21, color: C.ink, alpha: a0 });

    for (const e of ends) {
      const hx = X(e.yr), ay = smooth(.85, 1, e.show) * a0, inside = smooth(R + 40, R - 6, hx), dim = lerp(1, .5, e.pale);
      if (inside > .01) {                                         /* it arrives inside the frame: a dot on the top line, and the year */
        const right = hx > 800, tx = hx + (right ? 26 : 0), al = right ? 'right' : 'center';
        const per = e.Tt / LEFT, every = per >= 1.5 ? per.toFixed(1) + ' years' : per >= .95 ? 'year' : (per * 12 >= 1.5 ? (per * 12).toFixed(per * 12 < 9.5 ? 1 : 0).replace('.0', '') + ' months' : 'month');
        text(g, String(Math.round(e.yr)), tx, T - 30, { size: 50, weight: 700, color: e.col, align: al, alpha: ay * inside * dim });
        text(g, `one doubling every ${every}${per < 7.3 ? ', on average' : ''}`, tx, T - 86, { size: 22, color: e.col, align: al, alpha: ay * inside * (1 - e.pale) });
        if (e.mine) handle(g, S, { id: 'year', x: hx, y: T, color: e.col, alpha: ay * inside,
          drag: x => { S.user.year = clamp(1955 + (x - L) / (R - L) * (xEnd - 1955), 2028, Math.min(2203, xEnd - 2)); } });
        else { g.globalAlpha = ay * inside * dim; g.fillStyle = C.paper; g.strokeStyle = e.col; g.lineWidth = 3; g.beginPath(); g.arc(hx, T, 9, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
      }
      const sE = xEnd - 2026;
      if (inside < .99 && sE < e.Tt && (e.mine || e.last))        /* it leaves the frame: its year, with an arrow, where it goes out (only the one just left behind) */
        text(g, `${Math.round(e.yr)} →`, R - 8, Y(D_NOW + sE / 7.4 + e.acc * sE * sE) - 18, { size: 34, weight: 700, color: e.col, align: 'right', alpha: ay * (1 - inside) * lerp(1, .6, e.pale) });
    }
    headline(g, S, ['67 years: one neuron to {blue:5,376 channels}.', '24 doublings left. At the same pace: 2203.',
      'For {blue:2050}, every doubling must come faster.', 'For {clay:2030}: a doubling every two months.'], { maxW: 1050 });
    text(g, 'electrical recordings only · the curves are not forecasts: each shows what a date would demand · drag the dot', 88, 880, { size: 19, color: C.gray, alpha: a0 });
    text(g, 'neuron: Cajal · worm: K. Bradnam, CC BY-SA 2.5 · fly: FlyWire, Dorkenwald et al.,\nNature 2024, CC BY 4.0 · mouse: NIH · human: Gray\'s Anatomy', PAN + 46, 866, { size: 13, color: C.dim, alpha: a0 * .85, lh: 1.3 });
  },
});

/* ---------- the two measures of a step ---------- */
add({
  id: 'measures', title: 'Two measures of a step', bg: 'paper', beats: 4, durs: [1.2, 1.4, 1.4, 1.6],
  notes: [
    'Before the road itself, one idea. Our progress is set by two numbers. The first is how much one step gains: going from 128 channels to 512 is times four. The second is how long that step takes us. Together they are our speed.',
    'Run it forward from one head, 4,096 channels. Every neuron is 24 doublings away. At times four a step, that is twelve steps.',
    'Gain more with each step, times eight, and it is eight steps.\n(Both sliders on the right can be dragged.)',
    'Now make each step a little faster than the one before. Here, 22 percent. The eight steps fit in the time of four. That is not speed any more. It is acceleration. The 22 percent is only there to draw the picture.',
  ],
  draw(g, S) {
    const one = S.q(0, .9) * (1 - S.q(1, .5));
    if (one > .004) {                                             /* one step, drawn large */
      g.globalAlpha = one;
      const x0 = 300, x1 = 800, x2 = 1280, y0 = 690, y1 = 390, grow = S.p(0);
      g.strokeStyle = C.ink; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, clamp(grow * 2.5)), y0);
      if (grow > .4) g.lineTo(x1, lerp(y0, y1, clamp((grow - .4) * 3.3)));
      if (grow > .7) g.lineTo(lerp(x1, x2, clamp((grow - .7) * 3.3)), y1);
      g.stroke();
      const lab = smooth(.8, 1, grow); g.globalAlpha = one * lab;
      text(g, '128 channels', x0, y0 - 26, { size: 30, weight: 700 });
      text(g, '512 channels', x2, y1 - 26, { size: 30, weight: 700, align: 'right' });
      arrow(g, x0 + 6, y0 + 46, x1 - 6, y0 + 46, C.clay, 4, true);
      text(g, 'how long the step takes', (x0 + x1) / 2, y0 + 92, { size: 30, weight: 700, color: C.clay, align: 'center' });
      arrow(g, x1 + 48, y0 - 6, x1 + 48, y1 + 6, C.blue, 4, true);
      text(g, 'how much it gains', x1 + 74, (y0 + y1) / 2 - 2, { size: 30, weight: 700, color: C.blue });
      text(g, 'here × 4', x1 + 74, (y0 + y1) / 2 + 34, { size: 24, color: C.blue });
      g.strokeStyle = C.gray; g.lineWidth = 2; g.setLineDash([4, 9]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
      g.save(); g.translate((x0 + x1) / 2 - 16, (y0 + y1) / 2 - 16); g.rotate(Math.atan2(y1 - y0, x1 - x0));
      text(g, 'our speed: how much ÷ how long', 0, 0, { size: 23, color: C.gray, align: 'center' }); g.restore();
      g.globalAlpha = 1;
    }
    const ch = S.q(1, .7);
    if (ch > .004) {                                              /* the whole road */
      const X = t => 190 + t / 12.6 * 960, Y = d => 800 - d / 24 * 490;
      const gain = S.user.gain != null ? S.user.gain : Math.pow(2, 2 + S.p(2));
      const acc = S.user.acc != null ? S.user.acc : .22 * S.p(3);
      const road = (gn, ac, color, lw, al) => {
        const L = Math.log2(gn); let t = 0, d = 0, k = 0;
        g.globalAlpha = al; g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
        g.beginPath(); g.moveTo(X(0), Y(0));
        while (d < 24 - 1e-6 && k < 60) { t += Math.pow(1 - ac, k); g.lineTo(X(t), Y(d)); d = Math.min(24, d + L); g.lineTo(X(t), Y(d)); k++; }
        g.stroke(); g.globalAlpha = 1; return { steps: k, time: t };
      };
      g.globalAlpha = ch;
      g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(12.6), Y(0)); g.stroke();
      g.setLineDash([3, 7]); g.beginPath(); g.moveTo(X(0), Y(24)); g.lineTo(X(12.6), Y(24)); g.stroke(); g.setLineDash([]);
      text(g, 'every neuron · 86 billion', X(0), Y(24) - 14, { size: 21, weight: 700 });
      text(g, 'one head · 4,096', X(0) - 14, Y(0) + 6, { size: 20, color: C.gray, align: 'right', maxW: 96, lh: 1.15 });
      for (const t of [0, 4, 8, 12]) text(g, String(t), X(t), Y(0) + 32, { size: 21, color: C.gray, align: 'center' });
      text(g, 'time, counted in steps as long as today\'s', X(6.3), Y(0) + 60, { size: 21, color: C.gray, align: 'center' });
      g.fillStyle = C.ink; g.beginPath(); g.arc(X(0), Y(0), 7, 0, 7); g.fill();
      g.save(); g.beginPath(); g.rect(0, 0, X(0) + (X(12.6) - X(0) + 60) * S.p(1), 900); g.clip();
      if (S.user.gain == null && S.user.acc == null) {
        road(4, 0, C.gray, 3, .3 * S.q(2, .8) * ch);
        road(8, 0, C.blue2, 3, .34 * S.q(3, .8) * ch);
      }
      const r = road(gain, acc, acc > .005 ? C.clay : C.blue, 5.5, ch);
      g.restore();
      const px = 1250, pw = 262;
      slider(g, S, { id: 'gain', x: px, y: 350, w: pw, min: 2, max: 16, log: true, val: gain, label: 'each step gains', show: '× ' + (Math.abs(gain - Math.round(gain)) < .06 ? Math.round(gain) : gain.toFixed(1)), alpha: ch,
        set: v => { S.user.gain = v; if (S.user.acc == null) S.user.acc = acc; } });
      slider(g, S, { id: 'acc', x: px, y: 468, w: pw, min: 0, max: .45, val: acc, label: 'each step is faster by', show: Math.round(acc * 100) + '%', color: C.clay, alpha: ch * Math.max(S.q(3, .6), S.user.acc != null ? 1 : 0),
        set: v => { S.user.acc = v; if (S.user.gain == null) S.user.gain = gain; } });
      g.globalAlpha = ch;
      text(g, `${r.steps} steps`, px, 600, { size: 66, weight: 700, color: acc > .005 ? C.clay : C.blue });
      text(g, `in the time of ${r.time.toFixed(1).replace('.0', '')} of today's steps`, px, 640, { size: 21, color: C.gray, maxW: pw + 40 });
      g.globalAlpha = 1;
    }
    headline(g, S, ['Every step has two measures: {blue:how much}, and {clay:how long}.', 'At {blue:× 4} a step, every neuron is 12 steps away.',
      'Gain more each step: at {blue:× 8}, it is 8 steps.', 'Make each step faster than the last: {clay:acceleration}.']);
    text(g, 'the arithmetic of 24 doublings, not a forecast · 128 to 512 is one example of a step', 88, 890, { size: 20, color: C.gray, alpha: S.q(0, 1) });
  },
});
})();
