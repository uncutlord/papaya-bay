// Haircuts 30 to 37 from the picture board: short cuts, each with a fringe of its own.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { CUTS, EDGE, FIVE, bump, burns, flicks, fringe, groove, nape, parting, ring, sweep, tiers, tufts, under } from './kit.js';

/* ---------- Fluffy middle part: airy and wide, two rounded arches that open on a small gap over the nose, light ends layered down the sides ---------- */
CUTS['fluffy-part'] = bar => {
  const s = new Sculptor(bar), P = parting(0, 47, -10);
  s.dome(FIVE, [[0, 60, 60, 60, 60, 60], [18, 68, 71, 70, 66, 64], [32, 64, 78, 82, 76, 72], [46, 48, 74, 92, 86, 78], [60, 30, 54, 98, 90, 80], [74, 18, 32, 94, 86, 74], [88, 11, 18, 78, 74, 62], [102, 9, 12, 50, 48, 42], [118, 7, 8, 18, 22, 21], [140, 5, 5, 7, 8, 8]], groove({ az: 0, deep: 26, wide: .026, swell: 9, from: 58, stop: -.1 }));
  s.cap({ line: EDGE.him });
  nape(s, { seed: 41, low: [[0, 142], [34, 138], [58, 128], [77, 114]] });
  tiers(s, { from: P, seed: 7, turns: [72, 288], low: along([[60, 98], [84, 103], [120, 111], [180, 118]]), mid: along([[60, 68], [90, 74], [130, 86], [180, 91]]), up: [[8, 26], [18, 44]] });
  for (const k of [1, -1]) { const x = k > 0 ? 0 : 1; for (const [p, w, sp] of [
    // the far layers, over the temple and down to the cheekbone
    [[[...P(.62, 3), -10], [48, 26, 9], [68, 44, 12], [74, 66, 10], [74, 88, 8], [70, 107 + x * 4, 10]], 96, [[.5, 22, -.08, 28]]],
    [[[...P(.4, 3), -10], [36, 31, 9], [55, 45, 13], [60, 64, 11], [58, 84, 8], [52, 101 - x * 4, 8]], 86, [[.5, -17, -.1, 24], [.62, 16, -.02, 18]]],
    [[[...P(.22, 3), -11], [25, 36, 9], [42, 46, 13], [47, 62, 11], [44, 79, 8], [38, 94 + x * 3, 8]], 74, [[.52, 14, -.1, 21]]],
    // the arch: up and over, then in towards the nose
    [[[...P(.08, 2.6), -12], [15, 41, 9], [28, 47, 13], [33, 60, 11], [30, 76, 8], [24, 91 - x * 3, 8]], 62, [[.54, -11, -.12, 17]]],
    [[[...P(.02, 2.2), -12], [8, 46, 9], [17, 52, 12], [21, 63, 10], [18, 79, 8], [11 + x * 3, 95 + x * 6, 8]], 46, [[.56, 9, -.12, 14]]]]) s.lock({ sec: 'fringe', face: 1, p: p.map(([a, t, l], i) => [i ? a * k : a * k, t, l]), w, h: 14, belly: .52, root: .32, taper: 1.8, sheen: .5, split: sp && sp.map(([a, b, c, d]) => [a, b * k, c, d]), n: s.rows(24) }); }
  // one strand that crosses the middle
  s.lock({ sec: 'fringe', face: 1, p: [[-2, 46, -8], [-5, 54, 9], [-8, 66, 9], [-6, 80, 7], [1, 92, 8]], w: 22, h: 8, belly: .44, root: .5, taper: 1.5, sheen: .5, n: s.rows(16) });
  s.lock({ sec: 'crown', p: [[10, 18, -6], [-10, 12, 8], [-50, 16, 14], [-70, 26, 26]], w: 58, h: 13, belly: .5, root: .4, taper: 1.7, tone: .04, sheen: .6, n: s.rows(14) }).lock({ sec: 'crown', p: [[-14, 22, -6], [14, 14, 8], [50, 18, 14], [68, 29, 28]], w: 58, h: 13, belly: .5, root: .4, taper: 1.7, tone: .04, sheen: .6, n: s.rows(14) });
  flicks(s, [[-90, 22, 32, 34, 48, 4], [-92, 48, 59, 44, 50, 5], [-88, 70, 81, 46, 50, 6], [90, 34, 44, 36, 48, 5], [92, 58, 68, 44, 50, 5], [88, 74, 85, 44, 48, 6]]);
  return s.finish();
};

