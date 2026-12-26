// Haircuts 8, 9, 21, 27, 28 and 29 from the picture board: short and collar-length cuts with a fringe that falls into the face.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { CUTS, EDGE, FIVE, bump, burns, flicks, fringe, groove, nape, parting, ring, sweep, tiers, tufts, under } from './kit.js';

/* ---------- Swirl mop: a heavy round mop that grows out of a curl at the crown, a fringe in two layers, thick pieces beside the face ---------- */
CUTS['swirl-mop'] = bar => {
  const s = new Sculptor(bar), W = [6, 30];
  s.dome(FIVE, [[0, 58, 58, 58, 58, 58], [18, 62, 62, 61, 59, 57], [34, 62, 66, 67, 64, 61], [48, 54, 64, 74, 71, 66], [62, 38, 50, 79, 76, 70], [76, 23, 31, 77, 76, 68], [90, 13, 18, 64, 66, 58], [104, 9, 12, 38, 43, 40], [118, 7, 8, 15, 20, 20], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him });
  nape(s, { seed: 12, low: [[0, 148], [30, 146], [56, 138], [76, 118]], w: 58, dark: .3, tone: -.1 });
  tufts(s, [[104, 134, 70, 40, 2], [117, 149, 66, 34, 0], [-104, 135, 70, 40, -2], [-117, 150, 66, 34, 0]], { dark: .3, tone: -.1 });
  ring(s, { root: W, turns: [98, 262], n: 9, end: a => lerp(104, 116, smooth(100, 150, a)), w: 96, up: [3, 14], hook: .1, seed: 2, lifts: [-6, 3, 1, 1], n0: 0 });
  ring(s, { root: W, turns: [76, 284], n: 8, end: a => lerp(74, 88, smooth(90, 150, a)), w: 104, up: [5, 18], hook: .12, seed: 7, lifts: [-4, 7, 5, 4], tone: .03 });
  // over the ears: long smooth pieces, one end flicking out on each side
  for (const [b, t, w, up, hook, sp] of [[90, 101, 88, 8, .1, 22], [74, 108, 78, 4, -.08, -20], [-90, 102, 88, 10, -.1, -22], [-74, 109, 78, 4, .08, 20]]) s.lock({ sec: 'side', p: sweep(W, [b, t], .05 * Math.sign(b), [-6, 4, 2, 1, up], hook), w, h: 13, belly: .6, root: .3, taper: 1.9, sheen: .5, split: [[.5, sp, -.08, 27]], n: s.rows(20) });
  flicks(s, [[-89, 36, 47, 46, 62, 6], [-92, 60, 71, 34, 50, 5], [89, 35, 46, 48, 62, 6], [91, 68, 79, 26, 46, 4]]);
  // the lower layer of the fringe: a peak over each eye, the longest point on the nose
  under(s, (a, az) => 74 - 4 * bump(Math.abs(az) - 25, 9) + 30 * smooth(40, 62, a), { n: 15, w: 58, tone: -.05 });
  fringe(s, [[-62, 122, 62], [-52, 121, 54, { hook: -.04 }], [-44, 111, 36], [-37, 97, 28, { hook: .05 }], [-20, 87, 28, { hook: .06 }], [-12, 90, 30], [-4, 101, 40, { hook: .05, split: [[.62, -9, -.05, 16]] }], [4, 98, 32, { hook: -.05 }], [12, 88, 26], [19, 85, 24, { hook: -.06 }], [36, 96, 28, { hook: -.05 }], [43, 110, 36], [52, 120, 54, { hook: .04 }], [62, 123, 62]], { rise: 34, spread: 1.05, lifts: [-10, -3, -2, 0], h: 9, taper: 1.7, tone: -.05, sheen: .25 });
  // the upper layer: broad locks from the curl, their ends just above the brows
  for (const [a, t, w, bow, hook, sp] of [[-56, 78, 84, .05, -.06, 22], [-37, 81, 72, .04, .08, -18], [-19, 76, 62, .03, -.08, 15], [-3, 79, 58, -.02, .08, -13], [13, 77, 58, -.03, -.08, 14], [30, 81, 68, -.04, .08, -17], [50, 79, 82, -.05, .06, 22]]) s.lock({ sec: 'fringe', p: sweep([W[0] + a * .1, W[1] - 2], [a, t], bow, [-8, 6, 7, 5, 6], hook), w, h: 13, belly: .6, root: .36, taper: 1.7, sheen: .5, split: [[.5, sp, -.1, w * .36], [.62, -sp * .9, -.02, w * .26]], n: s.rows(20) });
  // the curl itself, a tuft that turns once round before it falls
  s.lock({ sec: 'crown', p: [[-30, 30, -10], [-24, 20, 6], [6, 15, 14], [30, 24, 16], [22, 38, 14], [6, 42, 11], [-6, 36, 8]], w: 44, h: 15, belly: .5, root: .5, taper: 1.7, loose: 1, sheen: .6, n: s.rows(24) });
  s.lock({ sec: 'crown', p: [[14, 28, -4], [0, 33, 9], [-7, 43, 13], [-3, 54, 12], [6, 60, 11]], w: 36, h: 12, belly: .46, root: .5, taper: 1.6, sheen: .6, tone: .03, n: s.rows(16) }).lock({ sec: 'crown', p: [[-60, 14, -8], [30, 9, 8], [62, 16, 16], [74, 25, 22]], w: 40, h: 13, belly: .46, root: .5, taper: 1.6, sheen: .5, n: s.rows(14) });
  return s.finish();
};

