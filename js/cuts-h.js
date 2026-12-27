// Six everyday cuts: a zigzag bowl, a smooth sweep, pointed sides, short spikes, an afro and a buzz cut, combed strand by strand like all the others.
import { lerp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { rnd } from './strands.js';
import { CUTS, EDGE, FIVE, bump, burns, flicks, fringe, groove, mane, nape, parting, ring, sweep, under } from './kit.js';

/** One smooth outer layer cut to a line, from the crown down. hem(turn): where it ends. */
const skirt = (s, W, hem, { n = 17, w = 94, from = 60, tip = 0.55, seed = 1, ...o } = {}) => { for (let i = 0; i < n; i++) { const a = from + i * (360 - 2 * from) / (n - 1), b = Math.abs(((a + 540) % 360) - 180), q = seed * 9.1 + i * 3.7; s.lock({ sec: b < 104 ? 'side' : 'back', p: sweep(W, [a, hem(b)], 0.02, [-8, 1, 1, 0], 0), w, h: 10, belly: 0.72, root: 0.28, taper: 3, tip, hem, jit: (rnd(q) - 0.5) * 3, sheen: 0.5, split: [[0.5 + 0.08 * rnd(q + 1), (i % 2 ? 1 : -1) * w * 0.22, -0.02, w * 0.28]], n: s.rows(18), ...o }); } return s; };

/* ---------- Zigzag bowl: a round, heavy bowl that covers the ears, its fringe cut in even points ---------- */
CUTS['zigzag-bowl'] = bar => {
  const s = new Sculptor(bar), W = [178, 10], hem = along([[0, 84], [44, 92], [60, 106], [78, 111], [100, 112], [130, 115], [160, 118], [180, 119]]);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 54, 54, 54, 54, 53], [34, 57, 59, 61, 60, 58], [48, 52, 60, 69, 68, 65], [62, 40, 51, 74, 74, 69], [76, 27, 38, 74, 74, 68], [90, 18, 27, 68, 69, 63], [104, 11, 17, 55, 58, 54], [118, 8, 10, 32, 36, 34], [140, 5, 5, 8, 9, 9]]);
  s.cap({ line: EDGE.hide }); nape(s, { seed: 11, low: [[0, 134], [34, 131], [58, 124], [77, 116]], w: 50, hook: 0.05 });
  skirt(s, W, hem, { n: 18, w: 90, from: 56 }); ring(s, { root: W, turns: [58, 302], n: 10, end: a => lerp(76, 92, smooth(84, 150, a)), w: 100, up: [1, 5], hook: 0.05, seed: 4, lifts: [-5, 4, 4], tone: 0.03, taper: 2.2, sheen: 0.6 });
  under(s, a => 74 + 10 * smooth(34, 58, a), { n: 15, w: 58 });
  fringe(s, [[-59, 104, 58], [-47, 93, 50], [-34, 88, 50], [-20.5, 86, 50], [-7, 87, 50], [7, 86, 50], [20.5, 88, 50], [34, 87, 50], [47, 94, 50], [59, 105, 58]], { rise: 22, h: 11, belly: 0.7, taper: 1.15, broad: 1.36, sheen: 0.6 });
  return s.finish();
};

