// Haircuts 18 to 20 and 22 to 26 from the picture board: long hair, each with its own front.
import { lerp, smooth, rgb } from './geo.js';
import { Sculptor, along } from './locks.js';
import { rnd } from './strands.js';
import { CUTS, EDGE, FIVE, bump, flicks, fringe, groove, inner, lined, mane, parting, ring, sweep, tieColour, under, wings } from './kit.js';
import { LONG } from './cuts-d.js';

/** A row of fronts: [place on the parting, path, width, extra] each, falling to one side. */
const fronts = (s, P, side, L, o = {}) => { for (const [k, p, w, x = {}] of L) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, 2.4 * side), -10], ...p], null, 4), w, h: 12, fall: 1, belly: .58, root: .3, taper: 1.6, sheen: .6, n: s.rows(26), ...o, ...x }); };

/* ---------- Long with side bangs: a soft fringe brushed to one side, cheek pieces that point in, loose waves to the chest with ends flicking out ---------- */
CUTS['wavy-bangs'] = bar => {
  const s = new Sculptor(bar), W = [170, 12], P = parting(-6, 44, -12);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 54, 55, 55, 55, 54], [34, 56, 60, 61, 61, 60], [48, 50, 60, 67, 66, 65], [62, 36, 48, 70, 69, 67], [76, 22, 34, 70, 69, 65], [92, 12, 22, 68, 67, 61], [112, 9, 17, 65, 63, 55], [150, 9, 15, 62, 57, 47], [185, 10, 15, 60, 54, 42]]);
  s.drape = LONG; s.cap({ line: EDGE.hide }); inner(s, lined(168, 160), { wave: [2.4, 60, 4] });
  mane(s, { from: P, turns: [58, 302], n: 10, end: a => lerp(166, 175, smooth(90, 150, a)), w: 120, out: a => (a < 120 ? [8, 26] : [3, 12]), hook: 5, wave: [2.6, 64, .1, 4], seed: 5, jit: 4, split: .2 });
  mane(s, { from: P, turns: [64, 296], n: 7, end: a => lerp(136, 146, smooth(90, 150, a)), w: 126, up: 4, out: a => (a < 120 ? [4, 16] : [2, 9]), hook: 5, wave: [2.6, 64, .3, 4], seed: 12, z: 14, split: .2 });
  wings(s, [[-90, 146, 166, 56, 92, 7], [90, 148, 168, 58, 92, 7]]);
  // cheek pieces, pointing in under the cheekbone
  for (const [k, x] of [[1, 0], [-1, 1]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[46 * k, 22, -9], [58 * k, 44, 6], [60 * k, 68, 7], [57 * k, 94, 7], [52 * k, 116, 7], [42 * k, 131, 8], [27 * k, 140 + x, 10]], null, 4), w: 104, h: 13, fall: 1, belly: .56, root: .4, taper: 1.6, sheen: .55, z: 18, n: s.rows(28) });
  // the fringe: one long sweep with a slit over the brow
  under(s, (a, az) => 72 + 12 * smooth(18, 52, a) - 12 * bump(az + 28, 5), { from: -56, to: 56, n: 13, w: 60 });
  fringe(s, [[-46, 91, 44, { hook: .08 }], [-37, 88, 40, { hook: .06 }], [48, 92, 44, { hook: -.06 }], [38, 88, 46, { hook: .06 }], [27, 87, 46, { hook: .08 }], [15, 84, 46, { hook: .08 }], [3, 80, 46, { hook: .1 }], [-9, 81, 46, { hook: .1 }], [-20, 85, 40, { hook: .1 }]], { rise: 26, lean: -22, spread: 1, bow: -.09, lifts: [-9, 4, 4, 2], up: 4, h: 10, broad: 1.45, z: 17 });
  flicks(s, [[-90, 44, 53, 50, 58, 5], [-92, 86, 97, 40, 52, 5], [90, 70, 80, 28, 48, 4], [92, 86, 97, 42, 52, 5]]);
  for (const [w, ...p] of [[46, [10, 16, -8], [40, 9, 8], [66, 12, 20], [78, 20, 30]], [38, [-10, 14, -8], [20, 5, 10], [50, 4, 26], [70, 6, 38]]]) s.lock({ sec: 'crown', p, w, h: 12, belly: .5, root: .45, taper: 1.5, sheen: .5, z: 22, n: s.rows(14) });
  return s.finish();
};

