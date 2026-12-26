// Haircuts 3, 4, 5, 10, 13, 14 and 17 from the picture board: collar length and longer, some of it tied.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { CUTS, EDGE, FIVE, bump, flicks, fringe, groove, inner, lined, mane, nape, parting, ring, shag, sweep, tieColour, tufts, under, wings } from './kit.js';

/** How long hair draws in under the head and comes out again over the shoulders. */
export const LONG = d => [lerp(1, .9, smooth(0, .22, d)) + .03 * smooth(.3, .6, d), 1 - .05 * smooth(0, .2, d) + .06 * smooth(.24, .5, d), lerp(1, .72, smooth(.02, .26, d)) + .02 * smooth(.3, .6, d)];

/* ---------- Long with side flicks: straight to the chest, a loose sweep over one eye, a strand down the nose, and two big leaves looping out on one side ---------- */
CUTS['long-side-flicks'] = bar => {
  const s = new Sculptor(bar), P = parting(14, 46, -12);
  s.dome(FIVE, [[0, 46, 46, 46, 46, 46], [18, 50, 50, 50, 50, 50], [34, 48, 54, 55, 55, 55], [46, 38, 52, 60, 59, 59], [60, 24, 42, 64, 62, 60], [76, 14, 28, 64, 62, 58], [92, 10, 20, 60, 60, 54], [112, 9, 16, 54, 54, 47], [150, 10, 15, 46, 44, 38], [205, 11, 15, 40, 39, 34]], groove({ az: 14, deep: 16, wide: .022, swell: 3, from: 58, stop: -.06 }));
  s.drape = LONG; s.cap({ line: EDGE.hide });
  const hem = along([[44, 180], [80, 185], [130, 188], [180, 189]]);
  inner(s, lined(183, 178), { tip: .94, taper: 6 }); mane(s, { from: P, turns: [58, 302], n: 14, w: 118, up: 0, hem, end: hem, h: 9, seed: 3 });
  for (const [b, t, w] of [[-104, 150, 46], [96, 158, 44], [150, 166, 48], [-150, 160, 48]]) s.lock({ sec: 'crown', p: s.fall([[...P(.7, Math.sign(b) * 2.6), -8], [b * .9, 40, 7], [b, 68, 5], [b, 100, 4], [b, t, 3]], null, 3), w, h: 6, fall: 1, belly: .6, root: .3, taper: 2, tone: .05, sheen: .8, n: s.rows(18) });
  // the heavy side of the front: three locks, each one lower on the cheek
  for (const [k, p, w, sp] of [[.36, [[-18, 40, 7], [-46, 54, 9], [-60, 74, 8], [-63, 98, 6], [-62, 122, 6], [-57, 143, 5]], 100, [[.5, -22, -.1, 27]]], [.17, [[-6, 45, 8], [-28, 56, 11], [-46, 72, 10], [-55, 90, 8], [-56, 108, 6]], 92, [[.52, 19, -.1, 24], [.62, -16, -.02, 18]]], [.05, [[2, 50, 7], [-12, 60, 10], [-27, 73, 9], [-39, 87, 7], [-46, 99, 6]], 60, [[.56, 12, -.12, 17]]]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, -2.4), -10], ...p], null, 4), w, h: 13, fall: 1, belly: .54, root: .3, taper: 1.9, sheen: .55, split: sp, n: s.rows(26) });
  // the light side
  for (const [k, p, w, sp] of [[.3, [[34, 46, 7], [52, 62, 9], [60, 84, 7], [62, 110, 6], [59, 144, 5]], 88, [[.5, 17, -.1, 24]]], [.1, [[26, 52, 7], [40, 64, 9], [49, 80, 7], [53, 100, 6], [55, 124, 5]], 62, [[.55, -11, -.12, 16]]]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, 2.4), -10], ...p], null, 4), w, h: 12, fall: 1, belly: .54, root: .32, taper: 1.9, sheen: .55, split: sp, n: s.rows(26) });
  // strands that cross the face
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(.02, 1), -8], [15, 55, 8], [18, 68, 10], [16, 82, 8], [10, 97, 7], [2, 111, 8]], null, 4), w: 31, h: 9, fall: 1, belly: .44, root: .5, taper: 1.5, sheen: .5, split: [[.5, -8, -.14, 12]], n: s.rows(22) });
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[-66, 88, 2], [-62, 104, 7], [-53, 119, 8], [-41, 128, 9], [-31, 130, 11]], null, 4), w: 15, h: 7, fall: 1, belly: .4, root: .5, taper: 1.4, small: 1, sheen: .5, n: s.rows(16) });
  // the leaves: out, round and in again
  for (const [w, ...p] of [[92, [-74, 40, -10], [-84, 56, 4], [-88, 72, 26], [-88, 86, 44], [-88, 99, 44], [-87, 110, 30], [-86, 118, 16]], [84, [-80, 104, -10], [-87, 121, 4], [-90, 134, 26], [-90, 147, 50], [-88, 158, 52], [-86, 168, 34]], [40, [-94, 118, -4], [-90, 134, 10], [-88, 148, 30], [-88, 157, 58], [-90, 162, 92]]]) s.lock({ sec: 'ends', p: s.fall(p, null, 3), w, h: 14, fall: 1, belly: .56, root: .4, taper: 1.8, tilt: -72, sheen: .55, split: w > 60 ? [[.42, 15, -.12, 24]] : null, n: s.rows(22) });
  // the cowlick
  s.lock({ sec: 'crown', p: [[24, 24, -6], [30, 13, 10], [60, 5, 24], [-90, 5, 34], [-88, 11, 32]], w: 34, h: 12, belly: .5, root: .5, taper: 1.6, loose: 1, sheen: .6, n: s.rows(16) });
  s.wisps({ from: -40, to: 50, n: 12, long: 4, w: 13, dir: a => (a - 14) * .2 });
  return s.finish();
};

