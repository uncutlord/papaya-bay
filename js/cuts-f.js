// Haircuts 11, 12, 15, 16 and 38 from the picture board: locs, waves set close to the head, and curls.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { rnd } from './strands.js';
import { CUTS, EDGE, FIVE, back, bump, flat, groove, inner, lined, mane, parting, sweep, tieColour } from './kit.js';
import { LONG } from './cuts-d.js';

/* ---------- Locs tied up: neat rows drawn up from a sharp, shaped hairline to one tie, the ends fanning out over the top like a palm ---------- */
CUTS['locs-up'] = bar => {
  const s = new Sculptor(bar), len = lerp(1.06, 1.6, bar.h.len ?? .5), tie = [180, 7], L = along([[0, 48], [7, 47.5], [10.5, 45], [13, 38], [15.5, 45], [20, 50], [30, 53], [36, 53], [40, 49], [44, 55], [50, 65], [57, 78], [63, 90], [69, 99], [76, 101], [84, 96], [92, 82], [108, 80], [118, 95], [128, 110], [146, 119], [180, 123]]);
  s.dome(FIVE, [[0, 26, 26, 26, 26, 26], [20, 18, 18, 18, 18, 18], [45, 12, 13, 13, 13, 13], [70, 9, 10, 11, 12, 12], [100, 6, 7, 9, 10, 10], [140, 5, 5, 6, 7, 7]]);
  s.cap({ line: L, under: 2, tone: -.42 });
  // the rows
  for (let i = 0; i < 30; i++) { const a = -174 + i * 12 + (rnd(i * 3.1) - .5) * 2, t = L(Math.abs(a), a) - 2.5, [x0, y0] = flat(a, t), [x1, y1] = flat(...tie), q = k => back(lerp(x0, x1, k), lerp(y0, y1, k)); s.rope({ sec: Math.abs(a) < 60 ? 'fringe' : Math.abs(a) < 110 ? 'side' : 'back', p: [[...q(0), -2], [...q(.12), 4], [...q(.4), 6], [...q(.7), 7], [...q(.94), 8]], fall: 0, r: 13.5 + rnd(i) * 1.6, tip: .8, sheen: .4, tone: (rnd(i * 4.9) - .5) * .1, face: 0, move: 0 }); }
  // the ends: up through the tie, over and out, no two at the same height
  const p = bar.spot(tie[0], tie[1], 30).map(v => v * 1000); [[0, 40, 128, 62], [38, 62, 104, 58], [-40, 66, 100, 58], [74, 92, 66, 54], [-78, 94, 62, 54], [104, 118, 26, 52], [-108, 120, 22, 52], [140, 98, 58, 52], [-142, 100, 54, 52], [180, 104, 48, 52], [18, 88, 60, 50], [-20, 90, 54, 50], [162, 60, 100, 52]].forEach(([a, out, up, w], i) => { const c = Math.sin(a / 57.3), z = Math.cos(a / 57.3), k = len * (1 + (rnd(i * 5.3) - .5) * .12), at = (r, y) => [p[0] + c * r * k, p[1] + y * k, p[2] + z * r * k]; s.rope({ sec: 'crown', xyz: [at(0, -8), at(out * .12, up * .45 + 14), at(out * .46, up * .86 + 26), at(out * .86, up * .86 + 20), at(out * 1.1, up * .5), at(out * 1.18, up * .12 - 8)], r: w * .54, root: .62, tip: .92, pitch: 74, sheen: .5, ao: 1, tone: (rnd(i * 2.9) - .5) * .12, wt: () => bar.sway(a, .12), n: 18 }); });
  bar.band(bar.spot(tie[0], tie[1], 44), bar.frames([bar.spot(tie[0], tie[1], 30), bar.spot(tie[0], tie[1], 60)])[0], .046, tieColour(bar), bar.sway(180, 0)); bar.g.use('locks');
  return s.finish();
};