/* ---------- Long with tendrils: a smooth heavy fall that turns in at the ends, a clean side parting, thin loose curls at the cheeks and off the outline ---------- */
CUTS['loose-tendrils'] = bar => {
  const s = new Sculptor(bar), P = parting(20, 46, -12);
  s.dome(FIVE, [[0, 46, 46, 46, 46, 46], [18, 49, 49, 49, 49, 49], [34, 49, 53, 54, 54, 53], [48, 42, 53, 58, 58, 57], [62, 28, 41, 61, 62, 60], [76, 16, 28, 61, 63, 59], [92, 10, 19, 60, 62, 56], [112, 9, 16, 60, 60, 50], [140, 9, 16, 64, 60, 46], [158, 9, 15, 62, 55, 41], [185, 9, 14, 44, 38, 28]], groove({ az: 20, deep: 14, wide: .02, swell: 3, from: 58, stop: -.05 }));
  s.drape = LONG; s.cap({ line: EDGE.hide });
  const hem = along([[40, 168], [90, 171], [140, 172], [180, 172]]); inner(s, lined(166, 160), { tip: .9, taper: 5 });
  mane(s, { from: P, turns: [54, 306], n: 13, w: 122, up: 0, hem, end: hem, h: 9, seed: 9, tuck: 26, sheen: .75 });
  // the front: one big smooth sweep, two shorter ones along its edge, a narrow side
  fronts(s, P, -1, [[.4, [[-16, 38, 7], [-48, 52, 9], [-62, 74, 8], [-65, 104, 7], [-63, 136, 6], [-57, 163, -6]], 118], [.18, [[-2, 45, 8], [-28, 57, 10], [-46, 73, 9], [-54, 92, 8], [-55, 112, 7]], 104, { z: 21 }], [.05, [[8, 50, 7], [-8, 62, 10], [-24, 74, 9], [-37, 86, 7], [-44, 98, 6]], 72, { z: 24 }]]);
  fronts(s, P, 1, [[.3, [[40, 44, 7], [56, 62, 9], [63, 88, 7], [64, 120, 6], [58, 164, -6]], 104], [.08, [[31, 52, 7], [43, 64, 9], [50, 80, 8], [53, 100, 7], [52, 118, 6]], 66, { z: 22 }]]);
  // the tendrils: thin, each with its own turn
  const thin = (p, w = 13, x = {}) => s.lock({ sec: 'ends', p: s.fall(p, null, 4), w, h: 8, fall: 1, belly: .4, root: .7, taper: 1.5, loose: 1, small: 1, z: 26, n: s.rows(26), ...x });
  thin([[-62, 98, 4], [-54, 108, 10], [-41, 113, 12], [-30, 120, 12], [-27, 131, 11], [-32, 141, 10]], 16, { face: 1 }); thin([[58, 104, 4], [49, 115, 10], [40, 122, 12], [36, 127, 13], [40, 130, 14]], 14, { face: 1 });
  thin([[27, 48, 4], [33, 58, 16], [36, 68, 14], [40, 76, 10]], 11, { face: 1 }); thin([[-90, 22, 0], [-89, 27, 34], [-90, 37, 46], [-90, 46, 36], [-90, 51, 16]], 15); thin([[-90, 52, 4], [-90, 60, 20], [-90, 70, 20], [-90, 78, 8]], 13);
  thin([[-90, 104, 0], [-90, 114, 20], [-91, 118, 44], [-92, 112, 62]], 20); thin([[90, 92, 0], [90, 99, 20], [91, 97, 50]], 18); thin([[90, 112, 0], [90, 122, 24], [90, 134, 30], [90, 145, 16], [90, 152, 6]], 16); thin([[-90, 128, 2], [-90, 138, 18], [-90, 150, 12]], 13);
  return s.finish();
};

