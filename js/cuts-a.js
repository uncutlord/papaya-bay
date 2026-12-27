// Haircuts 1 to 9 from the picture board, each drawn on its own. See kit.js for the parts and locks.js for how a lock is written.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { rnd } from './strands.js';
import { CUTS, EDGE, FIVE, bump, burns, fade, flicks, fringe, inner, lined, mane, nape, parting, groove, ring, shag, sweep, tiers, tufts, under } from './kit.js';

/* ---------- Big spikes: a tall round mop bristling all the way round, a full ragged fringe down to the lids ---------- */
CUTS['big-spikes'] = bar => {
  const s = new Sculptor(bar), W = [172, 10];
  s.dome(FIVE, [[0, 70, 70, 70, 70, 70], [20, 74, 76, 78, 74, 70], [38, 72, 80, 82, 78, 72], [50, 56, 72, 82, 78, 72], [62, 35, 50, 80, 76, 70], [76, 19, 27, 74, 72, 64], [90, 11, 16, 60, 62, 54], [102, 8, 11, 36, 43, 40], [116, 6, 8, 14, 20, 21], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him });
  nape(s, { seed: 1, low: [[0, 143], [35, 140], [58, 131], [76, 114]], w: 54, jit: 5 });
  tufts(s, [[104, 131, 66, 40, 0], [118, 136, 62, 36, 0], [-105, 132, 66, 40, 0], [-119, 137, 62, 36, 0]]);
  shag(s, { seed: 3, low: along([[0, 46], [40, 48], [54, 78], [62, 98], [92, 101], [120, 110], [150, 116], [180, 118]]), step: 13, len: 25, w: 76, up: [38, 74], lean: 11, h: 18, stand: 1 });
  // the sides, over the top of the ears, in thick points
  for (const [a, b, t, w, up, hook] of [[88, 84, 101, 60, 26, .14], [76, 74, 106, 58, 12, -.08], [65, 63, 104, 54, 6, .06], [-89, -85, 100, 60, 28, -.14], [-77, -75, 105, 58, 14, .08], [-66, -64, 106, 54, 6, -.06]]) s.lock({ sec: 'side', face: 1, p: sweep([a * 1.1, 32], [b, t], 0, [-4, 1, 1, up], hook), w, h: 12, belly: .5, root: .6, taper: 1.5, sheen: .3, split: [[.5, Math.sign(a) * 13, -.12, 24]], n: s.rows(15) });
  // the fringe: jagged, with a gap over each eye
  under(s, (a, az) => 81 - 7 * bump(az - 23, 7) - 3 * bump(az + 29, 7) + 11 * smooth(44, 60, a), { n: 16, w: 52 });
  fringe(s, [[-56, 101, 50, { hook: -.05 }], [-46, 96, 34], [-39, 91, 24, { hook: .08 }], [-32, 84, 26], [-22, 85, 34, { hook: .06, split: [[.62, -9, .01, 15]] }], [-12, 89, 38, { hook: -.05, split: [[.66, 10, -.04, 15]] }], [-2, 87, 34], [6, 91, 36, { hook: .05, split: [[.62, -10, -.05, 15]] }], [15, 87, 30], [24, 78, 28, { hook: -.06 }], [32, 85, 28, { hook: .08 }], [40, 92, 30], [48, 97, 34, { hook: -.06 }], [57, 102, 50]], { rise: 20, lifts: [-10, 0, 1, 0], h: 10, taper: 1.4 });
  // the outline as people see it from the front, spike by spike
  flicks(s, [[-90, 22, 26, 48, 56, 1], [-92, 45, 52, 62, 58, 2], [-88, 66, 73, 56, 54, 3], [-92, 84, 93, 50, 50, 2], [90, 17, 17, 50, 56, 0], [92, 39, 45, 58, 56, 2], [88, 51, 58, 64, 58, 3], [92, 72, 79, 58, 54, 3], [88, 88, 96, 46, 48, 2]], { sheen: .3 });
  return s.finish();
};

