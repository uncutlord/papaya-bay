// Braids, twists, fades and set waves: eight cuts for textured and dressed hair.
import { lerp, clamp, smooth } from './geo.js';
import { Sculptor, along } from './locks.js';
import { rnd } from './strands.js';
import { CUTS, D, EDGE, FIVE, back, fade, flat, groove, inner, lined, mane, nape, parting, ring, sweep, tieColour } from './kit.js';
import { LONG } from './cuts-d.js';

/** An even hairline with a soft peak, laid neatly, for hair that is braided or tied away from the face. */
const NEAT = along([[0, 47], [12, 47], [26, 48], [38, 51], [48, 59], [57, 74], [64, 88], [70, 97], [77, 99], [84, 93], [92, 81], [108, 80], [118, 95], [128, 110], [146, 119], [180, 123]]), mm = p => p.map(v => v * 1000), far = a => Math.abs(((a + 540) % 360) - 180);
/** Short hairs brushed down along the hairline. */
const edges = (s, L, k = 1) => { for (const [a, d, r] of [[-40, -1, 1], [-30, -1, 0.9], [-19, 1, 0.75], [19, -1, 0.75], [30, 1, 0.9], [40, 1, 1]]) { const y = L(Math.abs(a), a); s.curl({ sec: 'fringe', hug: 1, fall: 0, p: [[a, y - 4, 0], [a + 1.6 * d * k, y + 4 * r * k, 1.6], [a + 5 * d * k, y + 7 * r * k, 1.8], [a + 8.4 * d * k, y + 5 * r * k, 1.8], [a + 8.4 * d * k, y + 1.8 * r * k, 1.6]], w: 10 * k, h: 4, root: 0.8, belly: 0.4, taper: 1.5, sheen: 0.4, n: s.rows(12) }); } };

/* ---------- Box braids: a neat parting and braid beside braid down to the chest, the front ones framing the face ---------- */
CUTS['box-braids'] = bar => {
  const s = new Sculptor(bar), P = parting(10, 45, -20), end = lerp(150, 204, bar.h.len ?? 0.5);
  s.dome(FIVE, [[0, 14, 14, 14, 14, 14], [20, 16, 16, 16, 16, 16], [40, 13, 17, 19, 19, 18], [58, 10, 18, 27, 27, 24], [76, 8, 17, 34, 33, 28], [100, 8, 14, 36, 34, 28], [150, 8, 11, 32, 28, 22]]);
  s.drape = LONG; s.cap({ line: EDGE.hide, under: 3, tone: -0.42 }); inner(s, lined(end - 12, end - 18), { w: 108, tone: -0.32, tip: 0.8, taper: 5 });
  const N = s.hi ? 50 : s.mid ? 34 : 22; for (let i = 0; i < N; i++) { const q = i * 5.7, d = ((i + 0.5) / N) * 360 - 180 + (rnd(q) - 0.5) * 3, side = Math.sign(d), e = Math.abs(d) / 180, a = 10 + d * lerp(0.98, 1, e), b = far(a), front = b < 50, w = Math.max(b, 50) * Math.sign(a - 10 || 1), to = front ? w : a, over = i % 2 ? 5 : 0, root = P(clamp((e * 1.3) ** 0.9), 2.4 * side), t = end + (rnd(q + 1) - 0.5) * 14 - (front ? 6 : 0); s.rope({ plait: 1, r: s.hi ? 11.5 : 14, sec: front ? 'fringe' : b < 108 ? 'side' : 'back', face: front ? 1 : 0, p: [[...root, -2], [lerp(root[0], to, 0.72), lerp(root[1], 58, 0.42), 5 + over], [to * 0.98, 60, 6 + over], [to, 84, 6 + over], [to, lerp(84, t, 0.5), 5 + over], [to + 2 * (rnd(q + 2) - 0.5), t, 7 + over]], fall: 1, tip: 0.82, sheen: 0.5, tone: (rnd(q + 3) - 0.5) * 0.14 }); }
  return s.finish();
};

