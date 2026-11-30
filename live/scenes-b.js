/* Acceleration, what does not shrink, and the slowest loop. */
(() => {
'use strict';
const { add, U, C } = deck;
const { text, headline, note, credit, clamp, lerp, ease, smooth, rgba, fmt, rr, arrow, handle, pic } = U;

/* ---------- acceleration, not speed ---------- */
add({
  id: 'acceleration', title: 'Acceleration, not speed', bg: 'dark', beats: 5, durs: [2.6, 1.2, 1.6, 1.6, 1],
  notes: [
    'First what I measured, then what I bet. Measured: the host board went from version 14 to version 40 in twenty days. Twenty-six versions, more than one a day. Each one is a full turn: change, check, fix.',
    'All of the design this fall took about two months.',
    'My bet: by 2027 the same work takes two days. This is a bet, not a measurement.',
    'And the work I expect to do over the next five years will likely be one prompt by 2035. Also a bet.',
    'So the habit to change is this. We plan research by speed: how far we got last year, times the years ahead. The top dot is that plan. The bottom dot is what happens when the pace itself keeps rising. If we plan by speed, our expectation is far off, and it gets worse every year. We have to think in acceleration.',
  ],
  draw(g, S) {
    const x0 = 110, full = 1180, rows = 1 - S.q(4, .5);
    /* measured: one board, 26 versions in 20 days */
    const m = S.q(0, .8) * (1 - S.q(1, .5));
    if (m > .004) {
      pic(g, 'host_top.jpg', 110, 218, 600, 431, { alpha: m, r: 10, fit: 'cover' });
      text(g, 'the host board', 114, 684, { size: 21, color: C.dim, alpha: m });
      const n = Math.round(26 * S.p(0));
      text(g, String(n), 800, 430, { size: 230, weight: 700, color: C.sky, alpha: m });
      text(g, 'versions of one board', 1110, 356, { size: 34, weight: 700, color: C.paper, alpha: m });
      text(g, 'in 20 days', 1110, 404, { size: 34, weight: 700, color: C.paper, alpha: m });
      text(g, 'measured', 1110, 446, { size: 22, color: C.sky, alpha: m });
      const tx = 806, tw = 700, ty = 560;
      g.globalAlpha = m; g.strokeStyle = 'rgba(233,201,160,.25)'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + tw, ty); g.stroke();
      for (let k = 0; k < 26; k++) {
        const on = k < n, x = tx + tw * k / 25;
        g.fillStyle = on ? C.sky : 'rgba(233,201,160,.25)'; g.beginPath(); g.arc(x, ty, on ? 8 : 4, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      text(g, 'version 15', tx, ty + 46, { size: 22, color: C.dim, alpha: m });
      text(g, 'version 40', tx + tw, ty + 46, { size: 22, color: C.dim, alpha: m, align: 'right' });
      text(g, 'each dot is a full turn: change, check, fix', tx, ty + 100, { size: 24, color: C.paper, alpha: m });
    }
    const bar = (y, w, col, label, sub, a, tag) => {
      if (a <= .004) return;
      g.globalAlpha = a; g.fillStyle = col; rr(g, x0, y, Math.max(w, 7), 46, 7); g.fill();
      text(g, label, x0 + Math.max(w, 7) + 22, y + 33, { size: 30, weight: 700, color: col });
      if (sub) text(g, sub, x0, y - 14, { size: 20, color: C.dim });
      if (tag) text(g, 'a bet, not a measurement', x0 + Math.max(w, 7) + 22, y + 64, { size: 22, color: C.clay });
      g.globalAlpha = 1;
    };
    const a0 = S.q(1, .8) * rows, a1 = S.q(2, .8) * rows, a2 = S.q(3, .8) * rows;
    g.globalAlpha = a0; g.fillStyle = C.lit; rr(g, x0, 250, full * S.p(1), 46, 7); g.fill();
    text(g, 'this fall · two months', x0 + 18, 283, { size: 26, weight: 700, color: C.dark, alpha: smooth(.5, 1, S.p(1)) });
    text(g, 'the design work of this semester', x0, 236, { size: 22, color: C.dim });
    g.globalAlpha = 1;
    bar(322, full * 2 / 60 * S.p(2), C.sky, '2027 · two days', '', a1, true);
    g.globalAlpha = a2; g.fillStyle = C.lit; rr(g, x0, 520, full * S.p(3), 46, 7); g.fill();
    text(g, 'the next five years of work', x0 + 18, 553, { size: 26, weight: 700, color: C.dark, alpha: smooth(.5, 1, S.p(3)) });
    g.globalAlpha = 1;
    bar(592, 7 * smooth(.6, 1, S.p(3)), C.sky, '2035 · one prompt', '', a2 * smooth(.6, 1, S.p(3)), true);
    /* two dots: planned by speed, and what acceleration does */
    const tr = S.q(4, .8);
    if (tr > .004) {
      const tau = STILL ? 4.4 : S.bt % 7.5, t = Math.min(tau, 5.2), xs = x0 + 112 * t, xa = x0 + 112 * t + .5 * 54 * t * t;
      g.globalAlpha = tr;
      for (const [y, x, col, lab] of [[360, xs, C.lit, 'planned by speed: where we expect to be'], [560, xa, C.sky, 'with acceleration: where we are']]) {
        g.strokeStyle = 'rgba(233,201,160,.18)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(1500, y); g.stroke();
        g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x, y); g.stroke();
        g.fillStyle = rgba(col, .2); g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
        g.fillStyle = col; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
        text(g, lab, x0, y - 44, { size: 26, weight: 700, color: col });
      }
      const gap = smooth(60, 260, xa - xs);
      g.globalAlpha = tr * gap; g.strokeStyle = C.clay; g.lineWidth = 2.5; g.setLineDash([5, 8]);
      g.beginPath(); g.moveTo(xs, 380); g.lineTo(xs, 470); g.lineTo(xa, 470); g.lineTo(xa, 540); g.stroke(); g.setLineDash([]);
      text(g, 'how far off the plan is', (xs + xa) / 2, 506, { size: 24, weight: 700, color: C.clay, align: 'center' });
      g.globalAlpha = 1;
    }
    headline(g, S, ['Measured: one board, {sky:26 versions} in 20 days.', '{lit:Two months} of design work this fall.', 'By 2027, the same work may take {sky:two days}.',
      'By 2035, five years of work may be {sky:one prompt}.', 'So plan by {sky:acceleration}, not by {lit:speed}.']);
    note(g, S, 'the dates are Howard\'s bets · the 26 versions are counted', S.q(1, .8));
  },
});
const STILL = new URLSearchParams(location.search).has('still');

/* ---------- what does not shrink ---------- */
const WAIT = 4.3, DESIGN = 11.5;
add({
  id: 'wait', title: 'What does not shrink', bg: 'paper', beats: 4, durs: [1.4, 1.5, 1.5, 1.5],
  notes: [
    'Here is this semester as one step. Design ran from mid September to early December, about eleven weeks. Then the boards have to be ordered, made and shipped. That is about a month, and it is always about a month.',
    'Suppose AI halves the design time. The month is still there.\n(You can drag the edge between the two bars.)',
    'Design in a week, and the wait is most of the step.',
    'Design in a day, and the step is the wait. So acceleration has a floor. Whatever AI cannot shorten becomes the whole step. For us today that is the supply chain, and after it, the work done by hand.',
  ],
  draw(g, S) {
    const x0 = 110, wk = 68, y = 380, h = 118, a0 = S.q(0, .8);
    const lw = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t));
    const base = lw(lw(lw(DESIGN, DESIGN / 2, S.p(1)), 1, S.p(2)), 1 / 7, S.p(3));
    const D = clamp(S.user.D != null ? S.user.D : base, 1 / 7, DESIGN), grow = S.p(0);
    const dw = D * wk * clamp(grow * 1.6), ww = WAIT * wk * clamp((grow - .55) * 2.3);
    g.globalAlpha = a0;
    for (let w = 0; w <= 16; w += 4) {
      g.strokeStyle = C.line; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 + w * wk, y + h + 26); g.lineTo(x0 + w * wk, y + h + 38); g.stroke();
      text(g, w ? w + ' weeks' : 'start', x0 + w * wk, y + h + 66, { size: 21, color: C.gray, align: 'center' });
    }
    g.strokeStyle = C.line; g.lineWidth = 1.6; g.setLineDash([5, 8]); rr(g, x0, y, (DESIGN + WAIT) * wk, h, 8); g.stroke(); g.setLineDash([]);
    g.fillStyle = C.blue; rr(g, x0, y, Math.max(dw, 3), h, 8); g.fill();
    g.fillStyle = C.clay; rr(g, x0 + dw + 4, y, Math.max(ww - 4, 0), h, 8); g.fill();
    if (dw > 150) text(g, 'Design', x0 + 24, y + h / 2 + 12, { size: 34, weight: 700, color: C.paper });
    else text(g, 'Design', x0 + dw / 2, y - 18, { size: 24, weight: 700, color: C.blue, align: dw < 60 ? 'left' : 'center' });
    if (ww > 150) text(g, 'Boards', x0 + dw + 28, y + h / 2 + 12, { size: 34, weight: 700, color: C.paper });
    text(g, 'mid September to early December', x0 + 24, y - 20, { size: 22, color: C.gray, alpha: (1 - S.q(1, .4)) * (S.user.D == null ? 1 : 0) * smooth(.6, 1, grow) });
    text(g, 'ordered, made, shipped: always about a month', x0 + dw + 6, y + h + 116, { size: 24, weight: 700, color: C.clay, alpha: smooth(.8, 1, grow) });
    pic(g, 'frame_power.jpg', 1262, 196, 250, 250, { alpha: a0 * smooth(.6, 1, grow), r: 8 });
    text(g, 'the power board in its test frame:\nat the factory now', 1512, 480, { size: 20, color: C.clay, align: 'right', alpha: a0 * smooth(.6, 1, grow), lh: 1.3 });
    const share = WAIT / (D + WAIT), total = D + WAIT;
    text(g, Math.round(share * 100) + '%', 1490, 742, { size: 150, weight: 700, color: C.clay, align: 'right', alpha: smooth(.85, 1, grow) });
    text(g, 'of the step is waiting', 1490, 786, { size: 26, color: C.clay, align: 'right', alpha: smooth(.85, 1, grow) });
    text(g, `the whole step: about ${total >= 9.5 ? Math.round(total) : total.toFixed(1).replace('.0', '')} weeks`, x0, 742, { size: 30, weight: 700, alpha: smooth(.85, 1, grow) });
    const what = D > 11 ? 'eleven weeks of design' : D >= 1.5 ? `${D.toFixed(1).replace('.0', '')} weeks of design` : D > .8 ? 'one week of design' : `${Math.max(1, Math.round(D * 7))} ${Math.round(D * 7) > 1 ? 'days' : 'day'} of design`;
    text(g, what + ', then a month of waiting', x0, 782, { size: 22, color: C.gray, alpha: smooth(.85, 1, grow) });
    g.globalAlpha = 1;
    handle(g, S, { id: 'D', x: x0 + dw + 2, y: y + h / 2, color: C.ink, alpha: smooth(.9, 1, grow) * a0, drag: x => { S.user.D = clamp((x - x0) / wk, 1 / 7, DESIGN); } });
    headline(g, S, ['This step: eleven weeks of {blue:design}, then a month of {clay:waiting}.', 'Halve the {blue:design}, and the {clay:month} is still there.',
      '{blue:Design} in a week, and the {clay:wait} is most of the step.', '{blue:Design} in a day, and the step is the {clay:wait}.']);
    note(g, S, 'the first press is this semester · the rest are what-ifs, not plans · drag the edge', a0);
  },
});