/* ---------- Long side part: one smooth sheet from a deep parting, brushed clear of the face and behind the ears, a single long strand in front ---------- */
CUTS['long-side-part'] = bar => {
  const s = new Sculptor(bar), P = parting(22, 48, -12), L = along([[0, 47], [12, 48], [24, 49], [38, 54], [50, 64], [60, 78], [68, 90], [76, 95], [86, 88], [94, 80], [108, 82], [117, 94], [128, 108], [144, 117], [160, 123], [180, 125]]);
  s.dome(FIVE, [[0, 42, 42, 42, 42, 42], [18, 45, 45, 45, 45, 45], [34, 42, 47, 48, 48, 49], [46, 32, 45, 51, 52, 53], [60, 18, 33, 50, 54, 55], [76, 11, 20, 42, 54, 55], [92, 8, 13, 36, 53, 52], [112, 8, 12, 38, 50, 46], [150, 9, 13, 38, 43, 38], [210, 11, 14, 36, 39, 34]], groove({ az: 22, deep: 18, wide: .02, swell: 2, from: 60, stop: -.04 }));
  s.drape = LONG; s.cap({ line: L });
  const hem = along([[60, 188], [110, 191], [180, 193]]);
  inner(s, [[98, 184, .8], [118, 188], [146, 189], [180, 190], [214, 189], [242, 188], [262, 184, .8]], { tip: .94, taper: 6, w: 112 }); mane(s, { from: P, turns: [104, 256], n: 9, w: 118, up: 0, hem, end: hem, h: 9, seed: 6 });
  // both sides, brushed over the top of the ear and down behind it
  for (const [k, q] of [[1, [[.4, [[48, 44, 5], [76, 58, 5], [98, 80, 4], [106, 108, 3], [104, 150, 2], [104, 189, 1]], 104], [.2, [[36, 50, 5], [60, 64, 5], [84, 78, 5], [99, 96, 4], [98, 140, 3], [96, 187, 1]], 92], [.06, [[29, 53, 4], [46, 66, 5], [66, 78, 5], [84, 88, 5], [92, 106, 4], [90, 140, 3], [88, 178, 1]], 66]]], [-1, [[.62, [[-32, 34, 6], [-72, 46, 6], [-100, 72, 4], [-108, 104, 3], [-106, 150, 2], [-106, 190, 1]], 118], [.38, [[-14, 42, 7], [-50, 56, 7], [-84, 72, 6], [-101, 94, 4], [-99, 140, 3], [-97, 188, 1]], 112], [.18, [[0, 47, 7], [-32, 62, 8], [-66, 78, 6], [-88, 90, 5], [-94, 110, 4], [-91, 146, 3], [-89, 182, 1]], 98], [.05, [[10, 52, 5], [-10, 63, 7], [-34, 75, 6], [-58, 86, 5], [-77, 92, 4], [-88, 104, 3], [-88, 130, 2]], 66]]]]) for (const [m, p, w] of q) s.lock({ sec: m < .3 ? 'fringe' : 'side', face: m < .3 ? 1 : 0, p: s.fall([[...P(m, 2.4 * k), -9], ...p], null, 4), w, h: 9, fall: 1, belly: .66, root: .28, taper: 4, tip: .4, sheen: .8, split: [[.36, k * w * .16, -.05, w * .22]], n: s.rows(28) });
  // short soft hairs in front of the ears, and the strand
  s.lock({ sec: 'side', hug: 1, face: 1, p: [[66, 84, 10], [69, 96, 8], [68, 108, 6], [63, 119, 7]], w: 22, h: 5, belly: .4, root: .8, taper: 1.4, sheen: .3, n: s.rows(10) }).lock({ sec: 'side', hug: 1, face: 1, p: [[-66, 84, 10], [-69, 97, 8], [-67, 110, 7], [-59, 122, 9]], w: 20, h: 5, belly: .4, root: .8, taper: 1.4, sheen: .3, n: s.rows(10) });
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[-72, 82, -2], [-73, 100, 10], [-67, 118, 13], [-58, 134, 12], [-56, 148, 11], [-63, 160, 13], [-72, 168, 18]], null, 4), w: 30, h: 9, fall: 1, belly: .46, root: .5, taper: 1.6, sheen: .7, n: s.rows(26) });
  s.wisps({ from: -50, to: 56, n: 13, long: 3, w: 12, dir: a => (a - 22) * .25 });
  return s.finish();
};

