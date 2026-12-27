// Turns a look into a body: short rounded proportions, hands with fingers, clothes, shoes, hair, beard, glasses,
// hats and jewellery. Pure numbers in, buffers out. Every accessory hangs from the bone it belongs to.
import { Geo, lerp, clamp, smooth, mix, shade, rgb, TAU } from './geo.js';
import { HAIR_BONES, Groomer } from './hair.js';
import { growHair, covers } from './hairmix.js';
import { beard, BEARDS } from './beards.js';
import { neckSkin } from './head.js';
import { dress, shoes } from './clothes.js';
import { pressHair, headwear } from './hats.js';
import { piercings, neckwear } from './jewels.js';
export { EARS, EAR_ORDER, NOSE_JEWELS, BROW_JEWELS, LIP_JEWELS, NECKS, NECK_ORDER } from './jewels.js';
export { BEARDS };
export { HEADWEAR, HEAD_ORDER, HATS } from './hats.js';
export { TOPS, TOP_ORDER, BOTTOMS, BOTTOM_ORDER, SHOES, SHOE_ORDER, MIDS, OUTERS, WRAPS, SOCKS, BELTS, BAGS, ONE_PIECE } from './clothes.js';

export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'jaw', 'browL', 'browR', 'noseT', 'earL', 'earR', ...HAIR_BONES];
export const B = Object.fromEntries(BONES.map((n, i) => [n, i]));
export const PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 4, 4, 4, 4, 4, 4, ...HAIR_BONES.map(n => (n === 't2' ? B.t1 : n === 'u2' ? B.u1 : 4))];
const PI = Math.PI, pl = (P, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], smooth(P[i - 1][0], P[i][0], x)); return P[P.length - 1][1]; };

/** Joint positions and limb sizes for one body, in metres before the height slider. A big head on a small, simple body: about two heads tall. out: how far the arms hang from the sides. */
export function frame(look, HD) {
  const b = look.body, hs = HD.hs, w = 1 + (b.build - 0.4) * 0.6, hip = lerp(0.335, 0.425, b.legs), ank = 0.05, TS = 0.93, headY = hip + 0.421 * TS;
  return { look, HD, hs, w, b, hip, ank, TS, headY, sh: hip + 0.336 * TS, neck: hip + 0.385 * TS, hc: headY - HD.bot * hs - 0.038, knee: ank + (hip - ank) * 0.5, sx: (0.074 + 0.026 * b.shoulders) * (0.6 + 0.4 * w), lx: 0.049 + 0.008 * b.hips + 0.028 * (w - 1), arm: 0.335, out: 0.17 + 0.1 * (w - 1), hw: (0.108 + 0.014 * b.hips) * w, ar: 0.0315 + 0.011 * b.build, lr: 0.046 + 0.014 * b.build + 0.005 * b.hips, scale: lerp(0.84, 0.99, b.height), LS: hip / 0.62 };
}

