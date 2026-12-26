// A pen that draws on a head. Everything is drawn flat, in face pixels (x to the character's left, y down), and then
// every point is laid on the skin, moved by exactly the same pushes as the skin itself. So a line can never float,
// slide or leave its place, and it stays sharp however close the camera comes.
import * as THREE from 'three';
import { clamp, lerp, smooth } from './geo.js';
import { MORPHS, push } from './head.js';
import { PX } from './paint.js';

export const PI = Math.PI, f32 = n => new Float32Array(n), NONE = {}, WHITE = [1, 1, 1];
const MAXV = 9000, MAXI = 36000, SEC = 160;
/** The same colour with less light on it. */
export const dim = (c, k) => { const q = k ** 2.2; return [c[0] * q, c[1] * q, c[2] * q]; };
export const rand = s => { let t = s; return () => { t = (t * 16807 + 11) % 2147483647; return t / 2147483647; }; };
/** Line weight along a stroke: swells in the middle; a is the start weight, b the end weight. */
export const swell = (m, a = 0.15, b = 0.15) => t => m * Math.min(1, a + (1 - a) * smooth(0, 0.3, t)) * Math.min(1, b + (1 - b) * smooth(1, 0.7, t));
/** Scratch curves: points are (A[i], B[i]). */
export const A = f32(96), B = f32(96), C = f32(96), D = f32(96);
const CAP = [[0.985, 0.17], [0.82, 0.57], [0.5, 0.866]];