/* ---------- Bob with two tails: a round, layered bob whose sides curl in at the cheeks, a full soft fringe, two thin low tails with turned ends ---------- */
CUTS['bob-and-tails'] = bar => {
  const s = new Sculptor(bar), W = [178, 12];
  s.dome(FIVE, [[0, 58, 58, 58, 58, 58], [18, 63, 63, 62, 61, 60], [34, 62, 70, 74, 72, 70], [48, 54, 68, 84, 80, 76], [62, 38, 56, 90, 86, 80], [76, 25, 38, 91, 86, 78], [90, 15, 25, 87, 82, 72], [104, 10, 18, 76, 72, 60], [120, 8, 13, 50, 50, 40], [140, 7, 9, 20, 22, 20], [175, 7, 9, 18, 20, 18]]);
  s.drape = d => [lerp(1, .84, smooth(.04, .26, d)), 1, lerp(1, .7, smooth(.02, .24, d))]; s.band = [0.225, 0.185]; s.cap({ line: EDGE.hide });
  nape(s, { seed: 81, low: [[0, 142], [40, 139], [76, 130]], w: 58, dark: .35, tone: -.1 });
  tufts(s, [[104, 146, 72, 40, 0], [-104, 146, 72, 40, 0]], { dark: .4, tone: -.12 });
  // the tails, tied behind the ears and laid forward over the shoulders
  for (const [k, x] of [[1, 0], [-1, 3]]) for (const [a, w, l, d, up] of [[110, 44, 0, -2, 22], [104, 50, 7, 4, 30], [98, 40, -6, -9, 38], [106, 30, 12, 12, 40]]) s.curl({ sec: 'ends', p: s.fall([[a * k, 106, -14], [(a - 6) * k, 120, 14], [(a - 14) * k, 134, 24], [(a - 19) * k, 148 + l * .4, 26], [(a - 21 + d * .5) * k, 160 + l + x, 30], [(a - 17 + d) * k, 170 + l + x, up + 12], [(a - 8 + d * 1.6) * k, 174 + l * .8 + x, up + 34]], null, 3), w, h: w * .8, root: .5, taper: 2.1, sheen: .5, tone: (a % 5 - 2) * .02, n: s.rows(20) });
  // the bob: a long layer that turns under, a shorter one over it
  ring(s, { root: W, turns: [78, 282], n: 11, end: a => lerp(127, 131, smooth(90, 150, a)), w: 104, up: [-16, -4], hook: .05, seed: 5, lifts: [-7, 0, 1, 2], fall: 1, taper: 2.2, split: .22 });
  ring(s, { root: W, turns: [70, 290], n: 10, end: a => lerp(92, 101, smooth(90, 150, a)), w: 100, up: [0, 10], hook: .08, seed: 9, lifts: [-5, 5, 6, 5], tone: .03, sheen: .55 });
  // beside the face: hooked pieces that curl in, longer and longer
  for (const [k, x] of [[1, 0], [-1, 2]]) for (const [p, w, sp] of [
    [[[40, 22, -9], [66, 44, 5], [72, 72, 4], [70, 100, 4], [60, 122, 4], [44, 132 + x, 7]], 92, 18], [[[34, 23, -9], [58, 46, 6], [63, 72, 5], [60, 96, 5], [50, 112, 5], [35, 120 + x, 8]], 78, -15], [[[28, 24, -9], [50, 46, 6], [54, 68, 6], [52, 88, 5], [45, 101, 6], [34, 107 - x, 8]], 56, 0]]) s.lock({ sec: 'fringe', face: 1, p: p.map(([a, t, l]) => [a * k, t, l]), w, h: 13, belly: .54, root: .36, taper: 1.8, fall: .5, sheen: .55, split: sp && [[.48, sp * k, -.12, w * .26]], n: s.rows(26) });
  // the fringe: a broad leaf over the nose, two rows beside it
  under(s, a => 78 + 10 * smooth(34, 56, a), { n: 13, w: 58, from: -56, to: 56 });
  const G = [[-.5, .3, .9, 0]];
  fringe(s, [[-47, 97, 46, { hook: .06 }], [-38, 93, 42, { hook: -.05 }], [-28, 90, 42, { hook: .06, glint: G }], [-17, 95, 46, { glint: [[-.7, 0, 1, 0]] }], [18, 88, 44, { hook: -.06, glint: G }], [28, 86, 42, { glint: [[-.3, .5, .9, 0]] }], [38, 92, 42, { hook: .05 }], [47, 98, 46, { hook: -.06 }], [2, 97, 56, { hook: -.06, glint: G, split: [[.6, 14, -.08, 20]] }], [-6, 101, 64, { hook: .07, glint: [[-.4, .2, 1, 0]], split: [[.58, -15, -.09, 22]] }]], { rise: 24, lifts: [-9, 3, 4, 2], up: 3, h: 11, taper: 1.75, belly: .6, sheen: .5 });
  flicks(s, [[90, 66, 78, 40, 50, 6], [-92, 84, 95, 26, 42, 5]]);
  return s.finish();
};

