// More ways to lay hair on the same map as the locks: clipped hair that fades into skin, ropes and plaits, ringlets, tied tails, coils.
// finish() in locks.js shades them all together, so every style shares one look.
import { lerp, clamp, smooth, rgb, TAU } from './geo.js';
import { Sculptor } from './locks.js';

const DEG = Math.PI / 180, MM = 0.001, P = Sculptor.prototype, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const flat = (az, th) => [th * Math.sin(az * DEG), th * Math.cos(az * DEG)], polar = (x, y) => [Math.atan2(x, y) / DEG, Math.hypot(x, y)];
export const rnd = n => { const s = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return s - Math.floor(s); };
/** A point part of the way along a smooth curve through points of any size. */
const bend = (Q, t) => { const n = Q.length - 1, f = clamp(t) * n, i = Math.min(n - 1, f | 0), k = f - i, g = j => Q[clamp(j, 0, n)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k)); };
/** The same curve cut into m equal steps. */
const even = (Q, m) => { const N = 64, S = [0], A = [bend(Q, 0)]; for (let i = 1; i <= N; i++) { A.push(bend(Q, i / N)); S.push(S[i - 1] + len(sub(A[i], A[i - 1]))); } return { size: S[N], P: Array.from({ length: m + 1 }, (_, k) => { const d = k / m * S[N]; let i = 0; while (i < N - 1 && S[i + 1] < d) i++; const u = clamp((d - S[i]) / (S[i + 1] - S[i] || 1)); return A[i].map((v, j) => lerp(v, A[i + 1][j], u)); }) }; };
/** Direction, outward side and sideways at each point of a curve, carried along without twisting. */
const frames = C => { let N = null; return C.map((p, i) => { const T = nrm(sub(C[Math.min(C.length - 1, i + 1)], C[Math.max(0, i - 1)])), out = nrm([p[0], p[1] * 0.3, p[2]]); N = N || out; const d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = nrm([N[0] - T[0] * d, N[1] - T[1] * d, N[2] - T[2] * d]); return [T, N, crs(T, N)]; }); };

/** Steps for a lock: n up close, fewer from afar. */
P.rows = function (n) { return this.hi ? n : Math.max(3, Math.round(n * (this.mid ? 0.56 : 0.36))); };

/** Clipped hair: a thin coat of short hairs lying the way they grow. den(turn, down): how much hair, from 0 bare skin to 1 full. vol: its height in mm. */
P.fuzz = function ({ line, vol = () => 3, den, tone = 0, roots }) {
  const nu = this.hi ? 84 : this.mid ? 44 : 26, nv = this.hi ? 22 : this.mid ? 13 : 8, rows = [], F = []; this.line = line; this.bar.hairline = line; this.bar.clip = roots; this.fixed = 1;
  for (let j = 0; j <= nv; j++) { rows.push([]); F.push([]); for (let i = 0; i <= nu; i++) { const az = i / nu * 360 - 180, t = j / nv, th = Math.max(0.01, line(Math.abs(az), az) * t); rows[j].push(this.spot(az, th, j === nv ? -1.5 : (this.hi ? 0 : this.mid ? 1.6 : 4) * (1 - t ** 6) + Math.max(0.7, vol(az, th) * Math.sqrt(Math.max(0, 1 - t ** 16))))); F[j].push([az, th * DEG * 190, 0, 20 + clamp(den(az, th))]); } }
  this.L.push({ rows, F, U: Array.from({ length: nu + 1 }, (_, i) => i / nu * 2 - 1), o: { tone, cap: 1, fuzz: 1, w: 900 }, id: 92.5, len: 0.45, wrap: 1 }); this.fixed = 0; return this;
};

