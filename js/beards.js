// Beards and moustaches, made with the same tools as the hair: flat pieces with clean drawn edges, then a few
// hand-placed locks. Everything below the lip is carried by the jaw, so it opens with the mouth.
import { lerp, clamp, smooth, mix, rgb } from './geo.js';
import { curve, both, nrm, crs, sub, add, dot3 } from './hair.js';

export const BEARDS = ['None', 'Goatee', 'Chin strap', 'Short beard', 'Full beard', 'Long beard', 'Moustache', 'Handlebar', 'Van Dyke', 'Soul patch', 'Sideburns', 'Mutton chops', 'Braided beard', 'Pencil moustache'];
const PI = Math.PI;

export function beard(b) {
  const { HD, look } = b, st = look.beard.style, L = lerp(0.6, 1.5, look.beard.len), my = HD.mouthY, cy = HD.chinY, own = look.beard.color; if (own !== 'hair') { b.base = rgb(own); b.h = { ...b.h, roots: { c: own, a: 0 }, tips: { c: own, a: 0 }, high: { c: own, a: 0 }, streak: { c: own, a: 0 } }; }
  const hi = b.q > 0.6, jawW = p => { const e = 0.85 * smooth(my + 0.012, my - 0.03, p[1]) * smooth(-0.02, 0.06, p[2]); return e < 0.01 ? [[b.B.head, 1]] : [[b.B.head, 1 - e], [b.B.jaw, e]]; };
  /** Degrees down the head for a height at a turn, and where the jaw turns under at that turn. */
  const at = (a, y) => { let lo = 60, hi_ = 160; for (let i = 0; i < 14; i++) { const m = (lo + hi_) / 2; b.spot(a, m, 0)[1] > y ? (lo = m) : (hi_ = m); } return (lo + hi_) / 2; }, UNDER = [0, 15, 30, 45, 60, 75, 90, 105].map(a => { let t = 104; while (t < 158 && HD.normal(b.spot(a, t, 0))[1] > -0.62) t += 2; return [a, t]; }), under = curve(UNDER);
  // how far up the face the beard reaches: below the lip in the middle, round the corners of the mouth, then up to the ear
  const wide = Math.asin(clamp(0.046 / 0.2)) * 180 / PI, line = curve([[0, my - 0.021], [wide * 0.72, my - 0.02], [wide, my - 0.008], [wide + 6, my + 0.012], [wide + 14, my + 0.02], [46, my + 0.026], [64, my + 0.048], [82, my + 0.088], [100, my + 0.13]]), tooth = (a, k) => k * (1 - 2 * Math.abs(((a / 9 + 100.25) % 1) - 0.5));
  /** One flat piece with clean edges. top and end give where it starts and stops, in degrees down the head, at each turn a. */
  const piece = ({ a0, a1, top, end, thick = 8, tone = 1, ends = 1 }) => {
    const nu = Math.max(8, Math.round((a1 - a0) / (hi ? 2.25 : 4.5))), V = hi ? [0, 0.04, 0.1, 0.24, 0.42, 0.6, 0.78, 0.9, 0.96, 1] : [0, 0.08, 0.35, 0.65, 0.92, 1], nv = V.length - 1, W = nu + 1, P = [], first = b.g.b.pos.length / 3, col = b.paint(0)(0.6), c0 = tone < 1 ? mix(b.skin, col, tone) : col;
    for (const v of V) for (let i = 0; i <= nu; i++) { const u = i / nu, a = lerp(a0, a1, u), t0 = top(a), t1 = end(a), e = Math.min(smooth(0, 0.1, v) * smooth(1, 0.9, v), ends ? smooth(0, 0.07, u) * smooth(1, 0.93, u) : 1); P.push(b.spot(a, lerp(t0, Math.max(t1, t0 + 0.5), v), lerp(-1.6, thick * lerp(0.8, 1.2, look.beard.len), e))); }
    const q = (i, j) => P[clamp(j, 0, nv) * W + clamp(i, 0, nu)]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P[j * W + i]; let n = nrm(crs(sub(q(i, j + 1), q(i, j - 1)), sub(q(i + 1, j), q(i - 1, j)))); if (dot3(n, p) < 0) n = n.map(v => -v); b.put(p, nrm(add(n, b.form(p), 0.7)), c0, 0, V[j], jawW(p)); }
    const I = b.g.b.idx; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const e = first + j * W + i; I.push(e, e + W, e + 1, e + 1, e + W, e + W + 1); }
  };
  const A = Math.abs, body = (o = {}) => piece({ a0: -98, a1: 98, top: a => at(a, line(A(a)) + tooth(a, o.tooth ?? 0.007)), end: a => under(A(a)) + (o.low ?? 14) * smooth(98, 60, A(a)), thick: 8, ...o }), lip = (h = 0.017, w = 21, o = {}) => piece({ a0: -w, a1: w, top: a => at(a, my + 0.014 + h * Math.sqrt(Math.max(0, 1 - (a / w) ** 2)) * lerp(0.86, 1, smooth(0, 5, A(a)))), end: a => at(a, my + 0.0135 - 0.016 * smooth(w * 0.62, w, A(a))), thick: 5, ...o });
  const chin = (w, h, o = {}) => piece({ a0: -w, a1: w, top: a => at(a, my - 0.021 - h * (a / w) ** 2), end: a => under(A(a)) + 12, thick: 9, ...o });
  if (st === 1) chin(17, 0.012, { thick: 11 }); if (st === 8) chin(14, 0.01, { thick: 10 });
  if (st === 2) piece({ a0: -98, a1: 98, top: a => under(A(a)) - lerp(5.5, 8, smooth(10, 60, A(a))) - 26 * smooth(76, 98, A(a)), end: a => under(A(a)) + 9, thick: 3.5, tone: 0.86 });
  if (st === 3) { body({ thick: 3.6, tone: 0.8, tooth: 0.004, low: 11 }); lip(0.015, 24, { thick: 3.2, tone: 0.8 }); }
  if (st === 4) body({ thick: 13 }); if (st === 5) body({ thick: 15 }); if (st === 12) body({ thick: 13 });
  if (st === 9) piece({ a0: -5.5, a1: 5.5, top: a => at(a, my - 0.019), end: a => at(a, my - 0.04 + 0.016 * (a / 5.5) ** 2), thick: 5 });
  if (st === 10) for (const s of [1, -1]) piece({ a0: s > 0 ? 66 : -86, a1: s > 0 ? 86 : -66, top: a => at(a, 0.03), end: a => at(a, my + 0.018 + 0.012 * ((A(a) - 76) / 10) ** 2), thick: 6 });
  if (st === 11) for (const s of [1, -1]) piece({ a0: s > 0 ? 25 : -98, a1: s > 0 ? 98 : -25, top: a => at(a, line(A(a)) + 0.004 + tooth(a, 0.007)), end: a => lerp(at(a, my - 0.012), under(A(a)) + 10, smooth(25, 40, A(a))), thick: 13 });
  const down = y => b.down(y), u = down(my + 0.0255), c = down(cy + 0.008), wt = (t, p) => jawW(p), lock = o => b.lock({ wt, move: 0, seg: 9, ...o });
  // moustaches comb out from under the nose
  const mo = { 4: [36, 12, 22, 5], 5: [38, 13, 23, 7], 6: [36, 12, 22, 4], 7: [30, 11, 28, -9], 8: [28, 10, 20, 3], 12: [36, 12, 22, 5], 13: [8, 3.5, 18, 1] }[st]; if (mo) { const [w, h, end, dip] = mo, up = h * 0.55; for (const o of both([{ p: st === 7 ? [[1.2, u - 1, up * 0.4], [10, u + 1, up], [19, u + 3, up], [26, u - 1, up + 4], [28, u - 7, up + 8], [24, u - 9, up + 10]] : [[1.2, u - 1, up * 0.4], [end * 0.4, u, up], [end * 0.76, u + 2 + dip * 0.4, up], [end, u + 5 + dip, up * 0.8]], seg: st === 7 ? 16 : 9, w, h, belly: 0.4, root: 0.72, tip: 1.6, cup: 0.6 }])) lock(o); }
  // chin locks, longest in the middle
  const hang = (list, drop, w, h) => list.forEach(([a, k2, th]) => lock({ p: [[a, th ?? c - 6, -3], [a * 0.95, (th ?? c - 6) + 9, 7], [a * lerp(0.9, 0.6, k2), (th ?? c - 6) + 9 + drop * L * k2 * 0.6, 7], [a * lerp(0.86, 0.3, k2), (th ?? c - 6) + 9 + drop * L * k2, 3]], w, h, fall: 1, from: (th ?? c - 6) + 7, tip: 1.5, belly: 0.45 }));
  if (st === 1) hang([[-9, 0.7], [9, 0.7], [0, 1]], 14, 40, 16); if (st === 8) hang([[-6, 0.72], [6, 0.72], [0, 1]], 22, 32, 14); if (st === 4) hang([[-40, 0.65, c - 9], [40, 0.65, c - 9], [-22, 0.85], [22, 0.85], [-8, 1], [9, 0.95]], 15, 62, 22);
  if (st === 5) { hang([[-42, 0.6, c - 9], [42, 0.6, c - 9], [-26, 0.8], [26, 0.8]], 34, 66, 24); hang([[-13, 0.92], [13, 0.96], [0, 1.08]], 42, 62, 26); } if (st === 12) hang([[-38, 0.6, c - 9], [38, 0.6, c - 9], [-20, 0.8], [20, 0.8]], 15, 60, 22);
  if (st === 12) b.braid({ p: [[0, c - 2, 8], [0, c + 8, 16], [0, c + 10 + 22 * L, 16], [0, c + 10 + 40 * L, 10]], r: 21, taper: 0.7, fall: 1, from: c + 6, wt, tie: '#f5c542' });
}