/* ---------- Cornrows: rows braided flat to the head from the brow to the nape, with short ends ---------- */
CUTS['cornrows'] = bar => {
  const s = new Sculptor(bar), len = lerp(6, 70, bar.h.len ?? 0.5); s.dome(FIVE, [[0, 9, 9, 9, 9, 9], [60, 7, 8, 9, 9, 9], [100, 5, 6, 8, 9, 9], [140, 5, 5, 6, 7, 7]]); s.cap({ line: NEAT, under: 3, tone: -0.5 });
  const C = Array.from({ length: 17 }, (_, i) => (i - 8) * 10.4); C.forEach((x, i) => {
    let y = 60; for (; y > -40; y -= 1) { const [a, t] = back(x, y); if (t < NEAT(Math.abs(a), a) - 1.5) break; } const e = Math.abs(x) / 84, y1 = -lerp(122, 96, e * e), x1 = x * lerp(0.5, 0.72, e), pt = k => { const q = lerp(y, y1, k); return back(lerp(x, x1, smooth(0.35, 1, k)) * (1 + 0.07 * Math.sin(Math.PI * k)), q); }, path = [0, 0.12, 0.3, 0.5, 0.7, 0.86, 1].map((k, j) => [...pt(k), j ? 4 : -1]); const L = path[path.length - 1]; s.rope({ plait: 1, r: 15.5, sec: e > 0.6 ? 'side' : 'crown', p: [...path, [L[0], L[1] + len * 0.35, 3], [L[0], L[1] + len * 0.75, 4]], fall: 0.6, root: 0.7, tip: 0.6, sheen: 0.5, move: 0.2, tone: (rnd(i * 3.3) - 0.5) * 0.1, n: 40 }); });
  edges(s, NEAT); return s.finish();
};

/* ---------- Dutch braids: a straight parting, two thick braids that start at the brow, run over the ears and hang in front of the shoulders ---------- */
CUTS['dutch-braids'] = bar => {
  const s = new Sculptor(bar), P = parting(0, 45, -52), long = lerp(0.72, 1.25, bar.h.len ?? 0.5);
  s.dome(FIVE, [[0, 26, 26, 26, 26, 26], [20, 28, 28, 28, 28, 28], [40, 22, 27, 29, 29, 28], [58, 14, 24, 30, 30, 28], [76, 9, 18, 27, 28, 26], [96, 7, 12, 20, 22, 21], [120, 5, 7, 10, 12, 12], [145, 5, 5, 6, 7, 7]], groove({ az: 0, deep: 14, wide: 0.02, swell: 3, from: 60, stop: -0.3 })); s.cap({ line: NEAT, tone: -0.16 });
  const line = along([[0, 50], [30, 45], [52, 52], [76, 66], [100, 82], [128, 98], [150, 112]]);
  for (const k of [1, -1]) {
    // combed from the parting towards the braid, and up into it from below
    for (let i = 0; i < 13; i++) { const q = i * 3.9 + k, a = lerp(14, 158, (i + 0.5) / 13), t = line(a); s.lock({ sec: a < 60 ? 'fringe' : a < 110 ? 'side' : 'back', p: s.fall([[...P(lerp(0.03, 1, (i + 0.3) / 13), 1.4 * k), -8], [lerp(6, a, 0.55) * k, lerp(24, t, 0.45), 3], [a * k, t + 2, 2]], null, 4), w: 74, h: 8, belly: 0.62, root: 0.5, taper: 3, tip: 0.6, sheen: 0.8, tone: (rnd(q) - 0.5) * 0.06, n: s.rows(14) }); }
    for (let i = 0; i < 9; i++) { const a = lerp(52, 172, (i + 0.5) / 9), t = NEAT(a), u = line(Math.min(a, 150)); s.lock({ sec: a < 110 ? 'side' : 'back', hug: 0, p: [[a * k, t - 1, -2], [lerp(a, 110, 0.1) * k, lerp(t, u, 0.5), 2], [lerp(a, 118, 0.3) * k, u, 3]], w: 64, h: 6, belly: 0.5, root: 0.8, taper: 3, tip: 0.6, sheen: 0.7, n: s.rows(9) }); }
    const on = [[12, 48, 10], [30, 45, 18], [52, 52, 19], [76, 66, 20], [100, 83, 20], [120, 102, 16]].map(([a, t, l]) => mm(bar.spot(a * k, t, s.form(a * k, t) + l))), z = on[on.length - 1];
    const w = bar.tailW(k > 0 ? 0 : 1); s.rope({ sec: 'ends', plait: 1, r: 34, xyz: [...on, [z[0] + 4 * k, z[1] - 48, z[2] + 26], [z[0] + 2 * k, z[1] - 130 * long, z[2] + 84], [z[0] - 12 * k, z[1] - 240 * long, z[2] + 126], [z[0] - 24 * k, z[1] - 340 * long, z[2] + 142]], root: 0.5, tip: 0.66, sheen: 0.7, ao: 1, wt: u => (u < 0.5 ? bar.sway(90 * k, 0.05) : w((u - 0.5) * 2)), n: 60 }); const pins = [6, 9].map(i => [[z[0] + 4 * k, z[1] - 48, z[2] + 26], [z[0] - 24 * k, z[1] - 340 * long, z[2] + 142]][i === 6 ? 0 : 1].map(v => v / 1000)); if (k > 0) bar.pins = pins; else bar.pins2 = pins;
  }
  edges(s, NEAT, 0.9); return s.finish();
};