/** The points of a path in head space: either on the hair map or, with xyz, free in space (mm). */
P.trail = function (o) { if (o.xyz) return o.xyz.map(p => p.map(v => v * MM)); const fall = o.fall ?? 1, Q = o.p.map(([a, t, l]) => [...flat(a, t), l]), n = (Q.length - 1) * 5; return Array.from({ length: n + 1 }, (_, i) => { const [x, y, l] = bend(Q, i / n), [a, t] = polar(x, y), base = o.hug ? this.skin(a, t) : this.form(a, t); return this.spot(a, t, Math.max(1.5, base + l), fall); }); };

/** A round rope of hair: a loc, wound along its length and a little uneven, or (plait) three strands crossing. r: half its width, mm. pitch: length of one turn. */
P.rope = function (o) {
  const id = o.id ?? this.id++, plait = !!o.plait, Q = this.trail(o), full = even(Q, 8).size, r = o.r * MM, pitch = (o.pitch ?? (plait ? o.r * 1.9 : o.r * 3.4)) * MM, turns = full / pitch, K = plait ? (this.hi ? 8 : 4) : this.hi ? 8 : this.mid ? 6 : 4, m = o.n ? this.rows(o.n) : plait ? (this.hi ? clamp(Math.round(turns * 2), 12, 44) : this.rows(16)) : this.rows(16), C = even(Q, m).P, A = frames(C), rows = [], NR = [], F = [], wild = rnd(id * 1.7); this.last = [C, A];
  for (let i = 0; i <= m; i++) {
    const t = i / m, [T, N, S] = A[i], v = t * turns, end = plait ? (t > 0.93 ? lerp(1, 0.42, (t - 0.93) / 0.07) : 1) : Math.sqrt(Math.max(0.05, 1 - smooth(0.93, 1, t) ** 3 * 0.95)), lump = plait ? 1 : 1 + 0.07 * Math.sin(v * 3.1 + wild * 9) + 0.05 * Math.sin(v * 7.3 + wild * 5), R = r * lerp(o.root ?? 0.8, 1, smooth(0, 0.12, t)) * lerp(1, o.tip ?? 0.86, t) * end * lump; rows.push([]); NR.push([]); F.push([]);
    for (let j = 0; j <= K; j++) {
      const x = j / K * 2 - 1, a = x * Math.PI, c = Math.cos(a), q = Math.sin(a); let k = 1; if (plait && this.hi) { const b = Math.abs(x), xx = b < 0.5 ? x * 2 : (1 - b) * 2 * Math.sign(x), p = v + (xx > 0 ? 0.5 : 0) - Math.abs(xx) * 0.62, f = p - Math.floor(p); k = Math.abs(xx) < 0.01 ? 0.8 : lerp(0.72, 1.08, Math.sin(Math.PI * f) ** 0.7); }
      const wd = plait ? 1.12 : 1, hd = plait ? 0.78 : 0.94; rows[i].push([0, 1, 2].map(n => C[i][n] + (S[n] * q * wd + N[n] * c * hd) * R * k)); NR[i].push(nrm([0, 1, 2].map(n => S[n] * q * hd + N[n] * c * wd + T[n] * (t > 0.92 ? 0.5 : 0)))); F[i].push([x, v, rnd(id + 0.5), (plait ? 40 : 30) + Math.min(0.999, t)]);
    }
  }
  this.L.push({ rows, NR: plait && this.hi ? null : NR, F, U: Array.from({ length: K + 1 }, (_, j) => j / K * 2 - 1), o: { small: 1, ...o, fall: o.fall ?? 1, round: 1 }, id, len: full, wrap: 1 }); return this;
};

