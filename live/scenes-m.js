/* The map of the talk: five questions. It opens with the short answer, and it comes back at each change of part:
   the question just finished shows its answer, and the next one lights up. */
(() => {
'use strict';
const { add, U, C } = deck;
const { text, headline, note, smooth, rgba, lerp, clamp, fmt, rr, pic } = U;
const STILL = new URLSearchParams(location.search).has('still');

const PARTS = [
  { q: 'How far is it?', a: '24 doublings.\nAt history\'s pace: 2203.', pic: 'human.png', fit: 'contain' },
  { q: 'Where are we?', a: '512 on the bench.\n4,096 in files.', pic: 'die.jpg' },
  { q: 'How do we\ncount progress?', a: 'In steps, each faster\nthan the last.', pic: 'host_top.jpg' },
  { q: 'What will not\nspeed up?', a: 'The factory\nand our hands.', pic: 'bond_2.jpg' },
  { q: 'What do we\ndo about it?', a: '', pic: 'cajal_round.png', fit: 'contain' },
];
const PX = i => 200 + i * 300, PY = 440, R = 112;

/* cur: the question that is next (0 to 4) · a: overall alpha · come: 0 to 1, the arrival at cur */
function drawMap(g, S, cur, a, come) {
  if (a <= .004) return;
  g.lineCap = 'round';
  g.globalAlpha = a; g.strokeStyle = 'rgba(233,201,160,.2)'; g.lineWidth = 5; g.beginPath(); g.moveTo(PX(0), PY); g.lineTo(PX(4), PY); g.stroke();
  const reach = cur === 0 ? PX(0) : lerp(PX(cur - 1), PX(cur), come);
  g.strokeStyle = C.sky; g.beginPath(); g.moveTo(PX(0), PY); g.lineTo(reach, PY); g.stroke();
  PARTS.forEach((p, i) => {
    const seen = cur === 0 ? smooth(0, .35, come * 1.5 - i * .22) : 1;             /* on the first map the five arrive one by one */
    const on = i === cur ? (cur === 0 ? seen : smooth(.6, 1, come)) : 0, done = i < cur, x = PX(i), r = R + 10 * on;
    if (seen <= .004) return;
    g.globalAlpha = a * seen;
    g.fillStyle = C.dark; g.beginPath(); g.arc(x, PY, r + 4, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(x, PY, r - 7, 0, 7); g.clip();
    const pa = a * seen * (done ? .7 : .3 + .7 * on);
    if (p.fit === 'contain') pic(g, p.pic, x - r * .82, PY - r * .82, r * 1.64, r * 1.64, { alpha: pa });
    else pic(g, p.pic, x - r, PY - r, 2 * r, 2 * r, { fit: 'cover', alpha: pa, zoom: 1.05 });
    g.restore();
    if (on > .01) { g.strokeStyle = rgba(C.sky, .22 * on); g.lineWidth = 16 + 5 * Math.sin(S.t * 2.4); g.beginPath(); g.arc(x, PY, r + 6, 0, 7); g.stroke(); }
    g.strokeStyle = on > .5 ? C.sky : done ? C.lit : 'rgba(233,201,160,.3)'; g.lineWidth = 3 + 3 * on; g.beginPath(); g.arc(x, PY, r, 0, 7); g.stroke();
    text(g, String(i + 1), x, PY - R - 38, { size: 28, weight: 700, color: on > .5 ? C.sky : C.dim, align: 'center' });
    text(g, p.q, x, PY + R + 66, { size: 32, weight: 700, color: on > .5 || done ? C.paper : C.dim, align: 'center', lh: 1.2 });
    if (done) text(g, p.a, x, PY + R + 168, { size: 26, color: C.lit, align: 'center', lh: 1.3, alpha: i === cur - 1 ? smooth(0, .5, come) : 1 });
  });
  g.globalAlpha = 1;
}

/* ---------- the short answer, then the five questions ---------- */
const AT = (() => { const a = []; let t = .7; for (let k = 0; k < 8; k++) { t += 1.25 * Math.pow(.78, k); a.push(t); } return a; })();
add({
  id: 'map1', title: 'The short answer, and the map', bg: 'dark', beats: 2, durs: [1, 2.4],
  notes: [
    'Here is the short answer, before the long one. From one head to every neuron is eight steps of times eight. If every step takes as long as the one before it, none of us sees the end. So each step has to be faster than the last. That is the whole talk.\n(Let the eight steps run. They speed up.)',
    'We get there through five questions. How far is it? Where are we today? How should we count progress? What will not speed up? And what do we do about it? Each one ends with its answer on this map.',
  ],
  draw(g, S) {
    const a0 = S.q(0, .9) * (1 - S.q(1, .5)), a1 = S.q(1, .8);
    if (a0 > .004) {
      const tb = STILL ? 99 : S.beat === 0 ? S.bt : 99; let k = 0; while (k < 8 && tb >= AT[k]) k++;
      const n = 4096 * Math.pow(8, k);
      S.d.w = STILL ? k / 8 : lerp(S.d.w || 0, k / 8, Math.min(1, S.dt * 6));
      const bx = 900, by = 250, bw = 620, bh = bw * 191 / 330;
      pic(g, 'human.png', bx, by, bw, bh, { alpha: .16 * a0 });
      g.save(); g.beginPath(); g.rect(bx, by, bw * S.d.w, bh); g.clip(); pic(g, 'human.png', bx, by, bw, bh, { alpha: .85 * a0 }); g.restore();
      text(g, n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' million' : fmt(n), 104, 470, { size: 132, weight: 700, color: C.sky, alpha: a0 });
      text(g, k === 0 ? 'channels · one head, designed this fall' : `channels · after step ${k}`, 110, 524, { size: 30, color: C.paper, alpha: a0 });
      for (let i = 0; i < 8; i++) {
        g.globalAlpha = a0; g.fillStyle = i < k ? C.sky : 'rgba(233,201,160,.22)'; rr(g, 110 + i * 92, 600, 78, 54, 8); g.fill();
        text(g, '× 8', 149 + i * 92, 636, { size: 26, weight: 700, color: i < k ? C.dark : C.dim, align: 'center' });
      }
      g.globalAlpha = 1;
      text(g, 'a human brain: 86 billion neurons', bx + bw, by + bh + 48, { size: 28, color: C.dim, align: 'right', alpha: a0 });
      note(g, S, 'drawing of the brain: Gray\'s Anatomy', a0);
    }
    drawMap(g, S, 0, a1, S.p(1));
    headline(g, S, ['The short answer: {sky:eight steps} of × 8,\neach one faster than the last.', 'Five questions take us there.']);
  },
});

/* ---------- the map again, at each change of part ---------- */
const BACK = [
  ['map2', 'The first answer', 'The goal is {sky:24 doublings} away. At history\'s pace, we arrive in 2203.',
    'So, the first answer. Every neuron is 24 doublings away. At the pace of the last 67 years we arrive in 2203, and any earlier date means each doubling has to come faster than the one before.\n(Pause.)\nIn contrast to that distance, here is where we stand today.'],
  ['map3', 'The second answer', 'Today: {sky:512 channels} on the bench, 4,096 in files.',
    'The second answer. On the bench: one chip, 512 channels, recording. In files: one head of 4,096, and a host with room for eight heads. Nothing of the head is built yet.\n(Pause.)\nTherefore the next question is not what to build. It is how to count progress, so that we plan it right.'],
  ['map4', 'The third answer', 'Count progress in {sky:steps}, and make each one faster than the last.',
    'The third answer. Count progress in steps, and make each step faster than the last. Design already does this: 26 versions in 20 days.\n(Pause.)\nBut not everything speeds up. That is the next question.'],
  ['map5', 'The fourth answer', 'Design is fast now. {sky:The factory and our hands} set the pace.',
    'The fourth answer. Design is no longer what holds us back. A board takes a month a turn at the factory. Bonding by hand takes two. Those two set the pace of every step.\n(Pause.)\nSo: what do we do about it?'],
];
BACK.forEach(([id, title, head, say], k) => add({
  id, title, bg: 'dark', beats: 1, durs: [1.6], notes: [say],
  draw(g, S) { drawMap(g, S, k + 1, S.q(0, .5), S.p(0)); headline(g, S, [head]); },
}));
})();