/* ---------------- the whole figure ---------------- */
/** kept: hair already sculpted for this head, so changing clothes does not style it again. */
export const HAIR_PARTS = ['hair', 'curl', 'locks', 'cloth', 'ties'], BODY_PARTS = ['main', 'hat', 'gloss', 'glass', 'shade'];
export function buildFigure(look, fit, HD, q = 1, kept = null) {
  const g = new Geo(true), F = frame(look, HD), { hip, sh, sx, lx, ar, lr, w, ank, knee, b, TS, LS, hs } = F, skin = look.skin, W0 = [0.125, 0.125], plain = { uv: () => W0 }, hi = q > 0.6, sg = n => (hi ? n : Math.max(6, Math.round(n * 0.72)));
  // ---- shapes shared by skin and cloth
  const bust = b.curve, big = clamp(b.build - 0.45) * 1.6, hx0 = 0.106 + 0.014 * b.hips, hz0 = 0.086;
  const m0 = 0, wst = 0.09 + 0.02 * b.waist, chest = 0.08 + 0.018 * b.shoulders + 0.003 * bust, sw = 0.069 + 0.02 * b.shoulders, nk = 0.056 + 0.008 * b.build, N = nk / 0.0665;
  // rings of the torso from hips to neck: [height, half-width, half-depth, forward shift, squareness, chest or bust in front]
  const T = [[-0.05, hx0, 0.077, 0, 0.1, 0], [0, hx0 * 1.01, 0.084, 0, 0.1, 0], [0.055, lerp(hx0, wst, 0.45), hz0 * 1.01, 0.001, 0.1, 0], [0.13, wst, 0.082, 0.003 + big * 0.012, 0.1, 0], [0.19, lerp(wst, chest, 0.55), 0.078, 0.003 + big * 0.008, 0.1, 0.06 * bust], [0.245, chest, 0.072, 0.002, 0.08, 0.15 * bust], [0.29, lerp(chest, sw, 0.6), 0.064, 0, 0.05, 0.06 * bust], [0.316, sw * 0.86, 0.0575, 0.001, 0.02, 0], [0.336, lerp(nk, sw * 0.86, 0.6), 0.0565, 0.002, 0, 0], [0.354, lerp(nk, sw * 0.86, 0.26), 0.0548, 0.003, 0, 0], [0.376, nk * 1.02, 0.0535, 0.004, 0, 0], [0.41, nk * 0.98, 0.0525, 0.005, 0, 0], [0.5, nk * 0.98, 0.052, 0.006, 0, 0]];
  const tw = d => [[B.hips, 1 - smooth(0.03, 0.15, d)], [B.spine, smooth(0.03, 0.14, d) * (1 - smooth(0.17, 0.27, d))], [B.chest, smooth(0.17, 0.27, d) * (1 - smooth(0.375, 0.41, d))], [B.neck, smooth(0.375, 0.41, d) * (1 - smooth(0.42, 0.48, d) * 0.6)]].filter(x => x[1] > 0.004).concat(d > 0.425 ? [[B.head, smooth(0.42, 0.48, d) * 0.6]] : []).slice(0, 4);
  const SL = T.map((_, i) => [0, 1, 2, 3, 4, 5].map(k => { const dl = j => (T[j + 1][k] - T[j][k]) / (T[j + 1][0] - T[j][0]); if (!k || !i || i === T.length - 1) return !k ? 0 : dl(i ? i - 1 : 0); const a = dl(i - 1), c = dl(i); if (a * c <= 0) return 0; const h0 = T[i][0] - T[i - 1][0], h1 = T[i + 1][0] - T[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / a + w2 / c); })), curve = (i, t, k) => { const h = T[i][0] - T[i - 1][0], e = 1 - t; return (1 + 2 * t) * e * e * T[i - 1][k] + t * e * e * h * SL[i - 1][k] + t * t * (3 - 2 * t) * T[i][k] - t * t * e * h * SL[i][k]; }, ringOf = d => { let i = 1; while (i < T.length - 1 && d > T[i][0]) i++; return [i, clamp((d - T[i - 1][0]) / (T[i][0] - T[i - 1][0]))]; };
  const half = d => { const [i, t] = ringOf(d); return curve(i, t, 1); };
  /** Ring heights between two levels: wherever the body changes shape, and once more in between. */
  const levels = (d0, d1) => { const L = [d0, ...T.map(t => t[0]).filter(d => d > d0 + 0.012 && d < d1 - 0.012), d1], out = [L[0]]; for (let i = 1; i < L.length; i++) { if (L[i] - L[i - 1] > 0.045) out.push((L[i] + L[i - 1]) / 2); out.push(L[i]); } return out; };
  const torso = (d, off = 0) => { const [i, t] = ringOf(d), m = k => curve(i, t, k), kw = d < 0.36 ? w : lerp(w, 1, 0.7), bz = big * 0.03 * Math.exp(-(((d - 0.1) / 0.08) ** 2)), fall = off && d > 0.27 ? Math.max(0, (half(d - 0.008) - half(d + 0.008)) * kw / (0.016 * TS)) : 0, len = Math.hypot(1, fall); return { y: hip + d * TS + off * fall / len, rx: m(1) * kw + off / len, rz: m(2) * kw + off + bz, z: m(3), sq: m(4), bulge: m(5), w: tw(d) }; };
  const Y = d => hip + d * TS, fz = (d, off = 0) => { const r = torso(d, off); return r.rz * (1 + r.bulge) + r.z; };
  const armR = t => ar * pl([[0, 1.02], [0.15, 1.06], [0.4, 1], [0.7, 0.9], [1, 0.84]], t), ax = sh - 0.034;
  const dome = t => (t < 0 ? Math.sqrt(Math.max(0.02, 1 - (t / -0.093) ** 2)) : 1), arm = (s, t, off = 0) => ({ y: ax - t * F.arm + off * smooth(-0.02, -0.093, t) * 0.55, x: s * (sx + t * 0.006 - 0.03 * smooth(0.2, -0.093, t)), rx: (armR(Math.max(0, t)) + off) * dome(t), rz: (armR(Math.max(0, t)) * 1.06 + off) * dome(t), w: [[s > 0 ? B.armL : B.armR, (1 - smooth(0.42, 0.58, t)) * lerp(0.5, 1, smooth(-0.1, 0.16, t))], [s > 0 ? B.foreL : B.foreR, smooth(0.42, 0.58, t) + 0.0001], [B.chest, 0.5 * (1 - smooth(-0.1, 0.16, t))]] }), TIP = [-0.092, -0.084, -0.066, -0.04, -0.012];
  const legR = t => lr * pl([[0, 1.08], [0.2, 1.05], [0.5, 0.95], [0.8, 0.86], [1, 0.8]], t), legTop = hip + 0.03;
  const leg = (s, t, off = 0) => ({ y: lerp(legTop, ank, t), x: s * lx, rx: legR(t) + off, rz: legR(t) * 1.05 + off, z: 0, w: [[s > 0 ? B.legL : B.legR, (1 - smooth(0.4, 0.58, t)) * lerp(0.5, 1, smooth(0, 0.14, t))], [s > 0 ? B.shinL : B.shinR, smooth(0.4, 0.58, t) + 0.0001], [B.hips, 0.5 * (1 - smooth(0, 0.14, t))]] });
  const range = (a, c, n, f) => Array.from({ length: n + 1 }, (_, i) => f(lerp(a, c, i / n)));
  // ---- skin
  const sk = (r, k = 1) => ({ ...r, c: shade(skin, k) });
  g.tower([...levels(-0.05, 0.372).map(d => sk(torso(d))), sk({ ...torso(0.378), rx: nk * 0.93, rz: 0.049 }), sk({ ...torso(0.384), rx: nk * 0.7, rz: 0.036 })], { seg: sg(26), cap0: true, ...plain });
  let collar; { // the neck grows out of the collar and curves in under the jaw and the back of the skull, so head and body are one skin
    const seg = sg(26), rows = hi ? 11 : 7, yb = (hip + 0.372 * TS - F.hc) / hs, S = neckSkin(HD, seg, rows, yb), c = rgb(skin), b0 = g.b.pos.length / 3, y1 = HD.bot + 0.057; collar = S.map(r => r.map(([p, n]) => [[p[0] * hs, p[1] * hs + F.hc, p[2] * hs], n]));
    // its foot is the very ring the shoulders end in; from there it leans back to where the skull sits
    { const T0 = torso(0.372), top = collar[rows].map(q => q[0][1]); const P = collar.map((r, j) => r.map(([p], i) => { const a = (i / seg + 0.5) * TAU, t = clamp((p[1] - T0.y) / (top[i] - T0.y)), k = 1 - smooth(0, 0.86, t); return [lerp(p[0], Math.sin(a) * T0.rx, k), lerp(p[1], T0.y, j ? 0 : 1), lerp(p[2], T0.z + Math.cos(a) * T0.rz, k)]; })); collar = P.map((r, j) => r.map((p, i) => { const l = P[j][i ? i - 1 : seg - 1], q = P[j][i < seg ? i + 1 : 1], d = P[Math.max(0, j - 1)][i], u = P[Math.min(rows, j + 1)][i], A = [0, 1, 2].map(k => q[k] - l[k]), C = [0, 1, 2].map(k => u[k] - d[k]); let n = [A[1] * C[2] - A[2] * C[1], A[2] * C[0] - A[0] * C[2], A[0] * C[1] - A[1] * C[0]]; const e = Math.hypot(...n) || 1, w = smooth(0.35, 0.85, j / rows), o = collar[j][i][1], f = n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0 ? -1 : 1; n = n.map((v, k) => lerp(v / e * f, o[k], w)); const g_ = Math.hypot(...n) || 1; return [p, n.map(v => v / g_)]; })); }
    const yT = y1 * hs + F.hc, y0_ = yb * hs + F.hc;
    collar.forEach(r => r.forEach(([p, n]) => { const t = clamp((p[1] - y0_) / (yT - y0_)), h = smooth(0.2, 0.9, t), ch = smooth(0.35, 0, t) * 0.75; g.vert(p, n, c, 0.02, 0.02, [[B.head, h], [B.neck, Math.max(0, 1 - h - ch)], [B.chest, ch]].filter(w => w[1] > 0.004)); }));
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = b0 + j * (seg + 1) + i, d = a + seg + 1; g.b.idx.push(a, a + 1, d, a + 1, d + 1, d); }
  }
  if (hi) { const r = torso(0.092), ln = shade(skin, 0.84); g.ball(0, r.y, r.rz + r.z - 0.002, 0.0042, 0.0062, 0.0034, { c: shade(skin, 0.68), w: r.w, su: 8, sv: 6, ...plain }); for (const s of [-1, 1]) { const at = (x, d) => { const q = torso(d), a = Math.asin(clamp(x / q.rx, -0.98, 0.98)); return [x, q.y, Math.cos(a) * q.rz + q.z + 0.0004]; }; g.tube([at(s * 0.014, 0.334), at(s * 0.03, 0.337), at(s * 0.05, 0.331)], t => 0.0022 * Math.sin(PI * clamp(t * 0.96 + 0.02)) ** 0.6, { n: 8, seg: 5, c: ln, w: () => torso(0.334).w, ...plain }); } }
  for (const s of [-1, 1]) {
    g.tower([...TIP.map(t => sk(arm(s, t))), ...range(0.02, 1, 11, t => { const r = arm(s, t), n = 1 - 0.2 * smooth(0.8, 1, t); return sk({ ...r, rx: r.rx * n, rz: r.rz * n }); }), sk({ ...arm(s, 1.04), rx: 0.016, rz: 0.018 })], { seg: sg(14), cap0: true, cap1: true, ...plain });
    // hand: a round mitten with a thumb
    const k = 0.98 + 0.16 * b.build, x0 = s * (sx + 0.005), y0 = ax - F.arm, hw = [[s > 0 ? B.handL : B.handR, 1]]; g.ball(x0, y0 - 0.031 * k, 0.001, 0.0305 * k, 0.047 * k, 0.041 * k, { c: skin, w: hw, su: sg(16), sv: sg(11), pow: 2.2, ...plain });
    g.tube([[x0, y0 - 0.012 * k, 0.024 * k], [x0 - s * 0.003 * k, y0 - 0.026 * k, 0.043 * k], [x0 - s * 0.006 * k, y0 - 0.043 * k, 0.049 * k]], t => 0.0155 * k * Math.sqrt(Math.max(0.02, 1 - t ** 6)), { n: 6, seg: sg(9), c: skin, w: () => hw, uv: () => W0 });
    g.tower(range(0, 1, 10, t => ({ ...sk(leg(s, t)), side: s, near: 0.0034 })), { seg: sg(14), ...plain });
  }
  // ---- clothes and shoes
  const cw1 = () => [[B.chest, 1]], worn = dress(g, { F, sg, hi, torso, tw, arm, leg, legR, range, levels, Y, fz, TIP, N, W0, B, cw1 }, look, fit); shoes(g, { F, leg, legR, W0, B, sg }, look, fit, worn.feet, worn.leg); F.out += clamp((worn.arms - 0.02) * 3, 0, 0.11);
  // ---- hair, beard
  let tail, tail2, fringe, prof; if (kept) { for (const n of HAIR_PARTS) if (kept.buckets[n]) g.buckets[n] = kept.buckets[n]; ({ tail, tail2, fringe, prof } = kept); } else {
    let bar; g.at(0, F.hc, 0, () => { bar = growHair(look, HD, g, { head: B.head, hair: B.hF, jaw: B.jaw, neck: B.neck, chest: B.chest }, q); }, 0, HD.hs); prof = pressHair(g, look, HD, F); if (look.beard.style) { g.use('hair'); g.at(0, F.hc, 0, () => beard(new Groomer(HD, look, g, { head: B.head, hair: B.hF, jaw: B.jaw }, q)), 0, HD.hs); } tail = bar.pins; tail2 = bar.pins2; fringe = bar.fringe && Object.assign(bar.fringe, { line: bar.hairline });
  }
  g.use('gloss'); g.at(0, F.hc, 0, () => { eyewear(g, look, HD); headwear(g, look, HD, F, prof, [[B.head, 1]]); piercings(g, look, HD); }, 0, HD.hs); neckwear(g, look, { torso, hip, TS, hi }, collar, worn.chest);
  return { g, F, tail, tail2, fringe, prof };
}