/* ---------- Curly top fade: loose curls on top falling on to the brow, the sides clipped and faded to the skin ---------- */
CUTS['curly-fade'] = bar => {
  const s = new Sculptor(bar), k = lerp(0.75, 1.25, bar.h.len ?? 0.5), L = EDGE.clean; s.dome(FIVE, [[0, 54 * k, 54 * k, 54 * k, 54 * k, 54 * k], [20, 58 * k, 58 * k, 56 * k, 54 * k, 54 * k], [38, 52 * k, 50 * k, 42 * k, 44 * k, 46 * k], [52, 36 * k, 28 * k, 18, 22, 28], [66, 18, 12, 9, 11, 16], [86, 7, 7, 7, 8, 9], [140, 4, 4, 4, 4, 4]]);
  s.fuzz({ line: L, vol: (a, t) => lerp(9, 2.5, smooth(56, 104, t)), den: fade(L, 74, 122, 12), tone: -0.3, roots: 1 });
  const low = along([[0, 60], [24, 60], [40, 57], [54, 54], [80, 52], [110, 56], [140, 64], [180, 68]]); s.curls({ low, size: 60, round: 296, seed: 3, h: 18, w: 0.56, lift: 6, spin: 80, big: 0.35, pack: 0.6, o: { sheen: 0.7 } });
  for (const [a, t, dir, spin, z] of [[-40, 60, -1, 20, 62], [-27, 65, 1, -20, 66], [-13, 63, -1, 10, 64], [1, 67, 1, -10, 68], [15, 63, -1, 24, 64], [28, 66, 1, -14, 66], [41, 60, 1, 10, 60]]) s.comma(a, t, z, { dir, spin, z: 28, h: 18, w: 32, lift: 9, face: 1, sec: 'fringe', sheen: 0.7 });
  return s.finish();
};

/* ---------- High curly puff: smoothed up from every side into a tie, a big cloud of spirals on top ---------- */
CUTS['curly-puff'] = bar => {
  const s = new Sculptor(bar), len = lerp(0.8, 1.3, bar.h.len ?? 0.5), tie = [180, 12]; s.dome(FIVE, [[0, 28, 28, 28, 28, 28], [20, 24, 24, 24, 24, 24], [45, 16, 17, 18, 18, 18], [70, 10, 12, 14, 15, 15], [100, 7, 8, 10, 11, 11], [140, 5, 5, 6, 7, 7]]); s.cap({ line: NEAT, under: 3, tone: -0.1 });
  for (let i = 0; i < 30; i++) { const a = -174 + i * 12, t = NEAT(Math.abs(a), a) - 1, [x0, y0] = flat(a, t), [x1, y1] = flat(...tie), q = k => back(lerp(x0, x1, k), lerp(y0, y1, k)); s.lock({ sec: Math.abs(a) < 60 ? 'fringe' : Math.abs(a) < 110 ? 'side' : 'back', p: [[...q(0), -2], [...q(0.25), 2], [...q(0.6), 3], [...q(0.96), 4]], w: 66, h: 6, belly: 0.3, root: 0.8, taper: 3, tip: 0.5, sheen: 0.8, move: 0, n: s.rows(16) }); }
  const p = mm(bar.spot(tie[0], tie[1], 34)), N = s.hi ? 58 : 32; for (let i = 0; i < N; i++) { const q = i * 6.1, y = 1 - (i + 0.5) / N * 1.12, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R = (150 + 26 * rnd(q)) * len, u = [r * Math.sin(a), y, r * Math.cos(a)], at = (k, dn = 0) => [p[0] + u[0] * R * k, p[1] + 40 + u[1] * R * k * 0.86 - dn, p[2] + u[2] * R * k]; s.ringlet({ sec: 'crown', xyz: [at(0.05), at(0.4), at(0.75), at(1.02, 6), at(1.12, 24 + 14 * rnd(q + 1))], r: 19, pitch: 48, w: 38, dir: i % 2 ? 1 : -1, sheen: 0.6, ao: 0.72 + 0.28 * smooth(-0.3, 0.6, y), tone: (rnd(q + 2) - 0.5) * 0.14, wt: () => bar.sway(a / D, 0.1) }); }
  bar.band(bar.spot(tie[0], tie[1], 40), bar.frames([bar.spot(tie[0], tie[1], 30), bar.spot(tie[0], tie[1], 60)])[0], 0.042, tieColour(bar), bar.sway(180, 0)); bar.g.use('locks'); edges(s, NEAT); return s.finish();
};