/* ---------- Curled tips: a loose tousled mop whose ends curl up into little horns, a slit in the fringe over one eye ---------- */
CUTS['curled-tips'] = bar => {
  const s = new Sculptor(bar), W = [165, 14];
  s.dome(FIVE, [[0, 66, 66, 66, 66, 66], [18, 71, 71, 70, 68, 66], [34, 68, 73, 76, 72, 68], [48, 52, 68, 82, 78, 72], [62, 34, 50, 86, 82, 75], [76, 20, 29, 84, 80, 71], [90, 12, 17, 68, 68, 59], [104, 9, 11, 40, 43, 39], [118, 7, 8, 16, 20, 20], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him });
  nape(s, { seed: 45, low: [[0, 143], [34, 139], [58, 130], [77, 115]], hook: .2, lift: [24, 16, 12, 14] });
  tiers(s, { from: W, seed: 8, turns: [62, 298], low: along([[56, 100], [84, 104], [120, 111], [180, 119]]), mid: along([[56, 70], [90, 77], [130, 88], [180, 92]]), up: [[8, 26], [16, 38]], hook: [.14, .2] });
  under(s, (a, az) => 78 - 16 * bump(az - 16, 5) + 18 * smooth(42, 60, a), { n: 16, w: 52 });
  fringe(s, [[-60, 107, 58, { split: [[.55, 13, -.1, 19]] }], [-50, 98, 44, { hook: .06 }], [-41, 94, 38, { hook: -.07 }], [-32, 102, 42, { hook: .06, split: [[.6, -9, -.09, 15]] }], [-23, 92, 32], [-13, 90, 34, { hook: -.06 }], [-3, 106, 46, { hook: .05, split: [[.58, -11, -.08, 17]] }], [7, 105, 42, { hook: -.06, split: [[.6, 10, -.09, 16]] }], [24, 95, 36, { hook: -.08, bow: -.1 }], [33, 88, 32, { hook: .06 }], [42, 96, 38, { hook: -.06, split: [[.6, -9, -.08, 15]] }], [51, 101, 44], [60, 108, 58]], { rise: 19, lifts: [-9, 1, 3, 2], up: 5, h: 11, taper: 1.5, belly: .58 });
  // the horns: ends that turn up, all round the outline
  const horn = (a, t, out, w, k = 1) => s.lock({ sec: 'ends', p: [[a, Math.max(4, t - 26), -9], [a, t - 4, 4], [a + 4 * k, t + 8, 4 + out * .14], [a + 10 * k, t + 11, 4 + out * .3], [a + 15 * k, t + 5, 6 + out * .42]], w: w * 1.15, h: 13, belly: .5, root: .5, taper: 1.6, sheen: .8, split: [[.5, 10 * k, -.06, 20]], n: s.rows(16) });
  for (const [a, t, out, w, k] of [[-88, 28, 48, 62, 1], [-92, 48, 36, 58, -1], [-88, 62, 34, 60, 1], [-92, 80, 32, 56, -1], [90, 18, 50, 60, 1], [92, 38, 52, 64, -1], [88, 52, 56, 62, 1], [92, 66, 36, 56, -1], [88, 84, 46, 58, 1], [-130, 40, 40, 62, 1], [128, 46, 42, 62, -1], [-155, 62, 38, 62, 1], [152, 68, 38, 62, -1], [180, 48, 40, 62, 1], [-122, 76, 34, 58, 1], [120, 80, 34, 58, -1], [-45, 24, 34, 56, -1], [48, 22, 34, 56, 1]]) horn(a, t, out, w, k);
  return s.finish();
};

