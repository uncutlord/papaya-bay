// Getting around: every district has its own walkability grid, joined by doorways and paths. Routes are smoothed so nobody walks in zigzags.
const C = 0.3;
export class Zone {
  /** box: [x0, z0, x1, z1]. solids: [x, z, radius] or [x0, z0, x1, z1]. wet(x, z): true where nobody can walk. seed: a spot everybody can reach. */
  constructor(id, box, solids, { wet, seed, pad = 0.24 } = {}) {
    this.id = id; this.box = box; const X0 = (this.x0 = box[0]), Z0 = (this.z0 = box[1]), NX = (this.nx = Math.max(2, Math.ceil((box[2] - X0) / C) + 1)), NZ = (this.nz = Math.max(2, Math.ceil((box[3] - Z0) / C) + 1)), g = (this.g = new Uint8Array(NX * NZ));
    if (wet) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (wet(X0 + i * C, Z0 + j * C)) g[j * NX + i] = 1;
    for (const s of solids) { const round = s.length === 3, p = round ? s[2] + pad * 0.7 : pad, a = round ? s[0] - p : s[0] - p, b = round ? s[1] - p : s[1] - p, c = round ? s[0] + p : s[2] + p, d = round ? s[1] + p : s[3] + p; for (let j = Math.max(0, Math.ceil((b - Z0) / C)); j <= Math.min(NZ - 1, Math.floor((d - Z0) / C)); j++) for (let i = Math.max(0, Math.ceil((a - X0) / C)); i <= Math.min(NX - 1, Math.floor((c - X0) / C)); i++) if (!round || Math.hypot(X0 + i * C - s[0], Z0 + j * C - s[1]) < p) g[j * NX + i] = 1; }
    // seal off pockets nobody can reach
    const at = this.cell(seed[0], seed[1]), near = g[at[1] * NX + at[0]] ? this.ring(at, seed[0], seed[1], 40) : at; if (!near) return; const seen = new Uint8Array(NX * NZ), Q = [near[1] * NX + near[0]]; seen[Q[0]] = 1; while (Q.length) { const k = Q.pop(), x = k % NX, z = k / NX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = z + b, n = q * NX + p; if (p < 0 || q < 0 || p >= NX || q >= NZ || seen[n] || g[n]) continue; seen[n] = 1; Q.push(n); } } for (let k = 0; k < NX * NZ; k++) if (!seen[k]) g[k] = 1;
  }
  cell(x, z) { return [Math.max(0, Math.min(this.nx - 1, Math.round((x - this.x0) / C))), Math.max(0, Math.min(this.nz - 1, Math.round((z - this.z0) / C)))]; }
  ring([i, j], x, z, far) { for (let r = 1; r < far; r++) { let best = null, bd = 1e9; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= this.nx || q >= this.nz || this.g[q * this.nx + p]) continue; const d = Math.hypot(this.x0 + p * C - x, this.z0 + q * C - z); if (d < bd) { bd = d; best = [p, q]; } } if (best) return best; } return null; }
  /** Nearest open cell, for spots that sit on furniture or in the water. */
  open(x, z, far = 16) { const c = this.cell(x, z); return this.g[c[1] * this.nx + c[0]] ? this.ring(c, x, z, far) : c; }
  spot([i, j]) { return [this.x0 + i * C, this.z0 + j * C]; }
  has(x, z, m = 0) { const b = this.box; return x >= b[0] - m && x <= b[2] + m && z >= b[1] - m && z <= b[3] + m; }
  clear(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (C * 0.5)); for (let k = 0; k <= n; k++) { const [i, j] = this.cell(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); if (this.g[j * this.nx + i]) return false; } return true; }
  /** Points to walk through from a to b, or null if there is no way. */
  path(ax, az, bx, bz) {
    const s = this.open(ax, az), e = this.open(bx, bz); if (!s || !e) return null; const NX = this.nx, NZ = this.nz, g = this.g, N = NX * NZ, S = s[1] * NX + s[0], E = e[1] * NX + e[0], cost = (this.cost ??= new Float32Array(N)).fill(1e9), from = (this.from ??= new Int32Array(N)).fill(-1), done = (this.done ??= new Uint8Array(N)).fill(0), H = [], h = k => { const dx = Math.abs(k % NX - e[0]), dz = Math.abs((k / NX | 0) - e[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    const push = (k, f) => { let i = H.length; H.push([f, k]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t[1]; };
    cost[S] = 0; push(S, h(S)); while (H.length) { const k = pop(); if (done[k]) continue; if (k === E) break; done[k] = 1; const x = k % NX, z = k / NX | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const p = x + a, q = z + b; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const n = q * NX + p; if (g[n] || done[n] || (a && b && (g[z * NX + p] || g[q * NX + x]))) continue; const c = cost[k] + (a && b ? 1.414 : 1); if (c < cost[n]) { cost[n] = c; from[n] = k; push(n, c + h(n) * 1.02); } } }
    if (S !== E && from[E] < 0) return null; const raw = []; for (let k = E; k >= 0; k = from[k]) { raw.push(this.spot([k % NX, k / NX | 0])); if (k === S) break; } raw.reverse(); const out = [raw[0]]; let i = 0; while (i < raw.length - 1) { let j = Math.min(raw.length - 1, i + 40); while (j > i + 1 && !this.clear(raw[i], raw[j])) j--; out.push(raw[j]); i = j; } return out;
  }
}
export class Nav {
  constructor() { this.zones = []; this.links = []; }
  add(z) { const i = this.zones.findIndex(q => q.id === z.id); i < 0 ? this.zones.push(z) : (this.zones[i] = z); return z; }
  zone(id) { return this.zones.find(z => z.id === id); }
  /** A way between two zones. pts: where it is walked, the first point in a and the last in b. */
  link(a, b, pts) { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); this.links.push({ a, b, pts: pts.map(p => [p[0], p[1]]), l }); }
  /** The zone somebody is in: the one with open floor closest to them. */
  at(x, z) { let best = null, bd = 1e9; for (const q of this.zones) { if (!q.has(x, z, 3)) continue; const c = q.open(x, z); if (!c) continue; const p = q.spot(c), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd - 0.05) { bd = d; best = q; } } if (best) return best; for (const q of this.zones) { const b = q.box, d = Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])); if (d < bd) { bd = d; best = q; } } return best; }
  /** Something stands here for a while. Gives back what clear needs to take it away again. */
  block(x, z, r) { const out = []; for (const q of this.zones) { if (!q.has(x, z, 1)) continue; const n = Math.ceil(r / C), [a, b] = q.cell(x, z); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const p = a + i, o = b + j; if (p < 0 || o < 0 || p >= q.nx || o >= q.nz || Math.hypot(q.x0 + p * C - x, q.z0 + o * C - z) > r) continue; const k = o * q.nx + p; if (!q.g[k]) { q.g[k] = 2; out.push([q, k]); } } } return out; }
  clear(L) { for (const [q, k] of L || []) if (q.g[k] === 2) q.g[k] = 0; }
  /** Nearest spot on open floor. */
  open(x, z) { const q = this.at(x, z), c = q?.open(x, z, 40); return c ? q.spot(c) : null; }
  path(ax, az, bx, bz) {
    const A = this.at(ax, az), B = this.at(bx, bz); if (!A || !B) return null; if (A === B) { const p = A.path(ax, az, bx, bz); if (p) return p; }
    // which doors to go through: every link has two ends
    const ends = []; this.links.forEach((l, i) => { if (this.zone(l.a) && this.zone(l.b)) { ends.push({ z: l.a, p: l.pts[0], l: i, o: 1 }); ends.push({ z: l.b, p: l.pts[l.pts.length - 1], l: i, o: 0 }); } }); const D = ends.map(e => (e.z === A.id ? Math.hypot(e.p[0] - ax, e.p[1] - az) : 1e9)), F = ends.map(() => -1), done = ends.map(() => false); let goal = -1, gd = 1e9;
    for (;;) { let k = -1; for (let i = 0; i < ends.length; i++) if (!done[i] && D[i] < 1e9 && (k < 0 || D[i] < D[k])) k = i; if (k < 0 || D[k] >= gd) break; done[k] = true; const e = ends[k]; if (e.z === B.id) { const d = D[k] + Math.hypot(e.p[0] - bx, e.p[1] - bz); if (d < gd) { gd = d; goal = k; } } const m = k ^ 1, w = D[k] + this.links[e.l].l; if (w < D[m]) { D[m] = w; F[m] = k; } for (let i = 0; i < ends.length; i++) if (i !== k && ends[i].z === e.z) { const d = D[k] + Math.hypot(ends[i].p[0] - e.p[0], ends[i].p[1] - e.p[1]) + 0.01; if (d < D[i]) { D[i] = d; F[i] = k; } } }
    if (goal < 0) return null; const seq = []; for (let k = goal; k >= 0; k = F[k]) seq.push(k); seq.reverse(); const out = []; let x = ax, z = az, at = A; const walk = (q, X, Z) => { const p = q.path(x, z, X, Z); if (!p) return false; out.push(...(out.length ? p.slice(1) : p)); x = X; z = Z; return true; };
    for (let i = 0; i < seq.length; i++) { const e = ends[seq[i]], prev = i ? ends[seq[i - 1]] : null; if (prev && prev.l === e.l && (seq[i] ^ 1) === seq[i - 1]) { const P = this.links[e.l].pts, run = e.o ? [...P].reverse() : P; out.push(...run.slice(1).map(p => [p[0], p[1]])); x = e.p[0]; z = e.p[1]; at = this.zone(e.z); } else if (!walk(at, e.p[0], e.p[1])) return null; }
    return walk(B, bx, bz) ? out : null;
  }
}
export { C as CELL };