/* ---------- Short twists: small two-strand twists all over, standing off the head in every direction ---------- */
CUTS['twists'] = bar => {
  const s = new Sculptor(bar), k = lerp(0.65, 1.5, bar.h.len ?? 0.5), L = EDGE.him; s.dome(FIVE, [[0, 18, 18, 18, 18, 18], [60, 15, 17, 18, 18, 18], [100, 8, 10, 14, 14, 14], [140, 5, 5, 6, 7, 7]]); s.cap({ line: L, under: 4, tone: -0.45 });
  const step = s.hi ? 11.5 : s.mid ? 15 : 21; let id = 0; for (let t = 8; t < 118; t += step) { const n = Math.max(3, Math.round(360 * Math.sin(Math.min(t, 92) * D) / (step * 1.25))); for (let i = 0; i < n; i++) { const q = id++ * 4.7, a = ((i + 0.5 * ((t / step | 0) % 2) + (rnd(q) - 0.5) * 0.3) / n) * 360 - 180, b = Math.abs(a); if (t > L(b, a) - 5) continue; const dn = (16 + 9 * rnd(q + 1)) * k * lerp(0.7, 1.15, smooth(20, 80, t)), dz = (rnd(q + 2) - 0.5) * 9, up = lerp(34, 20, smooth(10, 70, t)) * k ** 0.5; s.rope({ sec: b < 48 ? (t < 40 ? 'crown' : 'fringe') : b < 104 ? 'side' : 'back', p: [[a, t, -4], [a + dz * 0.2, t + dn * 0.2, up * 0.8], [a + dz * 0.6, t + dn * 0.62, up], [a + dz, t + dn, up * 0.72 + 6]], fall: 0.5, r: s.hi ? 13 : 16, pitch: 28, root: 0.8, tip: 0.72, sheen: 0.45, tone: (rnd(q + 3) - 0.5) * 0.16, move: 0.4, n: 12 }); } }
  return s.finish();
};

/* ---------- Quiff: brushed up off the forehead and back over the crown, tight sides ---------- */
CUTS['quiff'] = bar => {
  const s = new Sculptor(bar), k = lerp(0.75, 1.3, bar.h.len ?? 0.5), L = EDGE.clean; s.dome(FIVE, [[0, 44 * k, 44 * k, 44 * k, 44 * k, 44 * k], [18, 58 * k, 56 * k, 48 * k, 40 * k, 38 * k], [32, 68 * k, 60 * k, 36 * k, 34 * k, 34 * k], [44, 58 * k, 44 * k, 18, 22, 26], [54, 22, 18, 11, 14, 19], [70, 8, 8, 8, 9, 12], [100, 5, 5, 6, 7, 7], [140, 4, 4, 4, 4, 4]]);
  s.fuzz({ line: L, vol: (a, t) => lerp(10, 3, smooth(56, 104, t)), den: fade(L, 92, 140, 16), tone: -0.22, roots: 1 });
  // from the hairline up, over and back
  for (const [a, w, end, bow, z, hook] of [[-46, 56, 60, 0.1, 6, 0.05], [-37, 62, 56, 0.08, 12, -0.04], [-27, 66, 60, 0.06, 18, 0.05], [-16, 70, 62, 0.05, 24, -0.05], [-5, 72, 64, 0.04, 20, 0.04], [6, 72, 64, 0.03, 26, 0.05], [17, 70, 62, 0.01, 21, -0.05], [28, 66, 60, -0.02, 15, 0.05], [38, 62, 56, -0.05, 10, 0.05], [47, 56, 60, -0.08, 5, -0.04]]) { const [x, y] = flat(a, 49), Y = -end; s.lock({ sec: 'fringe', p: [0, 0.14, 0.34, 0.6, 0.82, 1].map((t, i) => { const X = lerp(x, x * 0.72 - 8, t) + bow * 60 * Math.sin(Math.PI * t) + hook * 40 * smooth(0.6, 1, t); return [...back(X, lerp(y, Y, t)), [-3, 2, 6, 4, 2, 5][i]]; }), w, h: 13, belly: 0.4, root: 0.75, taper: 1.7, sheen: 0.85, z, split: [[0.42, w * 0.24, -0.12, w * 0.36]], n: s.rows(26) }); }
  ring(s, { root: [180, 20], turns: [112, 248], n: 7, end: a => lerp(58, 74, smooth(110, 160, a)), w: 70, up: [2, 8], hook: 0.08, seed: 5, lifts: [-4, 2, 3], z: 3 });
  // two loose pieces that fell forward again
  s.lock({ sec: 'fringe', face: 1, p: s.fall([[20, 47, 4], [23, 50, 26], [25, 58, 22], [22, 68, 13]], null, 4), w: 20, h: 8, belly: 0.4, root: 0.6, taper: 1.5, z: 34, sheen: 0.7, n: s.rows(16) }); s.lock({ sec: 'fringe', face: 1, p: s.fall([[27, 48, 4], [32, 52, 24], [34, 60, 18], [33, 66, 12]], null, 4), w: 15, h: 7, belly: 0.4, root: 0.6, taper: 1.5, z: 33, sheen: 0.7, n: s.rows(14) });
  return s.finish();
};