/* ---------- Kiss-curl bob: set in soft waves close to the head, a scalloped front, one flat curl after another on the forehead and cheeks ---------- */
CUTS['kiss-curls'] = bar => {
  const s = new Sculptor(bar), P = parting(24, 45, -10);
  s.dome(FIVE, [[0, 30, 30, 30, 30, 30], [20, 33, 34, 34, 33, 32], [40, 34, 37, 38, 37, 36], [56, 26, 34, 42, 41, 38], [70, 14, 26, 45, 43, 39], [84, 9, 17, 45, 43, 37], [98, 7, 12, 42, 39, 33], [112, 6, 10, 38, 34, 27], [126, 6, 9, 28, 24, 18], [150, 5, 6, 9, 9, 8]], (a, t) => 4 * Math.sin((t + 5 * Math.sin(a / 14)) / 14 * 6.2832) * smooth(20, 40, t));
  s.drape = d => [lerp(1, .84, smooth(.04, .24, d)), 1, lerp(1, .72, smooth(.02, .24, d))]; s.cap({ line: EDGE.hide });
  // long pieces that bend left and right all the way down, and turn up in a curl at the end
  const W = (a, x = 0) => [5.5, 29, a / 240 + x, 3, 22];
  mane(s, { from: P, turns: [62, 298], n: 11, end: a => lerp(127, 121, smooth(90, 160, a)), w: 96, out: [-2, 8], hook: 6, wave: W(0), jit: 3, seed: 7, h: 9, split: .24, taper: 2 });
  mane(s, { from: P, turns: [70, 290], n: 8, end: a => lerp(96, 92, smooth(90, 160, a)), w: 104, up: 4, out: [2, 9], hook: 7, wave: W(0, .12), jit: 5, seed: 13, h: 9, z: 14, split: .24, taper: 1.9 });
  // the front: three scallops, each ending in a flat curl
  const front = (p, w, z, x = {}) => s.lock({ sec: 'fringe', face: 1, p: s.fall(p, null, 4), w, h: 9, belly: .56, root: .34, taper: 1.6, z, sheen: .6, n: s.rows(26), ...x });
  front([[...P(.5, -2.4), -9], [-10, 32, 4], [-40, 42, 5], [-53, 58, 4], [-52, 74, 3], [-60, 90, 2], [-55, 106, 3]], 96, 17); front([[...P(.25, -2.4), -9], [-4, 41, 4], [-26, 49, 6], [-39, 60, 4], [-41, 73, 3], [-33, 80, 4], [-26, 76, 5], [-28, 71, 6]], 74, 20);
  front([[...P(.04, -2.4), -9], [14, 51, 4], [6, 58, 6], [-6, 61, 6], [-15, 58, 6], [-14, 53, 7]], 46, 24); front([[...P(.12, -2.2), -9], [11, 47, 3], [4, 56, 4], [6, 64, 3], [14, 66, 4], [18, 61, 5]], 48, 22);
  front([[...P(.12, 2.4), -9], [36, 49, 4], [45, 60, 5], [44, 72, 4], [36, 78, 5], [30, 74, 6], [33, 69, 6]], 60, 20); front([[...P(.4, 2.4), -9], [42, 40, 4], [57, 54, 5], [58, 72, 3], [64, 90, 2], [57, 106, 3]], 92, 17);
  // cheeks: big flat hooks, one under the other
  const hook = (a, t, z, d, sp, w, y = 27) => s.comma(a, t, z, { dir: d, spin: sp, w, h: 7, lift: 3, z: y, sheen: .5, root: .7, taper: 1.6, n: s.rows(16), face: 1 });
  hook(-57, 96, 80, 1, 10, 30); hook(-60, 110, 74, 1, 0, 28, 29); hook(56, 94, 78, -1, -12, 30); hook(59, 109, 74, -1, 0, 28, 29);
  // turned-up ends along the neck and three thin hairs that lifted away
  for (const [a, t, d] of [[-84, 114, -1], [-104, 112, 1], [-128, 110, -1], [-152, 109, 1], [180, 109, -1], [152, 109, 1], [128, 110, -1], [104, 112, 1], [84, 114, -1]]) hook(a, t, 70, d, 0, 30, 12);
  for (const p of [[[-88, 90, 0], [-90, 96, 20], [-91, 95, 40]], [[88, 116, 0], [90, 122, 14], [91, 124, 30]], [[-86, 118, 0], [-88, 122, 16], [-90, 119, 32]]]) s.lock({ sec: 'ends', p, w: 14, h: 7, belly: .4, root: .7, taper: 1.5, loose: 1, small: 1, z: 12, n: s.rows(9) });
  return s.finish();
};