/* ---------- Round cut, two cowlicks: a smooth heavy bowl that springs up in two hooks on one side, a full fringe with a slit over each eye ---------- */
CUTS['round-cowlicks'] = bar => {
  const s = new Sculptor(bar), W = [170, 12];
  s.dome(FIVE, [[0, 54, 54, 54, 54, 54], [18, 58, 58, 57, 56, 55], [34, 60, 62, 63, 62, 60], [48, 54, 62, 72, 70, 66], [62, 38, 50, 78, 76, 70], [76, 23, 32, 77, 76, 69], [90, 13, 18, 66, 67, 59], [104, 9, 12, 42, 44, 40], [118, 7, 8, 17, 21, 20], [140, 5, 5, 7, 8, 8]]);
  s.band = [0.232, 0.19]; s.cap({ line: EDGE.him });
  nape(s, { seed: 51, low: [[0, 142], [34, 138], [58, 129], [77, 115]] });
  ring(s, { root: W, turns: [96, 264], n: 9, end: a => lerp(104, 116, smooth(100, 150, a)), w: 94, up: [2, 11], hook: .09, seed: 3, lifts: [-6, 1, 1], taper: 2 });
  ring(s, { root: W, turns: [70, 290], n: 9, end: a => lerp(76, 90, smooth(84, 150, a)), w: 104, up: [3, 12], hook: .08, seed: 10, lifts: [-4, 4, 4], tone: .02, taper: 2.1, sheen: .5 });
  for (const [b, t, w, up, hook, sp] of [[89, 101, 84, 10, .1, 20], [74, 109, 74, 3, -.05, -17], [-89, 102, 84, 14, -.12, -20], [-74, 109, 74, 3, .05, 17]]) s.lock({ sec: 'side', p: sweep([b * 1.1, 20], [b, t], .03 * Math.sign(b), [-6, 2, 1, up], hook), w, h: 12, belly: .58, root: .42, taper: 1.9, sheen: .5, split: [[.52, sp, -.08, 26]], n: s.rows(20) });
  burns(s, [[66, 60, 117, 36], [-66, -60, 117, 36]]);
  under(s, (a, az) => 82 - 22 * bump(az - 23, 5) - 17 * bump(az + 28, 5) + 16 * smooth(44, 62, a), { n: 17, w: 50 });
  const G = [[-.5, -.1, .9, 0], [.1, .4, .8, 0]];
  fringe(s, [[-58, 111, 58, { split: [[.56, 13, -.08, 19]] }], [-48, 101, 46, { hook: .04, glint: G }], [-37, 95, 38, { bow: .03 }], [-19, 94, 36, { hook: .04, bow: -.03, glint: [[-.6, .2, 1, 0]] }], [-10, 97, 38, { hook: -.04, glint: [[-.3, .4, .9, 0]] }], [0, 100, 42, { glint: G, split: [[.62, 10, -.06, 16]] }], [9, 95, 36, { hook: .04, glint: [[-.5, .3, .9, 0]] }], [17, 97, 28, { bow: .04 }], [31, 94, 36, { bow: -.04, glint: [[-.4, .4, .9, 0]] }], [40, 97, 40, { hook: -.04, glint: G }], [50, 104, 48], [59, 112, 58, { split: [[.56, -13, -.08, 19]] }]], { rise: 20, lifts: [-9, 1, 1, 0], up: 2, h: 10, taper: 1.7, belly: .64 });
  // the cowlicks
  s.lock({ sec: 'crown', p: [[20, 14, -8], [54, 13, 8], [76, 16, 24], [86, 22, 34], [92, 31, 30]], w: 74, h: 17, belly: .52, root: .46, taper: 1.7, sheen: .55, loose: 0, n: s.rows(18) }).lock({ sec: 'crown', p: [[50, 20, -8], [74, 24, 10], [86, 30, 28], [91, 38, 46], [94, 47, 44]], w: 70, h: 17, belly: .52, root: .46, taper: 1.7, sheen: .55, n: s.rows(18) }).lock({ sec: 'crown', p: [[-150, 12, -8], [150, 14, 8], [112, 20, 18], [100, 28, 30]], w: 56, h: 14, belly: .5, root: .46, taper: 1.6, sheen: .5, n: s.rows(14) });
  flicks(s, [[-90, 62, 73, 34, 48, 5], [92, 78, 88, 20, 42, 4]]);
  return s.finish();
};