/* ---------- the slowest loop ---------- */
add({
  id: 'loops', title: 'The slowest loop', bg: 'dark', beats: 4, durs: [1, 1, 1, 1],
  notes: [
    'What sets how long a step takes? Its slowest loop. Design, with AI: about a day a turn. That is the 26 versions in 20 days.',
    'Boards: about a month a turn, from order to delivery. This is a board in the frame it comes back in.',
    'Bonding is joining the probe to the chip, wire by wire, at a machine. By hand: two months a turn, and not fully solved. This is our own photograph, through the microscope.',
    'Watch the three counters. Design is no longer what holds us back. The loops that AI cannot see are the factory and our hands. So that is where the next step is won.',
  ],
  enter(S) { S.d.day = 0; },
  draw(g, S) {
    S.d.day += S.dt * 4;                                          /* four days pass each second */
    const day = S.d.day, last = S.q(3, .7);
    const loops = [
      { x: 310, name: 'Design', per: 1, say: 'a day a turn', where: 'in files · AI sees it', col: C.sky, a: S.q(0, .8), pic: 'host_top.jpg' },
      { x: 800, name: 'Boards', per: 30, say: 'a month a turn', where: 'in a factory', col: C.lit, a: S.q(1, .8), pic: 'frame_frontend_top.jpg' },
      { x: 1290, name: 'Bonding', per: 60, say: 'two months a turn', where: 'in our hands', col: C.clay, a: S.q(2, .8), pic: 'bond_2.jpg' },
    ];
    for (const L of loops) {
      if (L.a <= .004) continue;
      const y = 420, R = 150, turns = day / L.per, ang = -Math.PI / 2 + turns * Math.PI * 2;
      g.save(); g.beginPath(); g.arc(L.x, y, R - 15, 0, 7); g.clip();
      pic(g, L.pic, L.x - R, y - R, 2 * R, 2 * R, { fit: 'cover', alpha: L.a * .92, zoom: 1.05 });
      g.restore();
      g.globalAlpha = L.a;
      g.strokeStyle = rgba(L.col, .25); g.lineWidth = 10; g.beginPath(); g.arc(L.x, y, R, 0, 7); g.stroke();
      g.strokeStyle = L.col; g.lineCap = 'round';
      if (L.per < 3) {                                            /* too fast to follow: a blur with a tail */
        for (let i = 0; i < 14; i++) { g.globalAlpha = L.a * (1 - i / 14) * .8; g.beginPath(); g.arc(L.x, y, R, ang - i * .16 - .16, ang - i * .16); g.stroke(); }
        g.globalAlpha = L.a;
      } else { g.beginPath(); g.arc(L.x, y, R, -Math.PI / 2, -Math.PI / 2 + (turns % 1) * Math.PI * 2); g.stroke(); }
      g.fillStyle = L.col; g.beginPath(); g.arc(L.x + R * Math.cos(ang), y + R * Math.sin(ang), 13, 0, 7); g.fill();
      text(g, L.name, L.x, y - R - 40, { size: 36, weight: 700, color: C.paper, align: 'center' });
      const nT = Math.floor(turns);
      text(g, fmt(nT) + (nT === 1 ? ' turn' : ' turns'), L.x, y + R + 76, { size: 54, weight: 700, color: L.col, align: 'center' });
      text(g, L.say, L.x, y + R + 114, { size: 24, color: C.paper, align: 'center' });
      text(g, L.where, L.x, y + R + 150, { size: 22, color: C.dim, align: 'center', alpha: last });
      g.globalAlpha = 1;
    }
    text(g, `day ${fmt(day)}`, 1510, 122, { size: 26, color: C.dim, align: 'right', alpha: S.q(0, 1) });
    text(g, 'Design is no longer what holds us back. The factory and our hands are.', 800, 800, { size: 28, weight: 700, color: C.paper, align: 'center', alpha: last });
    headline(g, S, ['{sky:Design}, with AI: a day a turn.', '{lit:Boards}: a month a turn.', '{clay:Bonding} by hand: two months a turn.', 'The slowest loop sets the pace of a step.']);
    note(g, S, 'four days pass each second · the pictures are the real board, the real frame, the real bond', S.q(0, 1));
  },
});
})();