/* ---------- Cloud curls: a big scalloped cloud of round curls down to the shoulders, a short straight-edged gap over one eye, a wide lock falling over the other ---------- */
CUTS['big-cloud'] = bar => {
  const s = new Sculptor(bar), len = lerp(-10, 12, bar.h.len ?? .5), hem = along([[44, 134], [70, 142], [100, 147], [180, 150]]);
  s.dome(FIVE, [[0, 58, 58, 58, 58, 58], [18, 62, 64, 66, 64, 62], [34, 58, 68, 76, 74, 70], [48, 44, 64, 86, 83, 77], [62, 26, 50, 94, 89, 81], [76, 15, 34, 98, 91, 80], [92, 10, 22, 98, 89, 74], [112, 8, 17, 90, 80, 64], [140, 7, 14, 74, 62, 46], [170, 7, 12, 50, 40, 28]]);
  s.drape = d => [lerp(1, .95, smooth(.04, .28, d)), 1 - .05 * smooth(0, .2, d), lerp(1, .8, smooth(.04, .3, d))];
  s.cap({ line: EDGE.hide, tone: -.2, under: 10 }); inner(s, lined(144 + len, 140 + len), { w: 122, tone: -.16, from: 60, tip: .9, taper: 6 });
  const low = along([[0, 30], [32, 34], [44, 58], [52, 118], [70, 134 + len], [120, 136 + len], [180, 134 + len]]);
  // spirals at the lower edge first, then curl over curl up to the crown, no two alike
  for (let i = 0; i < 26; i++) { const q = i * 7.3, a = 56 + (i + rnd(q) * .5) * 248 / 26, b = Math.abs(((a + 540) % 360) - 180), t = low(b) + 6 + 12 * rnd(q + 1); s.ringlet({ sec: b < 104 ? 'side' : 'back', p: [[a, t - 58, 2], [a + 2 * (rnd(q + 2) - .5), t - 30, 12], [a + 5 * (rnd(q + 3) - .5), t, 14 + 12 * rnd(q + 4)]], r: 13 + 4 * rnd(q + 5), pitch: 40 + 10 * rnd(q + 6), w: 26, dir: i % 2 ? 1 : -1, sheen: .5, tone: (rnd(q + 7) - .5) * .12 }); }
  s.curls({ low, size: 84, round: 372, seed: 4, h: 20, w: .56, lift: 8, spin: 75, big: .34, pack: .6, o: { sheen: .6 } });
  // round the face, each one placed
  for (const [a, t, R, z] of [[-57, 124, 78, 22], [-56, 106, 82, 24], [-56, 88, 78, 22], [-53, 71, 82, 25], [-46, 55, 82, 23], [57, 126, 78, 22], [57, 108, 82, 24], [56, 90, 78, 22], [53, 73, 82, 25], [47, 57, 82, 23]]) s.comma(a, t, R, { z, h: 16, dir: a > 0 ? 1 : -1, spin: 24 * Math.sin(t), w: R * .52, lift: 6, sheen: .6 });
  // the forehead: hair cut to one line over the clear eye, then the wide lock over the other
  for (const [a, t, w] of [[-36, 58, 66], [-23, 57, 64], [-10, 58, 60]]) s.lock({ sec: 'fringe', face: 1, p: [[a * 1.2, 22, 2], [a * 1.08, 38, 14], [a, 50, 12], [a, t, 5]], w, h: 8, belly: .8, root: .5, taper: 6, tip: .85, z: 24, sheen: .4, n: s.rows(12) });
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[-10, 24, 2], [2, 38, 16], [7, 54, 18], [13, 74, 14], [20, 94, 11], [22, 110, 10], [17, 124, 11]], null, 4), w: 152, h: 12, belly: .62, root: .4, taper: 1.9, z: 28, sheen: .55, n: s.rows(26) }).lock({ sec: 'fringe', face: 1, p: s.fall([[14, 28, 2], [28, 42, 14], [36, 60, 14], [40, 80, 10], [42, 97, 8]], null, 4), w: 74, h: 10, belly: .6, root: .4, taper: 1.7, z: 25, sheen: .5, n: s.rows(18) });
  return s.finish();
};