/* ---------- Long sleek layers: a side parting, a wide sweep over the brow, two steps at the cheeks that point in, the rest long and straight ---------- */
CUTS['sleek-layers'] = bar => {
  const s = new Sculptor(bar), P = parting(23, 46, -12);
  s.dome(FIVE, [[0, 52, 52, 52, 52, 52], [18, 56, 56, 56, 56, 56], [34, 56, 60, 61, 61, 60], [48, 48, 60, 66, 66, 65], [62, 32, 47, 69, 69, 67], [76, 18, 33, 68, 69, 66], [92, 11, 22, 65, 67, 61], [112, 9, 18, 60, 61, 53], [150, 10, 16, 53, 50, 42], [212, 11, 16, 46, 44, 37]], groove({ az: 23, deep: 18, wide: .022, swell: 4, from: 58, stop: -.05 }));
  s.drape = LONG; s.cap({ line: EDGE.hide });
  const hem = along([[40, 198], [90, 204], [180, 208]]); inner(s, lined(203, 196), { tip: .94, taper: 6 });
  mane(s, { from: P, turns: [54, 306], n: 13, w: 124, up: 0, hem, end: hem, h: 9, seed: 21, sheen: .8 });
  mane(s, { from: P, turns: [84, 276], n: 6, w: 120, up: 5, end: a => lerp(146, 158, smooth(90, 150, a)), out: [2, 9], hook: 3, seed: 4, z: 13, sheen: .8, jit: 7 });
  fronts(s, P, -1, [[.42, [[-18, 37, 7], [-52, 52, 9], [-65, 78, 8], [-66, 106, 7], [-58, 130, 8], [-40, 146, 10]], 124], [.24, [[-6, 43, 8], [-36, 56, 11], [-53, 74, 10], [-56, 94, 8], [-48, 112, 8], [-31, 123, 10]], 116, { z: 21 }], [.08, [[6, 48, 8], [-14, 60, 11], [-33, 72, 10], [-46, 83, 8], [-53, 96, 7]], 84, { z: 24 }]]);
  fronts(s, P, 1, [[.34, [[44, 44, 7], [60, 62, 9], [66, 88, 7], [64, 112, 7], [56, 132, 8], [40, 143, 10]], 112], [.14, [[34, 50, 7], [48, 64, 9], [55, 83, 8], [53, 103, 7], [45, 116, 8], [32, 123, 10]], 80, { z: 21 }]]);
  return s.finish();
};

