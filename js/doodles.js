// Thought bubbles: a wobbly yellow blob with something scribbled on it in marker pen.
// Everything is drawn here in code, three times over with a slightly shakier hand, and the three take turns, so the line never sits quite still.
import { h, useMemo } from './ui.js';

const rnd = seed => { let t = seed >>> 0; return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
const n1 = v => Math.round(v * 10) / 10, TAU = Math.PI * 2;
/** A path through points: smooth, or with corners left in. */
function trace(P, closed, sharp) {
  const n = P.length, at = i => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]); let d = `M${n1(P[0][0])} ${n1(P[0][1])}`; if (n === 1) return d + 'h.1'; if (sharp) return d + P.slice(1).map(p => `L${n1(p[0])} ${n1(p[1])}`).join('') + (closed ? 'Z' : '');
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`; } return d + (closed ? 'Z' : '');
}
const ring = (x, y, r, q = r, n = 9, turn = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU + turn) * r, y + Math.sin(i / n * TAU + turn) * q]), arc = (x, y, r, q, a, b, n = 7) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return [x + Math.cos(t) * r, y + Math.sin(t) * q]; });
const heart = (x, y, k) => Array.from({ length: 22 }, (_, i) => { const t = (i + 0.5) / 22 * TAU; return [x + 16 * Math.sin(t) ** 3 * k, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k]; });
/** Head and shoulders. */
const bust = (x, y, k) => [{ p: ring(x, y, 9 * k), c: 1 }, { p: arc(x, y + 27 * k, 15 * k, 15 * k, Math.PI, TAU) }];
/** A ball of scribble: loops of all sizes, each leaning a different way. */
function tangle(r) { const P = [], lean = r() * TAU; let w = 0.5, v = 0.5; for (let i = 0; i < 64; i++) { const t = i / 64, a = t * TAU * 6.4, q = lean + t * TAU * 0.86 + Math.sin(t * 15) * 0.35; if (i % 10 === 0) v = 0.36 + r() * 0.6; w += (v - w) * 0.3; const R = 43 + 6 * Math.sin(t * 19 + lean), x = Math.cos(a) * R, y = Math.sin(a) * R * w; P.push([x * Math.cos(q) - y * Math.sin(q) + 5 * Math.sin(t * 27 + lean), x * Math.sin(q) + y * Math.cos(q) + 4 * Math.cos(t * 21)]); } return [{ p: P, w: 5.4 }]; }
/** What can be on somebody's mind. Strokes in a box from -50 to 50. c: closed, k: keep the corners. */
const DRAW = {
  tangle, heart: () => [{ p: heart(0, -2, 2.45), c: 1 }], torn: () => [{ p: heart(-20, -14, 1.45), c: 1 }, { p: heart(21, 13, 1.45), c: 1 }],
  broken: () => [{ p: heart(0, -2, 2.45), c: 1 }, { p: [[1, -21], [-8, -8], [7, 3], [-5, 15], [1, 34]], k: 1 }], zzz: () => [{ p: [[-40, 6], [-6, 6], [-39, 42], [-3, 42]], k: 1 }, { p: [[0, -16], [23, -16], [1, 9], [25, 9]], k: 1 }, { p: [[24, -42], [41, -42], [25, -25], [42, -25]], k: 1 }],
  cone: () => [{ p: arc(0, -8, 26, 32, Math.PI * 0.94, Math.PI * 2.06, 9) }, { p: [[-28, 0], [-18, 7], [-7, 0], [4, 8], [15, 0], [28, 2]] }, { p: [[-22, 7], [0, 47], [21, 6]], k: 1 }, { p: [[-12, 16], [4, 34]] }, { p: [[12, 14], [-5, 34]] }],
  dice: () => [{ p: [[-34, -22], [20, -34], [33, 20], [-21, 33]], c: 1, k: 1 }, ...[[-14, -12], [14, -18], [0, 0], [-10, 15], [18, 9]].map(p => ({ p: [p], w: 11 }))],
  storm: () => [{ p: [[-38, 4], [-40, -14], [-24, -21], [-14, -38], [8, -38], [18, -24], [36, -20], [38, 0], [24, 8], [-24, 9]], c: 1 }, { p: [[6, 10], [-9, 27], [6, 26], [-6, 46]], k: 1 }, { p: [[-24, 18], [-29, 30]] }, { p: [[26, 17], [21, 30]] }],
  eye: () => [{ p: [[-42, 4], [-22, -16], [2, -21], [26, -14], [43, 5], [24, 21], [0, 26], [-24, 20]], c: 1 }, { p: ring(1, 2, 13), c: 1 }, { p: [[2, 2]], w: 13 }, { p: [[-28, -25], [-34, -36]] }, { p: [[1, -31], [1, -43]] }, { p: [[31, -24], [37, -35]] }],
  lock: () => [{ p: [[-29, -4], [29, -5], [31, 38], [-28, 39]], c: 1, k: 1 }, { p: [[-18, -6], [-18, -26], [-9, -40], [9, -40], [18, -27], [18, -6]] }, { p: [[1, 12]], w: 12 }, { p: [[1, 14], [1, 26]] }],
  whisper: () => [{ p: [[-6, 26], [-34, 18], [-42, -8], [-28, -32], [2, -38], [31, -31], [42, -6], [31, 18], [12, 25], [-14, 46]], c: 1 }, { p: [[0, -22], [0, 0]], w: 9 }, { p: [[0, 13]], w: 11 }],
  alone: () => [...bust(-32, -24, 0.95), ...bust(-7, -20, 0.95), ...bust(33, 12, 1.05)], boat: () => [{ p: [[-38, 14], [37, 14], [24, 32], [-23, 32]], c: 1, k: 1 }, { p: [[-4, 13], [-4, -42]] }, { p: [[4, -38], [32, 5], [4, 5]], c: 1, k: 1 }, { p: [[-42, 44], [-28, 39], [-14, 45], [0, 39], [14, 45], [28, 39], [42, 44]] }],
  lantern: () => [{ p: [[-20, -14], [20, -14], [26, 28], [-26, 28]], c: 1, k: 1 }, { p: [[-26, -14], [26, -14]] }, { p: [[-30, 29], [30, 29]] }, { p: arc(0, -18, 13, 24, Math.PI, TAU) }, { p: [[0, -4], [8, 8], [0, 19], [-8, 8]], c: 1 }],
  fish: () => [{ p: [[-40, 14], [-20, -2], [4, -4], [22, 6], [40, -6], [38, 30], [22, 20], [4, 33], [-20, 30]], c: 1 }, { p: [[-24, 11]], w: 9 }, { p: [[-34, -22]], w: 10 }, { p: ring(-24, -38, 6), c: 1 }, { p: ring(4, -31, 9), c: 1 }],
  shirt: () => [{ p: [[-15, -34], [-42, -16], [-33, 4], [-22, -2], [-22, 38], [22, 38], [22, -2], [33, 4], [42, -16], [15, -34]], k: 1 }, { p: [[-15, -34], [-8, -23], [8, -23], [15, -34]] }], pair: () => [...bust(-24, -4, 1.15), ...bust(24, -4, 1.15), { p: heart(0, -34, 0.72), c: 1 }],
  house: () => [{ p: [[-42, 0], [0, -34], [42, 0]], k: 1 }, { p: [[-29, -8], [-29, 40], [29, 40], [29, -8]], k: 1 }, { p: [[-9, 40], [-9, 15], [10, 15], [10, 40]], k: 1 }, { p: [[24, -26], [28, -36], [22, -42], [27, -50]] }], cup: () => [{ p: [[-28, -10], [24, -10], [20, 32], [-22, 32]], c: 1, k: 1 }, { p: [[24, 0], [40, 2], [37, 18], [21, 20]] }, { p: [[-14, -20], [-9, -30], [-15, -40]] }, { p: [[6, -20], [11, -30], [5, -40]] }],
};
const blob = r => { const a = [0.05, 0.045, 0.035, 0.022].map(k => k * (0.6 + r() * 0.8)), p = a.map(() => r() * TAU); return Array.from({ length: 26 }, (_, i) => { const t = i / 26 * TAU, k = 1 + a.reduce((s, v, j) => s + v * Math.cos((j + 2) * t + p[j]), 0); return [112 + Math.cos(t) * 80 * k, 86 + Math.sin(t) * 72 * k]; }); };
const kept = new Map();
/** Three drawings of one bubble: [blob, tail, dot, strokes]. */
function sheet(kind, seed) {
  const key = kind + seed; if (kept.has(key)) return kept.get(key); const B = blob(rnd(seed + 5)), D = (DRAW[kind] || DRAW.tangle)(rnd(seed + 11)), out = [0, 1, 2].map(f => { const r = rnd(seed * 7 + f * 131 + 3), shake = (P, k) => P.map(p => [p[0] + (r() - 0.5) * k, p[1] + (r() - 0.5) * k]); return [trace(shake(B, 2.4), true), trace(shake(ring(46, 150, 20, 17, 8), 2), true), trace(shake(ring(16, 184, 8, 7.4, 7), 1.2), true), D.map(s => [trace(shake(s.p, kind === 'tangle' ? 1.6 : 2.2).map(([x, y]) => [112 + x * 0.98, 86 + y * 0.98]), s.c, s.k), s.w])]; }); kept.set(key, out); return out;
}
export const KINDS = Object.keys(DRAW);
/** Just the drawing, the way somebody would do it in the corner of a letter. */
export function Scribble({ kind = 'heart', seed = 1, size = 60, color = 'currentColor' }) { const D = useMemo(() => { const r = rnd(seed * 13 + 7); return (DRAW[kind] || DRAW.heart)(rnd(seed + 3)).map(s => [trace(s.p.map(([x, y]) => [50 + x + (r() - 0.5) * 3, 50 + y + (r() - 0.5) * 3]), s.c, s.k), s.w]); }, [kind, seed]); return h('svg', { className: 'scribble', viewBox: '-4 -6 108 112', width: size, height: size, fill: 'none', stroke: color, strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, D.map(([d, w], i) => h('path', { key: i, d, strokeWidth: w || 6 }))); }
/** kind: what is drawn on it. open: the drawing appears stroke by stroke. flip: the tail points the other way. */
export function Bubble({ kind = 'tangle', seed = 1, open, flip, size = 96 }) {
  const F = useMemo(() => sheet(kind, seed % 997), [kind, seed]);
  return h('svg', { viewBox: '0 0 200 200', width: size, height: size, className: 'blob' + (open ? ' open' : ''), 'aria-hidden': true }, F.map(([b, t, d, ink], i) => h('g', { key: i, className: 'cel c' + i }, h('g', { transform: flip ? 'translate(200 0) scale(-1 1)' : undefined }, h('path', { d: b + t + d })), h('g', { className: 'ink', transform: flip ? 'translate(-24 0)' : undefined }, ink.map(([p, w], j) => h('path', { key: j, d: p, pathLength: 1, style: { '--j': j, strokeWidth: w } }))))));
}