/* ---------- Shaggy locs: chunky locs cut to uneven blunt ends, some hanging over the eyes, some sticking out at the sides, one standing up at the crown ---------- */
CUTS['shaggy-locs'] = bar => {
  const s = new Sculptor(bar), len = lerp(-14, 16, bar.h.len ?? .5);
  s.dome(FIVE, [[0, 34, 34, 34, 34, 34], [20, 37, 39, 40, 39, 38], [40, 36, 44, 48, 47, 46], [58, 24, 38, 56, 54, 52], [76, 15, 27, 58, 56, 52], [100, 10, 18, 55, 53, 47], [150, 9, 13, 44, 42, 35]]);
  s.drape = d => [lerp(1, .92, smooth(0, .24, d)), 1, lerp(1, .76, smooth(.02, .28, d))]; s.cap({ line: EDGE.hide, tone: -.36, under: 4 }); inner(s, lined(136 + len, 128 + len), { w: 112, tone: -.3, tip: .7, taper: 5 });
  // one loc from its root over the form, then down (or out)
  const loc = ([a, t], to, end, r, { out = 0, up = 4, dz = 0, sec, face } = {}, i = 0) => { const [x0, y0] = flat(a, t), [x1, y1] = flat(to, Math.min(66, end * .7)), M = k => back(lerp(x0, x1, k), lerp(y0, y1, k)), y = Math.min(66, end * .7); s.rope({ sec: sec || (Math.abs(to) < 64 ? 'fringe' : Math.abs(((to + 540) % 360) - 180) < 110 ? 'side' : 'back'), p: [[a, t, -6], [...M(.14), up], [...M(.55), up + 3], [to, y, up + 2 + out * .12], [to + dz * .4, lerp(y, end, .5), up + 1 + out * .42], [to + dz, end, up + out]], r, root: .8, tip: .94, pitch: 50, sheen: .4, face: face ?? (Math.abs(to) < 60 ? 1 : 0), tone: (rnd(i * 6.1) - .5) * .12 }); };
  // underneath, all round
  [[62, 136], [76, 146], [91, 139], [107, 149], [123, 142], [139, 151], [155, 144], [171, 152], [187, 145], [203, 151], [219, 143], [235, 149], [251, 140], [267, 147], [283, 138], [298, 134]].forEach(([to, end], i) => loc([lerp(180, to, .98), 52 + rnd(i * 3) * 8], to, end + len, 17 + rnd(i * 2.1) * 2.6, { up: -3, dz: (rnd(i * 7) - .5) * 6 }, i));
  // the shag on top: shorter, every one a different length
  [[20, 16, 66, 122, 0], [40, 12, 88, 112, 14], [70, 11, 108, 124, 4], [110, 11, 130, 116, 8], [150, 11, 153, 126, 3], [180, 13, 178, 118, 6], [-150, 11, -154, 126, 4], [-112, 11, -130, 115, 9], [-72, 11, -108, 125, 3], [-42, 12, -87, 113, 14], [-22, 16, -66, 124, 0]].forEach(([a, t, to, end, out], i) => loc([a, t], to, end + len * .7, 18 + rnd(i * 4.1) * 2.4, { up: 9, out, dz: (rnd(i * 3.7) - .5) * 7 }, i + 20));
  // the fringe: seven over the forehead, no two level
  [[-34, 24, -47, 108, 17], [-22, 22, -34, 98, 17], [-12, 22, -21, 106, 18], [-3, 22, -8, 97, 17], [6, 22, 6, 103, 18], [16, 22, 20, 95, 17], [27, 23, 33, 104, 17], [38, 25, 47, 99, 17]].forEach(([a, t, to, end, r], i) => loc([a, t], to, end, r, { up: 8, out: 3, dz: (rnd(i * 5.1) - .5) * 5 }, i + 40));
  // ends that stick out, and the one at the crown
  for (const [a, t, to, end, out, dz] of [[-60, 24, -86, 66, 50, 2], [-70, 28, -91, 80, 58, -3], [-66, 30, -84, 94, 40, 4], [62, 24, 88, 63, 52, -2], [70, 28, 92, 78, 60, 3], [66, 30, 85, 97, 46, -4], [120, 26, 128, 72, 46, 4], [-124, 26, -132, 76, 46, -4], [172, 28, 168, 82, 40, 3]]) loc([a, t], to, end, 17.5, { up: 8, out, dz, sec: 'ends' }, end);
  s.rope({ sec: 'crown', p: [[-64, 12, -8], [-70, 14, 24], [-78, 17, 52], [-86, 22, 62]], r: 19, root: .9, tip: .96, pitch: 50, sheen: .4 });
  return s.finish();
};