/* ---------- Comma hair: a parting over one eye, the front curling over it like a comma, the other half hanging in long straight strands ---------- */
CUTS['comma-hair'] = bar => {
  const s = new Sculptor(bar), P = parting(14, 47, -10);
  s.dome(FIVE, [[0, 64, 64, 64, 64, 64], [18, 70, 71, 69, 66, 64], [32, 66, 76, 78, 73, 69], [46, 50, 70, 86, 80, 74], [60, 32, 50, 90, 84, 77], [74, 19, 29, 86, 82, 73], [88, 12, 17, 70, 71, 62], [102, 9, 11, 44, 47, 42], [118, 7, 8, 17, 21, 20], [140, 5, 5, 7, 8, 8]], groove({ az: 14, deep: 24, wide: .024, swell: 8, from: 58, stop: -.08 }));
  s.cap({ line: EDGE.him });
  nape(s, { seed: 55, low: [[0, 144], [34, 140], [58, 130], [77, 115]] });
  tiers(s, { from: P, seed: 9, turns: [84, 276], low: along([[74, 100], [92, 104], [120, 111], [180, 119]]), mid: along([[74, 72], [92, 77], [130, 87], [180, 92]]), up: [[6, 22], [14, 36]] });
  // the long side: straight strands of different widths with slits of skin between them
  for (const [k, b, t, w, hook, up] of [[.92, -80, 106, 74, -.05, 10], [.86, -70, 111, 56, .04, 6], [.8, -61, 108, 44, -.03, 5], [.73, -52, 112, 40, .03, 5], [.65, -43.5, 104, 34, -.03, 5], [.57, -35.5, 109, 34, .02, 5], [.48, -27.5, 102, 30, -.02, 5], [.39, -20, 108, 32, .03, 5], [.29, -12, 105, 30, -.02, 5], [.18, -4.5, 109, 32, .02, 5], [.08, 3, 103, 26, -.02, 5]]) s.lock({ sec: 'fringe', face: Math.abs(b) < 66 ? 1 : 0, p: sweep(P(k, -2.4), [b, t], .12, [-10, 8, 11, 8, 5, up], hook), w, h: 10, belly: .6, root: .36, taper: 2, sheen: .5, tone: (b % 3) * .02, n: s.rows(24) });
  for (const [k, b, t, w] of [[.5, -57, 84, 60], [.36, -40, 80, 54], [.24, -25, 78, 50], [.14, -11, 79, 46]]) s.lock({ sec: 'fringe', p: sweep(P(k, -2.2), [b, t], .15, [-12, 2, 4, 2, 0], 0), w, h: 8, belly: .7, root: .4, taper: 1.8, dark: .2, sheen: .1, n: s.rows(14) });
  // the comma: up from the parting, over, down past the brow and in at its tip; more strands behind it
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.1, 2.2), -12], [23, 40, 9], [37, 45, 15], [44, 58, 14], [45, 74, 11], [41, 88, 9], [33, 96, 9]], w: 66, h: 15, belly: .5, root: .32, taper: 1.8, sheen: .6, split: [[.5, -14, -.12, 19]], n: s.rows(28) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.03, 2), -11], [19, 46, 8], [29, 50, 12], [35, 60, 11], [36, 72, 8]], w: 34, h: 10, belly: .48, root: .36, taper: 1.6, sheen: .5, n: s.rows(18) });
  for (const [k, b, t, w, hook] of [[.24, 50, 102, 50, -.05], [.34, 58, 97, 44, .04], [.46, 66, 109, 56, -.04], [.62, 76, 105, 72, .06]]) s.lock({ sec: 'fringe', face: b < 66 ? 1 : 0, p: sweep(P(k, 2.4), [b, t], -.16, [-10, 9, 12, 8, 6], hook), w, h: 12, belly: .56, root: .34, taper: 1.9, sheen: .5, split: w > 48 ? [[.54, -11, -.08, 17]] : null, n: s.rows(24) });
  // wings on the outline and a few pieces thrown up at the top
  flicks(s, [[-90, 34, 44, 56, 60, 6], [90, 32, 42, 58, 60, 6], [-91, 62, 72, 26, 46, 5], [91, 60, 71, 24, 46, 5]]);
  for (const [w, ...p] of [[52, [20, 12, -8], [-60, 8, 8], [-82, 16, 22], [-88, 23, 34]], [52, [-10, 12, -8], [50, 8, 8], [76, 14, 22], [84, 20, 34]], [48, [170, 14, -8], [-30, 5, 8], [-10, 13, 16], [-14, 22, 24]]]) s.lock({ sec: 'crown', p, w, h: 13, belly: .5, root: .42, taper: 1.6, tone: .04, sheen: .6, n: s.rows(14) });
  return s.finish();
};

