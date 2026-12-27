// Hair sculpted lock by lock. A style is a list of locks, each with its own path, width, thickness and tip, laid in layers over
// a fitted base the way overlapping clay would be. Big locks set the shape, smaller ones split off them, and fine strands are
// engraved by the material (hairInk in toon.js). Where one lock runs under another it is shaded by how deep it lies.
//
// Paths are written on the hair map: [turn, down, lift]
//   turn  degrees round the head: 0 front, 90 the wearer's left ear, 180 back, -90 the right ear
//   down  degrees from the crown: about 50 hairline, 76 brows, 98 eyes, 130 nape. Falling hair keeps counting past the
//         widest point of the head, 5 mm for each degree
//   lift  how far it stands off the form, in millimetres. The form is the big soft shape of the whole head of hair: locks are relief on it
import { lerp, clamp, smooth, mix, rgb, TAU } from './geo.js';

const DEG = Math.PI / 180, MM = 0.001, DROP = 0.005, WIDE = 88, FLAT = 0.6;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const flat = (az, th) => [th * Math.sin(az * DEG), th * Math.cos(az * DEG)], polar = (x, y) => [Math.atan2(x, y) / DEG, Math.hypot(x, y)];
/** Smooth curve through [place, value] points. */
export const along = P => t => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) return lerp(P[i - 1][1], P[i][1], smooth(P[i - 1][0], P[i][0], t)); return P[P.length - 1][1]; };
const rnd = n => { const s = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return s - Math.floor(s); };

/** Which part of the head a lock belongs to, so a haircut can lend its front, its sides or its back to another one. */
const zone = ({ rows, U, o }) => {
  if (o.cap || o.scalp || o.fuzz) return 'cap'; if (o.sec === 'crown') return 'top'; if (o.sec === 'back' || o.sec === 'nape') return 'back'; const m = rows.length - 1, k = U.length >> 1, turn = p => Math.abs(Math.atan2(p[0], p[2]) / DEG), a = turn(rows[Math.round(m * 0.6)][k]), tip = rows[m][k], root = rows[0][k];
  if (o.out && !o.roll) return 'back'; if (o.sec === 'ends') return turn(root) > 112 || (turn(root) > 92 && root[1] < -0.03) ? 'back' : 'side';
  if (o.sec === 'fringe') return turn(tip) > 40 && tip[1] < -0.1 && a > 36 ? 'side' : 'front'; if (o.sec === 'side') return a > 118 ? 'back' : 'side'; return a < 40 ? 'front' : a < 112 ? 'side' : 'back';
};

