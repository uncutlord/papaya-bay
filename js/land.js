// The shape of Papaya Bay: coast, hills, level ground for every district, and the paths between them.
// x runs left to right, z runs from the mountains (minus) to the open sea (plus), one unit is one metre. No three.js here.
import { Geo, lerp, clamp, smooth, mix, shade, spline } from './geo.js';

export const SEA = -0.95;
export const nz = (x, z) => Math.sin(x * 0.31 + 1.7) * Math.cos(z * 0.27 - 0.6) + 0.5 * Math.sin(x * 0.73 - z * 0.51 + 2.1);
/** Metres to the waterline: plus on land, minus out at sea. */
export function shore(x, z) {
  const dz = z + 24, ax = Math.abs(x), X = (Math.abs(x - 2) / 102) ** 4.5, Z = (Math.abs(dz) / (dz > 0 ? 39 : 62)) ** 4.5, s = (X + Z) ** (1 / 4.5), side = X / (X + Z || 1);
  // coves and headlands away from the villa
  return (1 - s) * lerp(dz > 0 ? 39 : 48, 84, side) + smooth(50, 70, ax) * (2.4 * Math.sin(x * 0.13 + 0.9) + 1.2 * Math.sin(x * 0.29 + z * 0.1)) + smooth(74, 94, ax) * 2 * Math.sin(z * 0.16 + x * 0.05) + (dz < -34 ? 3 * Math.sin(x * 0.085) * smooth(-34, -52, dz) : 0);
}
/** Beach and sea bed by distance from the waterline. */
export const beach = d => (d > 6 ? -0.52 : d > -1 ? -1.03 + (d + 1) * 0.0729 : Math.max(-9, -1.03 + (d + 1) * 0.16));

/** Level ground: [x0, z0, x1, z1, height, soft edge]. */
export const PADS = [[-37, -24.5, 37, 9, -0.12, 5], [-78, -38, -37, 9, -0.06, 5], [37, -38, 90, 9, -0.06, 5], [-50, -58, -18.5, -28, 0.3, 4.5], [16.5, -58, 50, -28, 0.3, 4.5], [52, -65, 88, -41, 0.45, 4], [-87, -64, -55, -42, 0.3, 4]];
/** Paths: what they are made of, half their width, and where they run ([x, z] or [x, z, height]). */
export const PATHS = [
  { id: 'west', kind: 'stone', w: 1.35, pts: [[-16.1, -2.6, 0], [-22, -1.6, 0], [-30, -0.6, 0], [-37, -1.8, 0], [-42, -4.4, 0]] },
  { id: 'east', kind: 'stone', w: 1.35, pts: [[16.1, -2.6, 0], [22, -1.6, 0], [30, -0.6, 0], [37, -1.8, 0], [42.4, -4.4, 0]] },
  { id: 'toStage', kind: 'stone', w: 1.1, pts: [[-41, -15.5, 0], [-39.6, -21, 0.05], [-37, -25.5, 0.2], [-34.6, -29.5, 0.34]] },
  { id: 'toRink', kind: 'stone', w: 1.1, pts: [[41, -15.5, 0], [39.6, -21, 0.05], [37, -25.5, 0.2], [34.6, -29.5, 0.34]] },
  { id: 'hillWest', kind: 'plank', w: 0.85, pts: [[-19.5, -36.5, 0.34], [-14, -33.5, 1.4], [-8, -30.6, 2.9], [-1, -30.2, 4.2], [4.6, -32.6, 5.3], [3.2, -36, 6]] },
  { id: 'hillEast', kind: 'plank', w: 0.85, pts: [[18, -37.5, 0.34], [13.6, -41.4, 1.6], [8.6, -45, 3.4], [2.6, -45.2, 4.9], [-0.4, -42.4, 6]] },
  { id: 'toSport', kind: 'stone', w: 1.1, pts: [[48.6, -44, 0.32], [51.5, -45.4, 0.38], [55, -46.6, 0.46]] },
  { id: 'toLagoon', kind: 'plank', w: 1.0, pts: [[-48.6, -44, 0.32], [-53, -46, 0.32], [-57.6, -47.6, 0.32]] },
  { id: 'parkNorth', kind: 'stone', w: 1.0, pts: [[-63.5, -35.5, -0.02], [-64.6, -39.5, 0.12], [-66.4, -44, 0.32]] },
];
for (const p of PATHS) { let L = 0; for (let i = 1; i < p.pts.length; i++) L += Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]); p.len = L; const n = Math.max(4, Math.ceil(L / 0.8)); p.run = Array.from({ length: n + 1 }, (_, i) => spline(p.pts, i / n)); }