/* ---------- Smooth sweep: a parting high on one side, one wide sweep over the brow, sides tucked round the ears, ends that flick out at the neck ---------- */
CUTS['smooth-sweep'] = bar => {
  const s = new Sculptor(bar), P = parting(26, 45, -12);
  s.dome(FIVE, [[0, 48, 48, 48, 48, 48], [18, 52, 53, 53, 52, 51], [34, 54, 59, 61, 60, 58], [48, 47, 58, 67, 66, 64], [62, 34, 47, 69, 70, 67], [76, 21, 33, 66, 69, 65], [92, 12, 21, 59, 64, 59], [110, 9, 14, 48, 54, 48], [130, 8, 11, 36, 42, 37], [160, 9, 12, 34, 38, 33]], groove({ az: 26, deep: 16, wide: 0.022, swell: 4, from: 58, stop: -0.05 }));
  s.cap({ line: EDGE.hide }); nape(s, { seed: 14, low: [[0, 146], [34, 142], [58, 134], [77, 122]], w: 54, hook: 0.08, dark: 0.25 });
  mane(s, { from: P, turns: [60, 300], n: 11, end: a => lerp(132, 148, smooth(80, 150, a)), w: 104, out: a => (a < 120 ? [12, 30] : [8, 22]), hook: 9, seed: 5, jit: 4, split: 0.26 });
  mane(s, { from: P, turns: [74, 286], n: 8, end: a => lerp(106, 118, smooth(90, 150, a)), w: 108, up: 6, out: [6, 18], hook: 7, seed: 12, z: 14, split: 0.26 });
  for (const [k, p, w, z] of [[0.42, [[-14, 36, 7], [-46, 50, 9], [-62, 72, 8], [-65, 98, 7], [-60, 122, 9]], 112, 14], [0.22, [[0, 42, 8], [-30, 54, 11], [-50, 70, 9], [-56, 90, 8], [-52, 106, 8]], 104, 20], [0.07, [[12, 47, 7], [-8, 57, 11], [-28, 68, 10], [-42, 81, 8], [-48, 94, 7]], 88, 24]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, -2.4), -10], ...p], null, 4), w, h: 13, fall: 1, belly: 0.6, root: 0.3, taper: 1.5, sheen: 0.7, z, n: s.rows(26) });
  for (const [k, p, w, z] of [[0.32, [[44, 43, 7], [58, 58, 9], [64, 80, 8], [64, 102, 7], [58, 122, 9]], 96, 14], [0.1, [[36, 50, 7], [47, 60, 9], [54, 74, 8], [57, 92, 7], [54, 106, 6]], 70, 20]]) s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, 2.4), -10], ...p], null, 4), w, h: 12, fall: 1, belly: 0.58, root: 0.3, taper: 1.6, sheen: 0.6, z, n: s.rows(24) });
  flicks(s, [[92, 118, 134, 46, 54, 6], [-92, 116, 133, 48, 54, 6], [124, 128, 142, 40, 50, 5], [-126, 129, 143, 40, 50, 5]]);
  return s.finish();
};

/* ---------- Pointed sides: a level fringe and long points that swing out beside the cheeks ---------- */
CUTS['pointed-sides'] = bar => {
  const s = new Sculptor(bar), W = [178, 10];
  s.dome(FIVE, [[0, 48, 48, 48, 48, 48], [18, 52, 52, 52, 51, 50], [34, 55, 57, 59, 58, 56], [48, 49, 57, 66, 65, 62], [62, 36, 47, 71, 71, 67], [76, 23, 34, 71, 72, 66], [90, 14, 23, 66, 68, 62], [106, 9, 15, 54, 58, 53], [122, 8, 11, 40, 45, 41], [150, 8, 10, 32, 36, 32]]);
  s.cap({ line: EDGE.hide }); nape(s, { seed: 17, low: [[0, 140], [34, 137], [58, 130], [77, 120]], w: 52, hook: 0.07, dark: 0.2 });
  mane(s, { from: W, turns: [62, 298], n: 11, end: a => lerp(124, 134, smooth(80, 150, a)), w: 100, out: a => (a < 120 ? [16, 34] : [8, 20]), hook: 8, seed: 8, jit: 5, split: 0.28 });
  ring(s, { root: W, turns: [66, 294], n: 9, end: a => lerp(88, 100, smooth(84, 150, a)), w: 98, up: [6, 18], hook: 0.08, seed: 9, lifts: [-4, 5, 5], tone: 0.02, taper: 1.9, sheen: 0.6 });
  // the points beside the face
  for (const k of [1, -1]) for (const [a0, a1, t, w, up, z] of [[62, 60, 130, 74, 8, 18], [72, 74, 134, 72, 22, 14], [84, 90, 126, 66, 40, 10]]) s.lock({ sec: 'side', face: a0 < 70 ? 1 : 0, p: s.fall([[a0 * 0.7 * k, 26, -6], [a0 * k, 50, 5], [(a0 + 2) * k, 78, 5], [a0 * k, 104, 6], [a1 * k, t, up]], null, 4), w: w * 1.2, h: 12, fall: 1, belly: 0.58, root: 0.4, taper: 1.4, sheen: 0.6, z, split: [[0.5, 15 * k, -0.08, 24]], n: s.rows(24) });
  under(s, a => 73 + 12 * smooth(36, 58, a), { n: 15, w: 56 });
  fringe(s, [[-57, 98, 52], [-46, 91, 48], [-34, 88, 46, { hook: 0.05 }], [-22, 90, 46], [-9, 87, 46, { hook: -0.04 }], [4, 90, 46], [17, 87, 46, { hook: 0.05 }], [30, 90, 46], [43, 90, 48, { hook: -0.05 }], [56, 98, 52]], { rise: 22, h: 10, belly: 0.66, taper: 1.35, sheen: 0.6 });
  return s.finish();
};

