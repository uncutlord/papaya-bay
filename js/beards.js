// Beards and moustaches, made with the same tools as the hair: a fitted shell that fades into the skin, then a few
// hand-placed locks. Everything below the lip is carried by the jaw, so it opens with the mouth.
import { lerp, clamp, smooth, mix, rgb } from './geo.js';
import { curve, both, nrm, crs, sub, add, dot3 } from './hair.js';

export const BEARDS = ['None', 'Goatee', 'Chin strap', 'Short beard', 'Full beard', 'Long beard', 'Moustache', 'Handlebar', 'Van Dyke', 'Soul patch', 'Sideburns', 'Mutton chops', 'Braided beard', 'Pencil moustache'];
const DEG = Math.PI / 180;

export function beard(b) {
  const { HD, look } = b, st = look.beard.style, L = lerp(0.6, 1.5, look.beard.len), my = HD.mouthY, cy = HD.chinY, own = look.beard.color; if (own !== 'hair') { b.base = rgb(own); b.h = { ...b.h, roots: { c: own, a: 0 }, tips: { c: own, a: 0 }, high: { c: own, a: 0 }, streak: { c: own, a: 0 } }; }
  // the jaw line, and how far up the cheek the beard reaches, by turn from the front
  const k = cy / -0.246, jawY = curve([[0, -0.268], [22, -0.266], [45, -0.238], [70, -0.196], [92, -0.165]].map(([a, y]) => [a, y * k])), cheek = curve([[0, my + 0.052], [16, my + 0.05], [28, my + 0.012], [44, my + 0.03], [66, my + 0.075], [88, my + 0.13]]), jawW = p => { const e = 0.85 * smooth(my + 0.012, my - 0.03, p[1]) * smooth(-0.02, 0.06, p[2]); return e < 0.01 ? [[b.B.head, 1]] : [[b.B.head, 1 - e], [b.B.jaw, e]]; };
  const lips = (x, y) => smooth(0.82, 1.3, Math.hypot(x / 0.062, (y - my + 0.003) / 0.021)), band = (v, lo, hi, s = 0.012) => smooth(lo - s, lo + s, v) * smooth(hi + s, hi - s, v), tache = (x, y) => band(y, my + 0.016, my + 0.05 - Math.abs(x) * 0.22, 0.009) * smooth(0.098, 0.07, Math.abs(x));
  const full = (a, y) => band(y, jawY(a) - 0.02, cheek(a), 0.02), MASK = {
    1: (a, y, x) => Math.max(smooth(0.062, 0.04, Math.abs(x)) * band(y, jawY(a) - 0.02, my - 0.02, 0.012), 0), 2: (a, y) => band(y, jawY(a) - 0.014, jawY(a) + lerp(0.022, 0.034, smooth(20, 60, a)), 0.012) * smooth(98, 90, a), 3: (a, y, x) => Math.max(full(a, y) * 0.9, tache(x, y)), 4: full, 5: full, 8: (a, y, x) => Math.max(smooth(0.05, 0.03, Math.abs(x)) * band(y, jawY(a) - 0.02, my - 0.022, 0.012), 0), 9: (a, y, x) => smooth(0.021, 0.012, Math.abs(x)) * band(y, my - 0.052, my - 0.022, 0.008),
    10: (a, y) => band(a, lerp(70, 64, smooth(0.04, my, y)), lerp(80, 88, smooth(0.04, my, y)), 8) * band(y, my + 0.03, 0.045, 0.02), 11: (a, y) => smooth(26, 40, a) * band(y, lerp(jawY(a) - 0.012, my + 0.02, smooth(40, 28, a)), cheek(a) + 0.012, 0.018), 12: full, 13: (a, y, x) => 0,
  }[st];
  const thick = { 1: 15, 2: 7, 3: 6, 4: 20, 5: 24, 8: 14, 9: 8, 10: 9, 11: 17, 12: 20 }[st] || 0, soft = { 2: 0.5, 3: 0.7 }[st] || 0;
  if (MASK && thick) {
    const hi = b.q > 0.6, nu = hi ? 88 : 52, nv = hi ? 40 : 24, W = nu + 1, P = [], M = [], first = b.g.b.pos.length / 3, col = b.paint(0), amt = Math.min(1.25, lerp(0.8, 1.2, look.beard.len));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const az = lerp(-104, 104, i / nu), th = lerp(86, 163, j / nv), p0 = b.spot(az, th, 0), m = MASK(Math.abs(az), p0[1], p0[0]) * lips(p0[0], p0[1]), q = Math.sqrt(clamp(m)); P.push(b.spot(az, th, thick * amt * lerp(1, 0.72, smooth(30, 80, Math.abs(az))) * q * smooth(0, 0.35, m + 0.1) - 3.2 * smooth(0.22, 0, m))); M.push(m); }
    const at = (i, j) => P[clamp(j, 0, nv) * W + clamp(i, 0, nu)];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P[j * W + i], m = M[j * W + i]; let n = nrm(crs(sub(at(i, j + 1), at(i, j - 1)), sub(at(i + 1, j), at(i - 1, j)))); if (dot3(n, p) < 0) n = n.map(v => -v); const f = b.form(p); let c = col(0.6); const d = lerp(0.82, 1, smooth(0.1, 0.8, m)); c = [c[0] * d, c[1] * d, c[2] * d]; c = mix(b.skin, c, soft ? clamp(m * lerp(1.7, 1.05, soft) * (1 - 0.18 * soft)) : smooth(0.02, 0.3, m)); b.put(p, nrm(add(n, f, 0.4)), c, i / nu * 0.62, j / nv * 0.36, jawW(p), nrm(sub(at(i, j + 1), at(i, j - 1))), Math.sin(i * 2.1) * 0.3); }
    const I = b.g.b.idx; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; if (Math.max(M[a], M[a + 1], M[a + W], M[a + W + 1]) < 0.004) continue; const e = first + a; I.push(e, e + W, e + 1, e + 1, e + W, e + W + 1); }
  }
  const down = y => b.down(y), u = down(my + 0.031), c = down(cy + 0.01), wt = (t, p) => jawW(p), lock = o => b.lock({ wt, move: 0, seg: 9, ...o });
  // moustaches comb out from under the nose
  const mo = { 3: [30, 9, 24, 0], 4: [40, 15, 28, 6], 5: [42, 16, 29, 8], 6: [40, 15, 27, 5], 7: [34, 13, 34, -9], 8: [32, 12, 25, 3], 12: [40, 15, 28, 6], 13: [9, 4, 22, 1] }[st]; if (mo) { const [w, h, end, dip] = mo, up = h * 0.55; for (const o of both([{ p: st === 7 ? [[1.2, u - 1, up * 0.4], [12, u + 1, up], [23, u + 3, up], [31, u - 1, up + 5], [33, u - 8, up + 10], [28, u - 10, up + 12]] : [[1.2, u - 1, up * 0.4], [end * 0.4, u, up], [end * 0.76, u + 2 + dip * 0.4, up], [end, u + 5 + dip, up * 0.8]], seg: st === 7 ? 16 : 9, w, h, belly: 0.4, root: 0.72, tip: 1.6, cup: 0.6 }])) lock(o); }
  // chin locks, longest in the middle
  const hang = (list, drop, w, h) => list.forEach(([a, k2, th]) => lock({ p: [[a, th ?? c - 6, -3], [a * 0.95, (th ?? c - 6) + 9, 7], [a * lerp(0.9, 0.6, k2), (th ?? c - 6) + 9 + drop * L * k2 * 0.6, 7], [a * lerp(0.86, 0.3, k2), (th ?? c - 6) + 9 + drop * L * k2, 3]], w, h, fall: 1, from: (th ?? c - 6) + 7, tip: 1.5, belly: 0.45 }));
  if (st === 1) hang([[-9, 0.7], [9, 0.7], [0, 1]], 14, 40, 16); if (st === 8) hang([[-6, 0.72], [6, 0.72], [0, 1]], 22, 32, 14); if (st === 4) hang([[-40, 0.65, c - 9], [40, 0.65, c - 9], [-22, 0.85], [22, 0.85], [-8, 1], [9, 0.95]], 15, 62, 22);
  if (st === 5) { hang([[-42, 0.6, c - 9], [42, 0.6, c - 9], [-26, 0.8], [26, 0.8]], 34, 66, 24); hang([[-13, 0.92], [13, 0.96], [0, 1.08]], 42, 62, 26); } if (st === 12) hang([[-38, 0.6, c - 9], [38, 0.6, c - 9], [-20, 0.8], [20, 0.8]], 15, 60, 22);
  if (st === 12) b.braid({ p: [[0, c - 2, 8], [0, c + 8, 16], [0, c + 10 + 22 * L, 16], [0, c + 10 + 40 * L, 10]], r: 21, taper: 0.7, fall: 1, from: c + 6, wt, tie: '#f5c542' });
}