// which bits of path are near a spot, so a height is quick to look up
const CELL = 8, near = new Map(), key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
for (const p of PATHS) for (let i = 1; i < p.run.length; i++) { const a = p.run[i - 1], b = p.run[i], s = [a[0], a[1], a[2], b[0] - a[0], b[1] - a[1], b[2] - a[2], p.w], seen = new Set(); for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { const k = key(a[0] + dx * CELL, a[1] + dz * CELL); if (seen.has(k)) continue; seen.add(k); near.has(k) ? near.get(k).push(s) : near.set(k, [s]); } }
/** Closest path: [distance from its edge, its height there]. */
export function onPath(x, z) { const L = near.get(key(x, z)); let d = 1e9, y = 0; if (L) for (const [ax, az, ay, bx, bz, by, w] of L) { const t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)), e = Math.hypot(x - ax - bx * t, z - az - bz * t) - w; if (e < d) { d = e; y = ay + by * t; } } return [d, y]; }

/** Height of the bare ground, worked out from scratch. */
export function shape(x, z) {
  const d = shore(x, z) - 0.35 * nz(x * 0.7, 3), n = nz(x, z), b = beach(d); if (d < 4) return b;
  // rolling hills inland, a green ridge at the back of the island and the lookout hill behind the villa
  let y = -0.12 + 0.12 * nz(x * 2.2, z * 2.2) * smooth(17, 20, Math.abs(x) + Math.max(0, -z - 14) * 2) + smooth(-20, -38, z) * (3.2 + 1.9 * nz(x * 0.55, z * 0.6)) + 11.5 * Math.exp(-(((z + 74) / 8.5) ** 2)) * (0.82 + 0.3 * nz(x * 0.5, 1)) * smooth(98, 70, Math.abs(x)) + 1.6 * smooth(80, 96, Math.abs(x)) * (1 + 0.3 * n);
  const h = Math.hypot(x, (z + 38) * 1.05); y = Math.max(y * smooth(4, 12, h), 6 * smooth(14, 5.4, h));
  // the cliff the waterfall comes over
  y += 8.5 * smooth(-61.5, -65, z) * smooth(13, 8, Math.abs(x + 71)) * smooth(-84, -74, z);
  for (const [x0, z0, x1, z1, py, m] of PADS) { const w = smooth(-m, 0, Math.min(x - x0, x1 - x)) * smooth(-m, 0, Math.min(z - z0, z1 - z)); if (w > 0) y = lerp(y, py + 0.03 * n, w); }
  const [pd, ph] = onPath(x, z); if (pd < 3.2) y = lerp(y, ph - 0.06, smooth(3.2, 0.5, pd));
  if (inLagoon(x, z, 1.4)) y = lerp(y, -0.85, smooth(1.4, -1.2, lagoonD(x, z))); if (Math.abs(x + 68) < 9 && Math.abs(z + 12.4) < 8) y = lerp(y, -0.75, smooth(0.9, -0.9, pondD(x, z)));
  return lerp(b, y, smooth(6.4, 8.4, d));
}
/** The two sweet-water pools: how far a spot is outside their edge. */
export const POND = { x: -68, z: -12.4, y: -0.2 }, LAGOON = { x: -71, z: -56, y: 0.12 };
const wob = (a, k) => 1 + 0.12 * Math.sin(a * 2 + k) + 0.07 * Math.sin(a * 3 + k * 2.3);
export const pondR = a => 1 / Math.sqrt((Math.cos(a) / 5.6) ** 2 + (Math.sin(a) / 3.7) ** 2) * wob(a, 0.8), lagoonR = a => 1 / Math.sqrt((Math.cos(a) / 8.2) ** 2 + (Math.sin(a) / 5.2) ** 2) * wob(a, 2.2);
export const pondD = (x, z) => { const dx = x - POND.x, dy = z - POND.z; return Math.hypot(dx, dy) - pondR(Math.atan2(dy, dx)); }, lagoonD = (x, z) => { const dx = x - LAGOON.x, dy = z - LAGOON.z; return Math.hypot(dx, dy) - lagoonR(Math.atan2(dy, dx)); };
const inLagoon = (x, z, p) => Math.abs(x - LAGOON.x) < 12 && Math.abs(z - LAGOON.z) < 9 && lagoonD(x, z) < p;

