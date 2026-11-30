/* The scenes made from Howard's own work: the chip and its recording, the system, the four boards, bonding by hand.
   Every picture here is real: a photograph, a render of the board files, or a screenshot of the recording software. */
(() => {
'use strict';
const { add, U, C } = deck;
const { text, headline, note, credit, clamp, lerp, smooth, rgba, fmt, rr, pic, loupe, img } = U;

/* ---------- where we are: one chip ---------- */
add({
  id: 'chip', title: 'Where we are: one chip', bg: 'dark', beats: 3, durs: [1.2, 1.2, 1.2],
  notes: [
    'So where are we on that road? Here. This is the chip everything in this talk is built from. One chip records 512 channels and can stimulate on 128. It is about 8 by 7 millimetres.\n(Move the pointer over the chip: it magnifies.)',
    'And it works. This is a real recording from the chip, made this month with the software written this semester. Every small box is one channel, drawn where it sits on the chip. Red frames are the stimulator channels.\n[Howard: say what the chip was connected to for this recording.]',
    'The same recording, 24 channels, half a second. So this is our place on the road today: 512 channels, working on the bench. Everything after this slide is about getting from 512 to more.',
  ],
  draw(g, S) {
    const a0 = S.q(0, .9), a1 = S.q(1, .8), a2 = S.q(2, .8);
    const die = a0 * (1 - a1);
    if (die > .004) {
      const zoom = 1 + .015 * Math.sin(S.t * .5);
      g.save(); g.translate(468, 512); g.scale(zoom, zoom); g.translate(-468, -512);
      const b = pic(g, 'die.jpg', 88, 190, 760, 650, { alpha: die, r: 8 });
      g.restore();
      loupe(g, S, 'die.jpg', b, { alpha: die, R: 135, zoom: 3.2, auto: true });
      text(g, '512', 940, 400, { size: 190, weight: 700, color: C.sky, alpha: die });
      text(g, 'channels to record', 946, 450, { size: 32, color: C.paper, alpha: die });
      text(g, '128', 940, 600, { size: 110, weight: 700, color: C.clay, alpha: die });
      text(g, 'channels to stimulate', 946, 644, { size: 32, color: C.paper, alpha: die });
      text(g, '12 bit · 31.25 kS/s per channel\n4 to 5 µV of noise · 8.1 × 7 mm', 946, 720, { size: 22, color: C.dim, alpha: die, lh: 1.5 });
    }
    const map = a1 * (1 - a2);
    if (map > .004) {
      const b = pic(g, 'rec_map.png', 88, 178, 1424, 640, { alpha: map, r: 8 });
      loupe(g, S, 'rec_map.png', b, { alpha: map, R: 150, zoom: 3, auto: true });
    }
    if (a2 > .004) {
      const b = pic(g, 'rec_rows.png', 88, 178, 1424, 640, { alpha: a2, r: 8 });
      loupe(g, S, 'rec_rows.png', b, { alpha: a2, R: 150, zoom: 2.6 });
    }
    headline(g, S, ['Where we are today: one chip.', 'All 512 channels, recording.', 'This is our place on the road: 512.']);
    note(g, S, 'a real recording from the chip, this month · half a second · band 300 to 6,000 Hz · red: stimulator channels', a1);
    note(g, S, 'the pointer is a magnifier', die);
  },
});

/* ---------- the 4K system: one chip, eight times, and eight times again ---------- */
add({
  id: 'system', title: 'The 4K system', bg: 'paper', beats: 4, durs: [1.2, 1.8, 1.8, 1.2],
  notes: [
    'The chip is fixed. We did not redesign it. Everything we designed this semester is a way to repeat it.',
    'The same chip, eight times, is one head: 4,096 channels to record, 1,024 to stimulate, in 23 by 47 by 14 millimetres, on one cable.',
    'The same head, eight times, is 32,768. Nothing in this picture is a new part. That is what makes it one step of times eight, and not a new project.',
    'This is the real design, from the board files: eight heads, one cable each, and one host board. That is all there is. Drag it to turn it. Click a board to see what it does.',
  ],
  dom: { x: 100, y: 180, w: 1400, h: 610, show: S => S.q(3, .9),
    html: '<iframe src="../assets/overview-3d/index.html?embed=1&amp;approach=custom" title="The recording system in 3D" allow="fullscreen"></iframe>' },
  draw(g, S) {
    const cw = 112, chh = 96, cg = 14, hw = 4 * cw + 3 * cg, hh = 2 * chh + cg, hg = 56, tw = 2 * hw + hg, th = 4 * hh + 3 * hg;
    const p1 = S.p(1), p2 = S.p(2), a0 = S.q(0, .9), gone = 1 - S.q(3, .6);
    const cams = [{ s: 4.6, x: cw / 2, y: chh / 2 }, { s: 1.7, x: hw / 2, y: hh / 2 }, { s: .62, x: tw / 2, y: th / 2 }];
    const mix = (a, b, t) => ({ s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), t)), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
    const cam = mix(mix(cams[0], cams[1], p1), cams[2], p2);
    if (gone > .004) {
      g.save(); g.translate(540, 510); g.scale(cam.s, cam.s); g.translate(-cam.x, -cam.y);
      const name = cw * cam.s > 230 ? 'die.jpg' : 'die_small.jpg';
      for (let H = 0; H < 8; H++) {
        const hx = (H % 2) * (hw + hg), hy = Math.floor(H / 2) * (hh + hg), ha = H === 0 ? 1 : smooth(0, .5, p2 * 1.45 - .06 * H);
        if (ha <= .004) continue;
        g.globalAlpha = a0 * gone * ha * smooth(.3, .9, p1); g.strokeStyle = C.line; g.lineWidth = 1.5 / cam.s + .6;
        rr(g, hx - 14, hy - 14, hw + 28, hh + 28, 14); g.stroke();
        for (let k = 0; k < 8; k++) {
          const ca = H === 0 && k === 0 ? 1 : H === 0 ? smooth(0, .5, p1 * 1.5 - .07 * k) : 1;
          if (ca <= .004) continue;
          g.globalAlpha = 1;
          pic(g, name, hx + (k % 4) * (cw + cg), hy + Math.floor(k / 4) * (chh + cg), cw, chh, { fit: 'cover', alpha: a0 * gone * ha * ca, r: 3 });
        }
      }
      g.restore(); g.globalAlpha = 1;
      const n = 512 * Math.pow(8, p1 + p2), al = a0 * gone;
      text(g, fmt(p1 + p2 === Math.round(p1 + p2) ? n : Math.round(n / 8) * 8), 1512, 440, { size: 112, weight: 700, color: C.blue, align: 'right', alpha: al });
      text(g, 'channels', 1512, 482, { size: 28, color: C.gray, align: 'right', alpha: al });
      const labs = [['one chip', '512 to record · 128 to stimulate'], ['one head · eight chips', '23 × 47 × 14 mm · one cable'], ['eight heads', 'no new part in this picture']];
      labs.forEach(([big, small], i) => {
        const on = i === 0 ? 1 - S.q(1, .5) : i === 1 ? S.q(1, .7) * (1 - S.q(2, .5)) : S.q(2, .7);
        text(g, big, 1512, 580, { size: 34, weight: 700, color: C.ink, align: 'right', alpha: al * on });
        text(g, small, 1512, 620, { size: 23, color: C.gray, align: 'right', alpha: al * on });
      });
    }
    text(g, 'from the real board files · drag to turn · click a board', 800, 834, { size: 21, color: C.gray, align: 'center', alpha: S.q(3, .9) });
    headline(g, S, ['One chip: {blue:512 channels}. It stays as it is.', 'The same chip × 8: one head.', 'The same head × 8: 32,768.', 'Eight heads, eight cables, one host board.']);
    note(g, S, 'each tile is a picture of the chip', a0 * gone);
  },
});

/* ---------- what two months made: the four boards ---------- */
const BOARDS = [
  { pic: 'host.jpg', name: 'Host board', is: 'on the bench: powers the heads, talks to the computer', v: 'V40', say: 'eight ports since version one; one in use', where: 'at the factory for review', blend: 'multiply' },
  { pic: 'frontend.jpg', name: 'Frontend FPGA board', is: 'on the head: an FPGA is a chip whose logic we write', v: 'V14', say: 'eight chips out on one cable', where: 'at the factory for review', blend: 'multiply' },
  { pic: 'power.jpg', name: 'Power board', is: 'on the head: steady, quiet voltages', v: 'V24', say: 'seven supplies from one 3.3 V input', where: 'at the factory for review', blend: 'multiply' },
  { pic: 'asic_board.jpg', name: 'ASIC board', is: 'on the head: the ASIC is our recording chip', v: 'V15', say: 'two chips and their probes; ten layers in 0.8 mm', where: 'designed · on hold', hold: true },
];
add({
  id: 'boards', title: 'What this fall made', bg: 'paper', beats: 5, durs: [1, 1, 1, 1, 1.2],
  notes: [
    'To go from one chip to a head, this fall I designed four boards, with AI. First the host board. It is the one board that stays on the bench. It powers and clocks up to eight heads and talks to the computer. It has had eight ports since its first version, although one head needs one. So going to 32K does not touch this board.\n(Point at a board: it grows.)',
    'The frontend FPGA board rides on the head. An FPGA is a chip whose logic we write ourselves, so it can be changed after the board is made. It collects all eight chips and sends them out as one lane, so a whole head leaves on a single ordinary Micro-HDMI cable.',
    'The power board: seven quiet supplies for the chips, from one 3.3 volt input. It sits in the middle of the head and feeds four chips up and four down.',
    'The ASIC is our recording chip, the one you saw. The ASIC board carries two of them and their probes. Four of them make a head. It is ten layers in 0.8 millimetres, at the edge of what the factory will make, and it is on hold.\n[Howard: say why it is on hold.]',
    'And this is the point for the rest of the talk. None of this is a drawing. It is files. This is the host board\'s real file, in the browser, one version before the current one: zoom in, switch layers. Because it lives in files, AI can read it, check it and change it. Three boards went to the factory for review on 22 November. Nothing of the 4K head is built yet.',
  ],
  dom: { x: 100, y: 180, w: 1400, h: 610, show: S => S.q(4, .9),
    html: '<iframe src="../assets/layout-viewer/hdmi-v39/index.html?embed=1" title="The host board layout" allow="fullscreen"></iframe>' },
  draw(g, S) {
    const gone = 1 - S.q(4, .6), w = 340, gap = 22, m = S.mouse;
    if (gone > .004) BOARDS.forEach((b, i) => {
      const a = S.q(i, .7) * gone; if (a <= .004) return;
      const x = 88 + i * (w + gap), y = 196 + (1 - S.q(i, .7)) * 18;
      const hot = m.x > x && m.x < x + w && m.y > 180 && m.y < 800;
      S.d['h' + i] = lerp(S.d['h' + i] || 0, hot ? 1 : 0, Math.min(1, S.dt * 9));
      const k = 1 + .16 * S.d['h' + i];
      g.save(); g.translate(x + w / 2, y + 130); g.scale(k, k); g.translate(-(x + w / 2), -(y + 130));
      if (b.blend) pic(g, b.pic, x, y, w, 260, { alpha: a, blend: b.blend });
      else pic(g, b.pic, x + 6, y + 8, w - 12, 244, { alpha: a, r: 10 });
      g.restore();
      text(g, b.name, x + 4, y + 306, { size: 27, weight: 700, alpha: a });
      text(g, b.is, x + 4, y + 338, { size: 20, color: C.gray, alpha: a, maxW: w - 16, lh: 1.25 });
      text(g, b.v, x + 2, y + 452, { size: 78, weight: 700, color: b.hold ? C.gray : C.blue, alpha: a });
      text(g, b.say, x + 4, y + 494, { size: 22, color: C.ink, alpha: a, maxW: w - 20, lh: 1.3 });
      g.globalAlpha = a; g.fillStyle = b.hold ? C.gray : C.clay; g.beginPath(); g.arc(x + 12, y + 578, 7, 0, 7); g.fill(); g.globalAlpha = 1;
      text(g, b.where, x + 28, y + 585, { size: 21, weight: 700, color: b.hold ? C.gray : C.clay, alpha: a });
    });
    text(g, 'the host board\'s real file, version 39 · scroll to zoom · drag to move', 800, 834, { size: 21, color: C.gray, align: 'center', alpha: S.q(4, .9) });
    headline(g, S, ['This fall: four boards, designed with AI.', null, null, null, 'They are not drawings. They are files.']);
    note(g, S, 'renders of the real board files · sent for review 22 Nov, not paid · nothing of the 4K head is built yet', S.q(0, .8) * gone);
  },
});

/* ---------- bonding: by hand ---------- */
add({
  id: 'bonding', title: 'By hand', bg: 'dark', beats: 4, durs: [1.4, 1.2, 1.4, 1.2],
  notes: [
    'The slowest loop, up close. This is our own photograph: one chip, bonded to its board, wire by wire. A person does this at the machine, looking through a microscope.\n(Move the pointer: it magnifies.)',
    'One chip is five passes of the wire bonder and 1,024 rivets, and then the probe is flipped over the chip. A pass is one run of the machine over the chip. The ribbon is the thin flexible cable from the chip to the probe. A rivet pins the ribbon to a pad: a gold ball with a standing tail, the ribbon\'s hole dropped over the tail, and a second ball on top. 512 at the chip end, 512 at the probe end. Small balls, crushed wire ends, no ball at all: each failure has more than one cause, and we find them by hand, one at a time. It took Weinan, Pablo and me two months, with the manufacturer\'s engineer, and it is not fully solved.',
    'And it does not carry forward. Everything else in the system is designed once and repeated. This is done again, by hand, for every chip: once today, eight times for a head, sixty-four times for 32,768 channels.',
    'So one proposal. Put the probe directly on the chip. Three bonder passes instead of five. And it has to change anyway: the 4K stack leaves 1.1 millimetres above each ASIC board, and today\'s build stands 2.8.\n(Weinan may want to take this part.)',
  ],
  draw(g, S) {
    const v = S.view, a0 = S.q(0, 1), a1 = S.q(1, .8), a2 = S.q(2, .8), a3 = S.q(3, .8);
    const full = a0 * (1 - a1);
    if (full > .004) {                                            /* one photograph, the whole window */
      const z = 1.04 + .04 * Math.sin(S.t * .22);
      const b = pic(g, 'bond_1.jpg', v.l, v.t, v.r - v.l, v.b - v.t, { fit: 'cover', alpha: full, zoom: z, fy: .45 });
      const sh = g.createLinearGradient(0, v.t, 0, v.t + 330); sh.addColorStop(0, rgba(C.dark, .9 * full)); sh.addColorStop(1, rgba(C.dark, 0));
      g.fillStyle = sh; g.fillRect(v.l, v.t, v.r - v.l, 330);
      loupe(g, S, 'bond_1.jpg', b, { alpha: full, R: 150, zoom: 2.6 });
    }
    const three = a1 * (1 - a2);
    if (three > .004) {                                           /* three more, side by side */
      const shots = [['bond_2.jpg', 88, 470], ['bond_3.jpg', 580, 440], ['bond_4.jpg', 1042, 470]];
      shots.forEach(([n, x, w], i) => {
        const a = three * smooth(0, .6, S.p(1) * 1.5 - i * .2);
        const b = pic(g, n, x, 250, w, 420, { fit: 'cover', alpha: a, r: 10, zoom: 1.03 + .03 * Math.sin(S.t * .3 + i) });
        loupe(g, S, n, b, { alpha: a, R: 110, zoom: 2.4 });
      });
      text(g, '5', 88, 786, { size: 84, weight: 700, color: C.lit, alpha: three });
      text(g, 'passes of the bonder', 150, 786, { size: 26, color: C.paper, alpha: three });
      text(g, 'a pass: one run of the machine over the chip', 90, 822, { size: 20, color: C.dim, alpha: three });
      text(g, '1,024', 580, 786, { size: 84, weight: 700, color: C.lit, alpha: three });
      text(g, 'rivets on one chip', 836, 786, { size: 26, color: C.paper, alpha: three });
      text(g, 'a rivet: gold ball, tail through a hole in the ribbon, second ball', 582, 822, { size: 20, color: C.dim, alpha: three });
      text(g, '2 months', 1512, 786, { size: 84, weight: 700, color: C.clay, alpha: three, align: 'right' });
    }
    const count = a2 * (1 - a3);
    if (count > .004) {                                           /* once, eight times, sixty-four times */
      const cols = [[1, 'today', 150, 1, 96], [8, 'one head', 520, 4, 60], [64, 'eight heads · 32,768', 950, 16, 30]];
      cols.forEach(([n, lab, x, per, tw], ci) => {
        const a = count * smooth(0, .5, S.p(2) * 1.6 - ci * .3), th = tw * .86;
        for (let k = 0; k < n; k++) pic(g, 'die_small.jpg', x + (k % per) * (tw + 5), 470 - (Math.floor(k / per) + 1) * (th + 5) + 100, tw, th, { fit: 'cover', alpha: a * smooth(0, .3, S.p(2) * 2.2 - ci * .4 - k / n * .5), r: 2 });
        text(g, '× ' + n, x, 650, { size: 96, weight: 700, color: ci === 2 ? C.clay : C.lit, alpha: a });
        text(g, lab, x + 4, 694, { size: 26, color: C.paper, alpha: a });
      });
      text(g, 'Every other part is designed once and repeated. This one is done again by hand, every time.', 150, 790, { size: 26, color: C.dim, alpha: count });
    }
    if (a3 > .004) {                                              /* the proposal */
      pic(g, 'probe_on_asic.jpg', 88, 190, 700, 525, { alpha: a3, r: 10 });
      text(g, 'two chips on one ASIC board, the probe (red) laid on each', 92, 750, { size: 21, color: C.dim, alpha: a3 });
      const row = (y, from, to, unit) => {
        text(g, from, 870, y, { size: 84, weight: 700, color: C.dim, alpha: a3 });
        text(g, '→', 1040, y - 4, { size: 64, color: C.dim, alpha: a3 });
        text(g, to, 1130, y, { size: 104, weight: 700, color: C.sky, alpha: a3 });
        text(g, unit, 1330, y, { size: 28, color: C.paper, alpha: a3 });
      };
      row(330, '5', '3', 'bonder passes');
      row(470, '2.8', '1.1', 'mm tall');
      pic(g, 'stack_side.png', 870, 540, 642, 199, { alpha: a3, r: 8 });
      text(g, 'the stack leaves 1.1 mm above each ASIC board', 874, 770, { size: 21, color: C.dim, alpha: a3 });
    }
    headline(g, S, ['Probe onto chip: by hand, under a microscope.', 'Five passes. 1,024 rivets. {clay:Two months} to learn.',
      'Once today. Eight times for a head. {clay:Sixty-four} for 32,768.', 'A proposal: put the probe directly on the chip.']);
    note(g, S, 'our own photographs, through the bonder\'s microscope', S.q(0, 1) * (1 - a2));
  },
});
})();