/* ---------- Flipped wolf cut: a heavy fringe, short layers over long ones, every layer kicking out at the sides ---------- */
CUTS['flipped-wolf'] = bar => {
  const s = new Sculptor(bar), W = [176, 14];
  s.dome(FIVE, [[0, 60, 60, 60, 60, 60], [18, 66, 67, 67, 65, 63], [34, 68, 74, 80, 76, 72], [48, 60, 70, 91, 86, 80], [62, 42, 54, 95, 90, 84], [76, 25, 35, 92, 88, 80], [90, 15, 23, 84, 82, 74], [106, 10, 17, 70, 70, 63], [125, 8, 14, 56, 56, 49], [150, 8, 12, 48, 46, 40], [175, 9, 13, 48, 45, 39]]);
  s.drape = d => [lerp(1, .84, smooth(.02, .22, d)) + .06 * smooth(.24, .4, d), 1, lerp(1, .7, smooth(.02, .24, d)) + .06 * smooth(.26, .42, d)];
  s.cap({ line: EDGE.hide }); inner(s, lined(163, 156), { w: 108 });
  // the long layer, then two shorter ones on top, thrown outwards at the sides and quieter behind
  mane(s, { from: W, turns: [64, 296], n: 9, end: a => lerp(156, 168, smooth(90, 150, a)), w: 128, out: a => (a < 116 ? [24, 44] : [6, 22]), hook: 7, seed: 4, h: 13, taper: 2.1, split: .26 });
  mane(s, { from: W, turns: [62, 298], n: 8, end: a => lerp(122, 136, smooth(90, 150, a)), w: 130, up: 5, out: a => (a < 116 ? [26, 48] : [10, 24]), hook: 8, seed: 9, h: 14, tone: .03, taper: 2.1, split: .26 });
  shag(s, { seed: 14, low: along([[0, 34], [44, 40], [56, 66], [66, 84], [92, 90], [120, 98], [180, 104]]), step: 23, len: 52, w: 120, up: [10, 28], lean: 7, h: 14, stand: .4, taper: 1.9, split: [[.5, 24, -.08, 36]], tone: .03 });
  // the flips people see from the front, tier by tier
  wings(s, [[-88, 86, 99, 62, 92, 5], [-90, 100, 113, 84, 104, 6], [-87, 118, 130, 74, 92, 6], [-90, 134, 147, 94, 104, 6], [88, 88, 101, 70, 92, 5], [90, 103, 116, 86, 104, 6], [87, 119, 131, 80, 92, 6], [90, 133, 146, 104, 104, 6]]);
  wings(s, [[-118, 110, 122, 52, 88, 5], [118, 108, 120, 54, 88, 5], [-122, 140, 152, 62, 92, 5], [122, 142, 154, 62, 92, 5]], { tone: -.03 });
  // cheek pieces
  for (const [k, x] of [[1, 2], [-1, 0]]) for (const [p, w] of [[[[44, 24, -9], [66, 48, 5], [70, 76, 4], [66, 104, 4], [52, 124, 6], [36, 133 + x, 9]], 86], [[[34, 24, -9], [56, 48, 6], [60, 74, 5], [56, 94, 5], [46, 107, 6], [35, 112 + x, 8]], 66]]) s.lock({ sec: 'fringe', face: 1, p: p.map(([a, t, l]) => [a * k, t, l]), w, h: 13, belly: .56, root: .36, taper: 1.7, fall: .6, sheen: .45, split: [[.5, 14 * k, -.11, w * .26]], n: s.rows(24) });
  // the fringe: thick straight locks with short gaps over the eyes
  under(s, (a, az) => 81 + 9 * smooth(38, 58, a) - 5 * bump(az + 17, 5) - 5 * bump(az - 30, 6), { n: 15, w: 56 });
  fringe(s, [[-56, 105, 54], [-47, 98, 46, { hook: .04 }], [-37, 93, 46, { hook: -.04 }], [-27, 90, 42, { split: [[.62, 9, -.06, 15]] }], [-10, 95, 46, { hook: .04, split: [[.62, -10, -.07, 16]] }], [1, 99, 48, { hook: -.03 }], [12, 95, 46, { split: [[.62, 10, -.07, 16]] }], [22, 91, 40, { hook: .04 }], [38, 95, 46, { hook: -.04 }], [47, 99, 46], [56, 106, 54]], { rise: 20, lifts: [-10, 1, 2, 1], up: 2, h: 12, taper: 1.7, belly: .64, sheen: .4 });
  for (const [a, t, w, h] of [[-46, 74, 74, .06], [-25, 78, 66, -.05], [-4, 77, 66, .05], [17, 79, 66, -.05], [40, 75, 74, -.06]]) s.lock({ sec: 'fringe', p: sweep([a * 1.2, 16], [a, t], .02, [-6, 6, 7, 6], h), w, h: 12, belly: .56, root: .4, taper: 1.7, tone: .03, sheen: .55, split: [[.5, 14, -.1, w * .3]], n: s.rows(15) });
  return s.finish();
};

