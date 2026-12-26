// Getting around the villa: a walkability grid and shortest paths, smoothed so nobody walks in zigzags.
import { inPool } from './villa.js';
const C = 0.3, X0 = -16.6, Z0 = -13.4, NX = 111, NZ = 124; // cells, covering house, terrace, beach and dock
export class Nav {
  constructor(solids, pad = 0.24) {
    this.g = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * C, z = Z0 + j * C; let b = inPool(x, z, 0.42) || z > 15.6 && !(Math.abs(x + 10) < 0.85 && z < 19.2); if (z > 9.3 && z < 19.3 && Math.abs(Math.abs(x + 10) - 1.15) < 0.24) b = true; for (const s of solids) { if (b) break; b = s.length === 3 ? Math.hypot(x - s[0], z - s[1]) < s[2] + pad * 0.7 : x > s[0] - pad && x < s[2] + pad && z > s[1] - pad && z < s[3] + pad; } this.g[j * NX + i] = b ? 1 : 0; }
    // seal off pockets nobody can reach from the terrace
    const seen = new Uint8Array(NX * NZ), [i0, j0] = this.cell(0, -3), Q = [j0 * NX + i0]; seen[Q[0]] = 1; while (Q.length) { const k = Q.pop(), x = k % NX, z = k / NX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = z + b, n = q * NX + p; if (p < 0 || q < 0 || p >= NX || q >= NZ || seen[n] || this.g[n]) continue; seen[n] = 1; Q.push(n); } } for (let k = 0; k < NX * NZ; k++) if (!seen[k]) this.g[k] = 1;
  }
  cell(x, z) { return [Math.max(0, Math.min(NX - 1, Math.round((x - X0) / C))), Math.max(0, Math.min(NZ - 1, Math.round((z - Z0) / C)))]; }
  /** Nearest open cell, for spots that sit on furniture or in the water. */
  open(x, z) { const [i, j] = this.cell(x, z); if (!this.g[j * NX + i]) return [i, j]; for (let r = 1; r < 14; r++) { let best = null, bd = 1e9; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= NX || q >= NZ || this.g[q * NX + p]) continue; const d = Math.hypot(X0 + p * C - x, Z0 + q * C - z); if (d < bd) { bd = d; best = [p, q]; } } if (best) return best; } return null; }
  clear(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (C * 0.5)); for (let k = 0; k <= n; k++) { const [i, j] = this.cell(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); if (this.g[j * NX + i]) return false; } return true; }
  /** Points to walk through from a to b, or null if there is no way. */
  path(ax, az, bx, bz) {
    const s = this.open(ax, az), e = this.open(bx, bz); if (!s || !e) return null; const N = NX * NZ, S = s[1] * NX + s[0], E = e[1] * NX + e[0], cost = (this.cost ??= new Float32Array(N)).fill(1e9), from = (this.from ??= new Int32Array(N)).fill(-1), done = (this.done ??= new Uint8Array(N)).fill(0), H = [], h = k => { const dx = Math.abs(k % NX - e[0]), dz = Math.abs((k / NX | 0) - e[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    const push = (k, f) => { let i = H.length; H.push([f, k]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t[1]; };
    cost[S] = 0; push(S, h(S)); while (H.length) { const k = pop(); if (done[k]) continue; if (k === E) break; done[k] = 1; const x = k % NX, z = k / NX | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const p = x + a, q = z + b; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const n = q * NX + p; if (this.g[n] || done[n] || (a && b && (this.g[z * NX + p] || this.g[q * NX + x]))) continue; const c = cost[k] + (a && b ? 1.414 : 1); if (c < cost[n]) { cost[n] = c; from[n] = k; push(n, c + h(n)); } } }
    if (S !== E && from[E] < 0) return null; const raw = []; for (let k = E; k >= 0; k = from[k]) { raw.push([X0 + (k % NX) * C, Z0 + (k / NX | 0) * C]); if (k === S) break; } raw.reverse(); const out = [raw[0]]; let i = 0; while (i < raw.length - 1) { let j = Math.min(raw.length - 1, i + 40); while (j > i + 1 && !this.clear(raw[i], raw[j])) j--; out.push(raw[j]); i = j; } return out;
  }
}
export { C as CELL, X0, Z0, NX, NZ };