/* ---------- Short spikes: a chopped crop with teeth all along its edge, cut lines in the fringe, darker clipped sides with a pointed sideburn ---------- */
CUTS['short-spikes'] = bar => {
  const s = new Sculptor(bar), L = along([[0, 47], [30, 47], [42, 50], [50, 58], [57, 72], [62, 88], [67, 98], [72, 101], [77, 96], [84, 88], [94, 81], [108, 80], [116, 92], [124, 108], [140, 119], [160, 124], [180, 125]]), hem = along([[0, 60], [60, 70], [72, 82], [90, 84], [120, 90], [150, 98], [180, 101]]);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [20, 53, 52, 50, 48, 47], [36, 52, 52, 51, 49, 47], [48, 40, 45, 51, 50, 48], [60, 23, 30, 49, 49, 47], [72, 13, 18, 42, 45, 44], [84, 9, 11, 25, 34, 38], [96, 7, 7, 9, 17, 24], [110, 5, 5, 5, 7, 11], [140, 4, 4, 4, 4, 5]]);
  s.fuzz({ line: L, vol: (a, t) => lerp(9, 2.5, smooth(60, 104, t)), den: fade(L, 110, 170, 10), tone: -.34, roots: 1 });
  s.cap({ line: along([[0, 46], [40, 47], [54, 58], [68, 72], [90, 76], [130, 84], [180, 92]]), under: 4 });
  // a coat of short chopped pieces down to the clipped sides
  shag(s, { seed: 5, low: along([[0, 42], [40, 46], [54, 70], [64, 86], [92, 87], [120, 92], [150, 99], [180, 102]]), step: 10.5, len: 20, w: 58, up: [22, 44], lean: 9, h: 12, round: 280, stand: 1, n: s.rows(8) });
  // the fringe: flat panels cut apart by two lines that meet in the middle, a row of teeth along the bottom
  under(s, a => 58 + 14 * smooth(34, 60, a), { w: 50, n: 13 });
  const G = (r, L) => fringe(s, L.map(([a, t, w, x]) => [a, t, w, { r, ...x }]), { lifts: [-5, 1, 2, 1], up: 6, h: 6, belly: .66, taper: 1.5, tone: .02 });
  G([-34, 26], [[-63, 90, 38], [-56, 85, 38, { hook: .06 }], [-49, 80, 36], [-42, 77, 34, { hook: -.05 }], [-35.5, 75, 34]]); G([-15, 34], [[-30, 72, 32], [-24, 73, 30, { hook: .05 }], [-18, 71, 26]]);
  G([0, 43], [[-13, 71, 28], [-7, 68, 28, { hook: -.05 }], [-1, 71, 28], [5.5, 68, 28, { hook: .05 }], [12.5, 71, 28]]); G([15, 34], [[18, 71, 26], [24, 74, 30, { hook: -.05 }], [30.5, 72, 32]]); G([34, 26], [[36, 76, 34], [42.5, 77, 34, { hook: .05 }], [49.5, 81, 36], [56, 85, 38, { hook: -.06 }], [63, 90, 38]]);
  // a few longer teeth on the outline
  flicks(s, [[-90, 30, 35, 30, 42, 1], [-92, 52, 58, 36, 44, 2], [-88, 70, 78, 32, 42, 2], [90, 24, 28, 30, 42, 1], [92, 45, 52, 36, 44, 2], [88, 63, 70, 34, 44, 2], [92, 76, 84, 28, 38, 2]], { sheen: .3 });
  return s.finish();
};

/* ---------- Swept-out waves: lifted at a middle parting, two wide wings thrown back off an open forehead, ragged ends flicking out at the sides, one long
   strand falling between the eyes ---------- */