/* ---------- Long with side puffs: a short blunt fringe, two long rounded pieces beside the face, everything else straight to the waist and a full round puff over each
   ear ---------- */
CUTS['side-puffs'] = bar => {
  const s = new Sculptor(bar), W = [178, 14], base = [[0, 42, 42, 42, 42, 42], [18, 46, 46, 45, 44, 44], [34, 50, 50, 48, 47, 47], [48, 47, 50, 50, 50, 51], [62, 35, 46, 50, 52, 53], [76, 22, 36, 46, 52, 53], [92, 14, 25, 44, 51, 50], [112, 10, 18, 42, 48, 45], [150, 10, 16, 38, 42, 37], [210, 11, 16, 36, 38, 33]];
  s.dome(FIVE, base); s.drape = LONG; s.cap({ line: EDGE.hide });
  const hem = along([[44, 182], [80, 186], [130, 188], [180, 189]]), cut = along([[0, 70], [20, 69.5], [30, 71]]);
  inner(s, lined(184, 178), { tip: .94, taper: 6 }); mane(s, { from: W, turns: [58, 302], n: 13, w: 122, up: 0, hem, end: hem, h: 9, seed: 7, sheen: .7 });
  // the puffs: hair gathered over the ear, swelling out and drawn in again underneath
  s.dome(FIVE, base, (a, t) => { const b = Math.abs(((a + 540) % 360) - 180), g = ((b - 92) / 34) ** 2 + ((t - 87) / 37) ** 2; return g < 1 ? 70 * (1 - g ** 1.7) ** .62 : 0; });
  for (const k of [1, -1]) { for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, a = 92 + u * 31, r = Math.sqrt(1 - (u * .86) ** 2), t0 = 87 - 35 * r, t1 = 87 + 35 * r, z = ((i * 5) % 9) / 9 - .5; s.lock({ sec: 'side', p: [[(92 + u * 12) * k, t0 - 7, -8], [(92 + u * 24) * k, lerp(t0, t1, .16), 1], [a * k, lerp(t0, t1, .42), 2 + z * 3], [a * k, lerp(t0, t1, .7), 2 + z * 3], [(92 + u * 25) * k, lerp(t0, t1, .92), 0], [(92 + u * 15) * k, t1 + 3, -8]], w: 62, h: 11, belly: .5, root: .5, taper: 3, tip: .3, sheen: .7, tone: z * .06, split: i % 3 === 1 ? [[.3, 12 * k, -.24, 18]] : null, n: s.rows(18) }); }
    for (const [d, w] of [[-7, 46], [6, 46]]) s.lock({ sec: 'side', p: [[(92 + d * 3) * k, 47, 3], [(92 + d) * k, 50, 9], [(92 - d * .4) * k, 52, 11], [(92 - d * 2.4) * k, 50, 6]], w, h: 9, belly: .5, root: .6, taper: 2, tone: -.08, sheen: .5, n: s.rows(8) }); }
  s.dome(FIVE, base);
  // the pieces beside the face, wide at the cheek and rounded off at the chest
  for (const [k, x] of [[1, 0], [-1, 2]]) { s.lock({ sec: 'fringe', face: 1, p: s.fall([[150 * k, 16, -8], [44 * k, 34, 6], [44 * k, 54, 9], [48 * k, 78, 8], [51 * k, 104, 7], [53 * k, 132, 7], [52 * k, 158, 6], [46 * k, 178 + x, 4]], null, 3), w: 84, h: 12, fall: 1, belly: .62, root: .36, taper: 2.6, sheen: .75, split: [[.3, -13 * k, -.12, 20]], n: s.rows(30) }); s.lock({ sec: 'fringe', face: 1, p: s.fall([[140 * k, 16, -8], [36 * k, 34, 4], [36 * k, 54, 6], [38 * k, 72, 6], [41 * k, 92, 5], [43 * k, 112, 4], [41 * k, 131 + x, 3]], null, 3), w: 44, h: 9, fall: 1, belly: .5, root: .36, taper: 1.8, tone: -.04, sheen: .5, n: s.rows(24) }); }
  // the fringe, cut level and short
  for (const [a, w] of [[-28, 50], [28, 50], [-17, 50], [17, 50], [-6, 50], [6, 50]]) s.lock({ sec: 'fringe', p: [[a * 1.2, 26, -14], [a * 1.05, 46, -7], [a, 58, -6], [a, cut(Math.abs(a)) - 1.5, -6]], w, h: 7, belly: .84, root: .8, taper: 8, tip: .96, hem: x => cut(x) - 1.5, dark: .22, sheen: 0, n: s.rows(9) });
  [[-29, 42, .5], [-19.5, 44, -.4], [-10, 42, .3], [-.5, 44, -.3], [9, 42, .5], [18.5, 44, -.5], [28, 42, .3]].forEach(([a, w, j]) => s.lock({ sec: 'fringe', p: [[a * 1.8, 18, -9], [a * 1.25, 36, 3], [a * 1.04, 52, 3], [a, cut(Math.abs(a)) - 6, 2], [a, cut(Math.abs(a)), 0]], w, h: 9, belly: .84, root: .5, taper: 9, tip: .92, hem: cut, jit: j, face: 1, sheen: .7, n: s.rows(15) }));
  // two hairs that would not stay
  s.curl({ sec: 'ends', fall: 0, p: [[-78, 26, 2], [-88, 30, 34], [-92, 38, 48], [-90, 44, 36], [-86, 40, 24], [-88, 35, 30]], w: 9, h: 9, taper: 3, n: s.rows(18) }).curl({ sec: 'ends', p: [[-84, 124, 2], [-90, 132, 30], [-92, 142, 36], [-90, 148, 22], [-86, 142, 12]], w: 9, h: 9, taper: 3, n: s.rows(16) });
  return s.finish();
};