/* ---------- Open side fringe: smooth and close, the forehead clear on one side under a low arch, loose points falling over the other eye ---------- */
CUTS['open-side-fringe'] = bar => {
  const s = new Sculptor(bar), W = [170, 14], P = parting(-20, 45, -8);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 54, 55, 55, 53, 51], [34, 54, 60, 62, 60, 57], [48, 42, 58, 70, 67, 62], [62, 24, 42, 75, 72, 66], [76, 14, 22, 71, 72, 65], [90, 10, 14, 58, 62, 56], [104, 8, 10, 34, 40, 38], [118, 6, 8, 14, 19, 19], [140, 5, 5, 7, 8, 8]], groove({ az: -20, deep: 14, wide: .024, swell: 3, from: 56, stop: -.02 }));
  s.cap({ line: EDGE.him });
  nape(s, { seed: 15, low: [[0, 150], [34, 149], [58, 142], [77, 120]], w: 58, hook: .07 });
  tufts(s, [[103, 139, 72, 42, 0], [117, 151, 70, 34, 0], [-103, 139, 72, 42, 0], [-117, 151, 70, 34, 0]]);
  ring(s, { root: W, turns: [100, 260], n: 8, end: a => lerp(106, 119, smooth(100, 150, a)), w: 98, up: [1, 8], hook: .07, seed: 4, lifts: [-6, 1, 1], taper: 2 });
  ring(s, { root: W, turns: [84, 276], n: 7, end: a => lerp(82, 94, smooth(90, 150, a)), w: 104, up: [3, 12], hook: .09, seed: 9, lifts: [-4, 5, 5], tone: .03, taper: 2, sheen: .6 });
  for (const [r, b, t, w, up, hook, sp] of [[[60, 20], 91, 104, 84, 8, .09, 21], [[52, 24], 76, 112, 74, 3, -.06, -18], [[-70, 20], -91, 105, 84, 8, -.09, -21], [[-56, 26], -76, 113, 74, 3, .06, 18]]) s.lock({ sec: 'side', p: sweep(r, [b, t], .05 * Math.sign(b), [-6, 3, 1, up], hook), w, h: 12, belly: .6, root: .36, taper: 1.9, sheen: .55, split: [[.5, sp, -.09, 26]], n: s.rows(20) });
  flicks(s, [[90, 60, 71, 46, 54, 5], [-91, 74, 84, 28, 44, 4], [92, 88, 98, 18, 36, 3]]);
  // the low arch over the clear side
  for (const [a, t, w] of [[-34, 58, 46], [-24, 56, 46], [-13, 56, 44], [-3, 58, 42]]) s.lock({ sec: 'fringe', p: [[a * 1.1, 30, -14], [a * 1.04, 42, -7], [a, 50, -4], [a + 3, t, -1]], w, h: 7, belly: .7, root: .8, taper: 1.8, dark: .2, sheen: 0, n: s.rows(9) });
  // beside the clear side: a sweep down the temple that breaks into points at the cheekbone
  for (const [p, w, sp] of [[[[...P(.55, -2.6), -10], [-46, 30, 6], [-60, 48, 8], [-66, 72, 6], [-68, 96, 5], [-65, 119, 3]], 88, [[.5, 20, -.09, 26]]], [[[...P(.3, -2.6), -10], [-38, 38, 7], [-51, 54, 9], [-56, 76, 7], [-57, 96, 5], [-53, 113, 4]], 70, [[.52, 14, -.1, 20], [.62, -13, .0, 16]]], [[[...P(.12, -2.4), -10], [-33, 44, 6], [-43, 58, 9], [-47, 76, 7], [-48, 94, 6]], 44, [[.55, 9, -.1, 14]]]]) s.lock({ sec: 'fringe', face: 1, p, w, h: 12, belly: .54, root: .32, taper: 1.8, sheen: .5, split: sp, n: s.rows(24) });
  // the other side: from the parting over the brow, longer and longer towards the ear
  under(s, a => 62 + 26 * smooth(16, 58, a), { from: 14, to: 66, n: 7, w: 62 });
  for (const [k, b, t, w, bow, hook, sp] of [[.7, 66, 110, 86, -.08, -.05, [[.5, -20, -.07, 26]]], [.52, 56, 106, 70, -.09, .06, [[.52, -15, -.09, 22], [.6, 13, .02, 17]]], [.4, 47, 99, 60, -.1, -.08, [[.52, 13, -.1, 19]]], [.28, 36, 91, 52, -.11, .09, [[.54, -11, -.12, 17]]], [.18, 25, 86, 46, -.11, -.08, [[.56, 10, -.12, 15]]], [.09, 13, 79, 38, -.1, .08, null]]) s.lock({ sec: 'fringe', face: 1, p: sweep(P(k, 2.4), [b, t], bow, [-10, 7, 9, 7, 5], hook), w, h: 12, belly: .54, root: .34, taper: 1.6, sheen: .5, split: sp, n: s.rows(22) });
  // two loose strands: one down past the brow, one long one by the cheek
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.03, 2), -8], [-9, 50, 7], [0, 60, 9], [5, 76, 7], [2, 92, 6]], w: 28, h: 9, belly: .44, root: .5, taper: 1.5, sheen: .5, n: s.rows(18) });
  s.lock({ sec: 'fringe', face: 1, hug: 1, p: [[47, 84, 16], [49, 97, 12], [49, 111, 10], [46, 124, 8]], w: 17, h: 7, belly: .4, root: .7, taper: 1.4, small: 1, sheen: .4, n: s.rows(12) });
  s.wisps({ from: -40, to: -6, n: 7, long: 5, w: 14, dir: 6 });
  return s.finish();
};