/* ---------- Long open front: straight hair parted in the middle under a high arch, fine strands on one side of the brow, sidelocks in front of the ears ---------- */
CUTS['open-straight'] = bar => {
  const s = new Sculptor(bar), P = parting(0, 46, -12), L = along([[0, 49], [12, 50], [24, 51], [38, 55], [50, 64], [60, 78], [68, 90], [76, 95], [86, 88], [94, 80], [108, 82], [117, 94], [128, 108], [144, 117], [160, 123], [180, 125]]);
  s.dome(FIVE, [[0, 42, 42, 42, 42, 42], [18, 46, 46, 46, 46, 46], [34, 46, 53, 57, 57, 56], [48, 34, 54, 68, 68, 65], [62, 20, 42, 75, 74, 69], [76, 12, 28, 77, 75, 69], [92, 9, 18, 74, 73, 64], [112, 8, 15, 66, 66, 55], [150, 9, 15, 56, 54, 43], [200, 11, 15, 48, 46, 36]], groove({ az: 0, deep: 16, wide: .02, swell: 3, from: 58, stop: -.1 }));
  s.drape = LONG; s.cap({ line: L }).part([[0, 44], [0, 34]], 2.4);
  const hem = along([[50, 186], [100, 189], [180, 190]]); inner(s, [[92, 183, .8], [112, 186], [142, 187], [180, 187], [218, 187], [248, 186], [268, 183, .8]], { tip: .94, taper: 6 });
  mane(s, { from: P, turns: [80, 280], n: 11, w: 124, up: 0, hem, end: hem, h: 9, seed: 31, sheen: .75 });
  for (const [k, x] of [[1, 0], [-1, 2]]) fronts(s, P, k, [[.36, [[34 * k, 40, 7], [58 * k, 54, 10], [68 * k, 78, 9], [70 * k, 108, 7], [67 * k, 140, 6], [58 * k, 167 - x, 6]], 104, { z: 13 }], [.16, [[24 * k, 47, 7], [44 * k, 58, 10], [56 * k, 76, 9], [60 * k, 100, 8], [54 * k, 118, 8], [40 * k, 131 + x, 10]], 82, { z: 19 }]]);
  // the clean side, and the side with loose fine strands
  fronts(s, P, 1, [[.03, [[13, 52, 6], [27, 62, 8], [39, 76, 7], [47, 92, 6]], 46, { z: 23 }]]);
  fronts(s, P, -1, [[.05, [[-14, 51, 6], [-28, 60, 9], [-40, 74, 8], [-46, 92, 7]], 52, { z: 21 }], [.02, [[-12, 53, 6], [-20, 61, 8], [-26, 72, 7], [-30, 86, 6]], 26, { z: 24 }], [.01, [[-10, 53, 5], [-16, 61, 7], [-20, 71, 6], [-22, 82, 6]], 18, { z: 26 }], [.03, [[-15, 53, 6], [-28, 63, 8], [-36, 76, 7], [-40, 90, 6]], 24, { z: 26 }]]);
  s.wisps({ from: -44, to: 44, n: 14, long: 3, w: 13, dir: a => a * .25 });
  return s.finish();
};

