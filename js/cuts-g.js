// Long wild curls: from a picture, only longer. A heavy wavy mass with a dip at the parting, thin curls over the forehead and cheeks,
// and loose spirals that stand off the outline from every side.
import { lerp, smooth } from './geo.js';
import { Sculptor } from './locks.js';
import { CUTS, EDGE, FIVE, groove, parting, inner, lined, mane } from './kit.js';
import './strands.js';

/** A thin curl that leaves the outline: down along the hair, out, up and round on itself. a, t: where. r: its size in mm. dir: 1 closes upwards, -1 downwards. */
const spiral = (s, a, t, { r = 24, out = 7, dir = 1, go = 8, w = 15, lean = 0.4, close = 0.36, ...o } = {}) => {
  const p = [[a, t - dir * r * 0.36, -22], [a, t - dir * r * 0.16, -8]]; for (let i = 0; i <= go; i++) { const f = (270 + 44 * i) * Math.PI / 180, q = lerp(r, r * close, (i / go) ** 1.3), up = lerp(r, r * 0.92, i / go); p.push([a + lean * i, t + dir * Math.cos(f) * q / 5.2, out + up + Math.sin(f) * q]); }
  return s.curl({ sec: 'ends', fall: 0, p, w, h: w * 0.86, root: 0.9, belly: 0.5, taper: 1.25, sheen: 0.25, n: s.rows(26), ...o });
};
/** A thin curl lying on the face or on the hair. */
const tendril = (s, p, w = 13, o = {}) => s.curl({ sec: 'fringe', face: 1, p: s.fall(p, null, 4), w, h: w * 0.8, root: 0.85, belly: 0.5, taper: 1.3, sheen: 0.25, n: s.rows(24), fall: 1, z: 30, ...o });