/* ---------- one height map: the ground you see, walk on and that the sea washes over ---------- */
export const GRID = { x: -109.5, z: -93, s: 1.5, nx: 147, nz: 96 };
const HY = new Float32Array(GRID.nx * GRID.nz); for (let j = 0; j < GRID.nz; j++) for (let i = 0; i < GRID.nx; i++) HY[j * GRID.nx + i] = shape(GRID.x + i * GRID.s, GRID.z + j * GRID.s);
export { HY as heights };
const at = (i, j) => HY[clamp(j, 0, GRID.nz - 1) * GRID.nx + clamp(i, 0, GRID.nx - 1)];
/** Height of the ground as it is drawn. */
export function terrainY(x, z) { const u = (x - GRID.x) / GRID.s, v = (z - GRID.z) / GRID.s, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); }
/** Steepness, for deciding what grows where. */
export const slope = (x, z) => Math.hypot(terrainY(x + 0.8, z) - terrainY(x - 0.8, z), terrainY(x, z + 0.8) - terrainY(x, z - 0.8)) / 1.6;

/** The ground in pieces, so only what the camera sees is drawn. low(x, z): metres to sink it where something else is the floor (the pool). */
export function buildLand(low = () => 0) {
  const out = [], CX = 6, CZ = 4, sx = (GRID.nx - 1) / CX, sz = (GRID.nz - 1) / CZ;
  for (let cz = 0; cz < CZ; cz++) for (let cx = 0; cx < CX; cx++) {
    const g = new Geo(), i0 = Math.round(cx * sx), i1 = Math.round((cx + 1) * sx), j0 = Math.round(cz * sz), j1 = Math.round((cz + 1) * sz), W = i1 - i0 + 1; let top = -9; g.use('sand');
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = GRID.x + i * GRID.s, z = GRID.z + j * GRID.s, y = at(i, j), nx = (at(i - 1, j) - at(i + 1, j)) / GRID.s / 2, nzz = (at(i, j - 1) - at(i, j + 1)) / GRID.s / 2, st = Math.hypot(nx, nzz); top = Math.max(top, y);
      const n = 0.5 + 0.33 * nz(x * 1.7, z * 1.9), d = shore(x, z), sand = mix('#ffe2ae', '#f6cf92', n), wet = mix(sand, '#c99e6a', smooth(-0.8, -1.02, y)), grass = mix(mix('#7cc65a', '#4fae4e', n), '#3f9a4a', smooth(1, 5, y) * 0.8), rock = mix('#b9a48e', '#94806f', n), [pd] = onPath(x, z);
      let c = mix(wet, grass, smooth(6.7, 8.6, d + 0.5 * nz(x * 1.3, z))); c = mix(c, rock, smooth(0.85, 1.5, st)); if (pd < 1.6) c = mix(c, '#e6cf98', smooth(1.6, 0.2, pd) * 0.55);
      g.vert([x, y - low(x, z), z], [nx, 1, nzz], c, x / 3, -z / 3);
    }
    for (let j = 0; j < j1 - j0; j++) for (let i = 0; i < i1 - i0; i++) { const a = j * W + i, b = a + 1, c = a + W; g.b.idx.push(a, c, b, b, c, c + 1); }
    if (top > -7) out.push(g);
  }
  return out;
}
/** Paths as ribbons that hug the ground: paving or boards. */
export function buildPaths() {
  const g = new Geo(); for (const p of PATHS) {
    const n = p.run.length - 1, side = i => { const a = p.run[Math.max(0, i - 1)], b = p.run[Math.min(n, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; }; let run = 0; const S = p.run.map((q, i) => { if (i) run += Math.hypot(q[0] - p.run[i - 1][0], q[1] - p.run[i - 1][1]); return run; });
    g.use(p.kind === 'stone' ? 'tile' : 'plank').surf(2, n, (u, v) => { const i = Math.round(v * n), q = p.run[i], [ax, az] = side(i), k = (u * 2 - 1) * p.w; return [q[0] + ax * k, q[2] + 0.02, q[1] + az * k]; }, { open: true, flip: true, wrap: false, c: p.kind === 'stone' ? '#ffffff' : '#f0cfa6', uv: (u, v) => (p.kind === 'stone' ? [(u * 2 - 1) * p.w / 2.4, S[Math.round(v * n)] / 2.4] : [(u * 2 - 1) * p.w / 2.2, S[Math.round(v * n)] / 2.2]) });
    g.use(p.kind === 'stone' ? 'stone' : 'wood'); for (const s of [-1, 1]) g.surf(4, n, (u, v) => { const i = Math.round(v * n), q = p.run[i], [ax, az] = side(i), a = u * Math.PI, k = s * (p.w + 0.05) + Math.cos(a) * 0.09; return [q[0] + ax * k, q[2] - 0.03 + Math.sin(a) * 0.1, q[1] + az * k]; }, { open: true, flip: false, wrap: false, c: p.kind === 'stone' ? shade('#fff7ec', 0.96) : '#c08350' });
  } return g;
}