/* ---------- High side tail: a smooth sweep over the brow, two fine strands down to the jaw, everything else pulled up into one big wavy tail at the side ---------- */
CUTS['side-tail'] = bar => {
  const s = new Sculptor(bar), P = parting(22, 48, -4), tie = [98, 36], L = EDGE.her;
  s.dome(FIVE, [[0, 30, 30, 30, 30, 30], [18, 34, 34, 34, 33, 33], [34, 35, 35, 34, 33, 33], [48, 30, 32, 32, 31, 31], [62, 20, 25, 27, 27, 27], [76, 12, 18, 22, 23, 23], [92, 8, 11, 16, 18, 18], [112, 6, 8, 11, 13, 13], [140, 5, 6, 7, 8, 8]]);
  s.cap({ line: L, under: 3.5 });
  // everything runs to the tie
  for (const [a, w] of [[-178, 84], [-160, 84], [-141, 84], [-122, 80], [-104, 76], [-88, 72], [-74, 76], [-61, 76], [163, 84], [144, 80], [126, 72], [109, 62], [94, 52], [80, 54], [68, 60], [57, 64]]) { const t = L(Math.abs(a), a), up = a < 0 && a > -130 ? 1 : 0, mid = up ? [lerp(a, -20, .5), 24] : [lerp(((a + 360) % 360), 98, .5), lerp(t, 36, .55)]; s.lock({ sec: Math.abs(a) < 110 ? 'side' : 'back', p: [[a, t - 1, -4], [lerp(a, up ? -40 : ((a + 360) % 360 > 180 && a < 0 ? a : a), .3), t * .76, 3], [mid[0], mid[1], 5], ...(up ? [[50, 14, 6]] : []), [...tie, 2]], w, h: 8, belly: .34, root: .8, taper: 1.4, tip: .3, sheen: .7, n: s.rows(22) }); }
  // the sweep over the brow
  fronts(s, P, -1, [[.62, [[-10, 34, 6], [-42, 46, 8], [-58, 64, 7], [-64, 84, 5], [-66, 98, 4]], 104, { z: 13 }], [.34, [[-2, 42, 7], [-30, 54, 9], [-48, 68, 8], [-57, 84, 6], [-59, 99, 5]], 104, { z: 17 }], [.1, [[8, 49, 7], [-10, 60, 9], [-29, 70, 8], [-43, 80, 7], [-52, 92, 5]], 84, { z: 21 }]]);
  fronts(s, P, 1, [[.4, [[36, 42, 6], [54, 52, 7], [70, 62, 6], [88, 56, 5], [97, 42, 4]], 84, { z: 12, tip: .3 }], [.1, [[31, 53, 6], [42, 64, 8], [50, 78, 6], [55, 92, 5]], 50, { z: 19 }]]);
  // two fine strands
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[-56, 80, 2], [-56, 96, 8], [-54, 116, 8], [-49, 134, 8], [-40, 148, 9], [-31, 155, 11]], null, 4), w: 28, h: 8, fall: 1, belly: .4, root: .6, taper: 1.6, z: 23, sheen: .5, n: s.rows(26) });
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[50, 76, 2], [52, 94, 8], [52, 114, 8], [48, 133, 8], [40, 147, 9]], null, 4), w: 26, h: 8, fall: 1, belly: .4, root: .6, taper: 1.6, z: 23, sheen: .5, n: s.rows(24) });
  s.wisps({ from: -46, to: 20, n: 9, long: 3, w: 12, dir: a => (a - 22) * .2 });
  // the tail
  const p = bar.spot(tie[0], tie[1], 22 * s.V).map(v => v * 1000), len = lerp(.74, 1.22, bar.h.len ?? .5) * (1 + .3 * (s.K.back || 0)), K = [[0, 0, 0], [38, 34, -4], [98, 34, -10], [148, -30, -14], [156, -126, -12], [128, -232 * len, -4], [120, -338 * len, 2], [146, -438 * len, 6], [128, -512 * len, 14]].map(([x, y, z]) => [p[0] + x, p[1] + y, p[2] + z]);
  const vol = lerp(.84, 1.18, bar.h.vol), shape = along([[0, .42], [.05, .36], [.13, .66], [.28, 1], [.5, 1], [.72, .9], [.88, .7], [1, .3]]), wt = bar.tailW();
  s.tail({ xyz: K, r: 92 * vol, shape, wt, squash: .84, sheen: .8, ao: 1, n: 30, h: 8, locks: [...[0, 72, 144, 216, 288].map((a, i) => [a, .03, .9 + (i % 3) * .03, 118, 0, 0, { deep: .7, dark: .4, ao: .5, sheen: 0, z: 0 }]), [0, 0, 1.0, 128, 16, 16, { z: 6 }], [62, 0, .95, 122, 24, -18, { z: 11 }], [124, 0, 1.02, 128, 14, 16, { z: 6 }], [186, 0, .94, 122, 22, -16, { z: 11 }], [248, 0, 1.0, 126, 16, 16, { z: 6 }], [306, 0, .96, 122, 26, -18, { z: 11 }], [30, .02, .74, 78, 24, 20, { h: 10, z: 16 }], [160, .02, .8, 74, 22, -18, { h: 10, z: 16 }], [280, .02, .72, 78, 26, 20, { h: 10, z: 16 }]] });
  { const at = i => K[i].map(v => v / 1000), F = bar.frames([at(0), at(1), at(2)]); bar.band(at(0).map((v, i) => lerp(v, at(1)[i], .5)), F[0], .028 * vol, tieColour(bar), wt(0)); bar.g.use('locks'); bar.pins = [K[1], K[4]].map(q => q.map(v => v / 1000)); }
  void rgb; return s.finish();
};