/* ---------- Pointed fringe: a neat round cut whose fringe is sliced into long points, the longest between the eyes ---------- */
CUTS['pointed-fringe'] = bar => {
  const s = new Sculptor(bar), W = [176, 12];
  s.dome(FIVE, [[0, 48, 48, 48, 48, 48], [18, 52, 52, 51, 50, 49], [34, 55, 58, 58, 56, 54], [48, 48, 58, 65, 62, 59], [62, 33, 45, 68, 67, 62], [76, 19, 27, 65, 66, 60], [90, 11, 15, 52, 56, 52], [104, 8, 10, 30, 36, 35], [118, 6, 8, 13, 18, 18], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him });
  nape(s, { seed: 21, low: [[0, 141], [34, 137], [58, 128], [77, 114]], w: 50, hook: .08 });
  tufts(s, [[103, 124, 58, 34, 3], [-103, 125, 58, 34, -3]]);
  ring(s, { root: W, turns: [96, 264], n: 10, end: a => lerp(102, 114, smooth(100, 150, a)), w: 84, up: [4, 16], hook: .1, seed: 6, lifts: [-5, 1, 2] });
  ring(s, { root: W, turns: [70, 290], n: 11, end: a => lerp(74, 88, smooth(80, 150, a)), w: 86, up: [5, 18], hook: .11, seed: 14, lifts: [-3, 4, 5], tone: .03 });
  for (const [b, t, w, up, hook, sp] of [[88, 100, 70, 12, .1, 17], [75, 106, 62, 5, -.08, -15], [65, 112, 50, 2, .05, 12], [-88, 101, 70, 14, -.1, -17], [-75, 107, 62, 5, .08, 15], [-65, 111, 50, 2, -.05, -12]]) s.lock({ sec: 'side', face: Math.abs(b) < 70 ? 1 : 0, p: sweep([b * 1.2, 26], [b, t], .03 * Math.sign(b), [-5, 1, 1, up], hook), w, h: 12, belly: .55, root: .5, taper: 1.6, sheen: .45, split: [[.5, sp, -.11, 23], [.62, -sp, .01, 17]], n: s.rows(18) });
  burns(s, [[66, 60, 119, 34], [-66, -60, 119, 34]]);
  under(s, (a, az) => 73 - 5 * bump(az - 14, 5) - 3 * bump(az + 13, 5) + 20 * smooth(44, 62, a), { n: 16, w: 52 });
  fringe(s, [[-59, 104, 50], [-51, 98, 40, { hook: .05 }], [-42, 91, 40, { split: [[.6, 9, -.06, 15]] }], [-32, 86, 38, { hook: -.06 }], [-22, 89, 38, { hook: .05, split: [[.62, -9, -.1, 14]] }], [-8, 100, 32, { hook: .04 }], [0, 109, 42, { hook: -.03, split: [[.66, 9, -.07, 14]] }], [8, 98, 28], [22, 87, 38, { hook: -.05, split: [[.62, 9, -.08, 14]] }], [31, 84, 30, { hook: .06 }], [39, 92, 38, { split: [[.6, -9, -.06, 15]] }], [49, 99, 42, { hook: -.05 }], [59, 106, 50]], { rise: 18, lifts: [-9, 1, 2, 1], h: 10, taper: 1.35, belly: .6 });
  flicks(s, [[-90, 50, 60, 42, 48, 5], [90, 34, 42, 38, 46, 4], [92, 45, 54, 46, 48, 5], [-92, 80, 90, 24, 40, 4], [90, 82, 91, 24, 40, 4]]);
  return s.finish();
};