/** A ringlet: a ribbon wound round a path like a corkscrew. r: half its width, mm. pitch: length of one turn. w: width of the ribbon. */
P.ringlet = function (o) {
  const id = o.id ?? this.id++, Q = this.trail(o), full = even(Q, 8).size, pitch = (o.pitch ?? 34) * MM / (1 + 0.55 * (this.K.curl || 0)), turns = full / pitch, m = this.hi ? clamp(Math.round(turns * 9), 10, 64) : this.rows(Math.min(40, Math.round(turns * 9))), C = even(Q, m).P, A = frames(C), dir = o.dir ?? 1, ph = (o.phase ?? rnd(id * 3.3)) * TAU, U = this.hi ? [-1, -0.5, 0.1, 0.62, 1] : [-1, 0, 1], rows = [], r = o.r * MM, w = (o.w ?? o.r * 1.7) * 0.5 * MM;
  for (let i = 0; i <= m; i++) { const t = i / m, [T, N, S] = A[i], a = ph + dir * t * turns * TAU, c = Math.cos(a), q = Math.sin(a), k = lerp(o.root ?? 0.55, 1, smooth(0, 0.2, t)) * (1 - 0.35 * smooth(0.55, 1, t)), W = w * lerp(0.5, 1, smooth(0, 0.14, t)) * (1 - 0.94 * smooth(0.84, 1, t) ** 1.8), R = r * k; rows.push(U.map(u => { const b = 1 - 0.34 * u * u; return [0, 1, 2].map(n => C[i][n] + (N[n] * c + S[n] * q) * R * b + T[n] * u * W); })); }
  this.L.push({ rows, U, o: { small: 1, move: 1, ...o, fall: o.fall ?? 1, roll: 1, out: C }, id, len: full }); return this;
};

/** A tied tail: locks laid side by side round a curve in space. xyz: the curve, mm. r and shape(place): how thick it is.
 *  locks: [turn round the curve, from, to, width mm, out at the end mm, bend at the end degrees, options]. */
P.tail = function ({ xyz, r, shape, locks, squash = 0.84, wt, n = 26, h = 9, ...rest }) {
  const M = 60, { P: C, size: total } = even(xyz.map(p => p.map(v => v * MM)), M), A = frames(C), at = (X, s) => { const f = clamp(s) * M, i = Math.min(M - 1, f | 0), k = f - i; return X[i].map((v, q) => lerp(v, X[i + 1][q], k)); }, ax = (s, w) => { const f = clamp(s) * M, i = Math.min(M - 1, f | 0), k = f - i; return A[i][w].map((v, q) => lerp(v, A[i + 1][w][q], k)); }, U = this.hi ? [-1, -0.74, -0.34, 0.1, 0.5, 0.82, 1] : this.mid ? [-1, -0.6, 0, 0.6, 1] : [-1, 0, 1];
  for (const [turn, t0, t1, wd, out = 0, hook = 0, x = {}] of locks) {
    const o = { ...rest, ...x }, id = this.id++, m = this.rows(o.n ?? n), belly = o.belly ?? 0.5, rows = [];
    for (let i = 0; i <= m; i++) { const t = i / m, s = lerp(t0, t1, t), c = at(C, Math.min(1, s)), over = Math.max(0, s - 1) * total, N = ax(s, 1), S = ax(s, 2), T = ax(s, 0), e = clamp((t - belly) / (1 - belly)), W = wd / 2 * (t < belly ? lerp(o.root ?? 0.5, 1, smooth(0, belly, t)) : (1 - e ** (o.taper ?? 2.2)) ** 0.9), R = r * shape(Math.min(1, s)) * (o.deep ?? 1), bx = (turn + hook * smooth(0.45, 1, t) ** 1.4) * DEG; rows.push(U.map(u => { const q = u - 0.12 * (1 - u * u), H = (o.h ?? h) * lerp(0.3, 1, smooth(0, 0.2, t)) * (1 - 0.6 * e ** 1.6) * ((1 - Math.abs(q) ** 2.3) - 0.24 * Math.abs(u) ** 3), a = bx + u * W / Math.max(R, 14), k = R + H + out * smooth(0.5, 1, t) ** 1.6; return [0, 1, 2].map(j => c[j] + ((N[j] * Math.cos(a)) * squash + S[j] * Math.sin(a)) * k * MM + T[j] * over); })); }
    this.L.push({ rows, U, o: { w: wd, h, fall: 1, ...o, out: C, wt: wt && (t => wt(lerp(t0, Math.min(1, t1), t))) }, id, len: 0.4 });
  }
  return this;
};

