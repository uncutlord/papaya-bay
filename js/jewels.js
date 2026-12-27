// Jewellery: earrings, piercings and necklaces. Drawn big and simple, so each one can be told apart from across the villa.
import { lerp, clamp, smooth, shade, TAU } from './geo.js';
import { B } from './figure.js';
import { covers } from './hairmix.js';
import { earSpot } from './head.js';
import { lidTop } from './eyes.js';
import { PX } from './paint.js';
const PI = Math.PI;

export const EARS = ['None', 'Studs', 'Small hoops', 'Big hoops', 'Drops', 'Shells', 'Cuffs', 'Hearts', 'Stars', 'Pearls', 'Cherries', 'Crosses', 'Moons', 'Tassels', 'Long chains', 'Flowers', 'Bolts'];
export const EAR_ORDER = [0, 1, 9, 2, 3, 6, 4, 14, 13, 7, 8, 12, 15, 11, 16, 10, 5];
export const NOSE_JEWELS = ['None', 'Stud', 'Ring', 'Septum ring'], BROW_JEWELS = ['None', 'Barbell', 'Ring'], LIP_JEWELS = ['None', 'Ring', 'Stud', 'Double studs'];
export const NECKS = ['None', 'Chain', 'Pendant', 'Pearls', 'Choker', 'Shell necklace', 'Flower garland', 'Neck scarf', 'Chunky chain', 'Heart locket', 'Dog tags', 'Rainbow beads', 'Layered chains', 'Star choker', 'Surf cord', 'Cross'];
export const NECK_ORDER = [0, 1, 8, 12, 2, 9, 15, 10, 3, 11, 5, 14, 4, 13, 7, 6];

/* ---------- small shapes, seen from the front ---------- */
const heart = a => { const s = Math.sin(a); return [1.02 * s * s * s, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15.5 + 0.12]; };
const star = (n = 5, k = 0.52) => a => { const q = a / TAU * n * 2, i = Math.floor(q), f = q - i, R = i % 2 ? [k, 1] : [1, k], b = i * PI / n, c = (i + 1) * PI / n; return [lerp(Math.sin(b) * R[0], Math.sin(c) * R[1], f), lerp(Math.cos(b) * R[0], Math.cos(c) * R[1], f)]; };
const petals = (n = 5, k = 0.2) => a => { const r = 0.84 + k * Math.cos(a * n); return [Math.sin(a) * r, Math.cos(a) * r]; };
const poly = P => a => { const q = a / TAU * P.length, i = Math.floor(q) % P.length, f = q - Math.floor(q), b = P[i], c = P[(i + 1) % P.length]; return [lerp(b[0], c[0], f), lerp(b[1], c[1], f)]; };
const CROSS = poly([[-0.2, 1], [0.2, 1], [0.2, 0.42], [0.62, 0.42], [0.62, 0.04], [0.2, 0.04], [0.2, -1], [-0.2, -1], [-0.2, 0.04], [-0.62, 0.04], [-0.62, 0.42], [-0.2, 0.42]]), BOLT = poly([[0.12, 1], [0.58, 1], [0.24, 0.3], [0.62, 0.3], [-0.3, -1], [-0.06, -0.12], [-0.46, -0.12]]);
/** A shape puffed up like a little cushion. */
const puff = (g, f, R, d, o, n = 40) => g.surf(n, 6, (u, v) => { const [x, y] = f(Math.min(u, 0.99999) * TAU), s = Math.sin(v * PI) ** 0.42; return [x * R * s, y * R * s, -Math.cos(v * PI) * d]; }, { ...o, wrap: true });
const ring = (g, R, r, o, n = 18, squash = 1) => g.tube(Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.sin(a) * R, Math.cos(a) * R * squash, 0]; }), r, { loop: true, n: n * 2, seg: 7, ...o });
const drop = (g, y, R, h, o) => g.surf(14, 10, (u, v) => { const a = u * TAU, r = R * Math.sin(Math.min(1, v ** 0.72) * PI) ** 0.9; return [Math.sin(a) * r, y - v * h, Math.cos(a) * r]; }, { ...o, wrap: true });