/* ---------- Stepped bangs: a level fringe with a lower step at each temple, straight panels that frame the face, a straight edge at the chest ---------- */
CUTS['stepped-bangs'] = bar => {
  const s = new Sculptor(bar), W = [178, 14];
  s.dome(FIVE, [[0, 46, 46, 46, 46, 46], [18, 50, 50, 50, 50, 50], [34, 53, 53, 52, 52, 52], [48, 51, 53, 55, 55, 55], [62, 39, 49, 57, 57, 57], [76, 25, 37, 56, 57, 56], [92, 14, 26, 53, 55, 52], [112, 10, 20, 49, 50, 45], [150, 10, 17, 44, 43, 37], [205, 11, 16, 40, 39, 33]]);
  s.drape = LONG; s.band = [0.235, 0.195]; s.cap({ line: EDGE.hide });
  const hem = along([[40, 180], [70, 184], [120, 187], [180, 188]]), cut = along([[0, 76.5], [25, 77], [25.6, 82], [47, 83.5]]);
  inner(s, lined(182, 176), { tip: .94, taper: 6 }); mane(s, { from: W, turns: [56, 304], n: 13, w: 124, up: 0, hem, end: hem, h: 9, seed: 41, sheen: .8 });
  // the panels beside the face
  for (const [k, x] of [[1, 0], [-1, 1]]) { s.lock({ sec: 'fringe', face: 1, p: s.fall([[160 * k, 16, -8], [58 * k, 36, 4], [57 * k, 62, 7], [58 * k, 92, 7], [59 * k, 124, 6], [59 * k, 158, 6], [58 * k, 182 + x, 5]], null, 3), w: 104, h: 9, fall: 1, belly: .8, root: .34, taper: 7, tip: .92, hem: () => 182 + x, z: 13, sheen: .75, n: s.rows(26) }); }
  // the lower step at the temples, then the level fringe over it
  for (const k of [1, -1]) for (const [a, w, z] of [[33, 62, 17], [43, 58, 19]]) s.lock({ sec: 'fringe', face: 1, p: [[a * 1.6 * k, 20, -9], [a * 1.2 * k, 42, 2], [a * 1.03 * k, 62, 2], [a * k, 77, 1], [a * k, 83, 0]], w, h: 8, belly: .84, root: .5, taper: 9, tip: .94, hem: () => 83, jit: (z - 18) * .3, z, sheen: .5, n: s.rows(15) });
  for (const [a, w] of [[-20, 54], [20, 54], [-7, 54], [7, 54]]) s.lock({ sec: 'fringe', p: [[a * 1.2, 26, -14], [a * 1.05, 48, -7], [a, 62, -6], [a, 75, -6]], w, h: 7, belly: .84, root: .8, taper: 8, tip: .96, hem: () => 75.5, dark: .22, sheen: 0, n: s.rows(9) });
  const G = [[-.6, -.15, .9, 0], [.1, .55, .9, 0]]; [[-21, 58, .4], [-11, 56, -.3], [0, 58, .2], [11, 56, -.4], [21, 58, .3]].forEach(([a, w, j], i) => s.lock({ sec: 'fringe', face: 1, p: [[a * 1.9, 16, -9], [a * 1.3, 36, 4], [a * 1.05, 56, 4], [a, 71, 3], [a, 77, 1]], w, h: 9, belly: .86, root: .5, taper: 10, tip: .95, hem: () => 77, jit: j, z: 22 + (i % 2) * 3, sheen: .5, glint: G, n: s.rows(16) }));
  void cut; return s.finish();
};