/* ---------- Short spikes with a swept fringe: long points over the brow, all leaning one way, a tousled crown, a lively neck ---------- */
CUTS['toy-spikes'] = bar => {
  const s = new Sculptor(bar), W = [168, 14];
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 55, 55, 55, 54, 52], [34, 58, 60, 62, 60, 57], [48, 50, 60, 70, 67, 63], [62, 35, 47, 73, 72, 66], [76, 21, 30, 69, 70, 63], [90, 12, 17, 55, 59, 54], [104, 8, 11, 34, 39, 37], [118, 6, 8, 15, 20, 19], [140, 5, 5, 7, 8, 8]]);
  s.cap({ line: EDGE.him }); nape(s, { seed: 31, low: [[0, 145], [34, 141], [58, 131], [77, 115]], w: 52, hook: 0.16, lift: [24, 17, 13, 15] });
  ring(s, { root: W, turns: [90, 270], n: 10, end: a => lerp(100, 115, smooth(100, 150, a)), w: 88, up: [10, 28], hook: 0.16, seed: 6, lifts: [-5, 1, 3] });
  ring(s, { root: W, turns: [66, 294], n: 11, end: a => lerp(74, 88, smooth(80, 150, a)), w: 86, up: [12, 32], hook: 0.17, seed: 14, lifts: [-3, 5, 7], tone: 0.03, taper: 1.5 });
  ring(s, { root: [150, 8], turns: [10, 350], n: 9, end: 50, w: 70, up: [14, 30], hook: 0.18, seed: 21, lifts: [-3, 7, 10], tone: 0.04, z: 22, taper: 1.45 });
  for (const [b, t, w, up, hook] of [[88, 100, 68, 18, 0.12], [74, 108, 60, 8, -0.1], [-88, 101, 68, 20, -0.12], [-74, 109, 60, 8, 0.1]]) s.lock({ sec: 'side', p: sweep([b * 1.2, 26], [b, t], 0.03 * Math.sign(b), [-5, 1, 1, up], hook), w, h: 12, belly: 0.55, root: 0.5, taper: 1.5, sheen: 0.5, n: s.rows(18) });
  burns(s, [[66, 60, 117, 34], [-66, -60, 117, 34]]);
  under(s, a => 72 + 16 * smooth(36, 60, a), { n: 15, w: 54 });
  fringe(s, [[-60, 106, 50, { hook: 0.08 }], [-50, 99, 44, { hook: 0.1 }], [-39, 93, 44, { hook: 0.14 }], [-26, 97, 46, { hook: 0.14 }], [-12, 91, 44, { hook: 0.15 }], [2, 95, 48, { hook: 0.15 }], [16, 87, 44, { hook: 0.14 }], [29, 86, 42, { hook: 0.12 }], [42, 90, 44, { hook: 0.1 }], [55, 101, 50, { hook: 0.06 }]], { rise: 24, lean: 26, spread: 1, bow: 0.08, lifts: [-9, 2, 3, 2], up: 6, h: 11, taper: 1.3, belly: 0.58, sheen: 0.6 });
  flicks(s, [[-90, 46, 56, 44, 48, 5], [90, 40, 49, 40, 46, 4], [92, 74, 85, 34, 44, 4], [-92, 78, 89, 32, 42, 4]]);
  return s.finish();
};

/* ---------- Rounded afro: a full, soft halo of small coils ---------- */
CUTS['afro'] = bar => {
  const s = new Sculptor(bar), k = lerp(0.72, 1.24, bar.h.len ?? 0.5); s.shape([[0, 92 * k, 92 * k, 90 * k], [40, 96 * k, 98 * k, 94 * k], [70, 80 * k, 98 * k, 92 * k], [100, 50 * k, 90 * k, 82 * k], [130, 30 * k, 62 * k, 56 * k]]);
  s.coils({ line: along([[0, 52], [28, 54], [46, 62], [58, 82], [70, 104], [92, 116], [116, 124], [140, 131], [180, 134]]), size: 0.92, puff: 7, shells: 3, bumps: (az, th) => 5 * Math.sin(az * 0.1 + th * 0.09) * Math.sin(th * 0.13 + 1), round: a => lerp(0.4, 0.3, smooth(20, 80, a)) });
  return s.finish();
};

/* ---------- Buzz cut: clipped to one even length, a clean line at the forehead and temples ---------- */
CUTS['buzz-cut'] = bar => {
  const s = new Sculptor(bar), line = EDGE.clean, L = lerp(2.5, 7, bar.h.len ?? 0.5); s.shape([[0, 8, 8, 8], [90, 7, 7, 7], [140, 4, 4, 4]]);
  s.fuzz({ line, vol: () => L, den: (az, th) => smooth(line(Math.abs(az), az) + 2.5, line(Math.abs(az), az) - 5, th) * lerp(0.88, 1, smooth(110, 60, th)) }); return s.finish();
};
void bump;