/** One fat curl lying on the form like a comma: down, round to one side and up to its point. size: mm. spin: turns the whole comma, degrees. dir: 1 or -1. */
P.comma = function (az, th, size, { dir = 1, spin = 0, w, h, lift = 0, open = 1, fall = 0, ...o } = {}) {
  const k = 1 + 0.25 * (this.K.curl || 0), c = Math.cos(spin * DEG), q = Math.sin(spin * DEG), [x0, y0] = flat(az, th), n = Math.hypot(x0, y0) || 1, ry = [x0 / n, y0 / n], rx = [ry[1], -ry[0]], per = 1 / Math.max(1.6, (this.scale([az, th], [1, 0], fall) + this.scale([az, th], [0, 1], fall)) / 2), S = size * per;
  const PT = [[0, -0.12, -7], [0.04, 0.2, 3], [0.14, 0.5, 6], [0.36, 0.78, 6.5], [0.66, 0.84 * k, 6], [0.88 * open, 0.62, 5.5], [0.86 * open, 0.36 + 0.2 * (1 - open), 5]].map(([x, y, l]) => { const X = x * dir * c - y * q, Y = x * dir * q + y * c; const [a, t] = polar(x0 + (rx[0] * X + ry[0] * Y) * S, y0 + (rx[1] * X + ry[1] * Y) * S); return [a, t, l + lift]; });
  return this.lock({ p: PT, w: w ?? size * 0.46, h: h ?? 9, belly: 0.42, root: 0.5, taper: 1.7, fall, small: 1, n: this.rows(12), sheen: 0.7, ...o });
};

/** A leaf of hair that leaves the head: a flat blade swept through space with its broad side to the front, so it draws the outline the way a pen would.
 *  p: path on the map. w: widest width, mm. belly: where. face: turns the blade away from the front, degrees. */
P.leaf = function (o) {
  const id = o.id ?? this.id++, Q = this.trail({ ...o, fall: o.fall ?? 0 }), m = this.rows(o.n ?? 16), { P: C, size: full } = even(Q, m), A = frames(C), U = this.hi ? [-1, -0.6, 0, 0.6, 1] : [-1, 0, 1], rows = [], belly = o.belly ?? 0.42, taper = o.taper ?? 1.5, az = o.p[0][0], v = (az + (o.face ?? 0)) * DEG; let F = [Math.cos(v), 0, -Math.sin(v)]; if (F[2] < 0 || (Math.abs(F[2]) < 0.05 && F[0] < 0)) F = F.map(x => -x);
  for (let i = 0; i <= m; i++) { const t = i / m, T = A[i][0], W = nrm(crs(T, F)), e = clamp((t - belly) / (1 - belly)), hw = o.w / 2 * MM * (t < belly ? lerp(o.root ?? 0.5, 1, smooth(0, belly, t)) : (1 - e ** taper) ** 0.9), H = (o.h ?? 8) * MM * (1 - e ** 2); rows.push(U.map(u => [0, 1, 2].map(j => C[i][j] + W[j] * u * hw + F[j] * H * (1 - u * u)))); }
  const z = o.z ?? 9 + (this.nth++ % 2) * 5; this.L.push({ rows, U, o: { sec: 'ends', small: 1, ...o, z, fall: o.fall ?? 0 }, id, len: full });
  for (const [t0, side, len, wd] of o.split || []) { const j0 = Math.round(t0 * m), c = C.slice(j0).map((q, i, L) => { const k = i / (L.length - 1), W = nrm(crs(A[j0 + i][0], F)), T = A[j0 + i][0]; return [0, 1, 2].map(j => q[j] + W[j] * side * MM * (0.3 + 0.7 * k) + T[j] * len * full * k * k + F[j] * 0.004); }), n = c.length - 1; if (n < 2) continue; this.L.push({ rows: c.map((q, i) => { const k = i / n, W = nrm(crs(nrm(sub(c[Math.min(n, i + 1)], c[Math.max(0, i - 1)])), F)), hw = wd / 2 * MM * (k < 0.35 ? lerp(0.25, 1, smooth(0, 0.35, k)) : (1 - ((k - 0.35) / 0.65) ** 1.5) ** 0.9); return [-1, 0, 1].map(u => [0, 1, 2].map(j => q[j] + W[j] * u * hw)); }), U: [-1, 0, 1], o: { sec: 'ends', small: 1, ...o, w: wd, z: z + 3, split: null, fall: o.fall ?? 0 }, id: this.id++ + 0.37, len: 0.1 }); }
  return this;
};