/* ---------- Long wild curls ---------- */
CUTS['wild-curls'] = bar => {
  const s = new Sculptor(bar), P = parting(-3, 46, -14), k = bar.h.len ?? 0.5, E = k < 0.5 ? lerp(160, 222, k * 2) : lerp(222, 282, k * 2 - 1), R = Math.round(lerp(36, 48, k));
  s.dome(FIVE, [[0, 68, 68, 68, 68, 68], [18, 78, 82, 84, 82, 78], [34, 72, 88, 94, 92, 88], [48, 50, 84, 102, 100, 95], [62, 28, 62, 108, 106, 99], [76, 17, 42, 110, 108, 98], [92, 12, 30, 109, 106, 92], [112, 9, 24, 104, 98, 82], [140, 9, 21, 92, 82, 64], [172, 10, 20, 78, 66, 50], [230, 12, 20, 70, 56, 44]], groove({ az: -3, deep: 24, wide: 0.034, swell: 8, from: 58, stop: -0.12 }));
  // it narrows a little at the neck, then spreads over the shoulders and the back
  const wavy = d => 0.034 * Math.sin((d - 0.05) * 34) * smooth(0.02, 0.14, d);
  s.drape = d => [lerp(1, 0.94, smooth(0.02, 0.24, d)) + 0.05 * smooth(0.3, 0.6, d) + wavy(d), 1 - 0.05 * smooth(0, 0.2, d) + 0.07 * smooth(0.24, 0.5, d), lerp(1, 0.76, smooth(0.03, 0.28, d)) + 0.03 * smooth(0.3, 0.6, d) + wavy(d + 0.05)];
  s.cap({ line: EDGE.hide, tone: -0.02, under: 13 }); inner(s, lined(E - 3, E - 16), { w: 126, tone: -0.16, wave: [8, 52, 8] });
  const W = x => [15, 52, x, 17, 60];
  mane(s, { from: P, turns: [56, 304], n: 11, end: a => E + lerp(-14, 0, smooth(70, 130, a)), w: 112, out: [6, 30], hook: 12, wave: W(0), seed: 5, jit: 9, h: 14, split: 0.34, taper: 1.6, z: 4, rows: R });
  mane(s, { from: P, turns: [60, 300], n: 9, end: a => lerp(136, 168, smooth(80, 150, a)) + (E - 222) * 0.5, w: 112, up: 7, out: [10, 34], hook: 13, wave: W(0.45), seed: 12, jit: 10, h: 15, z: 13, split: 0.32, taper: 1.5, rows: 36 });
  // two heavy pieces that come forward over the chest
  for (const [sd, x] of [[1, 0], [-1, 6]]) s.lock({ sec: 'side', p: s.fall([[...P(0.5, 2.6 * sd), -8], [52 * sd, 40, 10], [74 * sd, 66, 10], [70 * sd, 98, 9], [63 * sd, 132, 9], [68 * sd, lerp(132, E, 0.5), 10], [60 * sd, E - 26 - x, 16]], W(0.2 * sd), 4), w: 96, h: 14, fall: 1, belly: 0.55, root: 0.3, taper: 1.5, z: 16, sheen: 0.55, n: s.rows(R), split: [[0.42, 30 * sd, -0.16, 40], [0.6, -24 * sd, -0.05, 30]] });
  // the front opens in the middle, comes down to the brows and closes beside the eyes
  const front = (at, sd, p, w, z, x = {}) => s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(at, 2.4 * sd), -10], ...p], null, 4), w, h: 13, fall: 1, belly: 0.58, root: 0.32, taper: 1.7, z, sheen: 0.55, n: s.rows(28), ...x });
  front(0.4, 1, [[34, 34, 10], [56, 48, 14], [58, 68, 12], [52, 86, 9], [52, 102, 8], [45, 119, 11]], 112, 17, { split: [[0.55, 26, 0.02, 34]] }); front(0.17, 1, [[21, 41, 10], [38, 50, 14], [46, 63, 12], [42, 77, 9], [43, 91, 8], [37, 108, 10]], 92, 21); front(0.05, 1, [[14, 47, 9], [24, 54, 12], [29, 63, 10], [23, 74, 9]], 58, 25);
  front(0.4, -1, [[-34, 34, 10], [-58, 48, 14], [-60, 68, 12], [-54, 86, 9], [-53, 99, 8], [-48, 112, 10]], 112, 17, { split: [[0.55, -24, -0.04, 32]] }); front(0.17, -1, [[-24, 41, 10], [-42, 50, 14], [-49, 64, 12], [-44, 78, 9], [-44, 91, 8], [-40, 104, 9]], 94, 21); front(0.05, -1, [[-17, 47, 9], [-29, 54, 12], [-34, 65, 10], [-27, 80, 9]], 62, 25);
  for (const [a, b, t] of [[-7, -10, 57], [2, 2, 58.5], [10, 15, 57.5]]) front(0.01, a > 0 ? 1 : -1, [[a * 0.8, 46, 6], [lerp(a, b, 0.5), 56, 8], [b, t, 6]], 40, 22, { n: s.rows(12) });
  // thin curls on the forehead and the cheeks
  tendril(s, [[10, 50, 3], [16, 58, 9], [20, 66, 12], [18.5, 74, 12], [13, 77, 12], [8.6, 73.5, 13], [10.6, 70, 14]], 14); tendril(s, [[-13, 50, 3], [-9, 59, 9], [-8, 66, 12], [-12, 73, 12], [-18, 78, 11], [-23, 77, 12], [-23.5, 73.5, 13]], 14);
  tendril(s, [[-34, 74, 4], [-26, 81, 8], [-21, 85, 9], [-19, 89, 9], [-15.5, 90, 10]], 9); tendril(s, [[33, 66, 5], [30, 73, 9], [26, 74, 10], [25, 70.5, 11]], 9);
  tendril(s, [[-38, 92, 6], [-35, 103, 9], [-37, 110, 9], [-43, 111, 10], [-45, 107, 11]], 13, { sec: 'side' }); tendril(s, [[-60, 104, 6], [-47, 114, 9], [-38, 121, 10], [-35, 131, 11], [-32, 140, 12], [-26, 142, 13], [-22.5, 137, 14], [-25.5, 132, 14], [-29, 134, 15]], 17, { sec: 'side', belly: 0.35 });
  tendril(s, [[38, 100, 6], [35, 110, 9], [30, 117, 10], [25.5, 116, 11], [25, 112, 12]], 13, { sec: 'side' }); tendril(s, [[48, 104, 6], [40, 114, 9], [37, 122, 10], [40, 129, 11], [46, 129.5, 12], [47, 125, 13]], 14, { sec: 'side' });
  // spirals all round the outline
  for (const [a, t, o] of [[-90, 63, { r: 36, w: 19 }], [-88, 93, { r: 28, w: 17 }], [-84, 31, { r: 27, w: 17 }], [-95, 46, { r: 17, w: 14, go: 5 }], [91, 64, { r: 31, w: 18 }], [94, 47, { r: 18, w: 14, go: 5, dir: -1 }], [88, 97, { r: 28, w: 17 }], [180, 46, { r: 31, w: 18 }], [172, 80, { r: 25, w: 16 }], [138, 32, { r: 22, w: 15, go: 6 }], [134, 74, { r: 28, w: 17 }], [-136, 57, { r: 30, w: 17 }], [-142, 94, { r: 24, w: 16 }]]) spiral(s, a, t, o);
  s.curl({ sec: 'crown', fall: 0, p: [[-92, 36, -16], [-84, 30, 6], [-70, 22, 15], [-48, 15, 16], [-24, 11, 7], [8, 11, -12]], w: 17, h: 14, root: 0.9, belly: 0.5, taper: 1.2, sheen: 0.4, n: s.rows(22) });
  return s.finish();
};
void Sculptor;