/* ---------- Glamour waves: a deep side parting and long hair set in big, even waves that shine ---------- */
CUTS['glamour-waves'] = bar => {
  const s = new Sculptor(bar), P = parting(32, 46, -14), W = [5.2, 40, 0.1, 9, 66], end = lerp(150, 186, bar.h.len ?? 0.5);
  s.dome(FIVE, [[0, 50, 50, 50, 50, 50], [18, 56, 56, 56, 55, 54], [34, 58, 63, 64, 63, 61], [48, 50, 64, 72, 71, 68], [62, 34, 52, 78, 77, 72], [76, 19, 38, 80, 79, 72], [92, 11, 26, 78, 77, 69], [112, 9, 19, 74, 71, 61], [150, 9, 15, 64, 58, 48], [190, 9, 14, 50, 46, 38]], groove({ az: 32, deep: 18, wide: 0.022, swell: 5, from: 58, stop: -0.06 }));
  s.drape = LONG; s.cap({ line: EDGE.hide }); inner(s, lined(end - 8, end - 14), { wave: [3, 46, 5] });
  mane(s, { from: P, turns: [56, 304], n: 11, end: a => end + 5 * smooth(90, 150, a), w: 118, out: a => (a < 120 ? [6, 18] : [3, 10]), hook: 4, wave: W, seed: 6, jit: 3, split: 0.2, sheen: 0.9 });
  mane(s, { from: P, turns: [70, 290], n: 7, end: a => end - 26 + 8 * smooth(90, 150, a), w: 124, up: 5, out: [6, 14], hook: 4, wave: W, seed: 15, z: 14, split: 0.2, sheen: 0.9 });
  const sweepy = (k, side, p, w, z) => s.lock({ sec: 'fringe', face: 1, p: s.fall([[...P(k, 2.4 * side), -10], ...p], [W[0] * 0.7, W[1], W[2], W[3], 78], 4), w, h: 14, fall: 1, belly: 0.58, root: 0.3, taper: 1.8, sheen: 0.95, z, n: s.rows(30) });
  sweepy(0.4, -1, [[-12, 34, 8], [-46, 46, 11], [-62, 66, 9], [-64, 92, 8], [-62, 122, 8], [-58, end - 20, 12]], 128, 16); sweepy(0.18, -1, [[2, 40, 9], [-30, 50, 13], [-50, 66, 11], [-57, 88, 9], [-55, 112, 9], [-50, 132, 11]], 116, 21); sweepy(0.05, -1, [[14, 45, 9], [-8, 53, 13], [-32, 64, 12], [-47, 80, 9], [-52, 98, 8], [-49, 114, 9]], 92, 25);
  sweepy(0.32, 1, [[48, 42, 8], [62, 58, 10], [66, 84, 8], [65, 116, 8], [60, end - 24, 12]], 112, 16); sweepy(0.1, 1, [[41, 50, 8], [52, 62, 10], [58, 80, 9], [58, 102, 8], [54, 122, 10]], 78, 21); return s.finish();
};
void sweep; void nape;