/* ---------- Two-tone layers: parted at the crown, long messy pieces to the eyes on both sides, made for a second colour on one half ---------- */
CUTS['two-tone'] = bar => {
  const s = new Sculptor(bar), P = parting(-6, 42, -14), W = [178, 16];
  s.dome(FIVE, [[0, 62, 62, 62, 62, 62], [18, 68, 69, 68, 65, 63], [34, 64, 70, 73, 70, 66], [48, 50, 64, 78, 75, 70], [62, 32, 46, 80, 78, 72], [76, 19, 27, 76, 76, 68], [90, 12, 16, 64, 66, 58], [104, 9, 11, 42, 44, 40], [118, 7, 8, 18, 22, 21], [140, 5, 5, 7, 8, 8]], groove({ az: -6, deep: 22, wide: .024, swell: 5, from: 50, stop: -.14 }));
  s.cap({ line: EDGE.him });
  nape(s, { seed: 24, low: [[0, 146], [34, 144], [58, 135], [77, 118]], w: 54, hook: .1 });
  tufts(s, [[104, 132, 66, 38, 2], [118, 146, 62, 30, 0], [-104, 130, 66, 38, -2], [-118, 145, 62, 30, 0]]);
  tiers(s, { from: P, seed: 4, turns: [78, 282], low: along([[70, 103], [92, 105], [120, 112], [180, 120]]), mid: along([[70, 74], [92, 79], [130, 89], [180, 93]]), up: [[6, 24], [14, 38]] });
  // the light half: long pieces that fan from the parting to the cheekbone
  under(s, a => 72 + 24 * smooth(34, 60, a), { n: 15, w: 56 });
  for (const [k, b, t, w, hook, sp] of [[.75, -74, 111, 80, -.06, [[.5, 19, -.09, 25]]], [.56, -63, 116, 70, .06, [[.5, -16, -.08, 22]]], [.42, -53, 112, 60, -.06, [[.5, 13, -.1, 19]]], [.3, -44, 107, 52, .06, [[.54, -12, -.1, 17]]], [.2, -34, 101, 46, -.07, [[.54, 11, -.12, 16]]], [.12, -23, 96, 42, .08, [[.56, 10, -.1, 14]]]]) s.lock({ sec: 'fringe', face: Math.abs(b) < 66 ? 1 : 0, p: sweep(P(k, -2.4), [b, t], .1, [-10, 7, 9, 6, 4], hook), w, h: 12, belly: .55, root: .32, taper: 1.6, sheen: .5, split: sp, n: s.rows(22) });
  // the dark half: a broad lock over the middle, then shorter ones with a gap above the brow
  for (const [k, b, t, w, bow, hook, sp] of [[.8, 74, 110, 80, -.08, .06, [[.5, -19, -.09, 25]]], [.6, 63, 112, 68, -.09, -.06, [[.5, 15, -.08, 22]]], [.46, 53, 114, 56, -.1, .06, [[.52, -13, -.09, 18]]], [.34, 43, 109, 46, -.1, -.07, [[.54, 11, -.1, 16]]], [.22, 21, 99, 44, -.08, -.06, [[.56, 10, -.1, 15]]], [.12, 11, 103, 46, -.08, .05, [[.56, -10, -.08, 15]]], [.05, 0, 109, 50, -.07, -.05, [[.55, 11, -.07, 17], [.64, -10, -.1, 14]]], [.0, -11, 104, 40, -.05, .05, null]]) s.lock({ sec: 'fringe', face: Math.abs(b) < 66 ? 1 : 0, p: sweep(P(k, 2.4), [b, t], bow, [-10, 8, 10, 7, 4], hook), w, h: 13, belly: .55, root: .32, taper: 1.6, sheen: .5, split: sp, n: s.rows(22) });
  // loose ends on top and at the sides
  flicks(s, [[-88, 20, 27, 48, 58, 3, 0], [-91, 47, 57, 34, 50, 5], [90, 26, 35, 44, 54, 4], [92, 46, 55, 48, 52, 5], [89, 63, 73, 40, 50, 5], [-90, 72, 83, 26, 44, 4]]);
  for (const [w, ...p] of [[62, [-20, 20, -10], [-50, 14, 8], [-76, 18, 20], [-88, 25, 44]], [60, [20, 14, -10], [66, 14, 8], [86, 22, 20], [92, 32, 42]]]) s.lock({ sec: 'crown', p, w, h: 14, belly: .5, root: .4, taper: 1.7, tone: .04, sheen: .6, n: s.rows(15) });
  return s.finish();
};

