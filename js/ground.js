// What people stand on: floors, decks, stairs and piers laid over the ground of land.js.
import { terrainY, onPath } from './land.js';
import { lerp, clamp } from './geo.js';
const CELL = 6, map = new Map(), key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
/** A floor at height y over [x0, z0, x1, z1]. Give y1 and an axis for a ramp or stairs: y at the low end of the axis, y1 at the high end. */
export function floor(x0, z0, x1, z1, y, y1 = y, axis = 'z') { const f = [x0, z0, x1, z1, y, y1, axis === 'x']; for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const k = i * 4096 + j; map.has(k) ? map.get(k).push(f) : map.set(k, [f]); } }
/** A round floor. */
export function disc(x, z, r, y) { const f = [x, z, r, y]; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = i * 4096 + j; map.has(k) ? map.get(k).push(f) : map.set(k, [f]); } }
/** Walking height at a point. */
export function groundY(x, z) {
  const L = map.get(key(x, z)); let y = -99; if (L) for (const f of L) { if (f.length === 4) { if (Math.hypot(x - f[0], z - f[1]) <= f[2]) y = Math.max(y, f[3]); continue; } if (x < f[0] || x > f[2] || z < f[1] || z > f[3]) continue; y = Math.max(y, f[4] === f[5] ? f[4] : lerp(f[4], f[5], clamp(f[6] ? (x - f[0]) / (f[2] - f[0]) : (z - f[1]) / (f[3] - f[1])))); }
  if (y > -99) return y; const g = terrainY(x, z), [d, h] = onPath(x, z); return d < 0 ? Math.max(g, h + 0.02) : g;
}