export class Pen {
  constructor(mat) {
    this.mat = mat; this.q = f32(MAXV * 3); this.n = this.m = 0; this.M = [1, 0, 0, 1, 0, 0]; this.soft = 0; this.S = f32(SEC * 7); this.k = 0;
    const g = (this.geo = new THREE.BufferGeometry()), at = (n, k) => { const a = new THREE.BufferAttribute(f32(MAXV * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a.array; };
    this.pos = at('position', 3); this.nor = at('normal', 3); this.col = at('color', 4); this.eyeA = at('eye', 4);
    const I = new THREE.BufferAttribute(new Uint16Array(MAXI), 1); I.setUsage(THREE.DynamicDrawUsage); g.setIndex(I); this.idx = I.array;
    this.mesh = new THREE.Mesh(g, mat); this.mesh.renderOrder = 1; this.mesh.castShadow = false; this.mesh.receiveShadow = true;
  }
  dispose() { this.geo.dispose(); this.mat.dispose(); }

  /* ---------- plain geometry ---------- */
  frame(x, y, sx = 1, a = 0, s = 1) { const c = Math.cos(a) * s, k = Math.sin(a) * s; this.M = [c * sx, -k * sx, k, c, x, y]; }
  /** One more frame on top of the last: turn by a and grow by s around (x, y). */
  turn(x, y, a, s = 1) { const M = this.M, c = Math.cos(a) * s, k = Math.sin(a) * s, [p, q, r, t, u, v] = M; this.M = [p * c + q * k, q * c - p * k, r * c + t * k, t * c - r * k, u + p * (x - x * c + y * k) + q * (y - x * k - y * c), v + r * (x - x * c + y * k) + t * (y - x * k - y * c)]; }
  v(x, y, c, a = 1, lift = 0, e0 = 0, e1 = 0, e2 = 0, e3 = 0) {
    const n = this.n, M = this.M; if (n >= MAXV) return n - 1; const k = n * 4, C4 = this.col, E4 = this.eyeA, q = this.q;
    q[n * 3] = M[0] * x + M[1] * y + M[4]; q[n * 3 + 1] = M[2] * x + M[3] * y + M[5]; q[n * 3 + 2] = lift; C4[k] = c[0]; C4[k + 1] = c[1]; C4[k + 2] = c[2]; C4[k + 3] = a; E4[k] = e0; E4[k + 1] = e1; E4[k + 2] = e2; E4[k + 3] = e3; this.n = n + 1; return n;
  }
  t(a, b, c) { if (this.m + 3 > MAXI) return; const I = this.idx; I[this.m++] = a; I[this.m++] = b; I[this.m++] = c; }

  /* ---------- lines ---------- */
  sec(x, y, nx, ny, h, k, t) { if (this.k >= SEC) return; const S = this.S, i = this.k++ * 7; S[i] = x; S[i + 1] = y; S[i + 2] = nx; S[i + 3] = ny; S[i + 4] = h; S[i + 5] = k; S[i + 6] = t; }
  /** Pen stroke through points i0..i1 of (Px, Py). w(t) is its width. Ends taper if w runs out, are round if it does not,
   *  or are cut straight with cut0 / cut1 (a number slants the cut). lift raises the stroke off the skin towards its end. */
  ink(Px, Py, i0, i1, w, c, a = 1, { dy = 0, lift = 0, cut0, cut1, fade } = NONE) {
    const n = i1 - i0; if (n < 1 || a < 0.012) return; this.k = 0; const f = this.soft;
    for (let i = i0; i <= i1; i++) {
      const p = i > i0 ? i - 1 : i, q = i < i1 ? i + 1 : i, x = Px[i], y = Py[i] + dy; let dx = Px[q] - Px[p], dv = Py[q] - Py[p]; const l = Math.hypot(dx, dv) || 1; dx /= l; dv /= l; const t = (i - i0) / n, h = Math.max(0, w(t) / 2), cut = i === i0 ? cut0 : i === i1 ? cut1 : undefined, end = i === i0 ? -1 : i === i1 ? 1 : 0;
      if (cut !== undefined) { const sk = cut / (h || 1); if (end < 0 && f) this.sec(x - dx * f, y - dv * f, -dv + dx * sk, dx + dv * sk, h, 0, t); this.sec(x, y, -dv + dx * sk, dx + dv * sk, h, 1, t); if (end > 0 && f) this.sec(x + dx * f, y + dv * f, -dv + dx * sk, dx + dv * sk, h, 0, t); continue; }
      if (end < 0 && h > 0.55) for (const [d, r] of CAP) this.sec(x - dx * h * d, y - dv * h * d, -dv, dx, h * r, 1, t);
      this.sec(x, y, -dv, dx, h, 1, t);
      if (end > 0 && h > 0.55) for (let j = 2; j >= 0; j--) this.sec(x + dx * h * CAP[j][0], y + dv * h * CAP[j][0], -dv, dx, h * CAP[j][1], 1, t);
    }
    // turn the cross-sections into a ribbon; up close its edges fade over about one screen pixel
    const S = this.S; let p0 = -1; for (let j = 0; j < this.k; j++) {
      const i = j * 7, x = S[i], y = S[i + 1], nx = S[i + 2], ny = S[i + 3], h = S[i + 4], al = a * S[i + 5] * (fade ? fade(S[i + 6]) : 1), up = lift * S[i + 6];
      if (f) { const o = h + f, q = Math.max(0, h - f), ia = al * Math.min(1, (h + 0.12) / f), b0 = this.v(x + nx * o, y + ny * o, c, 0, up); this.v(x + nx * q, y + ny * q, c, ia, up); this.v(x - nx * q, y - ny * q, c, ia, up); this.v(x - nx * o, y - ny * o, c, 0, up); if (p0 >= 0) for (let s = 0; s < 3; s++) { this.t(p0 + s, p0 + s + 1, b0 + s); this.t(p0 + s + 1, b0 + s + 1, b0 + s); } p0 = b0; }
      else { const b0 = this.v(x + nx * h, y + ny * h, c, al, up); this.v(x - nx * h, y - ny * h, c, al, up); if (p0 >= 0) { this.t(p0, p0 + 1, b0); this.t(p0 + 1, b0 + 1, b0); } p0 = b0; }
    }
  }
  /** Fill between two curves that share x. */
  band(Px, P, Q, i0, i1, cp, cq = cp, ap = 1, aq = ap) { let a0 = -1, b0 = -1; for (let i = i0; i <= i1; i++) { const a = this.v(Px[i], P[i], cp, ap), b = this.v(Px[i], Q[i], cq, aq); if (a0 >= 0) { this.t(a0, b0, a); this.t(b0, b, a); } a0 = a; b0 = b; } }
  /** Cubic curve into the scratch arrays; returns the last index. */
  bez(x0, y0, x1, y1, x2, y2, x3, y3, n = 12, at = 0) { for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; A[at + i] = a * x0 + b * x1 + c * x2 + d * x3; B[at + i] = a * y0 + b * y1 + c * y2 + d * y3; } return at + n; }
  curve(x0, y0, x1, y1, x2, y2, n = 10, at = 0) { return this.bez(x0, y0, x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3, x2 + (x1 - x2) * 2 / 3, y2 + (y1 - y2) * 2 / 3, x2, y2, n, at); }
  /** A smooth pen line through a few points. */
  trace(P, w, c, a = 1, o = NONE, n = 5) { const L = P.length - 1, g = (i, k) => P[clamp(i, 0, L)][k]; let j = 0; for (let i = 0; i < L; i++) for (let s = i ? 1 : 0; s <= n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t; for (const [k, O] of [[0, A], [1, B]]) O[j] = 0.5 * (2 * g(i, k) + (g(i + 1, k) - g(i - 1, k)) * t + (2 * g(i - 1, k) - 5 * g(i, k) + 4 * g(i + 1, k) - g(i + 2, k)) * t2 + (3 * g(i, k) - g(i - 1, k) - 3 * g(i + 1, k) + g(i + 2, k)) * t3); j++; } this.ink(A, B, 0, j - 1, w, c, a, o); }
  line(x0, y0, x1, y1, w, c, a = 1, o = NONE) { A[0] = x0; B[0] = y0; A[1] = (x0 + x1) / 2; B[1] = (y0 + y1) / 2; A[2] = x1; B[2] = y1; this.ink(A, B, 0, 2, w, c, a, o); }

  /* ---------- filled shapes ---------- */
  /** Ellipse; a1 lets it fade out at the rim. */
  oval(x, y, rx, ry, c, a = 1, a1 = a, rot = 0, n = 22) {
    if (a < 0.01) return; const cr = Math.cos(rot), sr = Math.sin(rot), m = this.v(x, y, c, a), fade = a1 < a, f = this.soft / Math.max(rx, ry, 1), rings = fade ? [[0.35, 0.86], [0.68, 0.42], [1, 0]] : f ? [[1 - f, 1], [1 + f, 0]] : [[1, 1]]; let was = null;
    rings.forEach(([r, k], ri) => { const now = this.n; for (let i = 0; i <= n; i++) { const t = i / n * PI * 2, ex = Math.cos(t) * rx * r, ey = Math.sin(t) * ry * r; this.v(x + ex * cr - ey * sr, y + ex * sr + ey * cr, c, fade ? lerp(a1, a, k) : a * k); if (i) { if (!ri) this.t(m, now + i - 1, now + i); else { this.t(was + i - 1, now + i - 1, was + i); this.t(was + i, now + i - 1, now + i); } } } was = now; });
  }
  /** Any star-shaped outline around (x, y): pt(i) gives its points. */
  shape(x, y, n, pt, c, a = 1) { const m = this.v(x, y, c, a), f = this.soft, P = Array.from({ length: n }, (_, i) => pt(i)), b = this.n; for (let i = 0; i <= n; i++) { const [px, py] = P[i % n], l = Math.hypot(px, py) || 1, k = Math.max(0, l - f) / l; this.v(x + px * k, y + py * k, c, a); if (f) this.v(x + px * (l + f) / l, y + py * (l + f) / l, c, 0); } const s = f ? 2 : 1; for (let i = 0; i < n; i++) { const p = b + i * s, q = p + s; this.t(m, p, q); if (f) { this.t(p, p + 1, q); this.t(q, p + 1, q + 1); } } }
  star(x, y, s, c, a = 1, n = 5, k = 0.45) { this.shape(x, y, n * 2, i => { const r = i % 2 ? s * k : s, q = -PI / 2 + i * PI / n; return [Math.cos(q) * r, Math.sin(q) * r]; }, c, a); }
  heart(x, y, s, c, a = 1) { this.shape(x, y, 28, i => { const t = i / 28 * PI * 2, q = Math.sin(t); return [s * 1.02 * q * q * q, -s * (0.83 * Math.cos(t) - 0.32 * Math.cos(2 * t) - 0.13 * Math.cos(3 * t) - 0.065 * Math.cos(4 * t))]; }, c, a); }
  drop(x, y, s, c, a = 1) { this.shape(x, y, 18, i => { const t = i / 18 * PI * 2, c0 = Math.cos(t), s0 = Math.sin(t); return [s0 * s * 0.72 * (c0 > 0 ? (1 - c0) ** 0.55 : 1), -c0 * s * (c0 > 0 ? 1.75 : 1)]; }, c, a); }

  /* ---------- on to the skin ---------- */
  start(hi) { this.n = this.m = 0; this.hi = hi; this.soft = hi ? 0.62 : 0; }
  finish(R, HD, oy, weights) {
    const { q, pos, nor } = this, hs = HD.hs, w = weights(R, WT), d = [0, 0, 0], p = [0, 0, 0], { n: dn, F } = HD.dirs, on = []; for (let m = 0; m < 7; m++) if (Math.abs(w[m]) > 0.01) on.push(m);
    for (let i = 0; i < this.n; i++) {
      const s1 = q[i * 3] / PX, y1 = -q[i * 3 + 1] / PX; let s0 = s1, y0 = y1; HD.lay(s0, y0, p); if (on.length) for (let it = 0; it < 3; it++) { d[0] = d[1] = d[2] = 0; for (const m of on) push(HD, m, w[m], p[0], y0, d); s0 = s1 - d[0]; y0 = y1 - d[1]; HD.lay(s0, y0, p); if (it && Math.abs(d[0]) + Math.abs(d[1]) < 0.004) break; }
      const x = p[0] + d[0], y = y0 + d[1], z = p[2] + d[2], gi = clamp(Math.round((x / 0.6 + 0.5) * (dn - 1)), 0, dn - 1), gj = clamp(Math.round((y / 0.7 + 0.5) * (dn - 1)), 0, dn - 1), k = (gj * dn + gi) * 3, nx = F[k], ny = F[k + 1], nz = F[k + 2], up = 0.0008 + q[i * 3 + 2]; pos[i * 3] = (x + nx * up) * hs; pos[i * 3 + 1] = (y + ny * up) * hs + oy; pos[i * 3 + 2] = (z + nz * up) * hs; nor[i * 3] = nx; nor[i * 3 + 1] = ny; nor[i * 3 + 2] = nz;
    }
    const g = this.geo.attributes; for (const k of ['position', 'normal', 'color', 'eye']) { const a = g[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } const I = this.geo.index; I.clearUpdateRanges(); I.addUpdateRange(0, this.m); I.needsUpdate = true; this.geo.setDrawRange(0, this.m);
  }
}
const WT = f32(MORPHS.length);