CUTS['swept-waves'] = bar => {
  const s = new Sculptor(bar), P = parting(2, 45, -12);
  s.dome(FIVE, [[0, 62, 62, 62, 62, 62], [18, 72, 76, 74, 68, 66], [32, 66, 84, 84, 76, 72], [45, 42, 80, 90, 82, 78], [58, 20, 56, 94, 86, 80], [72, 12, 30, 90, 84, 78], [86, 9, 18, 80, 78, 70], [100, 8, 13, 62, 62, 54], [116, 7, 10, 40, 38, 32], [135, 6, 8, 18, 16, 14]], groove({ az: 2, deep: 34, wide: .03, swell: 10, from: 60 }));
  s.drape = d => [lerp(1, .9, smooth(.02, .2, d)), 1, lerp(1, .72, smooth(.02, .22, d))];
  s.cap({ line: EDGE.her });
  nape(s, { seed: 6, low: [[0, 145], [34, 142], [58, 134], [78, 116]], w: 56, dark: .35, tone: -.12 });
  tufts(s, [[106, 136, 66, 20, -8], [122, 145, 64, 16, 6], [-107, 138, 66, 20, 8], [-123, 147, 64, 16, -6]], { dark: .35, tone: -.12 });
  tiers(s, { from: P, seed: 3, turns: [70, 290], low: along([[60, 106], [84, 112], [120, 118], [180, 123]]), mid: along([[60, 78], [90, 82], [130, 92], [180, 97]]), up: [[10, 30], [20, 48]] });
  // dark roots inside the opening
  for (const [a, w] of [[-26, 40], [-14, 36], [-3, 34], [8, 36], [20, 40]]) s.lock({ sec: 'fringe', p: [[a * .5, 30, -20], [a * .8, 42, -10], [a, 54, -4], [a * 1.06, 63 + (a % 5), 0]], w, h: 8, belly: .6, root: .8, taper: 2, dark: .45, tone: -.14, sheen: 0, n: s.rows(9) });
  // the wings: broad locks from the parting, up, over the temple and back, each lying on the one behind
  for (const [p, w, sp] of [
    [[[-10, 22, -8], [-46, 24, 8], [-74, 42, 10], [-86, 60, 12], [-94, 74, 46]], 116, [[.44, 30, -.08, 34]]],
    [[[-4, 33, -12], [-26, 28, 8], [-52, 42, 12], [-66, 60, 11], [-75, 78, 12], [-86, 91, 42]], 122, [[.44, 32, -.06, 36], [.6, -26, .02, 24]]],
    [[[-1, 42, -14], [-13, 34, 8], [-31, 43, 14], [-42, 58, 13], [-48, 74, 11], [-56, 90, 10], [-66, 103, 20]], 116, [[.5, 30, -.05, 32]]],
    [[[0, 44, -14], [-9, 41, 8], [-20, 50, 12], [-27, 62, 11], [-31, 76, 9], [-39, 90, 9], [-49, 99, 12]], 62, null],
    [[[14, 22, -8], [50, 24, 8], [76, 42, 10], [88, 58, 12], [96, 70, 48]], 116, [[.44, -30, -.08, 34]]],
    [[[8, 33, -12], [30, 28, 8], [54, 41, 12], [68, 58, 11], [77, 75, 12], [88, 86, 44]], 122, [[.44, -32, -.06, 36], [.6, 26, .02, 24]]],
    [[[5, 42, -14], [17, 34, 8], [34, 42, 14], [45, 56, 13], [51, 71, 11], [59, 86, 10], [69, 98, 22]], 116, [[.5, -30, -.05, 32]]],
    [[[4, 44, -14], [13, 41, 8], [24, 49, 12], [31, 60, 11], [35, 73, 9], [43, 85, 9], [54, 93, 14]], 62, null]]) s.lock({ sec: 'fringe', face: 1, p, w, h: 15, belly: .5, root: .28, taper: 2.2, sheen: .55, split: sp, n: s.rows(24) });
  // over the ears and in at the jaw
  for (const [a, b, t, w, up, h2] of [[74, 62, 121, 66, 4, -8], [88, 82, 117, 70, 14, 7], [-73, -61, 123, 66, 4, 8], [-87, -83, 119, 70, 16, -7]]) s.lock({ sec: 'side', p: s.fall([[a, 48, -12], [a * 1.02, 68, -4], [a, 90, -2], [lerp(a, b, .5), lerp(90, t, .6), -2], [b + h2 * .6, t, up]], null, 4), w, h: 12, fall: 1, belly: .5, root: .7, taper: 1.9, face: Math.abs(b) < 70 ? 1 : 0, split: [[.44, Math.sign(a) * -15, -.1, 26], [.6, Math.sign(a) * 13, .02, 18]], n: s.rows(18) });
  // two locks that lift off the crown and fall outwards
  for (const [p, w] of [[[[-6, 26, -6], [-30, 20, 10], [-62, 28, 16], [-80, 40, 26], [-88, 48, 50]], 74], [[[14, 24, -6], [46, 18, 10], [72, 27, 16], [84, 38, 26], [90, 44, 52]], 74], [[[160, 14, -4], [140, 26, 10], [128, 42, 18], [122, 54, 46]], 78], [[[-160, 16, -4], [-146, 28, 10], [-136, 46, 18], [-130, 58, 46]], 78]]) s.lock({ sec: 'crown', p, w, h: 14, belly: .5, root: .36, taper: 1.8, tone: .04, sheen: .6, split: [[.46, 16, -.1, 26]], n: s.rows(18) });
  // the strand between the eyes
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[4, 43, -8], [8, 50, 10], [12, 62, 12], [11, 76, 9], [6, 90, 8], [-4, 104, 9], [-16, 118, 12]], null, 4), w: 25, h: 9, fall: 1, belly: .42, root: .5, taper: 1.5, sheen: .5, n: s.rows(24) });
  s.lock({ sec: 'fringe', face: 1, p: [[1, 44, -8], [-6, 50, 9], [-12, 58, 9], [-14, 67, 6]], w: 15, h: 6, belly: .4, root: .5, taper: 1.4, small: 1, sheen: .4, n: s.rows(10) });
  s.wisps({ from: -40, to: 44, n: 13, long: 6, w: 15, dir: a => a * .25 });
  return s.finish();
};