/* ---------- Layers with a cowlick: long pointed layers over one eye, an open corner on the other side, a tuft curving off the crown and big leaves flicking
   out at the sides ---------- */
CUTS['cowlick-layers'] = bar => {
  const s = new Sculptor(bar), W = [0, 20];
  s.dome(FIVE, [[0, 64, 64, 64, 64, 64], [18, 70, 72, 70, 66, 64], [32, 62, 74, 78, 72, 68], [46, 50, 68, 84, 78, 72], [60, 32, 48, 86, 80, 74], [74, 19, 28, 82, 78, 70], [88, 12, 17, 70, 70, 62], [102, 9, 12, 48, 50, 45], [118, 7, 9, 22, 25, 24], [140, 5, 5, 8, 9, 9]], (a, t) => -20 * (bump(a - 12, 9) + bump(a + 12, 9)) * bump(t - 38, 8));
  s.cap({ line: EDGE.him });
  nape(s, { seed: 28, low: [[0, 150], [34, 148], [58, 139], [77, 120]], w: 58, hook: .12, dark: .4, tone: -.14 });
  tufts(s, [[104, 134, 70, 42, 6], [117, 149, 70, 34, 0], [-104, 134, 70, 42, -6], [-117, 149, 70, 34, 0]], { dark: .4, tone: -.14 });
  tiers(s, { from: W, seed: 6, low: along([[56, 98], [84, 106], [120, 113], [180, 120]]), mid: along([[56, 70], [90, 78], [130, 88], [180, 93]]), up: [[8, 26], [18, 44]] });
  under(s, a => 68 + 26 * smooth(36, 60, a), { from: -66, to: 12, n: 11, w: 58 });
  // the fringe: a fan from the crown, points down to the nose
  for (const [b, t, w, bow, hook, sp] of [[-68, 113, 84, .07, -.06, [[.5, 20, -.09, 27]]], [-57, 119, 70, .07, .06, [[.5, -15, -.1, 22]]], [-46, 112, 60, .06, -.07, [[.52, 14, -.1, 20]]], [-36, 103, 56, .05, .07, [[.52, -13, -.09, 19]]], [-26, 110, 54, .05, -.06, [[.54, 13, -.12, 18]]], [-15, 99, 54, .04, .07, [[.54, -12, -.09, 18]]], [-5, 109, 58, .03, -.05, [[.54, 13, -.09, 18], [.62, -12, -.06, 15]]], [6, 102, 50, -.02, .05, [[.56, 11, -.1, 16]]]]) s.lock({ sec: 'fringe', face: Math.abs(b) < 64 ? 1 : 0, p: sweep([b * .5, 24], [b, t], bow, [-8, 7, 8, 6, 4], hook), w, h: 13, belly: .55, root: .34, taper: 1.6, sheen: .5, split: sp, n: s.rows(22) });
  // past the open corner: back over the temple and in again at the cheek
  for (const [p, w, sp] of [[[[10, 34, -10], [30, 34, 9], [47, 46, 12], [54, 64, 10], [55, 86, 8], [51, 104, 6], [45, 117, 5]], 78, [[.5, -15, -.1, 22]]], [[[9, 42, -10], [22, 42, 8], [35, 52, 11], [42, 66, 9], [46, 82, 7], [47, 96, 6]], 50, [[.55, -10, -.1, 15]]], [[[14, 26, -8], [44, 26, 9], [64, 42, 11], [70, 64, 10], [70, 90, 8], [65, 110, 6]], 92, [[.5, 21, -.08, 27]]]]) s.lock({ sec: 'fringe', face: 1, p, w, h: 13, belly: .52, root: .32, taper: 1.8, sheen: .5, split: sp, n: s.rows(24) });
  // the tuft, and the big leaves at the sides
  s.lock({ sec: 'crown', p: [[-6, 22, -4], [-24, 14, 12], [-60, 14, 24], [-82, 20, 30], [-92, 29, 36]], w: 46, h: 15, belly: .5, root: .5, taper: 1.6, loose: 1, sheen: .6, tone: .04, n: s.rows(20) }).lock({ sec: 'crown', p: [[30, 14, -8], [58, 12, 10], [76, 16, 28], [84, 18, 58]], w: 62, h: 15, belly: .5, root: .5, taper: 1.6, sheen: .6, n: s.rows(16) });
  flicks(s, [[-90, 46, 58, 54, 66, 7], [-93, 66, 80, 46, 60, 8], [-88, 86, 100, 40, 54, 7], [90, 20, 29, 56, 68, 5], [93, 36, 46, 50, 62, 6], [89, 58, 69, 54, 62, 7], [93, 72, 83, 50, 56, 7], [88, 92, 104, 36, 48, 6]]);
  return s.finish();
};