/* ---------- Long loose curls: a wavy crown with a soft middle parting, big spirals to the shoulders, thin springs over the forehead and cheeks ---------- */
CUTS['long-loose-curls'] = bar => {
  const s = new Sculptor(bar), P = parting(-4, 44, -12), len = lerp(-16, 16, bar.h.len ?? .5);
  s.dome(FIVE, [[0, 62, 62, 62, 62, 62], [18, 70, 72, 72, 70, 68], [34, 68, 80, 84, 82, 79], [48, 52, 82, 98, 94, 89], [62, 32, 66, 110, 105, 96], [76, 18, 44, 117, 110, 98], [92, 12, 30, 118, 110, 94], [112, 9, 22, 114, 104, 86], [140, 8, 18, 100, 88, 70], [172, 8, 16, 74, 64, 50]], groove({ az: -4, deep: 16, wide: .026, swell: 5, from: 56, stop: -.08 }));
  s.drape = d => [lerp(1, .95, smooth(.04, .3, d)), 1 - .05 * smooth(0, .2, d), lerp(1, .8, smooth(.04, .3, d))];
  s.cap({ line: EDGE.hide, tone: -.2, under: 8 }); inner(s, lined(156 + len, 148 + len), { w: 124, tone: -.18, wave: [5, 34, 6] });
  // the waves on top, falling from the parting
  const Z = (x = 0) => [7, 31, x, 9, 44];
  mane(s, { from: P, turns: [58, 302], n: 11, end: a => lerp(146, 156, smooth(90, 150, a)) + len, w: 104, out: [4, 22], hook: 9, wave: Z(0), seed: 3, jit: 8, h: 13, split: .3, taper: 1.7 });
  mane(s, { from: P, turns: [62, 298], n: 9, end: a => lerp(108, 118, smooth(90, 150, a)) + len * .5, w: 108, up: 7, out: [8, 28], hook: 10, wave: Z(.4), seed: 10, jit: 8, h: 14, z: 13, split: .3, taper: 1.6 });
  // spirals hanging out of it
  for (const [a, t, r, d] of [[66, 150, 19, 1], [84, 164, 21, -1], [102, 156, 21, 1], [122, 168, 22, -1], [144, 160, 22, 1], [168, 170, 22, -1], [192, 161, 22, 1], [216, 168, 22, -1], [238, 157, 21, 1], [257, 165, 21, -1], [275, 155, 21, 1], [294, 150, 19, -1]]) s.ringlet({ sec: 'ends', p: [[a, 92, -8], [a, 108, 3], [lerp(180, a, .98), 128, 5], [lerp(180, a, .97), t + len, 3]], r, w: r * 2.3, pitch: r * 2.3, dir: d, sheen: .5, z: 9 });
  // the front: waves that open over the forehead and close at the cheek
  const front = (k, sd, p, w, z, x = {}) => s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, 2.4 * sd), -10], ...p], null, 4), w, h: 13, fall: 1, belly: .56, root: .32, taper: 1.6, z, sheen: .55, n: s.rows(30), ...x });
  for (const [sd, x] of [[1, 0], [-1, 3]]) { front(.34, sd, [[34 * sd, 36, 9], [58 * sd, 50, 13], [62 * sd, 70, 11], [54 * sd, 88, 9], [60 * sd, 106, 9], [55 * sd, 126 + x, 10], [62 * sd, 142 + x, 16]], 108, 17); front(.14, sd, [[22 * sd, 43, 9], [42 * sd, 52, 13], [50 * sd, 66, 11], [43 * sd, 82, 9], [49 * sd, 97, 9], [44 * sd, 112 - x, 11]], 92, 21); front(.03, sd, [[14 * sd, 49, 8], [26 * sd, 56, 12], [34 * sd, 67, 10], [30 * sd, 79, 9], [36 * sd, 90 + x, 9]], 58, 24); }
  // thin springs: forehead, cheeks and the outline
  const spring = (p, w = 13, x = {}) => s.lock({ sec: 'ends', p: s.fall(p, null, 5), w, h: 8, belly: .4, root: .7, taper: 1.5, loose: 1, small: 1, z: 27, n: s.rows(26), ...x });
  spring([[2, 50, 4], [10, 57, 13], [14, 67, 12], [8, 75, 11], [1, 70, 12], [5, 64, 13]], 13, { face: 1 }); spring([[-8, 51, 4], [-16, 60, 12], [-19, 71, 10], [-14, 79, 10]], 11, { face: 1 });
  spring([[54, 100, 4], [46, 108, 12], [41, 118, 12], [46, 127, 12], [52, 121, 13]], 13, { face: 1, fall: 1 }); spring([[-56, 112, 4], [-47, 121, 12], [-39, 131, 13], [-36, 142, 13], [-43, 147, 14], [-46, 139, 15]], 13, { face: 1, fall: 1 });
  for (const [k, t, u] of [[-1, 58, 1], [-1, 78, .8], [1, 40, .9], [1, 92, .8]]) spring([[88 * k, t - 9, -16], [90 * k, t, 12], [91 * k, t + 2, 34 * u + 6], [91 * k, t - 4, 50 * u], [90 * k, t - 9, 38 * u], [90 * k, t - 5, 26 * u]], 24);
  return s.finish();
};
void bump; void sweep; void LONG;