/* ---------- Curtains and low tail: high soft curtains with squared ends at the brow, the sides brushed back over the ears into a short tail laid over one shoulder,
   and a few loose loops ---------- */
CUTS['curtain-tail'] = bar => {
  const s = new Sculptor(bar), P = parting(0, 46, -12), tie = [-160, 116];
  s.dome(FIVE, [[0, 62, 62, 62, 62, 62], [18, 70, 72, 70, 64, 60], [32, 66, 76, 78, 68, 60], [46, 46, 74, 80, 68, 58], [60, 24, 56, 78, 64, 54], [74, 13, 34, 68, 58, 49], [88, 9, 19, 50, 49, 43], [102, 7, 11, 30, 38, 35], [118, 6, 8, 14, 20, 21], [140, 5, 5, 7, 8, 8]], groove({ az: 0, deep: 26, wide: .028, swell: 8, from: 60, stop: -.08 }));
  s.cap({ line: EDGE.him, under: 4 });
  // everything behind the curtains runs back to the tie
  for (const [k, q] of [[1, [[.95, [[128, 40, 5], [168, 70, 5], [-172, 98, 4]], 92], [.7, [[94, 40, 6], [136, 66, 5], [178, 98, 4]], 92], [.48, [[72, 42, 6], [106, 62, 5], [150, 90, 4], [-178, 110, 3]], 88]]], [-1, [[.95, [[-128, 42, 5], [-156, 72, 5], [-162, 100, 4]], 88], [.7, [[-94, 40, 6], [-128, 66, 5], [-152, 96, 4]], 90], [.48, [[-72, 42, 6], [-102, 62, 5], [-134, 88, 4], [-154, 108, 3]], 86]]]]) for (const [m, p, w] of q) s.lock({ sec: 'back', p: [[...P(m, 2.6 * k), -9], ...p, [...tie, -2]], w, h: 10, belly: .46, root: .3, taper: 1.6, tip: .2, sheen: .55, split: [[.3, 18 * k, -.1, w * .34], [.44, -15 * k, -.04, w * .26]], n: s.rows(22) });
  for (const [a, t, p, w] of [[79, 97, [[92, 82, 5], [116, 84, 4], [146, 100, 4]], 50], [84, 98, [[100, 92, 4], [124, 98, 3], [156, 111, 3]], 34], [-79, 97, [[-92, 82, 5], [-112, 86, 4], [-138, 102, 4]], 50], [120, 98, [[136, 102, 3], [158, 112, 3], [-176, 118, 2]], 40], [146, 117, [[160, 119, 3], [178, 120, 3], [-172, 119, 2]], 36], [-124, 104, [[-136, 108, 3], [-148, 114, 3], [-156, 117, 2]], 40]]) s.lock({ sec: 'side', p: [[a, t, -3], ...p, [...tie, -2]], w, h: 7, belly: .4, root: .8, taper: 1.6, tip: .2, sheen: .5, n: s.rows(16) });
  // the curtains
  for (const [k, x] of [[1, 0], [-1, 1]]) for (const [p, w, tip, sp] of [
    [[[...P(.3, 2.6), -11], [30, 34, 9], [54, 46, 14], [66, 64, 12], [68, 84, 10], [63, 103 + (k < 0 ? 18 : 0), 6]], 94, 0, [[.5, 19, -.1, 27], [.6, -17, .02, 20]]],
    [[[...P(.14, 2.6), -12], [20, 39, 9], [39, 46, 14], [51, 58, 12], [55, 74, 10], [52, 91 + x * 2, 9]], 88, .25, [[.56, -16, -.08, 24]]],
    [[[...P(.04, 2.4), -12], [12, 44, 8], [24, 49, 13], [32, 59, 12], [35, 72, 10], [34, 85 - x * 2, 9]], 74, .5, [[.6, 13, .02, 22]]],
    [[[...P(.0, 2.2), -12], [9, 47, 7], [17, 52, 11], [21, 61, 10], [22, 73, 8], [21, 84 + x * 2, 8]], 34, .4, null]]) s.lock({ sec: 'fringe', face: 1, p: p.map(([a, t, l]) => [a * k, t, l]), w, h: 14, belly: .58, root: .3, taper: tip ? 3 : 1.8, tip, sheen: .55, split: sp && sp.map(([a, b, c, d]) => [a, b * k, c, d]), n: s.rows(24) });
  // loose hair: a thin loop on the forehead, one by the temple, a tuft at the crown
  s.lock({ sec: 'fringe', face: 1, p: [[13, 48, 2], [24, 54, 18], [28, 64, 16], [25, 75, 11], [21, 86, 10]], w: 14, h: 8, belly: .44, root: .6, taper: 1.5, small: 1, loose: 1, sheen: .5, n: s.rows(16) });
  s.lock({ sec: 'ends', p: [[-70, 34, -6], [-84, 44, 18], [-90, 56, 40], [-91, 70, 44], [-89, 82, 34], [-86, 94, 30]], w: 26, h: 11, belly: .5, root: .5, taper: 1.6, loose: 1, sheen: .5, n: s.rows(20) }).lock({ sec: 'ends', p: [[-20, 20, -6], [-52, 18, 12], [-74, 23, 34], [-84, 31, 50]], w: 52, h: 14, belly: .5, root: .4, taper: 1.6, sheen: .55, n: s.rows(16) });
  // the tail
  const V = p => p, tail = [[tie[0], tie[1] - 2, 4], [-148, 124, 20], [-128, 132, 30], [-106, 140, 34], [-86, 149, 34], [-74, 158, 36]];
  for (const [w, dz, dt, up, x] of [[54, 0, 0, 0, 0], [50, 8, -7, 10, 8], [46, -8, 7, -4, 14], [38, 12, 4, 18, -10], [34, -14, -10, 6, 20]]) s.curl({ sec: 'ends', p: s.fall(tail.map(([a, t, l], i) => V([a + dz * (i / 5) * (i > 1 ? 1 : .2) + (i === 5 ? x : 0), t + dt * (i / 5), l + up * (i > 0 ? 1 : 0)])), null, 3), w, h: w * .8, root: .4, taper: 1.9, sheen: .55, tone: dz * .004, n: s.rows(20) });
  s.wisps({ from: -34, to: 34, n: 10, long: 3, w: 13, dir: a => a * .25 });
  const at = bar.spot(tie[0], tie[1] + 3, 14), nx = bar.spot(-150, 124, 22); bar.band(at, bar.frames([at, nx])[0], .016, tieColour(bar), bar.sway(-160, .2)); bar.g.use('locks');
  return s.finish();
};