/* ---------- Tousled waves: a side parting, one big lock down the middle to the nose, cheek pieces, and loose hooked ends all the way round ---------- */
CUTS['tousled-waves'] = bar => {
  const s = new Sculptor(bar), P = parting(-26, 45, -10), W = [164, 14];
  s.dome(FIVE, [[0, 72, 72, 72, 72, 72], [18, 80, 80, 78, 74, 72], [34, 74, 84, 86, 80, 76], [47, 52, 72, 88, 84, 78], [60, 30, 48, 86, 82, 76], [74, 17, 26, 78, 76, 70], [88, 11, 16, 66, 66, 60], [102, 9, 12, 46, 48, 44], [118, 7, 9, 24, 26, 26], [140, 6, 7, 10, 12, 12]], groove({ az: -26, deep: 24, wide: .028, swell: 6, from: 58, stop: -.04 }));
  s.drape = d => [lerp(1, .9, smooth(.02, .2, d)), 1, lerp(1, .74, smooth(.02, .22, d))];
  s.cap({ line: EDGE.her });
  nape(s, { seed: 9, low: [[0, 149], [34, 147], [56, 140], [76, 122]], w: 58, hook: .16, lift: [26, 20, 16, 18], dark: .35, tone: -.12 });
  tufts(s, [[104, 131, 62, 34, -10], [117, 148, 66, 24, 8], [-105, 133, 62, 34, 10], [-118, 150, 66, 24, -8]], { dark: .35, tone: -.12 });
  tiers(s, { from: W, seed: 5, low: along([[56, 106], [84, 108], [120, 115], [180, 122]]), mid: along([[56, 74], [90, 79], [130, 90], [180, 94]]), up: [[10, 32], [20, 46]] });
  // the middle: hair from both sides of the parting that meets over the nose, broad leaves with torn ends
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.5, 3), -10], [40, 28, 8], [58, 46, 11], [58, 68, 10], [51, 90, 8], [45, 106, 7], [38, 119, 8]], w: 112, h: 15, belly: .5, root: .3, taper: 2, sheen: .5, split: [[.46, 26, -.1, 34]], n: s.rows(26) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.36, 3), -10], [16, 27, 8], [38, 41, 12], [42, 58, 11], [36, 74, 9], [32, 89, 9]], w: 104, h: 15, belly: .52, root: .3, taper: 1.9, sheen: .5, split: [[.5, -24, -.1, 32], [.6, 22, -.02, 26]], n: s.rows(24) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.24, 2.6), -11], [-2, 31, 8], [15, 43, 12], [20, 58, 11], [15, 74, 9], [12, 90, 8], [14, 102, 9]], w: 78, h: 14, belly: .5, root: .3, taper: 1.8, sheen: .5, split: [[.5, -18, -.12, 24]], n: s.rows(24) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.13, 2), -12], [-15, 38, 8], [-1, 50, 13], [2, 66, 11], [-1, 84, 8], [-3, 99, 8], [-4, 112, 9]], w: 104, h: 16, belly: .54, root: .3, taper: 1.7, sheen: .55, split: [[.52, -28, -.12, 32], [.62, 22, -.06, 24]], n: s.rows(28) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.05, 2), -12], [-20, 47, 7], [-14, 57, 12], [-13, 70, 10], [-16, 84, 8], [-15, 98, 8]], w: 64, h: 12, belly: .52, root: .34, taper: 1.7, tone: .03, sheen: .5, n: s.rows(22) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.12, -2.4), -12], [-37, 40, 8], [-50, 52, 12], [-54, 70, 11], [-57, 90, 8], [-54, 106, 7], [-46, 121, 8]], w: 104, h: 15, belly: .5, root: .3, taper: 2, sheen: .55, split: [[.46, -24, -.08, 32], [.6, 20, -.1, 24]], n: s.rows(26) });
  s.lock({ sec: 'fringe', face: 1, p: [[...P(.03, -2.2), -12], [-33, 47, 7], [-42, 57, 10], [-45, 70, 9], [-46, 84, 8]], w: 48, h: 11, belly: .5, root: .34, taper: 1.7, tone: .04, sheen: .5, n: s.rows(18) });
  // over the ears
  for (const [a, b, t, w, up, hook] of [[84, 78, 109, 74, 26, .2], [70, 68, 113, 62, 10, -.14], [-85, -80, 108, 74, 28, -.2], [-71, -68, 114, 62, 10, .14]]) s.lock({ sec: 'side', p: sweep([a, 32], [b, t], .04 * Math.sign(a), [-2, 2, 2, up], hook), w, h: 13, belly: .5, root: .6, sheen: .45, split: [[.42, 16, -.12, 28], [.6, -14, .03, 20]], n: s.rows(18) });
  // the biggest ends on the outline, placed by hand
  flicks(s, [[-90, 33, 42, 56, 66, 6], [-93, 58, 70, 56, 62, 6], [-88, 84, 95, 44, 52, 5], [90, 24, 32, 52, 62, 6], [93, 46, 56, 54, 62, 6], [88, 66, 77, 62, 62, 7], [92, 88, 97, 50, 54, 5]]);
  for (const [w, ...p] of [[74, [-60, 10, -14], [-66, 12, 6], [-24, 10, 16], [16, 15, 22]], [70, [40, 14, -14], [60, 16, 6], [80, 18, 16], [98, 22, 20]]]) s.lock({ sec: 'crown', p, w, h: 16, belly: .5, root: .4, taper: 1.7, sheen: .5, n: s.rows(14) });
  s.wisps({ from: -44, to: 40, n: 13, long: 6, w: 15, dir: a => (a + 26) * .2 });
  return s.finish();
};
void burns; void inner; void lined; void rnd;