/* ---------- Square opening: smooth and dark at the sides, the forehead left bare in a square, short steps cut in at the brows ---------- */
CUTS['square-fringe'] = bar => {
  const s = new Sculptor(bar), W = [174, 14], P = parting(0, 45, -10);
  s.dome(FIVE, [[0, 42, 42, 42, 42, 42], [18, 46, 47, 47, 46, 45], [34, 44, 52, 56, 55, 52], [48, 32, 50, 66, 64, 60], [62, 18, 38, 73, 71, 65], [76, 12, 23, 72, 72, 65], [90, 9, 14, 61, 63, 56], [104, 8, 10, 37, 41, 38], [118, 6, 8, 15, 19, 19], [140, 5, 5, 7, 8, 8]], groove({ az: 0, deep: 9, wide: .02, swell: 2, from: 56, stop: -.06 }));
  s.cap({ line: along([[0, 50], [13, 50], [17, 47], [26, 45.5], [38, 47.5], [50, 56], [60, 69], [68, 84], [75, 98], [83, 101], [89, 93], [95, 81], [108, 80], [116, 92], [124, 109], [140, 121], [160, 128], [180, 129]]) });
  nape(s, { seed: 61, low: [[0, 150], [34, 148], [58, 139], [77, 119]], w: 56, hook: .06 });
  tufts(s, [[103, 139, 72, 42, 0], [117, 151, 68, 34, 0], [-103, 139, 72, 42, 0], [-117, 151, 68, 34, 0]]);
  ring(s, { root: W, turns: [98, 262], n: 9, end: a => lerp(104, 118, smooth(100, 150, a)), w: 94, up: [2, 10], hook: .08, seed: 5, lifts: [-6, 1, 1], taper: 2 });
  ring(s, { root: W, turns: [76, 284], n: 8, end: a => lerp(78, 92, smooth(90, 150, a)), w: 104, up: [3, 12], hook: .09, seed: 11, lifts: [-4, 4, 4], tone: .02, taper: 2, sheen: .55 });
  for (const k of [1, -1]) { const x = k > 0 ? 0 : 1; for (const [p, w, tip, sp] of [
    [[[...P(.7, 2.6), -10], [56, 28, 5], [72, 50, 6], [78, 74, 4], [80, 96, 6], [78, 109 + x * 2, 10]], 92, 0, [[.52, 20, -.08, 26]]],
    [[[...P(.5, 2.6), -10], [42, 32, 5], [58, 50, 7], [64, 72, 5], [63, 95, 4], [57, 113 - x * 3, 3]], 82, 0, [[.52, -16, -.09, 22]]],
    [[[...P(.34, 2.6), -10], [31, 36, 5], [45, 50, 7], [51, 68, 5], [51, 88, 4], [47, 106 + x * 3, 3]], 62, 0, [[.56, -12, -.1, 17]]],
    [[[...P(.22, 2.6), -10], [23, 40, 5], [35, 50, 7], [41, 64, 5], [42, 80, 4], [39, 95 - x * 2, 3]], 48, 0, null],
    [[[...P(.14, 2.4), -9], [18, 43, 4], [28, 51, 6], [32, 63, 5], [33, 77, 4], [31, 91 + x * 3, 3]], 38, 0, null],
    // the inner edge of the square: blunt steps
    [[[...P(.07, 2.4), -9], [15, 45, 4], [21, 52, 6], [24.5, 62, 5], [25.5, 73, 4], [25, 83, 3]], 34, .7, null],
    [[[...P(.02, 2.2), -9], [13, 47, 3], [17.5, 53, 5], [20, 61, 4], [20.5, 71.5 + x, 3]], 26, .6, null]]) s.lock({ sec: 'fringe', face: 1, p: p.map(([a, t, l]) => [a * k, t, l]), w, h: 10, belly: .56, root: .36, taper: tip ? 3 : 1.7, tip, sheen: .5, split: sp && sp.map(([a, b, c, d]) => [a, b * k, c, d]), n: s.rows(22) }); }
  flicks(s, [[-90, 54, 64, 42, 46, 5], [-92, 78, 88, 44, 44, 5], [90, 50, 60, 38, 46, 5], [92, 74, 84, 40, 44, 5], [88, 90, 101, 26, 40, 5]]);
  return s.finish();
};