/* ---------- Long flipped ends: a middle parting with the roots in shade, loose strands over the brow, two feelers on the crown and long lengths that kick out ---------- */
CUTS['flipped-long'] = bar => {
  const s = new Sculptor(bar), P = parting(0, 46, -12);
  s.dome(FIVE, [[0, 52, 52, 52, 52, 52], [18, 58, 59, 59, 58, 57], [34, 58, 65, 66, 64, 62], [48, 42, 64, 74, 71, 68], [62, 24, 48, 79, 75, 71], [76, 13, 30, 78, 75, 69], [92, 9, 20, 74, 72, 64], [112, 9, 16, 68, 66, 55], [150, 9, 15, 62, 57, 45], [188, 10, 15, 58, 52, 40]], groove({ az: 0, deep: 22, wide: .024, swell: 6, from: 58, stop: -.1 }));
  s.drape = LONG; s.cap({ line: along([[0, 57], [10, 60], [22, 61], [32, 60], [44, 62], [54, 70], [64, 84], [74, 94], [84, 95], [92, 90], [102, 90], [114, 98], [128, 108], [144, 117], [160, 123], [180, 125]]), tone: -.3 }); inner(s, lined(176, 168));
  mane(s, { from: P, turns: [56, 304], n: 10, end: a => lerp(174, 184, smooth(90, 150, a)), w: 122, out: a => (a < 124 ? [14, 34] : [5, 16]), hook: 5, seed: 14 });
  mane(s, { from: P, turns: [64, 296], n: 7, end: a => lerp(138, 150, smooth(90, 150, a)), w: 122, up: 5, out: a => (a < 124 ? [8, 18] : [3, 9]), hook: 3, seed: 19, z: 14 });
  wings(s, [[-90, 156, 176, 74, 104, 8], [90, 158, 178, 76, 104, 8], [-90, 130, 142, 42, 80, 6], [90, 92, 104, 66, 84, 6]]);
  for (const [k, x] of [[1, 0], [-1, 2]]) fronts(s, P, k, [[.38, [[34 * k, 38, 8], [58 * k, 52, 11], [68 * k, 76, 9], [70 * k, 106, 7], [68 * k, 142, 7], [72 * k, 172, 18]], 118, { z: 15 }], [.18, [[25 * k, 45, 8], [45 * k, 56, 11], [55 * k, 74, 10], [58 * k, 98, 8], [50 * k, 119, 8], [31 * k, 131 + x, 10]], 100, { z: 19 }], [.05, [[17 * k, 51, 7], [32 * k, 61, 10], [42 * k, 75, 9], [47 * k, 91, 7], [48 * k, 108, 6]], 62, { z: 22 }]]);
  // the strands
  s.lock({ sec: 'fringe', face: 1, p: [[-9, 49, -4], [-13, 57, 12], [-8, 69, 12], [0, 81, 10], [6, 93, 9]], w: 19, h: 8, belly: .4, root: .6, taper: 1.5, small: 1, z: 25, n: s.rows(18) }).lock({ sec: 'fringe', face: 1, p: [[8, 49, -4], [17, 56, 12], [25, 66, 11], [30, 77, 9], [31, 88, 8]], w: 14, h: 7, belly: .4, root: .6, taper: 1.5, small: 1, z: 25, n: s.rows(16) }).lock({ sec: 'fringe', face: 1, p: [[-12, 49, -4], [-20, 58, 11], [-28, 68, 9], [-33, 79, 8]], w: 14, h: 7, belly: .4, root: .6, taper: 1.5, small: 1, z: 25, n: s.rows(16) });
  // the feelers, and one stray at the side
  for (const k of [1, -1]) s.lock({ sec: 'crown', p: [[2 * k, 20, -10], [12 * k, 12, 14], [44 * k, 6, 40], [82 * k, 9, 46], [90 * k, 15, 36]], w: 34, h: 12, belly: .5, root: .5, taper: 1.5, loose: 1, z: 24, sheen: .5, n: s.rows(18) });
  flicks(s, [[-90, 56, 67, 60, 40, 4], [90, 44, 52, 26, 44, 4]]);
  return s.finish();
};