/** One round, soft curl of a cloud: a cushion on the form with a drawn edge. R: its radius, h: how far it swells out, mm. */
P.puff = function (az, th, R, { h = R * 0.62, lift = 0, fall = 1, z = 6, sheen = 0.3, tone = 0, stretch = 1, spin = 0 } = {}) {
  const id = this.id++, K = this.hi ? 13 : 8, m = this.hi ? 5 : 3, [x0, y0] = flat(az, th), n = Math.hypot(x0, y0) || 1, ry = [x0 / n, y0 / n], rx = [ry[1], -ry[0]], kx = 1 / Math.max(1.2, this.scale([az, th], rx, fall)), ky = 1 / Math.max(1.2, this.scale([az, th], ry, fall)), rows = [], F = [], c = Math.cos(spin * DEG), q = Math.sin(spin * DEG);
  for (let i = 0; i <= m; i++) { const r = Math.sin(i / m * Math.PI / 2), up = h * Math.sqrt(Math.max(0, 1 - r * r)); rows.push([]); F.push([]); for (let j = 0; j <= K; j++) { const a = j / K * TAU, u = Math.cos(a) * r * R, v = Math.sin(a) * r * R * stretch, X = (u * c - v * q) * kx, Y = (u * q + v * c) * ky, [t, d] = polar(x0 + rx[0] * X + ry[0] * Y, y0 + rx[1] * X + ry[1] * Y); rows[i].push(this.spot(t, d, Math.max(2, this.form(t, d) + lift + up - 3 * r), fall)); F[i].push([r, 0.78, z + 0.03 + 0.94 * rnd(id * 1.7), R * 2 / 62]); } }
  this.L.push({ rows, F, U: Array.from({ length: K + 1 }, (_, j) => j / K), o: { small: 1, w: R * 2, z, fall, sheen, tone, soft: 0.62 }, id, len: 0.1, wrap: 1 }); return this;
};
/** A cloud: puffs from the lower edge up to the crown, each row lying on the one below, none the same size. low(turn): the lower edge. */
P.cloud = function ({ low, top = 8, R = 62, round = 372, seed = 1, h = 0.62, skip, ...o }) {
  const step = R * 1.28 / round / DEG, rows = [], K = this.hi ? 1 : this.mid ? 1.15 : 1.5; R *= K; let deep = 0; for (let a = -180; a < 180; a += 10) deep = Math.max(deep, low(Math.abs(a), a)); for (let t = deep; t > top; t -= t > 88 ? R * 1.28 / 5 : step * K) rows.push(t);
  rows.forEach((t, r) => { const ring = Math.sin(Math.min(t, 90) * DEG) * (t > 100 ? 1 - 0.15 * smooth(100, 150, t) : 1), n = Math.max(4, Math.round(TAU * round * ring / (R * 1.42))); for (let i = 0; i < n; i++) { const q = seed * 27.1 + r * 11.9 + i * 4.3, a = ((i + 0.5 * (r % 2) + (rnd(q) - 0.5) * 0.45) / n) * 360 - 180, L = low(Math.abs(a), a), y = t + (rnd(q + 1) - 0.5) * step * 0.5; if (y > L || skip?.(a, y)) continue; const S = R * lerp(0.84, 1.18, rnd(q + 2)); this.puff(a, y, S, { h: S * h * lerp(0.85, 1.15, rnd(q + 3)), stretch: lerp(0.95, 1.2, rnd(q + 4)), spin: (rnd(q + 5) - 0.5) * 40, z: 3 + Math.min(18, r * 2) + (i % 2) * 4, ...o }); } }); return this;
};