/* ---------- Feathered: blown back off the face from a small peak, a wide smooth dome that runs down to points in front of the ears ---------- */
CUTS['feathered'] = bar => {
  const s = new Sculptor(bar), W = [180, 20];
  s.dome(FIVE, [[0, 56, 56, 56, 56, 56], [18, 64, 65, 64, 60, 57], [32, 66, 74, 76, 69, 64], [45, 50, 76, 90, 80, 72], [58, 24, 56, 99, 89, 78], [72, 11, 30, 98, 91, 78], [86, 8, 14, 82, 82, 69], [100, 7, 10, 54, 57, 50], [116, 6, 8, 24, 28, 26], [140, 5, 6, 9, 11, 11]]);
  s.cap({ line: along([[0, 53], [8, 50], [20, 49], [32, 51], [42, 57], [49, 68], [54, 82], [59, 95], [66, 102], [76, 103], [88, 93], [95, 81], [108, 80], [116, 92], [124, 109], [140, 121], [160, 128], [180, 129]]) });
  nape(s, { seed: 65, low: [[0, 152], [34, 150], [58, 143], [77, 122]], w: 60, hook: .05, lift: [28, 22, 18, 14] });
  tufts(s, [[101, 144, 78, 46, 2], [115, 152, 70, 36, 0], [-101, 144, 78, 46, -2], [-115, 152, 70, 36, 0]]);
  ring(s, { root: W, turns: [104, 256], n: 8, end: a => lerp(108, 122, smooth(104, 150, a)), w: 102, up: [2, 12], hook: .07, seed: 6, lifts: [-6, 2, 2, 1], taper: 2 });
  ring(s, { root: W, turns: [108, 252], n: 6, end: a => lerp(82, 96, smooth(104, 150, a)), w: 108, up: [6, 16], hook: .08, seed: 12, lifts: [-4, 6, 5, 4], tone: .03, sheen: .6 });
  // the feathers: every lock leaves the hairline upwards, turns over and runs back along the side of the head
  for (const k of [1, -1]) { const x = k > 0 ? 0 : 3; for (const [p, w, sp] of [
    [[[57, 88, -3], [63, 73, 8], [78, 67, 8], [92, 78, 6], [97, 96, 6], [98, 110 + x, 10]], 60, 14],
    [[[51, 75, -3], [56, 60, 10], [71, 53, 11], [89, 62, 8], [99, 82, 6], [104, 104 - x, 8]], 74, -18],
    [[[44, 61, -3], [48, 48, 10], [63, 42, 13], [84, 50, 10], [101, 72, 7], [112, 98 + x, 8]], 82, 20],
    [[[34, 53, -3], [36, 41, 9], [50, 34, 13], [78, 38, 11], [106, 62, 8], [122, 92 - x, 8]], 86, -21],
    [[[24, 50, -3], [24, 38, 9], [36, 28, 13], [74, 28, 11], [116, 52, 8], [134, 86 + x, 7]], 84, 20],
    [[[12, 51, -3], [12, 38, 9], [20, 26, 12], [70, 19, 10], [132, 44, 7], [148, 82, 6]], 76, -18]]) s.lock({ sec: 'fringe', face: 1, p: p.map(([a, t, l]) => [a * k, t, l]), w, h: 12, belly: .5, root: .62, taper: 2, sheen: .6, split: [[.4, sp * k, -.07, w * .34], [.56, -sp * k * .85, .02, w * .24]], n: s.rows(26) }); }
  s.lock({ sec: 'fringe', face: 1, p: [[0, 54, -3], [0, 41, 8], [2, 26, 11], [20, 9, 9], [172, 26, 6], [178, 70, 6]], w: 66, h: 11, belly: .5, root: .5, taper: 2, sheen: .6, split: [[.4, 14, -.06, 24]], n: s.rows(26) });
  // the pointed sides in front of the ears
  for (const [k, t] of [[1, 111], [-1, 114]]) s.lock({ sec: 'side', face: 1, hug: 1, p: [[66 * k, 62, 30], [66 * k, 80, 20], [66 * k, 96, 12], [64 * k, t, 5]], w: 62, h: 9, belly: .42, root: .9, taper: 1.6, sheen: .2, n: s.rows(12) }).lock({ sec: 'side', face: 1, hug: 1, p: [[56 * k, 70, 12], [57 * k, 84, 9], [59 * k, 95, 6], [61 * k, t - 9, 4]], w: 34, h: 6, belly: .42, root: .9, taper: 1.5, sheen: .2, n: s.rows(10) }).lock({ sec: 'side', p: sweep([78 * k, 40], [77 * k, 104], 0, [-6, 0, 0, 2], .04 * k), w: 84, h: 11, belly: .6, root: .6, taper: 1.8, sheen: .4, split: [[.5, 18 * k, -.08, 25]], n: s.rows(16) });
  // the peak: a few short hairs that fall forward
  for (const [a, b, t, w, h] of [[-4, -8, 65, 16, .1], [0, -1, 69, 18, -.08], [4, 6, 66, 15, .1], [9, 13, 63, 13, .06], [-9, -14, 62, 13, -.06]]) s.lock({ sec: 'fringe', face: 1, p: sweep([a, 45], [b, t], 0, [-4, 6, 7, 4], h), w, h: 6, belly: .42, root: .6, taper: 1.4, small: 1, sheen: .4, n: s.rows(10) });
  // stray ends at the crown and one clean step at each side
  for (const [w, ...p] of [[36, [-20, 12, -6], [-40, 6, 8], [-20, 5, 18], [0, 8, 26]], [36, [20, 12, -6], [40, 6, 8], [10, 6, 18], [-12, 10, 26]]]) s.lock({ sec: 'crown', p, w, h: 10, belly: .5, root: .5, taper: 1.5, sheen: .5, n: s.rows(12) });
  flicks(s, [[-92, 62, 76, 22, 56, 4], [92, 62, 76, 22, 56, 4]]);
  s.wisps({ from: -52, to: 52, n: 16, long: 3, w: 13, dir: a => a * .3 });
  return s.finish();
};