export class Sculptor {
  /** bar: the salon chair (see Groomer in hair.js): head, look, buffers and bones. */
  constructor(bar) {
    const { HD, look, g, q } = bar, h = look.hair; Object.assign(this, { bar, HD, look, g, q, h, id: 0, nth: 0, L: [], hi: q > 0.8, mid: q > 0.45 });
    const s = look.acc?.head?.s; this.hat = [3, 4, 5, 6, 7, 8, 14].includes(s) ? 0.56 : s === 2 || s === 13 ? 0.8 : 1; /* hair lies flatter under a hat or a band */ this.base = rgb(h.color); this.V = lerp(0.7, 1.3, h.vol) * this.hat; this.hang = o => o; this.form = () => 6; this.fr = [];
    this.K = bar.K || {}; this.Ln = ((h.len ?? 0.5) - 0.5) * 2; this.M = ((h.messy ?? 0.4) - 0.4) / 0.6; this.wave = 1 + 0.9 * (this.K.curl || 0); this.grown = this.Ln || this.K.fringe || this.K.back || this.K.sweep || this.K.part;
  }
  /** The big shape: rows of [down, front, side, back] heights in mm, blended smoothly between. */
  shape(R) { this.form = (az, th) => { const a = Math.abs(((az + 540) % 360) - 180), at = r => (a < 90 ? lerp(r[1], r[2], smooth(12, 84, a)) : lerp(r[2], r[3], smooth(96, 165, a))); let v; if (th <= R[0][0]) v = at(R[0]); else { v = at(R[R.length - 1]); for (let i = 1; i < R.length; i++) if (th <= R[i][0]) { v = lerp(at(R[i - 1]), at(R[i]), smooth(R[i - 1][0], R[i][0], th)); break; } } return v * this.V * this.bar.swell(az, th); }; return this.lay(); }
  /** The big shape as a table: heights in mm at turns A (degrees from the front, both sides alike) for rows [down, height, height, ...], joined by
   *  smooth curves. lumps(turn, down) adds bumps and dips to it. */
  dome(A, R, lumps) {
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), T = R.map(r => r[0]), pick = (X, v) => { let i = 0; while (i < X.length - 2 && v > X[i + 1]) i++; return [i, clamp((v - X[i]) / (X[i + 1] - X[i]))]; }, g = (q, p) => R[clamp(q, 0, R.length - 1)][1 + clamp(p, 0, A.length - 1)];
    this.form = (az, th) => { const [i, u] = pick(A, Math.abs(((az + 900) % 360) - 180)), [j, v] = pick(T, th), row = q => cr(g(q, i - 1), g(q, i), g(q, i + 1), g(q, i + 2), u); return Math.max(2, cr(row(j - 1), row(j), row(j + 1), row(j + 2), v) + (lumps ? lumps(az, th) : 0)) * this.V * this.bar.swell(az, th); }; return this.lay();
  }
  /** A part lent to another haircut lies on the shape of that haircut, never inside it. */
  lay() { const host = this.bar.host, part = this.bar.part; if (!host) return this; const own = this.form; this.form = (az, th) => { const a = own(az, th), b = host(az, th) + 2.5; return part === 'front' ? lerp(b, Math.max(a, Math.min(b, a + 12)), smooth(40, 68, th)) : lerp(Math.max(a, b), a, part === 'side' ? smooth(90, 120, th) : smooth(118, 142, th)); }; return this; }
  /** How far the neck stands out past the skull here, in mm: short hair at the nape grows over both. */
  skin(az, th) { if (th < 104 || Math.abs(((az + 900) % 360) - 180) < 80) return 0; const k = Math.round(az) * 1000 + Math.round(th * 2); let v = (this.nk ??= new Map()).get(k); if (v === undefined) { v = 0; for (; v < 70; v += 1.5) { const p = this.HD.scalp(az * DEG, Math.min(th, 165) * DEG, v * MM); if (this.HD.join(p[0], p[1], p[2]) > 0) break; } this.nk.set(k, v); } return v; }
  /** Fringe, sides, back, parting: each has its own slider. They stretch or slide the hair map itself, below the brow line for length and over the crown for the
   *  parting, so every lock, layer and curl of a section moves together and none is left hanging. fixed: leave the length alone (for the hairline). */
  grow(az, th, fixed) {
    const { K, Ln } = this; let [x, y] = flat(az, th); if (K.part) x += 17 * K.part * smooth(64, 16, th) * smooth(-150, 0, y * 8); if (fixed) return K.part ? polar(x, y) : [az, th];
    const a = Math.abs(((az + 900) % 360) - 180), front = smooth(76, 34, a), rear = smooth(96, 132, a), g = 1 + 0.3 * (K.fringe || 0) * front + (0.2 * Ln + 0.3 * (K.back || 0) * rear) * (1 - front), from = lerp(66, 58, front); let [z, t] = K.part ? polar(x, y) : [az, th]; if (t > from) t = from + (t - from) * g; if (K.sweep) z += 13 * K.sweep * front * smooth(40, 98, th); return [z, t];
  }
  /** A place on the hair map in head space. fall: 0 follows the skull, 1 hangs from its widest point. */
  spot(az, th, lift, fall = 0) {
    if (this.grown) [az, th] = this.grow(az, th, this.fixed); const a = az * DEG, off = Math.max(lift, 0.8) * MM; if (th <= WIDE || !fall) return this.HD.scalp(a, Math.min(th, 165) * DEG, off);
    const p = this.HD.scalp(a, WIDE * DEG, off), s = (th - WIDE) * DROP, [kx, kf, kb] = this.drape(s); const q = [p[0] * kx, p[1] - s, p[2] * (p[2] > 0 ? kf : kb)]; if (fall >= 1) return q;
    const r = this.HD.scalp(a, Math.min(th, 150) * DEG, off); return [lerp(r[0], q[0], fall), lerp(r[1], q[1], fall), lerp(r[2], q[2], fall)];
  }
  /** How falling hair draws in under the head: scale of its width, its front and its back at a distance below the widest point. */
  drape(s) { return [lerp(1, 0.9, smooth(0, 0.2, s)), lerp(1, 0.94, smooth(0, 0.25, s)), lerp(1, 0.74, smooth(0.02, 0.24, s))]; }

  /** One lock. p: its path. w, h: widest width and thickness (mm). root, belly: how wide it starts and where it is widest. tip: 0 a sharp
   *  point, 1 blunt. ridge: moves the highest line of the lock to one side. fall: hangs past the widest point. roll: turns the ribbon over, degrees at the tip.
   *  tilt: stands the ribbon on its edge, degrees, so its flat side shows from the front.
   *  hem: a line round the head, degrees down at each turn, that the end of a blunt lock is cut to.
   *  split: smaller locks that part from it, [[start, sideways, longer or shorter, width], ...]. dark: 0..1 for inner layers. */
  lock(o) {
    const id = o.id ?? this.id++, m = o.n || (this.hi ? 18 : this.mid ? 9 : 5), M = o.hem ? 0 : this.M, P = o.p.map(([a, t, l], i, A) => { const [x, y] = flat(a, t), e = (i / (A.length - 1)) ** 1.5, d = M * e * 9 * (rnd(id * 2.3 + 0.7) - 0.5), n = Math.hypot(x, y) || 1; return [x + y / n * d, y - x / n * d, l + (M > 0 ? M * e * 12 * rnd(id * 4.9) : M * e * 5 * rnd(id * 4.9))]; }), last = P.length - 1, g = i => P[clamp(i, 0, last)], path = t => { const f = clamp(t) * last, i = Math.min(last - 1, f | 0), k = f - i, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k)); };
    const z = o.z ?? clamp((P[P.length >> 1][2] + P[Math.max(0, last - 1)][2]) * 0.8, 0, 20) + (this.nth++ % 2) * 5 + (o.dark ? 0 : 5); this.strip(path, { ...o, z, id, m });
    (o.split || []).slice(0, o.w > 96 ? 2 : 1).forEach(([t0, side, more, wd], i) => { wd = Math.max(wd * 1.45, Math.min(30, o.w * 0.5)); side *= 1.12; if (!this.hi) return;
      // a smaller lock leaves the big one part of the way down, rides on it, then goes its own way
      const s0 = this.id++, end = 1 + more, q = t => { const u = lerp(t0, end, t), e = clamp(u), a = path(e), b = path(Math.min(1, e + 0.02)), c = path(Math.max(0, e - 0.02)), dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy) || 1, off = side * (0.35 * t + 0.65 * smooth(0.1, 1, t)), over = Math.max(0, u - 1), k = this.scale(polar(a[0], a[1]), [-dy / l, dx / l], o.fall || 0), k2 = last * over / (0.04 * last) ; return [a[0] - dy / l * off / k + dx * k2, a[1] + dx / l * off / k + dy * k2, a[2] + lerp(-o.h * 0.3, 3.2, smooth(0, 0.16, t)) - 2 * smooth(0.6, 1, t)]; };
      this.strip(q, { ...o, z: z + 2.5, id: s0 + 0.37, m: Math.max(4, Math.round(m * 0.8)), w: wd, h: Math.min(o.h * 0.66, wd * 0.26), root: 0.04, belly: 0.4, tip: 0, fine: Math.max(1, o.fine ?? 0.9), taper: 2, split: null, small: 1, roll: 0, tone: (o.tone || 0) + (rnd(s0) - 0.45) * 0.16 });
    });
    return this;
  }
  /** Millimetres for one degree of the map, in a direction. */
  scale([az, th], [dx, dy], fall) { const [x, y] = flat(az, th), e = 1.5, a = polar(x + dx * e, y + dy * e), b = polar(x - dx * e, y - dy * e); return len(sub(this.spot(a[0], a[1], 6, fall), this.spot(b[0], b[1], 6, fall))) / (2 * e) / MM; }
  strip(path, o) {
    const form = o.hug ? (a, t) => this.skin(...(this.grown ? this.grow(a, t) : [a, t])) : this.form, { id, m, w, h, root = 0.6, belly = 0.5, tip = 0, taper = 1.9, ridge = 0.12, fall = 0, roll = 0, tilt = 0 } = o, U = o.small ? (this.mid ? [-1, -0.42, 0.42, 1] : [-1, 0, 1]) : this.hi ? [-1, -0.74, -0.34, 0.1, 0.5, 0.82, 1] : this.mid ? [-1, -0.62, 0, 0.62, 1] : [-1, 0, 1], k = U.length, rows = [], V = this.V, fine = o.fine ?? 0.9, NS = 40, S0 = []; { let was = null; for (let i = 0; i <= NS; i++) { const [x, y, l] = path(i / NS), [a, t] = polar(x, y), p = this.spot(a, t, form(a, t) + l, fall); S0.push(was ? S0[i - 1] + len(sub(p, was)) : 0); was = p; } } const win = clamp(0.42 * w * MM / S0[NS], 0.012, 0.13); /* a wide lock leans into a bend slowly */ const even = s => { const d = s * S0[NS]; let i = 0; while (i < NS - 1 && S0[i + 1] < d) i++; return (i + clamp((d - S0[i]) / (S0[i + 1] - S0[i] || 1))) / NS; };
    const TT = []; const endTh = o.hem ? polar(...path(1).slice(0, 2))[1] : 0;
    for (let i = 0; i <= m; i++) {
      const t = o.hem || this.hi === false ? i / m : 1 - (1 - i / m) ** 1.35, q = even(t), [x, y, l] = path(q), [x1, y1] = path(Math.min(1, q + win)), [x0, y0] = path(Math.max(0, q - win)), dl = Math.hypot(x1 - x0, y1 - y0) || 1, d = [(x1 - x0) / dl, (y1 - y0) / dl], c = polar(x, y), level = fall * 0.88 * smooth(80, 112, c[1]), pr = (() => { const a = lerp(d[1], y / c[1], level), b = lerp(-d[0], -x / c[1], level), n = Math.hypot(a, b) || 1; return [a / n, b / n]; })(),  k1 = this.scale(c, pr, fall);
      // width swells from the root to the belly, then runs out to a clean tip with a slight curve inwards
      const e = clamp((t - belly) / (1 - belly)), W = w / 2 * (t < belly ? lerp(root, 1, smooth(0, belly, t)) : lerp((1 - e ** taper) ** fine * (1 - 0.1 * Math.sin(Math.PI * e)), 1 - 0.5 * e ** 4, tip)), H = h * FLAT * lerp(0.3, 1, smooth(0, 0.3, t)) * (1 - 0.55 * e ** 1.8) * (1 - 0.92 * smooth(0.72, 1, e)) * lerp(0.8, 1.15, V - 0.5), R = (roll * smooth(0.35, 1, t) + tilt * smooth(0.12, 0.42, t)) * DEG, cr = Math.cos(R), sr = Math.sin(R);
      TT.push(t); rows.push(U.map(u => { const q = u - ridge * (1 - u * u), dome = (1 - Math.abs(q) ** 2.3) - 0.24 * Math.abs(u) ** 3, sx = u * W, n = H * dome, a = sx * cr - n * sr, b = sx * sr + n * cr; let [az, th] = polar(x + pr[0] * a / k1, y + pr[1] * a / k1); if (o.hem) th += (o.hem(Math.abs(((az + 900) % 360) - 180), az) + (o.jit || 0) - endTh) * smooth(0.45, 1, t); const e2 = Math.abs(u) ** 3 * (1 - smooth(0.6, 0.95, t)) * (fall ? 1 - smooth(74, 96, th) : 1) * (tilt ? 1 - smooth(0.1, 0.32, t) : 1), up = lerp(l + b, o.hug ? Math.min(l + b, 0.5) : Math.min(l + b, -1.5), o.loose ? 0 : e2); return this.spot(az, th, Math.max(form(az, th) + up, 1.4 + 1.2 * (1 - Math.abs(u))), fall); }));
    }
    this.L.push({ rows, U, o, id, TT, len: rows.reduce((s, r, i) => s + (i ? len(sub(r[k >> 1], rows[i - 1][k >> 1])) : 0), 0) }); if (o.face) this.fr.push(rows);
  }
  /** A curl that leaves the head: a solid, round-sided lock swept along a path in space and run out to a point. p, fall, move and the rest are as for
   *  lock(); w and h are its full width and thickness in mm. */
  curl(o) {
    const id = o.id ?? this.id++, K = this.hi ? 8 : 6, m = o.n || (this.hi ? 13 : this.mid ? 8 : 5), fall = o.fall ?? 1, form = o.hug ? (a, t) => this.skin(...(this.grown ? this.grow(a, t) : [a, t])) : this.form, flick = 1 + 0.6 * (this.K.curl || 0), P = o.p.map(([a, t, l]) => [...flat(a, t), l > 10 && !o.hug ? 10 + (l - 10) * flick : l]), last = P.length - 1, g = i => P[clamp(i, 0, last)], C = [];
    for (let i = 0; i <= m; i++) { const f = i / m * last, j = Math.min(last - 1, f | 0), k = f - j, a = g(j - 1), b = g(j), c = g(j + 1), d = g(j + 2), [x, y, l] = [0, 1, 2].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * k + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k * k * k)), [az, th] = polar(x, y); C.push(this.spot(az, th, Math.max(1.5, form(az, th) + l), fall)); }
    const rows = [], NR = []; let N = null; for (let i = 0; i <= m; i++) {
      const t = i / m, p = C[i], T = nrm(sub(C[Math.min(m, i + 1)], C[Math.max(0, i - 1)])), out = nrm([p[0], p[1] * 0.3, p[2]]); N = N || out; { const d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = nrm([N[0] - T[0] * d, N[1] - T[1] * d, N[2] - T[2] * d]); }
      const S = crs(T, N), bl = o.belly ?? 0, R = (t < 0.22 ? lerp(o.root ?? 0.7, 1, smooth(0, 0.22, t)) : 1) * (1 - clamp((t - bl) / (1 - bl)) ** (o.taper ?? 1.7)) ** 0.85, W = o.w * 0.5 * MM * R * this.V ** 0.5, H = o.h * 0.5 * MM * R; rows.push([]); NR.push([]);
      for (let j = 0; j <= K; j++) { const a = (j / K - 0.25) * TAU, c = Math.cos(a), q = Math.sin(a); rows[i].push([0, 1, 2].map(n => p[n] + S[n] * c * W + N[n] * q * H)); NR[i].push(nrm([0, 1, 2].map(n => S[n] * c * o.h + N[n] * q * o.w + T[n] * 0.12 * o.h))); }
    }
    this.L.push({ rows, NR, U: Array.from({ length: K + 1 }, (_, j) => j / K * 2 - 1), o: { small: 1, z: 6, plain: (o.w || 0) > 30, ...o, fall }, id, len: 0.2 }); return this;
  }
  /** The form itself, as a surface from the crown down to a hairline: line(az) in degrees. It lies just under the locks and closes every gap. */
  cap({ line, tone = -0.1, under = 2.5 }) {
    const nu = this.hi ? 72 : this.mid ? 40 : 24, nv = this.hi ? 13 : 8, rows = []; this.line = line; this.bar.hairline = line; this.fixed = 1;
    for (let j = 0; j <= nv; j++) rows.push(Array.from({ length: nu + 1 }, (_, i) => { const az = i / nu * 360 - 180, L = line(Math.abs(az), az), t = j / nv, th = Math.max(0.01, L * (t < 0.9 ? t * 1.02 : lerp(0.918, 1, (t - 0.9) * 10))); return this.spot(az, th, j === nv ? -3 : Math.max(1, (this.form(az, th) - under) * Math.sqrt(Math.max(0, 1 - (th / L) ** 9)))); }));
    this.L.push({ rows, U: Array.from({ length: nu + 1 }, (_, i) => i / nu * 2 - 1), o: { tone, cap: 1, w: 900 }, id: 90.5, len: 0.45, wrap: 1 }); this.fixed = 0; return this;
  }
  /** Short fine hairs along a stretch of hairline, so the edge is made of roots and never a cut line. dir: which way they lie, degrees sideways. */
  wisps({ from, to, n, long = 7, w = 17, dir = 0, dark = 0 }) { const line = this.line; for (let i = 0; i < n; i++) { const r = rnd(i * 3.7 + from), r2 = rnd(i * 5.9 + to), a = lerp(from, to, (i + 0.2 + 0.6 * r) / n), L = line(Math.abs(a), a), t = L + long * (0.55 + 0.75 * r2), d = typeof dir === 'function' ? dir(a) : dir; this.lock({ p: [[a - d * 0.7, L - 12, -3], [a - d * 0.2, L - 3, -1], [a + d * 0.5, lerp(L, t, 0.55), -1], [a + d * (0.9 + 0.5 * r), t, -1]], w: w * (0.7 + 0.6 * r), h: 3.5, root: 0.8, belly: 0.2, dark, sheen: 0, n: this.hi ? 6 : 4, small: 1, move: 0 }); } return this; }
  /** The parting: a thin line of scalp where the roots meet. */
  part(pts, w = 4.5) { const rows = [], n = this.hi ? 12 : 6, P = pts.map(([a, t]) => flat(a, t)), at = t => { const f = t * (P.length - 1), i = Math.min(P.length - 2, f | 0); return [lerp(P[i][0], P[i + 1][0], f - i), lerp(P[i][1], P[i + 1][1], f - i)]; }; for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = at(t), [x1, y1] = at(Math.min(1, t + 0.05)), [x0, y0] = at(Math.max(0, t - 0.05)), l = Math.hypot(x1 - x0, y1 - y0) || 1, wd = w / 5 * Math.min(1, (1 - t) * 4 + 0.15); rows.push([-1, 0, 1].map(u => { const [a, th] = polar(x + (y1 - y0) / l * u * wd, y - (x1 - x0) / l * u * wd); return this.spot(a, th, this.form(a, th) - 1 - Math.abs(u) * 0.6); })); } this.L.push({ rows, U: [-1, 0, 1], o: { scalp: 1, w: 8 }, id: 91.5, len: 0.2 }); return this; }

  /** Painted light: soft-edged blocks laid on a lock at one height all round the head. o.glint: [[from, to, strength, tilt mm], ...] across the lock
   *  from -1 to 1. this.band: [top, bottom] in metres above the middle of the head. */
  shine(rows, NN, AO, U, o, c, id) {
    const { g, bar } = this, m = rows.length - 1, k = U.length, B4 = (X, t, u) => { const f = clamp(t) * m, i = Math.min(m - 1, f | 0), a = f - i; let j = 0; while (j < k - 2 && u > U[j + 1]) j++; const b = clamp((u - U[j]) / (U[j + 1] - U[j])), q = X[i][j], r = X[i][j + 1], v = X[i + 1][j], w = X[i + 1][j + 1]; return typeof q === 'number' ? lerp(lerp(q, r, b), lerp(v, w, b), a) : [0, 1, 2].map(n => lerp(lerp(q[n], r[n], b), lerp(v[n], w[n], b), a)); }, lit = c.map(v => v * 1.6 + 0.0125), CX = [0, 0.16, 0.5, 0.84, 1], RX = [0, 0.32, 0.55, 0.78, 1];
    for (const [u0, u1, s, tilt = 0] of o.glint) {
      const meet = (u, y) => { let was = B4(rows, 0, u)[1]; for (let q = 1; q <= 72; q++) { const now = B4(rows, q / 72, u)[1]; if (was >= y && now < y) return (q - 1 + (was - y) / (was - now)) / 72; was = now; } return -1; }, span = CX.map(x => { const u = lerp(u0, u1, x), dy = tilt * MM * (x - 0.5); return o.along ? [u, o.along[0] + tilt * 0.01 * (x - 0.5), o.along[1] + tilt * 0.01 * (x - 0.5)] : [u, meet(u, this.band[0] + dy), meet(u, this.band[1] + dy)]; }); if (span.some(q => q[1] < 0 || q[2] < 0)) continue; const b0 = g.b.pos.length / 3;
      RX.forEach((y, i) => span.forEach(([u, a, b], j) => { const t = lerp(a, b, y), p = B4(rows, t, u), n = nrm(B4(NN, t, u)), on = s * [0, 1, 1, 1, 0][j] * [0, 0.9, 1, 0.8, 0][i]; g.vert([p[0] + n[0] * 0.0011, p[1] + n[1] * 0.0011, p[2] + n[2] * 0.0011], n, mix(c, lit, on), o.sheen ?? 1, B4(AO, t, u), bar.sway(Math.atan2(p[0], p[2]) / DEG, (o.move ?? 1) * smooth(0.3, 1, t) * 0.16)); (g.b.flow ??= []).push(u, t, Math.max(0, Math.round(o.z || 0)) + 0.5, Math.max(0.35, o.w / 62)); }));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = b0 + i * 5 + j, d = a + 5; g.b.idx.push(a, d, a + 1, a + 1, d, d + 1); }
    }
  }
  /** Work out how deep every point lies under the outside of the hair, colour it, and write the triangles. */
  finish() {
    { const { only, skip } = this.bar; this.bar.shape = this.form; if (only || skip) { this.L = this.L.filter(l => { const z = zone(l); return only ? only.has(z) && (z !== 'front' || l.o.sec === 'fringe') : !skip.has(z); }); this.fr = this.L.filter(l => l.o.face && l.TT).map(l => l.rows); } }
    const { h, base, bar, HD } = this, B = bar.B, NA = 72, NY = 56, y0 = -1.0, y1 = 0.42, E = new Float32Array(NA * NY), cell = p => { const a = Math.atan2(p[0], p[2]) / TAU + 0.5; return [a * NA, clamp((p[1] - y0) / (y1 - y0) * NY, 0, NY - 1.01)]; };
    // the outside: the farthest hair in every direction, splatted a little wide so there are no holes
    const reach = p => Math.hypot(p[0], p[2], Math.max(0, p[1]) * 0.9); for (const { rows, o } of this.L) if (!o.scalp) for (const r of rows) for (const p of r) { const [a, y] = cell(p), d = reach(p); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = clamp((y | 0) + j, 0, NY - 1) * NA + ((a | 0) + i + NA) % NA; if (d > E[k]) E[k] = d; } }
    const deep = p => { const [a, y] = cell(p), i = a | 0, j = y | 0, u = a - i, v = y - j, at = (q, r) => E[clamp(r, 0, NY - 1) * NA + ((q % NA) + NA) % NA], q = Math.round(a), up = at(q, j - 1), mid = at(q, j), dn = at(q, j + 1), ok = up && mid && dn, slope = ok ? Math.min(0.045, Math.abs(dn - up) * 0.9) : 0; return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v) - reach(p) - slope; };
    const rc = rgb(h.roots.c), tc = rgb(h.tips.c), hc = rgb(h.high.c), sc = rgb(h.streak.c), skin = rgb(this.look.skin), bare = -1 - skin.reduce((a, v) => a * 256 + Math.round(Math.sqrt(clamp(v)) * 255), 0), hf = rgb(h.half?.c || h.color), mid = r => [0, 1, 2].map(q => r.reduce((a, v, i) => a + (i < r.length - 1 ? v[q] : 0), 0) / (r.length - 1)), { g } = this, I = () => g.b.idx;
    for (const { rows, U, o, id, wrap, NR, F, TT } of this.L) {
      const k = U.length, m = rows.length - 1, b0 = g.b.pos.length / 3, r1 = rnd(id * 3.1), r2 = rnd(id * 7.7 + 1), tone = 1 + (o.tone || 0) + (o.cap || o.scalp ? 0 : (r1 - 0.5) * 0.14), lit = !o.cap && !o.scalp && r2 < h.high.a * 0.8, stk = !o.cap && !o.scalp && h.streak.a > 0 && rnd(id * 5.3 + 2) < h.streak.a * 0.6;
      const at = (i, j) => rows[clamp(i, 0, m)][wrap ? ((j % (k - 1)) + k - 1) % (k - 1) : clamp(j, 0, k - 1)];
      // one flat tone for a whole lock, by how deep its lower half lies: inner layers read as shade, the outside stays clean
      const own = (() => { if (o.cap || o.scalp || o.ao) return 1; let v = 0, c = 0; for (let i = Math.ceil(m * 0.42); i <= m; i++) for (let j = 0; j < k; j++) { const d = Math.max(0, deep(rows[i][j])); v += clamp(1 - 0.62 * smooth(0.006, 0.04, d) - 0.2 * smooth(0.04, 0.13, d)); c++; } return v / c; })();
      // a second colour on one side: a whole lock goes with the side it hangs on, so the line between them follows the hair
      const over = h.half?.a > 0.005 ? lerp(-1.02, 1.02, h.half.a) : null, side = p => p[0] / (Math.hypot(p[0], p[2]) || 1e-6), twin = over !== null && !wrap && !o.scalp ? side(rows[Math.round(m * 0.62)][k >> 1]) < over : null, hue = p => (over === null || !(twin ?? side(p) < over) ? base : hf);
      const NN = [], AO = [], last = []; let CC;
      for (let i = 0; i <= m; i++) for (let j = 0; j < k; j++) {
        const p = rows[i][j], t = TT ? TT[i] : i / m; let n = NR ? NR[i][j] : crs(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))); if (len(n) < 1e-9) n = i ? crs(sub(at(i, j), at(i - 1, j)), sub(at(i - 1, j + 1), at(i - 1, j - 1))) : p; n = nrm(n); const core = o.out && o.out[Math.round(i / m * (o.out.length - 1))], out = core ? nrm(sub(p, core)) : o.round ? NR?.[i][j] || nrm(sub(p, mid(rows[i]))) : nrm([p[0], Math.max(0, p[1]), p[2]]); if (!NR && n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map(v => -v); if (!o.cap && !o.scalp && !NR && !o.round) { if (i === m && !(o.tip > 0.2)) n = last[j]; last[j] = n; }
        // the whole head of hair is lit as one big form; a lock only leans its own way a little
        if (!o.cap && !o.scalp && !o.round && !o.out && !o.solid) { const y = p[1] + 0.03, q = nrm([p[0], y > 0 ? y * 1.05 : y * 0.16, p[2]]), k = o.soft ?? 0.8; n = nrm([lerp(n[0], q[0], k), lerp(n[1], q[1], k), lerp(n[2], q[2], k)]); }
        const dp = Math.max(0, deep(p)), ao = o.ao ? o.ao : o.scalp ? 0.8 : o.cap ? clamp(1 - 0.62 * smooth(0.004, 0.034, dp) - 0.2 * smooth(0.03, 0.12, dp)) : own; let c = hue(p);
        if (o.scalp) c = mix(skin, base, 0.7); else { if (lit) c = mix(c, hc, (o.small ? 0.36 : 0.5) * smooth(0.02, 0.3, t)); if (stk) c = sc; if (h.roots.a > 0) c = mix(c, rc, h.roots.a ** 0.5 * smooth(0.12 + 0.55 * h.roots.a, 0.02, t)); if (h.tips.a > 0) c = mix(c, tc, h.tips.a ** 0.4 * smooth(0.95 - 0.75 * h.tips.a, 1.0 - 0.3 * h.tips.a, t)); }
        const [az, th] = [Math.atan2(p[0], p[2]) / DEG, Math.acos(clamp(p[1] / (len(p) || 1), -1, 1)) / DEG], free = o.cap || o.scalp ? 0 : (o.move ?? 1) * (NR ? 0.8 + 0.2 * t : smooth(0.3, 1, t)) * (o.fall ? smooth(0.02, -0.5, p[1]) * 0.75 + 0.1 : 0.16);
        if (o.glint) { (NN[i] ??= [])[j] = n; (AO[i] ??= [])[j] = ao; CC = c.map(v => v * tone); }
        g.vert(p, n, c.map(v => v * tone), o.fuzz ? bare : o.cap || o.scalp ? 0 : (o.sheen ?? 1) * (1 - (o.dark || 0)), ao * (1 - 0.45 * (o.dark || 0)), o.wt ? o.wt(t) : bar.sway(az, free)); (g.b.flow ??= []).push(...(F ? F[i][j] : [U[j], t, Math.max(0, Math.round(o.z || 0)) + 0.03 + 0.94 * (id % 1 === 0 ? rnd(id + 0.5) : rnd(id * 1.7)), o.cap ? 11 : o.scalp ? 0 : o.plain ? 9.2 : Math.min(8.9, Math.max(0.35, o.w / 62))])); void th; void HD; void B;
      }
      for (let i = 0; i < m; i++) for (let j = 0; j < k - 1; j++) { const a = b0 + i * k + j, d = a + k; I().push(a, d, a + 1, a + 1, d, d + 1); }
      if (o.glint && (this.band || o.along)) this.shine(rows, NN, AO, U, o, CC, id);
    }
    this.bar.fringe = this.fr; return this;
  }
}