/** A round head of tight coils: one form with a soft, uneven surface that curves down to the hairline. size: of one coil. round(turn): how much of the way down is curve. */
P.coils = function ({ line, size = 1, bumps, round = () => 0.45 }) {
  const nu = this.hi ? 104 : this.mid ? 52 : 30, nv = this.hi ? 36 : this.mid ? 20 : 11, rows = [], F = []; this.line = line; this.bar.hairline = line; this.fixed = 1;
  for (let j = 0; j <= nv; j++) { rows.push([]); F.push([]); for (let i = 0; i <= nu; i++) { const az = i / nu * 360 - 180, L = line(Math.abs(az), az), k = round(Math.abs(az)), t0 = j / nv, t = t0 < 0.6 ? t0 * 1.1 : lerp(0.66, 1, Math.sin((t0 - 0.6) / 0.4 * Math.PI / 2)), th = Math.max(0.01, L * t), e = clamp((t - 1 + k) / k), full = (this.form(az, th) + bumps(az, th) * (1 - e * 0.6)) * Math.sqrt(Math.max(0, 1 - e * e)); rows[j].push(this.spot(az, th, j === nv ? -3 : Math.max(0.5, full))); F[j].push([az, th * DEG * 260 + 60 * e * e, size, 50 + t * 0.99]); } }
  this.L.push({ rows, F, U: Array.from({ length: nu + 1 }, (_, i) => i / nu * 2 - 1), o: { cap: 1, coil: 1, w: 900, tone: 0.02 }, id: 93.5, len: 0.5, wrap: 1 }); this.fixed = 0; return this;
};
/** Cover a form with curls, from its lower edge up to the crown, each row lying on the one below. low(turn): the lower edge. size: of a curl in mm; round: the form's radius in mm. */
P.curls = function ({ low, top = 6, size, round = 270, seed = 1, h = 12, w = 0.52, lift = 0, spin = 30, pack = 0.66, big = 0.2, o = {} }) {
  const step = size * pack / round / DEG, rows = []; let deep = 0; for (let a = -180; a < 180; a += 10) deep = Math.max(deep, low(Math.abs(a), a)); for (let t = deep; t > top; t -= step) rows.push(t); const thin = this.hi ? 1 : this.mid ? 0.72 : 0.5, S = size / Math.sqrt(thin);
  rows.forEach((t, r) => { if (!this.hi && r % 5 > 4 * thin) return; const ring = Math.sin(Math.min(t, 92) * DEG), n = Math.max(3, Math.round(TAU * round * ring / (size * pack * 1.12) * Math.sqrt(thin))); for (let i = 0; i < n; i++) { const q = seed * 31.7 + r * 13.3 + i * 5.17, a = ((i + 0.5 * (r % 2) + (rnd(q) - 0.5) * 0.7) / n) * 360 - 180, th = t + (rnd(q + 1) - 0.5) * step * 0.9; if (th > low(Math.abs(a), a)) continue; const z = S * (rnd(q + 3) < big ? 1.36 : lerp(0.82, 1.12, rnd(q + 6))); this.comma(a, th - size * 0.3 / round / DEG, z, { dir: rnd(q + 2) > 0.5 ? 1 : -1, spin: (rnd(q + 4) - 0.5) * 2 * spin, h: h * lerp(0.85, 1.2, rnd(q + 5)), w: z * w * lerp(0.9, 1.15, rnd(q + 7)), lift: lift + 5 * rnd(q + 8), open: lerp(0.8, 1.1, rnd(q + 9)), tone: (rnd(q + 10) - 0.5) * 0.12, ...o }); } });
  return this;
};
void rgb;