/* ---------- Soft bowl cut: one round shape down to the tops of the ears, a thin wispy fringe combed to one side ---------- */
CUTS['soft-bowl'] = bar => {
  const s = new Sculptor(bar), W = [172, 14], hem = along([[0, 80], [40, 86], [56, 97], [70, 101], [84, 98], [96, 96], [120, 103], [150, 111], [180, 114]]);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 54, 54, 54, 53, 52], [34, 58, 60, 62, 60, 58], [48, 54, 62, 73, 70, 66], [62, 38, 52, 80, 77, 70], [74, 24, 35, 78, 77, 69], [86, 14, 20, 68, 70, 62], [98, 9, 12, 48, 52, 48], [112, 7, 8, 18, 26, 27], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him });
  nape(s, { seed: 71, low: [[0, 139], [34, 134], [58, 124], [77, 110]], w: 48, hook: .06 });
  // one smooth layer, cut to a soft line
  for (let i = 0; i < 17; i++) { const a = 62 + i * 236 / 16, b = Math.abs(((a + 540) % 360) - 180); s.lock({ sec: b < 104 ? 'side' : 'back', p: sweep(W, [a, hem(b)], .02, [-8, 1, 1, 0], 0), w: 92, h: 10, belly: .72, root: .28, taper: 3, tip: .5, hem, jit: ((i * 7) % 5 - 2) * .8, sheen: .45, split: [[.55, (i % 2 ? 1 : -1) * 20, -.02, 26]], n: s.rows(18) }); }
  ring(s, { root: W, turns: [60, 300], n: 10, end: a => lerp(70, 86, smooth(84, 150, a)), w: 100, up: [2, 7], hook: .06, seed: 4, lifts: [-5, 4, 4], tone: .03, taper: 2.1, sheen: .55 });
  // the fringe: all of it leaning one way, thinned out at the ends
  under(s, (a, az) => 71 + 14 * smooth(30, 58, a) + 3 * bump(az + 20, 14), { n: 15, w: 56 });
  fringe(s, [[-57, 97, 46], [-49, 91, 38], [-41, 86, 36, { split: [[.58, 8, -.08, 13]] }], [-32, 82, 36], [-23, 85, 34, { split: [[.6, 8, -.09, 12]] }], [-14, 80, 34], [-5, 82, 34, { split: [[.6, 9, -.05, 12]] }], [4, 79, 34], [13, 82, 34, { split: [[.6, 9, -.08, 12]] }], [22, 78, 34], [31, 82, 34, { split: [[.6, 8, -.05, 12]] }], [40, 85, 36], [49, 91, 40], [57, 98, 46]], { rise: 30, lean: -34, spread: 1, bow: -.09, hook: -.1, lifts: [-9, 2, 2, 1], up: 4, h: 10, taper: 1.6, belly: .62, sheen: .5 });
  fringe(s, [[-36, 72, 40], [-17, 69, 40], [2, 72, 42], [21, 69, 40], [40, 74, 42]], { rise: 25, lean: -38, spread: 1, bow: -.1, hook: -.13, lifts: [-6, 6, 7, 5], up: 8, h: 11, taper: 1.6, tone: .04, sheen: .6 });
  return s.finish();
};