/* ---------- Soft cowlick: the tidier cousin, smoother on top, close at the sides with a few light flicks ---------- */
CUTS['soft-cowlick'] = bar => {
  const s = new Sculptor(bar), W = [0, 18];
  s.dome(FIVE, [[0, 56, 56, 56, 56, 56], [18, 62, 63, 62, 60, 58], [32, 56, 66, 70, 66, 62], [46, 46, 62, 75, 71, 67], [60, 30, 44, 77, 74, 69], [74, 18, 26, 74, 73, 66], [88, 11, 16, 64, 66, 58], [102, 8, 11, 44, 46, 42], [118, 7, 8, 19, 22, 22], [140, 5, 5, 7, 8, 8]], (a, t) => -15 * (bump(a - 11, 8) + bump(a + 11, 8)) * bump(t - 36, 7));
  s.cap({ line: EDGE.him });
  nape(s, { seed: 33, low: [[0, 150], [34, 148], [58, 141], [77, 121]], w: 56, hook: .06, dark: .35, tone: -.16 });
  tufts(s, [[103, 141, 74, 44, 0], [117, 150, 66, 34, 0], [-103, 141, 74, 44, 0], [-117, 150, 66, 34, 0]], { dark: .35, tone: -.16 });
  ring(s, { root: W, turns: [96, 264], n: 9, end: a => lerp(106, 119, smooth(100, 150, a)), w: 96, up: [4, 16], hook: .1, seed: 8, lifts: [-6, 4, 2, 2] });
  ring(s, { root: W, turns: [76, 284], n: 8, end: a => lerp(80, 92, smooth(90, 150, a)), w: 104, up: [8, 24], hook: .13, seed: 13, lifts: [-4, 7, 5, 5], tone: .03 });
  for (const [b, t, w, up, hook, sp] of [[88, 105, 84, 20, .12, 20], [74, 112, 72, 6, -.08, -17], [-88, 106, 84, 14, -.12, -20], [-74, 112, 72, 6, .08, 17]]) s.lock({ sec: 'side', p: sweep([b * .5, 18], [b, t], .05 * Math.sign(b), [-6, 5, 2, 1, up], hook), w, h: 12, belly: .58, root: .34, taper: 1.8, sheen: .5, split: [[.5, sp, -.09, 26]], n: s.rows(20) });
  under(s, a => 70 + 24 * smooth(36, 60, a), { from: -64, to: 13, n: 11, w: 56 });
  for (const [b, t, w, bow, hook, sp] of [[-58, 111, 72, .06, .05, [[.5, -15, -.09, 23]]], [-46, 107, 56, .06, -.07, [[.54, 12, -.12, 18]]], [-36, 96, 48, .05, .07, [[.55, -11, -.07, 16]]], [-26, 102, 50, .05, -.05, [[.56, 11, -.11, 16]]], [-15, 93, 50, .04, .06, [[.56, -11, -.06, 16]]], [-4, 104, 54, .03, -.05, [[.55, 12, -.1, 17]]], [6, 98, 46, -.02, .05, [[.56, -10, -.09, 15]]], [14, 105, 30, -.03, -.04, null]]) s.lock({ sec: 'fringe', face: 1, p: sweep([b * .5, 22], [b, t], bow, [-8, 6, 7, 5, 4], hook), w, h: 12, belly: .55, root: .34, taper: 1.6, sheen: .55, split: sp, n: s.rows(22) });
  for (const [p, w, sp] of [[[[8, 35, -10], [27, 34, 8], [44, 45, 11], [51, 62, 9], [53, 84, 7], [50, 101, 5], [44, 112, 4]], 74, [[.5, -14, -.1, 21]]], [[[7, 43, -10], [20, 42, 7], [33, 51, 10], [40, 64, 8], [44, 79, 6], [45, 92, 5]], 46, null], [[[12, 26, -8], [42, 26, 8], [62, 42, 10], [68, 64, 8], [68, 88, 6], [64, 107, 5]], 88, [[.5, 20, -.08, 26]]]]) s.lock({ sec: 'fringe', face: 1, p, w, h: 12, belly: .52, root: .32, taper: 1.8, sheen: .55, split: sp, n: s.rows(24) });
  s.lock({ sec: 'crown', p: [[-4, 22, -4], [-24, 15, 10], [-58, 16, 18], [-80, 21, 22], [-90, 29, 28]], w: 40, h: 13, belly: .5, root: .5, taper: 1.6, loose: 1, sheen: .6, tone: .05, n: s.rows(20) });
  flicks(s, [[-90, 36, 47, 56, 62, 6], [-92, 64, 75, 30, 46, 5], [90, 32, 42, 46, 56, 5], [92, 52, 62, 52, 54, 5], [89, 64, 73, 54, 50, 5], [92, 86, 97, 34, 46, 5]]);
  return s.finish();
};