/* ---------------- eyewear ---------------- */
export const GLASSES = ['None', 'Round', 'Square', 'Rectangular', 'Oversized', 'Aviators', 'Rimless', 'Cat-eye', 'Chunky frames', 'Tiny shades', 'Heart shades', 'Star shades', 'Half rims', 'Big thin rounds', 'Thick rounds', 'Wide squares', 'Swirly lenses', 'Ski goggles', 'Monocle', 'Eye patch', 'Flower shades'];
export const GLASSES_ORDER = [0, 1, 13, 14, 2, 15, 3, 12, 8, 4, 7, 6, 5, 9, 10, 11, 20, 16, 17, 18, 19];
const sup = (a, n, x = 1, y = 1) => { const c = Math.cos(a), s = Math.sin(a), k = 1 / (Math.abs(c) ** n + Math.abs(s) ** n) ** (1 / n); return [c * k * x, s * k * y]; }, GREY = '#aeb4bf';
//             outline, size of a lens, thickness of the rim, extras: dark lens, haze over the eye, how high the bridge sits
const FRAMES = [null, [a => sup(a, 2, 1.02, 1.02), 0.071, 0.0082], [a => sup(a, 5, 1.04, 0.88), 0.071, 0.0088], [a => sup(a, 6, 1.16, 0.66), 0.071, 0.0078], [a => sup(a, 2.7, 1.2, 1.12), 0.081, 0.009], [a => { const c = Math.cos(a), s = Math.sin(a); return [c * (s < 0 ? 1 - 0.24 * s * s : 1.14), s * (s < 0 ? 1.08 : 0.74)]; }, 0.077, 0.0052, { dark: 1 }], [a => sup(a, 3, 1.06, 0.8), 0.068, 0], [a => { const c = Math.cos(a), s = Math.sin(a); return [c * 1.12, s * 0.72 + (c > 0.25 && s > -0.1 ? (c - 0.25) * 0.66 : 0)]; }, 0.073, 0.0105], [a => sup(a, 3.6, 1.16, 0.98), 0.075, 0.0148], [a => sup(a, 6, 0.98, 0.46), 0.064, 0.0072, { dark: 1 }], [a => { const t = a - PI / 2; return [-1.12 * Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 14.5]; }, 0.081, 0.0092, { dark: 1, n: 44 }], [a => { const t = ((a / TAU * 5 - 0.25) % 1 + 1) % 1, k = lerp(1.38, 0.7, 1 - Math.abs(t - 0.5) * 2); return [Math.cos(a) * k, Math.sin(a) * k]; }, 0.078, 0.0092, { dark: 1, n: 40 }],
  [a => { const [x, y] = sup(a, 4.2, 1.16, 0.84); return [x * (y > 0 ? 1.02 : 1 + 0.08 * y), y]; }, 0.076, 0.0044, { half: 1, haze: 1 }], [a => sup(a, 2, 1.04, 1.0), 0.09, 0.0056], [a => sup(a, 2, 1.0, 0.98), 0.071, 0.0132], [a => sup(a, 4.4, 1.13, 0.9), 0.08, 0.0128], [a => sup(a, 2, 1.0, 1.0), 0.078, 0.0098, { haze: 1, swirl: 1 }], null, null, null, [a => { const k = 0.98 + 0.2 * Math.cos(a * 6); return [Math.cos(a) * k, Math.sin(a) * k]; }, 0.076, 0.0098, { dark: 1, n: 48 }]];