/* ---------- Mop top: round and full, the fringe brushed across in fine points, the hair over the ears flicking up on both sides ---------- */
CUTS['mop-top'] = bar => {
  const s = new Sculptor(bar), W = [172, 14];
  s.dome(FIVE, [[0, 56, 56, 56, 56, 56], [18, 61, 61, 60, 58, 56], [34, 63, 66, 68, 65, 62], [48, 55, 66, 80, 75, 70], [62, 38, 52, 87, 82, 75], [75, 23, 33, 85, 81, 72], [88, 13, 18, 72, 72, 63], [102, 9, 11, 46, 49, 44], [118, 7, 8, 18, 22, 21], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him });
  nape(s, { seed: 75, low: [[0, 146], [34, 142], [58, 134], [77, 117]], w: 52, hook: .14, lift: [25, 18, 14, 16] });
  tufts(s, [[103, 129, 66, 54, 4], [117, 143, 62, 38, -3], [-103, 129, 66, 54, -4], [-117, 143, 62, 38, 3]]);
  ring(s, { root: W, turns: [100, 260], n: 9, end: a => lerp(100, 114, smooth(104, 150, a)), w: 94, up: [8, 26], hook: .13, seed: 7, lifts: [-6, 1, 1] });
  ring(s, { root: W, turns: [72, 288], n: 9, end: a => lerp(70, 86, smooth(84, 150, a)), w: 102, up: [6, 16], hook: .1, seed: 13, lifts: [-4, 5, 5], tone: .03, sheen: .55 });
  // over the ears: three on each side, turning up like a wave
  for (const k of [1, -1]) { const x = k > 0 ? 0 : 2; for (const [a, t, up, w, dz] of [[92, 84 + x, 52, 74, 3], [84, 94, 48, 70, -4], [97, 101 - x, 38, 66, 5], [72, 104 + x, 16, 62, -3]]) s.lock({ sec: 'side', p: [[a * 1.08 * k, 24, -6], [a * 1.02 * k, 54, 2], [a * k, t - 13, 3], [a * k, t - 1, 14], [(a + dz * .6) * k, t + 1, up * .7], [(a + dz) * k, t - 7, up]], w, h: 13, belly: .52, root: .5, taper: 1.6, sheen: .5, split: [[.5, 15 * k, -.09, 23]], n: s.rows(20) }); }
  burns(s, [[68, 64, 113, 40], [-68, -64, 114, 40]]);
  // the fringe: many fine points, all brushed to one side
  under(s, (a, az) => 71 + 16 * smooth(34, 60, a) + 4 * smooth(10, 40, az), { n: 15, w: 56 });
  fringe(s, [[-55, 96, 44], [-47, 90, 34], [-39, 84, 32, { split: [[.55, 9, -.06, 13]] }], [-31, 82, 30], [-23, 78, 30, { split: [[.55, 9, -.03, 12]] }], [-15, 81, 30], [-7, 78, 30, { split: [[.55, 9, -.04, 12]] }], [1, 81, 30], [9, 79, 30, { split: [[.55, 9, -.04, 12]] }], [17, 83, 30], [25, 81, 30, { split: [[.55, 9, -.04, 12]] }], [33, 86, 32], [41, 89, 34, { split: [[.55, 9, -.04, 13]] }], [49, 95, 38], [57, 101, 44]], { rise: 31, lean: -44, spread: 1, bow: -.1, hook: -.1, lifts: [-9, 2, 3, 2], up: 5, h: 10, taper: 1.45, belly: .6, sheen: .5 });
  fringe(s, [[-44, 72, 44], [-24, 68, 44], [-3, 70, 46], [18, 71, 46], [40, 76, 46]], { rise: 26, lean: -48, spread: 1, bow: -.12, hook: -.14, lifts: [-6, 6, 8, 6], up: 9, h: 11, taper: 1.5, tone: .04, sheen: .6 });
  return s.finish();
};