/* ---------- Crimped lengths: flat and glossy on top, swept off the face behind the ears, little curls laid along the hairline, then lengths pressed into zigzags ---------- */
CUTS['crimped'] = bar => {
  const s = new Sculptor(bar), P = parting(10, 48, -12), L = along([[0, 49], [12, 50], [24, 51], [38, 55], [50, 64], [60, 78], [68, 90], [76, 95], [86, 88], [94, 80], [108, 82], [117, 94], [128, 108], [144, 117], [160, 123], [180, 125]]);
  s.dome(FIVE, [[0, 44, 44, 44, 44, 44], [18, 47, 47, 47, 47, 47], [34, 48, 50, 51, 51, 51], [48, 40, 50, 55, 55, 55], [62, 26, 39, 56, 58, 57], [76, 14, 25, 52, 60, 57], [92, 9, 14, 46, 64, 58], [108, 8, 11, 58, 76, 64], [125, 8, 12, 78, 85, 67], [150, 9, 13, 86, 86, 64], [178, 10, 14, 80, 78, 56]]);
  s.drape = LONG; s.cap({ line: L }); inner(s, [[96, 164, .8], [116, 168], [146, 170], [180, 171], [214, 170], [244, 168], [264, 164, .8]]);
  const Z = ph => [4.6, 15, ph, 13, 78];
  mane(s, { from: P, turns: [90, 270], n: 11, end: a => lerp(166, 173, smooth(90, 150, a)), w: 112, out: [2, 10], hook: 2, jit: 3, wave: Z(0), seed: 11, taper: 3.2, tip: .3, split: 0, n: 11, drift: 0 });
  mane(s, { from: P, turns: [96, 264], n: 7, end: a => lerp(142, 152, smooth(90, 150, a)), w: 112, up: 5, out: [4, 12], hook: 2, jit: 6, wave: Z(.5), seed: 6, z: 14, taper: 3, tip: .3, split: 0 });
  // both sides of the front, brushed over the ear and crimped below it
  for (const [k, q] of [[1, [[.42, [[52, 44, 5], [80, 58, 5], [100, 80, 4], [104, 106, 6], [100, 136, 8], [98, 168, 8]], 112], [.16, [[36, 53, 5], [58, 64, 5], [80, 75, 5], [98, 90, 5], [96, 122, 8], [92, 162, 8]], 92]]], [-1, [[.6, [[-34, 38, 6], [-74, 50, 6], [-100, 74, 4], [-106, 104, 6], [-103, 136, 8], [-101, 169, 8]], 118], [.32, [[-14, 45, 7], [-46, 58, 8], [-76, 71, 6], [-98, 88, 5], [-97, 120, 8], [-93, 163, 8]], 108]]]]) for (const [m, p, w] of q) s.lock({ sec: 'side', p: s.fall([[...P(m, 2.4 * k), -9], ...p], Z(m), 5), w, h: 11, fall: 1, belly: .6, root: .3, taper: 3, tip: .3, z: m < .35 ? 18 : 13, sheen: .7, n: s.rows(46) });
  // the low sweep on the forehead
  fronts(s, P, -1, [[.14, [[-2, 53, 6], [-20, 64, 8], [-38, 73, 7], [-52, 82, 5], [-64, 88, 4]], 74, { z: 20 }], [.04, [[2, 55, 5], [-10, 64, 7], [-24, 71, 6], [-36, 76, 5], [-44, 83, 4]], 46, { z: 23 }]]);
  // the small curls along the hairline
  const kiss = (a, t, d, sp, z = 26, w = 9) => s.comma(a, t, z, { dir: d, spin: sp, w, h: 5, lift: 1, small: 1, z: 25, sheen: .2, root: .8, taper: 1.6, n: s.rows(14), face: 1 });
  kiss(14, 53, 1, -30, 40, 13); kiss(23, 57, 1, 20, 30, 10); kiss(9, 61, -1, 30, 30, 10); kiss(33, 63, 1, 10, 30, 9); kiss(40, 73, 1, 0, 28, 9); kiss(-27, 73, -1, 20, 28, 10); kiss(-41, 81, -1, 0, 26, 9); kiss(47, 86, 1, 0, 24, 8);
  s.lock({ sec: 'side', hug: 1, face: 1, p: [[64, 92, 8], [62, 104, 7], [57, 113, 6], [49, 116, 6], [46, 109, 6]], w: 12, h: 5, belly: .4, root: .7, taper: 1.6, small: 1, n: s.rows(16) }).lock({ sec: 'side', hug: 1, face: 1, p: [[-64, 92, 8], [-62, 104, 7], [-58, 112, 6], [-52, 113, 6]], w: 11, h: 5, belly: .4, root: .7, taper: 1.6, small: 1, n: s.rows(14) });
  s.wisps({ from: -50, to: 52, n: 14, long: 3, w: 12, dir: a => (a - 10) * .2 });
  return s.finish();
};
void ring; void sweep; void rnd;