/* ---------- Tucked bob: round and heavy to the jaw, every end turned under, a side parting with a clear gap above one eye ---------- */
CUTS['tucked-bob'] = bar => {
  const s = new Sculptor(bar), P = parting(-21, 45, -10);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 54, 54, 54, 54, 54], [34, 54, 60, 62, 62, 61], [48, 46, 60, 70, 70, 69], [62, 30, 47, 76, 76, 75], [76, 18, 33, 80, 80, 78], [92, 11, 23, 82, 81, 77], [112, 9, 18, 79, 77, 69], [132, 8, 16, 69, 65, 54], [150, 8, 14, 52, 48, 38], [170, 8, 13, 40, 36, 28]], groove({ az: -21, deep: 20, wide: .024, swell: 4, from: 60, stop: -.06 }));
  s.drape = d => [lerp(1, .93, smooth(.1, .3, d)), 1 - .03 * smooth(.04, .22, d), lerp(1, .74, smooth(.04, .28, d))];
  s.cap({ line: EDGE.hide });
  inner(s, [[74, 146, .8], [96, 148], [122, 150], [150, 150], [180, 150], [210, 150], [238, 150], [264, 148], [286, 146, .8]], { w: 100, tone: -.12 });
  // the long layer: smooth panels cut to one line and turned under
  const hem = along([[40, 156], [90, 155], [130, 153], [180, 152]]); mane(s, { from: P, turns: [54, 306], n: 14, w: 116, up: 1, hem, end: hem, h: 11, seed: 16, tuck: 22, sheen: .75 });
  ring(s, { root: [176, 12], turns: [84, 276], n: 7, end: 112, w: 104, up: [1, 8], hook: .05, seed: 8, lifts: [-5, 5, 5, 5], fall: 1, tone: .03, sheen: .85 });
  // the narrow side: straight down past the eye
  for (const [k, p, w, sp] of [[.26, [[-42, 42, 7], [-58, 60, 8], [-64, 86, 6], [-65, 116, 5], [-62, 146, 2], [-57, 157, -8]], 92, [[.4, -17, -.06, 24]]], [.08, [[-33, 48, 7], [-44, 60, 9], [-50, 78, 8], [-53, 102, 6], [-53, 130, 5], [-50, 153, -4]], 64, [[.46, 11, -.12, 17]]]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, -2.4), -10], ...p], null, 4), w, h: 12, fall: 1, belly: .56, root: .32, taper: 2.4, sheen: .7, split: sp, n: s.rows(28) });
  // the wide side: a heavy fringe that sweeps down over the nose and away
  under(s, (a, az) => 74 + 14 * smooth(24, 56, az), { from: -6, to: 60, n: 9, w: 60 });
  for (const [k, p, w, sp] of [
    [.42, [[10, 36, 7], [44, 48, 9], [60, 70, 8], [64, 98, 6], [63, 130, 4], [57, 156, -8]], 96, [[.42, 18, -.05, 25]]],
    [.26, [[4, 41, 8], [32, 50, 11], [50, 66, 9], [55, 86, 7], [53, 108, 6], [48, 124, 5]], 86, [[.5, -17, -.1, 23]]],
    [.16, [[-3, 44, 8], [18, 53, 12], [34, 66, 10], [42, 82, 8], [46, 100, 6]], 74, [[.54, 14, -.08, 20]]],
    [.09, [[-9, 47, 8], [6, 56, 12], [19, 68, 10], [28, 82, 8], [33, 95, 6]], 62, [[.56, -12, -.08, 17]]],
    [.03, [[-14, 50, 7], [-5, 58, 11], [4, 70, 10], [12, 84, 8], [19, 97, 6]], 54, [[.56, -11, -.04, 16]]],
    [.0, [[-16, 53, 6], [-11, 62, 9], [-7, 74, 8], [-2, 87, 7], [5, 99, 6]], 36, null]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, 2.4), -10], ...p], null, 4), w, h: 12, fall: 1, belly: .56, root: .32, taper: 1.9, sheen: .65, split: sp, n: s.rows(26) });
  for (const [a, t, w] of [[-30, 60, 24], [-24, 63, 24], [-18, 62, 22]]) s.lock({ sec: 'fringe', p: [[a, 34, -12], [a, 46, -5], [a, 54, -3], [a + 1, t, -1]], w, h: 6, belly: .7, root: .8, taper: 2.2, dark: .3, sheen: 0, n: s.rows(8) });
  // thin ends that stand away from the outline
  for (const [w, ...p] of [[22, [-86, 72, -4], [-90, 90, 14], [-91, 110, 24], [-89, 128, 14], [-87, 138, 8]], [24, [86, 64, -4], [90, 80, 20], [91, 98, 32], [89, 114, 26], [87, 126, 16]], [18, [-92, 104, -2], [-90, 122, 12], [-88, 138, 18], [-90, 150, 24]]]) s.lock({ sec: 'ends', p: s.fall(p, null, 3), w, h: 9, fall: 1, belly: .5, root: .4, taper: 1.6, loose: 1, sheen: .5, n: s.rows(16) });
  s.wisps({ from: -46, to: -12, n: 6, long: 4, w: 13, dir: -5 });
  return s.finish();
};
void shag;