/* ---------- earrings and piercings ---------- */
export function piercings(g, look, HD) {
  g.use('gloss');
  const A = look.acc, big = lerp(0.86, 1.28, look.ears ?? 0.5) * 1.12;
  if (A.ear.s && !covers(look.hair)) for (const s of [-1, 1]) {
    const w = [[s > 0 ? B.earL : B.earR, 1]], c = A.ear.c, [lx, ly, lz] = earSpot(HD, 3.08, 0.74, 0.013), k = A.ear.s, o = { c, w }, dk = { c: shade(c, 0.72), w }, b = (x, y, z, r, q = {}) => g.ball(x, y, z, r, r, r, { ...o, su: 10, sv: 7, ...q });
    // they hang half turned to the front, so they show from the front and from the side
    g.at(s * (lx + 0.003), ly, lz + 0.004, () => {
      if (k === 1) { b(0, 0, 0.004, 0.0108, { su: 14, sv: 10 }); g.ball(0, 0, -0.001, 0.0128, 0.0128, 0.004, dk); }
      if (k === 2) g.at(0, -0.019, 0, () => ring(g, 0.0205, 0.0058, o)); if (k === 3) g.at(0, -0.044, 0, () => ring(g, 0.0445, 0.0066, o, 26));
      if (k === 4) { b(0, 0, 0, 0.0078); g.tube([[0, 0, 0], [0, -0.024, 0]], 0.0028, { n: 2, seg: 5, ...dk, straight: true }); drop(g, -0.019, 0.0185, 0.058, o); }
      if (k === 5) { b(0, 0, 0, 0.0072, { c: '#f5c542' }); g.surf(28, 7, (u, v) => { const a = lerp(-1.2, 1.2, u), r = 0.05 * Math.sin(v * PI / 2), q = 1 + 0.05 * Math.cos(u * PI * 14); return [Math.sin(a) * r * q, -0.006 - Math.cos(a) * r * q, 0.0085 * Math.cos(v * PI / 2 * 0.9) * (1 + 0.5 * Math.cos(u * PI * 14)) + 0.001]; }, { c: u => shade(c, 0.84 + 0.2 * Math.max(0, Math.cos(u * PI * 14))), w, wrap: false }); g.surf(28, 2, (u, v) => { const a = lerp(-1.2, 1.2, u), r = 0.05 * v, q = 1 + 0.05 * Math.cos(u * PI * 14); return [Math.sin(a) * r * q, -0.006 - Math.cos(a) * r * q, -0.001]; }, { ...dk, wrap: false, open: true, flip: true }); }
      if (k === 6) b(0, 0, 0.002, 0.0086);
      if (k === 7) { b(0, 0, 0, 0.0062, { c: '#f5c542' }); g.at(0, -0.023, 0.001, () => puff(g, heart, 0.0225, 0.0095, o)); } if (k === 8) { b(0, 0, 0, 0.0062); g.at(0, -0.026, 0.001, () => puff(g, star(), 0.026, 0.0085, o)); }
      if (k === 9) { b(0, 0.001, 0, 0.0072, { c: '#f5c542' }); b(0, -0.0185, 0.001, 0.0168, { c: ['#f5c542', '#d9dde4', '#e8b4a0', '#2a2430'].includes(c) ? '#fff6ea' : c, su: 18, sv: 12 }); }
      if (k === 10) { for (const q of [-1, 1]) { g.tube([[0, 0, 0], [q * 0.007, -0.016, 0.001], [q * 0.0125, -0.031 - (q > 0 ? 0.008 : 0), 0]], 0.0024, { n: 8, seg: 5, c: '#3f8f3a', w }); b(q * 0.0135, -0.043 - (q > 0 ? 0.008 : 0), 0, 0.0138, { c: ['#f5c542', '#d9dde4', '#e8b4a0', '#2a2430'].includes(c) ? '#e0203c' : c, su: 16, sv: 11 }); } g.at(0.007, 0.001, 0.001, () => puff(g, a => [Math.sin(a) * 0.5, Math.cos(a)], 0.0105, 0.0028, { c: '#5cb552', w }, 14), 0, 1, 0, -1.1); }
      if (k === 11) { b(0, 0, 0, 0.0062); g.at(0, -0.029, 0.001, () => puff(g, CROSS, 0.028, 0.0062, o, 48)); } if (k === 16) { b(0, 0, 0, 0.0062); g.at(0, -0.03, 0.001, () => puff(g, BOLT, 0.031, 0.0066, o, 42)); }
      if (k === 12) { b(0, 0, 0, 0.0062); g.at(0, -0.027, 0.001, () => g.tube(Array.from({ length: 13 }, (_, i) => { const a = lerp(-2.45, 0.7, i / 12) + 0.35; return [Math.cos(a) * 0.0185, Math.sin(a) * 0.0185, 0]; }), t => 0.001 + 0.0092 * Math.sin(PI * clamp(t, 0.02, 0.98)) ** 0.9, { n: 24, seg: 8, flat: [1, 0.7], ...o })); }
      if (k === 13) { b(0, 0, 0, 0.0068); g.ball(0, -0.014, 0, 0.0088, 0.0075, 0.0088, { c: shade(c, 0.8), w, su: 12, sv: 7 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = i ? 0.0066 : 0; g.tube([[Math.sin(a) * r * 0.7, -0.017, Math.cos(a) * r * 0.7], [Math.sin(a) * r * 1.5, -0.062, Math.cos(a) * r * 1.5]], 0.0032, { n: 3, seg: 5, c: shade(c, 0.86 + 0.14 * (i % 2)), w, straight: true }); } }
      if (k === 14) { b(0, 0, 0, 0.0066); for (let i = 0; i < 9; i++) g.ball(0, -0.0085 - i * 0.0086, 0, i % 2 ? 0.0028 : 0.0046, 0.0046, i % 2 ? 0.0046 : 0.0028, { ...o, su: 8, sv: 6 }); g.at(0, -0.096, 0, () => puff(g, star(4, 0.36), 0.0185, 0.0078, o, 32)); }
      if (k === 15) { g.at(0, -0.004, 0.003, () => { puff(g, petals(), 0.0218, 0.0062, o, 45); g.ball(0, 0, 0.0062, 0.0074, 0.0074, 0.0042, { c: c === '#f5c542' || c === '#ffd23f' ? '#ffffff' : '#ffd23f', w, su: 11, sv: 7 }); }); }
    }, s * 0.86, big);
    if (k === 6) { const cuff = (a, R, t) => { const [x, y, z] = earSpot(HD, a, 0.9, 0.006), ra = [0, Math.cos(a), -Math.sin(a)]; g.tube(Array.from({ length: 14 }, (_, i) => { const q = i / 14 * TAU, e = Math.cos(q) * R * 0.86, f = Math.sin(q) * R; return [s * (x + e), y + ra[1] * f, z + ra[2] * f]; }), t, { loop: true, n: 28, seg: 7, ...o }); }; cuff(0.72, 0.0142 * big, 0.0052 * big); cuff(1.16, 0.0142 * big, 0.0052 * big); }
  }
  // the nose: a stud beside the tip, a ring through one side, a ring through the middle
  const N = HD.nose, nw = [[B.noseT, 1]], c = A.nose.c, nx = Math.max(0.0125, N.wd * 0.74), ny = HD.noseY - 0.002, nz = Math.max(HD.front(nx, ny), HD.front(nx, ny) + N.pr * 0.3), no = { c, w: nw };
  if (A.nose.s === 1) g.ball(nx, ny + 0.003, nz + 0.002, 0.0068, 0.0068, 0.0062, { ...no, su: 10, sv: 7 });
  if (A.nose.s === 2) g.at(nx + 0.001, ny - 0.007, nz + 0.001, () => ring(g, 0.0112, 0.0033, no, 14), 0.5);
  if (A.nose.s === 3) { const y = HD.noseY - 0.014, z = Math.max(HD.front(0, y - 0.012), HD.front(0, y)) + 0.0045; g.tube(Array.from({ length: 13 }, (_, i) => { const a = lerp(PI * 0.8, PI * 2.2, i / 12); return [Math.cos(a) * 0.0145, y - 0.006 + Math.sin(a) * 0.0145, z]; }), 0.0036, { n: 26, seg: 6, ...no }); for (const s of [-1, 1]) g.ball(s * 0.0125, y + 0.0028, z, 0.0054, 0.0054, 0.0054, { ...no, su: 8, sv: 6 }); }
  // through the outer end of the brow, wherever that brow sits
  if (A.brow.s) { const bk = look.brows, bx = HD.eyeX + 0.052 + (bk.gap - 0.5) * 0.05, by = HD.eyeY + (lidTop(look.eyes) * 0.86 + lerp(20, 92, bk.y)) / PX - 0.006, bz = HD.front(bx, by), bw = [[B.browL, 1]], bc = { c: A.brow.c, w: bw }; if (A.brow.s === 1) { for (const q of [-1, 1]) g.ball(bx + q * 0.005, by + q * 0.017, bz + 0.007, 0.0074, 0.0074, 0.0074, { ...bc, su: 10, sv: 7 }); g.tube([[bx - 0.005, by - 0.017, bz + 0.005], [bx + 0.005, by + 0.017, bz + 0.005]], 0.0034, { n: 2, seg: 5, ...bc, straight: true }); } else g.at(bx, by - 0.001, bz + 0.004, () => ring(g, 0.0142, 0.0036, bc, 14), 0.35); }
  const lw = [[B.jaw, 0.85], [B.head, 0.15]], ly = HD.mouthY - 0.02, lc = { c: A.lip.c, w: lw }, lp = (x, k) => { const z = HD.front(x, ly); if (k === 1) g.at(x, HD.mouthY - 0.011, HD.front(x, HD.mouthY - 0.011) + 0.004, () => ring(g, 0.0118, 0.0034, lc, 14), x > 0 ? 0.3 : -0.3); else g.ball(x, ly, z + 0.004, 0.0066, 0.0066, 0.0058, { ...lc, su: 9, sv: 6 }); };
  if (A.lip.s === 1) lp(-0.026, 1); if (A.lip.s === 2) lp(0, 2); if (A.lip.s === 3) { lp(-0.028, 2); lp(0.028, 2); }
}

/* ---------- necklaces ---------- */
/** K: the measures of the body (see figure.js). collar: the skin of the neck, ring by ring from the collarbone up. over(d): how far the clothes stand off the chest. */
export function neckwear(g, look, K, collar, over = () => 0) {
  const { s, c } = look.acc.neck; if (!s) return; g.use('gloss'); const { torso, hip, TS, hi } = K, nw = [[B.chest, 0.35], [B.neck, 0.65]], cw = [[B.chest, 0.94], [B.neck, 0.06]], wOf = y => { const t = smooth(hip + 0.35 * TS, hip + 0.4 * TS, y) * 0.62; return [[B.chest, 1 - t], [B.neck, t + 0.0001]]; };
  /** A place on the neck: a turn from the front, a height, a distance off the skin. */
  const n = collar[0].length - 1, onNeck = (a, y, o) => { const f = (((a / TAU + 0.5) % 1) + 1) % 1 * n, i = Math.min(n - 1, f | 0), t = f - i, at = j => [0, 1].map(q => [0, 1, 2].map(k => lerp(collar[j][i][q][k], collar[j][i + 1][q][k], t))); let j = 0; while (j < collar.length - 2 && at(j + 1)[0][1] < y) j++; const [p, m] = at(j), [p2, m2] = at(j + 1), q = clamp((y - p[1]) / Math.max(0.0005, p2[1] - p[1])); return [0, 1, 2].map(k => lerp(p[k], p2[k], q) + lerp(m[k], m2[k], q) * o); };
  /** The bare skin at a height, on the neck or just under it. */
  const y0 = hip + 0.372 * TS, onSkin = (a, y, o) => { if (y > y0) return onNeck(a, y, o); const q = torso((y - hip) / TS, 0); return [Math.sin(a) * (q.rx + o), y, q.z + Math.cos(a) * (q.rz + o)]; };
  /** A place on the chest, over the clothes: how far to the side, a height. */
  const onChest = (x, y, o) => { let d = (y - hip) / TS, r; for (let i = 0; i < 4; i++) { r = torso(d, Math.max(0, over(d)) + o); d -= (r.y - y) / TS * 0.8; } const e = Math.sqrt(Math.max(0, 1 - (x / r.rx) ** 2)); return [x, y, r.z + e * r.rz * (1 + (r.bulge || 0) * e)]; };
  const yB = hip + 0.392 * TS, yS = hip + 0.378 * TS, side = Math.abs(onNeck(PI / 2, yS, 0)[0]);
  /** All the way round: behind the neck, down over the collarbones, low in front. low: how far it hangs, in metres. a: a turn from the front. */
  const hang = (low, o) => a => { const k = Math.cos(a); if (k <= 0) { const p = onNeck(a, lerp(yS, yB, -k), o + Math.max(0, over(0.37) - 0.006) * 0.8); return p; } const e = side + o + Math.max(0, over(0.37) - 0.006) * 0.8, x = Math.sin(a) * e, y = lerp(yS, yS - low, k ** 1.25), p = onChest(x, Math.min(y, yS - 0.002), o), q = onNeck(a, yS, o), m = smooth(0.02, 0.3, k); return [x, y, Math.max(lerp(q[2], p[2], m), p[2] * m)]; };
  const pts = (low, o, m, from = 0) => Array.from({ length: m }, (_, i) => hang(low, o)((from + i) / m * TAU)), cord = (low, r, col, o = {}) => g.tube(pts(low, r * 0.85 + (o.out || 0), 34), r, { loop: true, n: hi ? 68 : 36, seg: hi ? 6 : 5, c: col, w: (v, p) => wOf(p[1]), ...o });
  const bead = (p, r, col, o = {}) => g.ball(p[0], p[1], p[2], r, o.ry || r, o.rz || r, { c: col, w: wOf(p[1]), su: hi ? 11 : 7, sv: hi ? 8 : 5 }), front = (low, o) => hang(low, o)(0), hung = (low, o, fn, tilt = -0.16) => { const p = front(low, o); g.at(p[0], p[1], p[2], fn, 0, 1, tilt); }, o = { c, w: cw };
  /** A velvet band round the middle of the neck. */
  const band = (h, col, y = hip + 0.3645 * TS) => { const m = hi ? 40 : 22, R = [[-0.5, 0.0004], [-0.42, 0.0044], [0, 0.0058], [0.42, 0.0044], [0.5, 0.0004]]; g.surf(m, R.length - 1, (u, v) => { const [q, e] = R[Math.round(v * (R.length - 1))]; return onSkin(u * TAU, y + q * h, e); }, { c: col, w: [[B.neck, 0.85], [B.head, 0.15]], wrap: true }); return y; }, atBand = (y, fn) => { const p = onSkin(0, y, 0.0075); g.at(p[0], p[1], p[2], fn, 0, 1, -0.1); }, bn = { c, w: [[B.neck, 0.85], [B.head, 0.15]] };

  if (s === 1) cord(0.052, 0.0044, c);
  if (s === 2) { cord(0.074, 0.0032, c); hung(0.074, 0.007, () => { g.ball(0, -0.019, 0, 0.0168, 0.0198, 0.0068, { ...o, su: 18, sv: 9 }); g.ball(0, -0.019, 0.0056, 0.0108, 0.0132, 0.0048, { c: '#4fc3f7', w: cw, su: 14, sv: 8 }); g.ball(-0.0035, -0.0145, 0.0098, 0.0026, 0.0032, 0.001, { c: '#ffffff', w: cw, su: 6, sv: 4 }); }); }
  if (s === 3) pts(0.04, 0.0092, hi ? 34 : 26).forEach(p => bead(p, 0.0096, ['#f5c542', '#d9dde4', '#e8b4a0', '#2a2430'].includes(c) ? '#fff6ea' : c));
  if (s === 4) { const y = band(0.021, c); atBand(y - 0.011, () => { ring(g, 0.0052, 0.0016, { c: '#f5c542', w: bn.w }, 10); g.ball(0, -0.0125, 0.0008, 0.0082, 0.0098, 0.0058, { c: '#f5c542', w: bn.w, su: 11, sv: 8 }); }); }
  if (s === 5) { cord(0.05, 0.0024, '#c79a63'); const m = hi ? 22 : 16; pts(0.05, 0.0085, m).forEach((p, i) => { if (i % 3 === 0) bead(p, 0.0118, c, { ry: 0.0142, rz: 0.0088 }); else bead(p, 0.0074, i % 3 === 1 ? '#ffb7c9' : '#fff3df'); }); }
  if (s === 6) { const m = hi ? 17 : 14; pts(0.105, 0.0195, m).forEach((p, i) => { const a = i / m * TAU, col = ['#ff7eb6', '#ffd23f', '#ffffff', c][i % 4]; g.at(p[0], p[1], p[2], () => { puff(g, petals(5, 0.24), 0.0255, 0.0085, { c: col, w: wOf(p[1]) }, hi ? 40 : 25); g.ball(0, 0, 0.0085, 0.0074, 0.0074, 0.0052, { c: col === '#ffd23f' ? '#ff8a3d' : '#ffc52e', w: wOf(p[1]), su: 9, sv: 6 }); }, a, 1, -0.28 * Math.max(0, Math.cos(a)), i * 1.1); if (i % 2) { const e = hang(0.105, 0.012)((i + 0.5) / m * TAU); g.at(e[0], e[1], e[2], () => puff(g, x => [Math.sin(x) * 0.46, Math.cos(x)], 0.0215, 0.0036, { c: '#4fae5a', w: wOf(e[1]) }, 16), a, 1, 0, i * 2.3); } }); }
  if (s === 7) { cord(0.026, 0.0165, c, { c: (t, u) => shade(c, 0.86 + 0.16 * Math.abs(Math.sin(t * 40 + u * 6))) }); hung(0.026, 0.02, () => { g.ball(0.016, -0.004, 0.004, 0.0155, 0.014, 0.0125, { c: shade(c, 0.9), w: cw, su: 12, sv: 8 }); for (const k of [0, 1]) g.tube([[0.016, -0.01, 0.003], [0.008 + k * 0.026, -0.044, 0.006], [0.001 + k * 0.042, -0.086 + k * 0.012, 0.004]], t => 0.0105 + 0.0125 * t, { n: 8, seg: 7, flat: [1, 0.34], c: shade(c, 1 - k * 0.08), w: cw, up: [0, 0, 1] }); }); }
  if (s === 8) { const m = hi ? 26 : 20; pts(0.05, 0.0072, m).forEach((p, i, L) => { const a = i / m * TAU, q = L[(i + 1) % m], r = L[(i + m - 1) % m], roll = Math.atan2(q[1] - r[1], Math.hypot(q[0] - r[0], q[2] - r[2]) * Math.sign(q[0] - r[0] || 1)); g.at(p[0], p[1], p[2], () => { if (i % 2) g.ball(0, 0, 0, 0.0088, 0.0042, 0.0066, { c, w: wOf(p[1]), su: 9, sv: 6 }); else g.tube(Array.from({ length: 10 }, (_, j) => { const e = j / 10 * TAU; return [Math.sin(e) * 0.0118, Math.cos(e) * 0.0074, 0]; }), 0.0036, { loop: true, n: 18, seg: 6, c, w: wOf(p[1]) }); }, a, 1, 0, roll * (Math.cos(a) >= 0 ? 1 : -1)); }); }
  if (s === 9) { cord(0.066, 0.003, c); hung(0.066, 0.0072, () => { ring(g, 0.0046, 0.0015, o, 10); g.at(0, -0.0225, 0, () => { puff(g, heart, 0.0205, 0.0082, o); g.ball(-0.006, 0.005, 0.0068, 0.0032, 0.004, 0.0014, { c: '#ffffff', w: cw, su: 7, sv: 5 }); }); }); }
  if (s === 10) { cord(0.086, 0.0026, c); for (const k of [0, 1]) hung(0.086, 0.0066 + k * 0.004, () => g.at(k ? 0.0065 : -0.0055, -0.0205 - k * 0.0035, 0, () => { g.surf(20, 4, (u, v) => { const a = u * TAU, S = Math.sin(a), C = Math.cos(a), e = Math.sin(v * PI) ** 0.3; return [S * 0.0098 * e, (C * 0.0085 + Math.sign(C) * 0.0078) * e, -Math.cos(v * PI) * 0.0022]; }, { c: shade(c, k ? 1 : 0.84), w: cw, wrap: true }); for (const y of [0.004, -0.001, -0.006]) g.tube([[-0.0055, y, 0.0023], [0.0055, y, 0.0023]], 0.0008, { n: 2, seg: 4, c: shade(c, 0.6), w: cw, straight: true }); }, 0, 1, 0, k ? 0.24 : -0.2)); }
  if (s === 11) { const C = ['#f2355b', '#ff9f1c', '#ffd23f', '#3fae49', '#25b7d3', '#6a4be0', '#ff7eb6']; pts(0.046, 0.0086, hi ? 32 : 24).forEach((p, i) => bead(p, 0.0092, C[i % 7])); }
  if (s === 12) { cord(0.03, 0.0032, c); cord(0.058, 0.0028, c, { out: 0.001 }); cord(0.09, 0.0028, c, { out: 0.002 }); hung(0.09, 0.0065, () => g.at(0, -0.0145, 0, () => puff(g, star(8, 0.7), 0.0148, 0.0052, o, 32))); hung(0.058, 0.006, () => g.ball(0, -0.0045, 0, 0.0062, 0.0062, 0.0045, { c: '#4fc3f7', w: cw, su: 9, sv: 6 })); }
  if (s === 13) { const y = band(0.0165, ['#f5c542', '#d9dde4', '#e8b4a0'].includes(c) ? '#26262c' : c); atBand(y - 0.0045, () => puff(g, star(), 0.0165, 0.0056, { c: ['#f5c542', '#d9dde4', '#e8b4a0'].includes(c) ? c : '#f5c542', w: bn.w })); }
  if (s === 14) { cord(0.044, 0.0042, ['#f5c542', '#d9dde4', '#e8b4a0'].includes(c) ? '#3a2a22' : c); hung(0.044, 0.0086, () => { for (const q of [-1, 1]) g.ball(q * 0.0125, 0.001, 0, 0.0056, 0.0056, 0.0056, { c: '#25b7d3', w: cw, su: 9, sv: 6 }); g.at(0, -0.0145, 0, () => g.tube([[0.002, 0.016, 0], [0.0035, 0.002, 0.001], [-0.004, -0.0165, 0]], t => 0.0084 * (1 - t) ** 0.7 + 0.0008, { n: 12, seg: 8, flat: [1, 0.62], c: '#fff6e2', w: cw })); }); }
  if (s === 15) { cord(0.07, 0.0032, c); hung(0.07, 0.0076, () => { ring(g, 0.0044, 0.0015, o, 10); g.at(0, -0.0275, 0, () => puff(g, CROSS, 0.0235, 0.0052, o, 48)); }); }
  void nw;
}
