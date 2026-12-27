// Flat drawings for walls, floors and signs: an outline is a list of [x, y] points, put somewhere with up() or down() and filled with flat().
import { shade, TAU } from './geo.js';
const PI = Math.PI;
/** A flat shape from its outline, facing n. */
export function flat(g, P, c, n = [0, 0, 1], uv) {
  const k = P.length, m = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / k); let A = 0;
  for (let i = 0; i < k; i++) { const u = P[i].map((v, j) => v - m[j]), w = P[(i + 1) % k].map((v, j) => v - m[j]); A += n[0] * (u[1] * w[2] - u[2] * w[1]) + n[1] * (u[2] * w[0] - u[0] * w[2]) + n[2] * (u[0] * w[1] - u[1] * w[0]); }
  const L = A < 0 ? [...P].reverse() : P, q = shade(c, 1), t = p => (uv ? uv(p) : [0, 0]), o = g.vert(m, n, q, ...t(m)), I = L.map(p => g.vert(p, n, q, ...t(p))); I.forEach((v, i) => g.b.idx.push(o, v, I[(i + 1) % k])); return g;
}
export const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i / n));
export const heart = (n, s) => ring(n, t => [s * Math.sin(t) ** 3, s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16.5]);
export const disc = (n, r, q = r) => ring(n, a => [Math.sin(a) * r, Math.cos(a) * q]);
/** A star or a sun: k points, inner radius q. */
export const star = (k, r, q) => ring(k * 2, (a, t) => { const R = Math.round(t * k * 2) % 2 ? q : r; return [Math.sin(a) * R, Math.cos(a) * R]; });
/** Put an outline on an upright sheet at x, y, z. */
export const up = (L, x, y, z) => L.map(p => [p[0] + x, p[1] + y, z]);
/** Put an outline on the ground at x, z. */
export const down = (L, x, y, z) => L.map(p => [p[0] + x, y, p[1] + z]);
/** A leaf shape from a to b, w wide, bent by k. */
export const blade = (a, b, w, k = 0.15, n = 7) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, at = (t, s) => { const q = k * L * 4 * t * (1 - t) + s * w * Math.sin(Math.min(1, t * 0.93 + 0.07) * PI) ** 0.8; return [a[0] + dx * t + nx * q, a[1] + dy * t + ny * q]; }; return [...Array.from({ length: n }, (_, i) => at(i / (n - 1), 0.5)), ...Array.from({ length: n - 2 }, (_, i) => at((n - 2 - i) / (n - 1), -0.5))]; };