function eyewear(g, look, HD) {
  const A = look.acc.glasses, S = FRAMES[A.s], ex = HD.eyeX, hw = [[B.head, 1]], w = o => ({ uv: () => [0.125, 0.125], ...o, w: hw }), ink = () => g.use('main'); if (!A.s) return; if (!S) return oddEyewear(g, look, HD, w); const [out, R0, rim, X = {}] = S, dark = X.dark, ey = HD.eyeY - (A.s === 9 ? 0.012 : 0.002), R = R0 * lerp(0.9, 1.14, look.eyes.size), xe = ex + R * 1.14, face = (x, y) => HD.front(clamp(Math.abs(x), 0, HD.atY(y).w * 0.93), y) + 0.011 + rim;
  let zc = Math.max(HD.front(0, ey + 0.012) + 0.02, face(0, ey)), k = Math.max(0.2, (zc - face(xe, ey)) / (xe * xe)); for (const x of [ex - R * 0.6, ex, ex + R * 0.5, xe]) for (const y of [ey, ey + R * 0.7, ey - R * 0.7]) zc = Math.max(zc, face(x, y) + k * x * x); const Z = x => zc - k * x * x;
  for (const s of [-1, 1]) {
    const n = X.n || 26, pt = (a, q = 1, o = 0) => { const [x, y] = out(a), X = ex + x * R * q; return [s * X, ey + y * R * q, Z(X) + o]; };
    if (rim) { ink().tube(Array.from({ length: n }, (_, i) => pt(i / n * TAU)), rim, w({ loop: true, n: n * 2, seg: 8, flat: [1, 0.72], c: X.half ? GREY : A.c })); if (X.half) g.tube(Array.from({ length: 15 }, (_, i) => { const t = i / 14, p = pt(lerp(-0.14, PI + 0.14, t), 1.02, 0.004); return p; }), t => 0.0068 + 0.0085 * smooth(0.95, 0.3, t) + 0.003 * smooth(0.3, 0.9, t), w({ n: 34, seg: 8, flat: [1, 0.72], c: A.c })); }
    // lens with its own glare
    g.use(dark ? 'shade' : 'glass').surf(28, 2, (u, v) => { const p = pt(u * TAU, Math.max(0.001, v)); p[2] += 0.007 * (1 - v * v); return p; }, { w: hw, c: dark ? A.l : '#e8f6ff', uv: (u, v) => { const [x, y] = out(u * TAU); return [0.5 + x * v * 0.42 * s, 0.5 + y * v * 0.42]; }, open: true, flip: s > 0 }); if (X.haze) for (const q of [0.5, 0.9]) g.surf(28, 2, (u, v) => { const p = pt(u * TAU, Math.max(0.001, v), q * 0.004); return p; }, { w: hw, c: '#ffffff', uv: () => [0.5, 0.2], open: true, flip: s > 0 });
    ink(); if (X.swirl) g.tube(Array.from({ length: 40 }, (_, i) => { const t = i / 39; return pt(s * t * TAU * 2.6 + 1, 0.06 + 0.78 * t, 0.012); }), 0.0034, w({ n: 90, seg: 5, c: '#2a2430' }));
    const e = HD.atY(HD.earY + 0.035), ax = ex + out(0.2)[0] * R, ay = ey + R * (A.s === 7 ? 0.62 : A.s === 9 ? 0.2 : X.half ? 0.5 : 0.3), tr = rim ? Math.max(0.0055, Math.min(0.0092, rim * 0.72)) : 0.0035;
    g.tube([[s * ax, ay, Z(ax)], [s * lerp(ax, e.w + 0.016, 0.72), lerp(ay, HD.earY + 0.038, 0.45), lerp(Z(ax), 0, 0.42)], [s * (e.w + 0.012), HD.earY + 0.04, 0.0], [s * (e.w + 0.008), HD.earY + 0.012, -0.05]], X.half ? 0.0082 : tr, w({ n: 12, seg: 6, flat: [0.55, 1.2], c: A.c }));
    if (!rim) g.tube(Array.from({ length: n }, (_, i) => pt(i / n * TAU)), 0.0019, w({ loop: true, n: n * 2, seg: 5, c: '#c3ced6' }));
    if (!rim) g.ball(s * (ex + out(0.3)[0] * R * 0.95), ay, Z(ex + R) + 0.003, 0.006, 0.006, 0.005, w({ c: A.c, su: 7, sv: 5 }));
  }
  const br = X.half ? 0.0052 : Math.max(0.0045, rim * 0.85), bx = ex + out(PI - 0.35)[0] * R * 0.98, by = ey + R * (X.half ? 0.42 : 0.3); ink().tube([[-bx, by, Z(bx)], [-bx * 0.4, by + R * 0.13, zc + 0.004], [bx * 0.4, by + R * 0.13, zc + 0.004], [bx, by, Z(bx)]], br, w({ n: 10, seg: 6, c: X.half ? GREY : A.c })); if (A.s === 5) g.tube([[-bx * 1.25, by + R * 0.36, Z(bx)], [0, by + R * 0.44, zc + 0.002], [bx * 1.25, by + R * 0.36, Z(bx)]], 0.0042, w({ n: 8, seg: 5, c: A.c }));
}
/** Goggles, a monocle and an eye patch: things for the eyes that do not come in pairs. */
function oddEyewear(g, look, HD, w) {
  const A = look.acc.glasses, s = A.s, ex = HD.eyeX, ey = HD.eyeY, hw = [[B.head, 1]], P = (az, th, o) => HD.scalp(az, th, o), lat = y => Math.acos(clamp(y / HD.radius(0, y, 0.24), -1, 1)), strap = (th, wide, off, c, gap = 0) => g.use('main').surf(44, 3, (u, v) => { const az = gap ? lerp(gap, TAU - gap, u) : (u - 0.5) * TAU; return P(az, th(az) + (v - 0.5) * wide, off(az) + 0.004 * Math.sin(v * PI)); }, w({ c, wrap: !gap })), mid = lat(ey);
  if (s === 17) { const half = 0.9, H = 0.36, lie = (u, v, o) => { const x = lerp(-half, half, u), q = Math.abs(x) / half, h = H * (1 - 0.2 * Math.max(0, 1 - q * 6) * (v > 0.5 ? 1 : 0)) * Math.sqrt(Math.max(0.001, 1 - q ** 5)); return P(x, mid + (v - 0.5) * 2 * h * 0.78, 0.03 + o); }; strap(az => lerp(mid, mid + 0.12, (1 - Math.cos(az)) / 2), 0.17, () => 0.014, A.c, half * 0.93); g.use('shade').surf(30, 9, (u, v) => lie(u, v, 0.024 * Math.sin(PI * v) ** 0.5), { w: hw, c: A.l, uv: (u, v) => [0.2 + 0.6 * u, 0.85 - 0.7 * v], open: true, flip: true }); const ring = Array.from({ length: 40 }, (_, i) => { const t = i / 40 * TAU, u = 0.5 + 0.5 * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.42, v = 0.5 - 0.5 * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.42; return lie(u, v, 0.008); }); g.use('main').tube(ring, 0.019, w({ loop: true, n: 80, seg: 8, c: A.c })); return; }
  if (s === 18) { const R = 0.082 * lerp(0.9, 1.14, look.eyes.size), z = HD.front(ex, ey) + 0.03, pt = (a, q) => [ex + Math.cos(a) * R * q, ey - 0.002 + Math.sin(a) * R * q, z - 0.25 * (Math.cos(a) * R * q)]; g.use('main').tube(Array.from({ length: 24 }, (_, i) => pt(i / 24 * TAU, 1)), 0.0085, w({ loop: true, n: 48, seg: 8, c: A.c })); g.use('glass').surf(28, 2, (u, v) => pt(u * TAU, Math.max(0.001, v)), { w: hw, c: '#e8f6ff', uv: (u, v) => [0.5 + Math.cos(u * TAU) * v * 0.42, 0.5 + Math.sin(u * TAU) * v * 0.42], open: true, flip: true }); const a = pt(-0.45, 1), a0 = Math.atan2(ex + R * 0.98, HD.front(ex + R * 0.86, ey - 0.03)), side = (az, y) => Math.acos(clamp(y / HD.radius(Math.sin(az) * 0.24, y, Math.cos(az) * 0.24), -1, 1)); g.use('main').tube([a, ...Array.from({ length: 9 }, (_, i) => { const t = (i + 0.7) / 8.7, az = lerp(a0, 1.5, t); return P(az, side(az, lerp(ey - 0.045, HD.earY - 0.03, t) - 0.055 * Math.sin(PI * t)), 0.0075); })], 0.0034, w({ n: 34, seg: 6, c: A.c })); return; }
  const q = 1, h = 0.105, shape = (u, v) => { const t = u * TAU, r = v, x = ex * q + Math.cos(t) * 0.088 * r * (Math.sin(t) < 0 ? 1 - 0.25 * Math.sin(t) ** 2 : 1), y = ey + 0.012 + Math.sin(t) * (Math.sin(t) < 0 ? h : 0.07) * r; return [x, y, HD.front(x, y) + 0.02 + 0.012 * (1 - r * r)]; }; g.use('main').surf(28, 5, (u, v) => shape(u, Math.max(0.001, v)), w({ c: A.c, open: true, flip: true, wrap: true })); g.tube(Array.from({ length: 24 }, (_, i) => shape(i / 24, 1)), 0.0058, w({ loop: true, n: 48, seg: 6, c: shade(A.c, 0.7) })); strap(az => mid - 0.14 - 0.2 * Math.sin(az) * 0.9 + 0.1 * (1 - Math.cos(az)), 0.045, () => 0.012, A.c);
}

