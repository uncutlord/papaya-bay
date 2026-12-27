// The island: every wall, bed, stool, lamp and palm, plus where baymates can stand, sit, sleep and walk.
// x runs left to right, z runs from the jungle (minus) to the sea (plus), one unit is one metre.
import { Geo, lerp, clamp, smooth, mix, shade, rng, TAU } from './geo.js';
import { SEA, beach, terrainY } from './land.js';
import { floor, groundY } from './ground.js';
import { Site } from './site.js';
import { rooms as furnish, front } from './d-home.js';
import { terrace } from './d-terrace.js';
export { SEA, terrainY, groundY };

export const FLOOR = 0.12, POOL_Y = -0.1;
export const POOL = { x: -1.5, z: 2.3 }, FIRE = { x: 10.6, z: 3.4 }, TUB = { x: -10.4, z: -1.7 }, DOCK = { x: -10, z0: 9.6, z1: 22 }, SHELL = { x: -13.6, z: 2.4 }, BAR = { x: 12.6, z: -2.35 };
const C = { white: '#fff7ec', cream: '#ffe9cc', coral: '#ff7a63', teal: '#17a39c', mango: '#ffb330', pink: '#ff9dba', wood: '#c08350', dark: '#8a5530', terra: '#db6b43', leaf: '#3f9d4a', stone: '#e8d9c4', ink: '#2b2536', aqua: '#9fe3df' };

/** Pool outline: distance from the pool centre to its edge at angle a. */
export const poolR = a => { const c = Math.cos(a), s = Math.sin(a), d = Math.abs(Math.atan2(Math.sin(a - 1.72), Math.cos(a - 1.72))), e = Math.abs(Math.atan2(Math.sin(a + 1.2), Math.cos(a + 1.2))); return 1 / Math.sqrt((c / 5.5) ** 2 + (s / 2.65) ** 2) * (1 - 0.2 * Math.exp(-((d / 0.42) ** 2))) * (1 + 0.1 * Math.exp(-((e / 0.5) ** 2))); };
export const inPool = (x, z, pad = 0) => { const dx = x - POOL.x, dz = z - POOL.z; return Math.hypot(dx, dz) < poolR(Math.atan2(dz, dx)) + pad; };
const beachY = z => beach(15 - z);
// what people walk on here: rooms, the step down, the terrace, the steps to the sand and the dock
floor(-14.3, -13.3, 14.3, -4.95, FLOOR); floor(-14.3, -5, 14.3, -4.65, FLOOR, 0); floor(-16.4, -4.9, 16.4, 7.95, 0); floor(-3.6, 7.9, 3.6, 9.3, 0, beachY(9.3)); floor(DOCK.x - 1.15, DOCK.z0, DOCK.x + 1.15, DOCK.z0 + 0.9, beachY(DOCK.z0), -0.42); floor(DOCK.x - 1.15, DOCK.z0 + 0.85, DOCK.x + 1.15, 18.7, -0.42); floor(DOCK.x - 2.6, 18.6, DOCK.x + 2.6, 22.3, -0.42);

/** What is where. Spots: [x, z, facing, pose, seat height]. Facing 0 looks at the sea. */
export const PLACES = {
  pool: { name: 'Pool', at: [-1.5, 0.3, 2.6], cam: [0.1, 0.92, 11.5], spots: [[-7.6, 1.4, 1.5, 'idle'], [-7.4, 3.0, 1.2, 'hipsOut'], [4.9, 1.0, -1.4, 'talk'], [5.0, 2.4, -1.5, 'idle'], [-3.2, 0.9, 0.4, 'swim', 0, 1], [-0.6, 1.5, -0.6, 'swim', 0, 1], [1.4, 2.7, -1.2, 'swim', 0, 1], [-4.6, 2.6, 0.9, 'ring', 0, 1], [0.9, -1.5, 0.2, 'idle'], [-1.0, -1.6, 0.3, 'crossed']] },
  sunbeds: { name: 'Sunbeds', at: [-1.2, 0.3, 6.5], cam: [0.12, 0.98, 8.5], spots: [[-6.2, 6.5, 0, 'lounge', 0.36], [-4.7, 6.5, 0, 'lounge', 0.36], [-1.9, 6.5, 0, 'lounge', 0.36], [-0.4, 6.5, 0, 'lounge', 0.36], [2.4, 6.5, 0, 'lounge', 0.36], [3.9, 6.5, 0, 'lounge', 0.36]] },
  fire: { name: 'Fire pit', at: [10.6, 0.5, 3.4], cam: [-0.12, 0.95, 9], spots: Array.from({ length: 11 }, (_, i) => { const a = lerp(-0.62, Math.PI + 0.62, i / 10); return [FIRE.x + Math.cos(a) * 2.32, FIRE.z - Math.sin(a) * 2.32, Math.atan2(-Math.cos(a), Math.sin(a)), 'sit', 0.42]; }) },
  shell: { name: 'Confession Shell', at: [-13.6, 0.8, 2.6], cam: [0.75, 1.22, 5], spots: [[-13.52, 2.42, 0.72, 'sit', 0.46]] },
  gym: { name: 'Gym', at: [-13, 0.5, 6.0], cam: [0.35, 1.0, 7], spots: [[-13.72, 5.23, 0, 'jog', 0, 0, 0.165], [-12.5, 5.01, 0, 'cycle', 0.4], [-14.95, 5.42, 3.14, 'punch'], [-14.6, 6.98, 0.2, 'yoga'], [-12.35, 6.6, 0.2, 'lift'], [-11.35, 5.7, -1.0, 'talk']] },
  tub: { name: 'Hot tub', at: [-10.4, 0.5, -1.7], cam: [0.25, 0.98, 6.5], spots: [[-11.05, -2.0, 1.15, 'sit', -0.02, 1], [-9.75, -2.0, -1.15, 'sit', -0.02, 1], [-10.4, -2.4, 0, 'sit', -0.02, 1], [-8.6, -1.2, -1.5, 'idle']] },
  bar: { name: 'Tiki bar', at: [12.3, 0.95, -1.7], cam: [-0.3, 1.32, 7], spots: [[11.1, -0.86, 2.95, 'sit', 0.52], [12.15, -0.7, 3.14, 'sit', 0.52], [13.2, -0.75, -3.0, 'sit', 0.52], [12.5, -2.9, 0, 'toast'], [9.6, -1.4, 1.2, 'toast']] },
  bedroom: { name: 'Bedroom', at: [-9.6, 0.7, -9.6], cam: [0, 1.0, 11], spots: Array.from({ length: 10 }, (_, i) => [-13.02 + (i >> 1) * 1.72 + (i % 2 ? 0.37 : -0.37), -11.35, 0, 'sleep', 0.54]), sit: Array.from({ length: 5 }, (_, i) => [-13.02 + i * 1.72, -10.84, 0, 'sit', 0.5]), stand: [[-12.2, -8, 0.5, 'talk'], [-11.2, -7.6, -1.2, 'idle'], [-8.4, -7.8, 0.8, 'hipsOut'], [-7.2, -7.4, -0.9, 'idle']] },
  dressing: { name: 'Dressing room', at: [-2.8, 0.8, -9.6], cam: [0, 1.06, 8.2], spots: [[-4.35, -11.35, 3.14, 'sit', 0.5], [-3.1, -11.35, 3.14, 'sit', 0.5], [-1.85, -11.35, 3.14, 'sit', 0.5], [-1.2, -8.3, 1.57, 'mirror'], [-3.4, -8.0, 0.4, 'talk'], [-2.2, -7.6, -0.6, 'hipsOut']] },
  lounge: { name: 'Lounge', at: [2.9, 0.7, -9.2], cam: [0, 1.02, 9], spots: [[1.7, -10.6, 0, 'sit', 0.44], [2.6, -10.6, 0, 'sit', 0.44], [3.5, -10.6, 0, 'sit', 0.44], [4.4, -10.6, 0, 'sit', 0.44], [0.86, -9.4, 1.57, 'sit', 0.44], [5.22, -9.4, -1.57, 'sit', 0.44], [1.4, -7.4, 0.7, 'talk'], [3.2, -7.0, 0, 'dance0'], [4.4, -7.2, -0.6, 'idle'], [5.38, -7.57, -0.62, 'read', 0.5]] },
  kitchen: { name: 'Kitchen', at: [10, 0.9, -9.3], cam: [0, 1.04, 9.6], spots: [[8.4, -7.72, 3.14, 'sit', 0.46], [9.5, -7.72, 3.14, 'sit', 0.46], [10.6, -7.72, 3.14, 'sit', 0.46], [11.7, -7.72, 3.14, 'sit', 0.46], [9.2, -10.9, 3.14, 'stir'], [11.0, -10.3, 0, 'stir'], [12.9, -8.6, -1.2, 'talk'], [7.2, -9.4, 1.2, 'idle']] },
  mail: { name: 'Letterbox', at: [0.45, 0.85, -3.7], cam: [0.3, 1.2, 5.4], spots: [[0.92, -3.6, Math.PI + 1.14, 'post'], [0.5, -3.14, Math.PI + 0.42, 'post'], [-1.3, -3.4, 0.9, 'idle'], [2.1, -3.2, -0.9, 'talk']] },
  beach: { name: 'Beach', at: [4, -0.3, 12.2], cam: [0.05, 1.05, 11], spots: [[0.4, 11.4, 0.5, 'idle'], [1.6, 12.2, -1.1, 'talk'], [-3.6, 12.4, 0.2, 'hipsOut'], [5.6, 12.6, 0.9, 'sit', 0.09], [7.0, 12.6, -0.9, 'sit', 0.09], [9.9, 11.2, -0.4, 'crossed'], [-1.6, 13.6, 0.1, 'wave'], [3.4, 14.0, 0.2, 'dance1']] },
  dock: { name: 'Dock', at: [-10, 0.2, 20.2], cam: [2.75, 1.22, 7.5], spots: [[-10.72, 20.2, 1.57, 'sit', 0.42], [-9.28, 20.2, -1.57, 'sit', 0.42], [-10.4, 17.4, 0.2, 'idle'], [-9.6, 17.6, -0.3, 'idle']] },
};
/** The letterbox. */
export const POST = [0.15, -3.95, 1];
export const NAV_ORDER = ['pool', 'sunbeds', 'fire', 'bar', 'kitchen', 'lounge', 'dressing', 'bedroom', 'tub', 'shell', 'gym', 'beach', 'dock'];

export function buildVilla() {
  const g = new Geo(), solids = [], lamps = [], r = rng(77), U = n => { g.use(n); return g; };
  const solid = (x, z, w, d = w) => solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]), round = (x, z, q) => solids.push([x, z, q]);
  const contact = (x, z, w, d, y = 0.014, k = 0.55) => { U('blob'); const c = [k, k, k], b = g.b.pos.length / 3, W = w / 2 + 0.22, D = d / 2 + 0.22; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.vert([x + i * W, y, z + j * D], [0, 1, 0], c, i / 2 + 0.5, j / 2 + 0.5); g.b.idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); };
  const lamp = (x, y, z, c = '#ffd08a', s = 1) => lamps.push([x, y, z, c, s]);
  const bulb = (x, y, z, q = 0.045, c = '#ffd9a0') => U('glow').ball(x, y, z, q, q, q, { c, su: 8, sv: 6 });
  const F = FLOOR, cloth = (c, k = 1) => ({ c: shade(c, k), r: 0.07 });
  const pot = (x, y, z, s, c = C.terra) => { U('matte').lathe(x, y, z, [[0, 0], [0.15 * s, 0], [0.21 * s, 0.26 * s], [0.235 * s, 0.27 * s], [0.235 * s, 0.32 * s], [0.2 * s, 0.32 * s], [0.18 * s, 0.28 * s], [0, 0.28 * s]], { c, seg: 14 }); };
  const plant = (x, y, z, s, n = 9, c = C.leaf) => { pot(x, y, z, s, [C.terra, C.white, C.teal, C.mango][Math.floor(r() * 4)]); U('leaf'); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.5, l = (0.42 + r() * 0.3) * s, up = 0.35 + r() * 0.55, w = 0.1 * s; leafBlade(g, [x, y + 0.28 * s, z], a, l, up, w, mix(c, r() < 0.5 ? '#8fce5a' : '#1f7a4d', r() * 0.5)); } };
  const festoon = (a, b, n, sag = 0.4) => { U('wire').tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], b], 0.011, { n: 10, seg: 4, c: '#5b4636' }); for (let i = 1; i < n; i++) { const t = i / n, y = lerp(a[1], b[1], t) - sag * 4 * t * (1 - t) * 0.98; U('bulbs').ball(lerp(a[0], b[0], t), y - 0.05, lerp(a[2], b[2], t), 0.042, 0.042, 0.042, { c: ['#ffd08a', '#ffb3a0', '#ffe9b8'][i % 3], su: 8, sv: 6 }); } };

  /* ---------- floors ---------- */
  U('tile'); // terrace wraps around the pool, so there is no hole to cut
  { const N = 96, M = 7, x0 = -16, x1 = 16, z0 = -5, z1 = 8; g.surf(N, M, (u, v) => { const a = u * TAU, R = poolR(a) + 0.02, c = Math.cos(a), s = Math.sin(a), k = Math.min(c > 0 ? (x1 - POOL.x) / c : c < 0 ? (x0 - POOL.x) / c : 1e9, s > 0 ? (z1 - POOL.z) / s : s < 0 ? (z0 - POOL.z) / s : 1e9), q = lerp(R, k, v); return [POOL.x + c * q, 0, POOL.z + s * q]; }, { c: '#ffffff', open: true, flip: false, wrap: true, uv: (u, v, p) => [p[0] / 2.4, -p[2] / 2.4] }); for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) g.floor(Math.min(x, x - Math.sign(x) * 3), Math.min(z, z - Math.sign(z - 2) * 2.6), Math.max(x, x - Math.sign(x) * 3), Math.max(z, z - Math.sign(z - 2) * 2.6), -0.003, { uvs: 2.4 }); }
  U('stone'); g.surf(96, 5, (u, v) => { const a = u * TAU, R = poolR(a), t = v * Math.PI * 1.1 - 0.15, w = 0.17; const q = R + w * 0.9 - Math.cos(t) * w; return [POOL.x + Math.cos(a) * q, 0.0 + Math.sin(t) * 0.055, POOL.z + Math.sin(a) * q]; }, { c: C.white, open: true, flip: false, wrap: true });
  U('pool'); const pf = Array.from({ length: 96 }, (_, i) => { const a = i / 96 * TAU, q = poolR(a); return [POOL.x + Math.cos(a) * q, POOL.z + Math.sin(a) * q]; });
  g.surf(96, 6, (u, v) => { const p = pf[Math.round(u * 96) % 96]; return [p[0], lerp(0.02, -1.15, v), p[1]]; }, { c: (u, v) => shade('#ffffff', lerp(1, 0.75, v)), open: true, flip: true, wrap: true, uv: (u, v) => [u * 10, v * 0.9] }); g.slab(pf, -1.15, -1.15, { c: shade('#ffffff', 0.86), uvs: 1.6 });
  U('plank').floor(-14, -13, 14, -5, F, { uvs: 2.2, nx: 12, nz: 4 }); g.box(0, 0, -4.9, 28.4, F - 0.002, 0.5, { r: 0.03, c: '#e8c9a4', uvs: 2.2 });
  U('stone'); // terrace edge, low wall and steps down to the sand
  for (const [a, b] of [[-16, -3.6], [3.6, 16]]) { const w = b - a, x = (a + b) / 2; g.box(x, -0.95, 8.12, w, 1.32, 0.42, { r: 0.05, c: C.stone }); g.box(x, 0.36, 8.12, w + 0.06, 0.08, 0.54, { r: 0.035, c: C.white }); solid(x, 8.12, w, 0.6); }
  for (let i = 0; i < 4; i++) g.box(0, -0.98, 8.1 + i * 0.32, 7.2, 0.98 - i * 0.135, 0.34, { r: 0.035, c: mix(C.stone, C.white, 0.4) });
  for (const s of [-1, 1]) for (const [a, b] of [[-5, -3.85], [-1.35, 8]]) { const m = (a + b) / 2, d = b - a; U('stone').box(s * 16.1, -0.95, m, 0.42, 1.2, d, { r: 0.05, c: C.stone }); solid(s * 16.2, m, 0.7, d + 0.1); g.box(s * 16.1, 0.24, m, 0.54, 0.08, d + 0.1, { r: 0.035, c: C.white }); }
  for (const s of [-1, 1]) { for (const z of [-3.95, -1.25]) { U('stone').box(s * 16.1, 0, z, 0.5, 1.15, 0.5, { r: 0.05, c: C.white }); U('glow').ball(s * 16.1, 1.36, z, 0.17, 0.19, 0.17, { c: '#ffd9a0', su: 12, sv: 9 }); lamp(s * 16.1, 1.4, z); round(s * 16.1, z, 0.34); } }

  /* ---------- the building ---------- */
  const H = 2.95, WALL = 0.2; U('plaster'); g.ao = [F, 0.9, 0.8];
  const rooms = [[-14, -5.2, '#ffc9bd'], [-5.2, -0.4, '#8fd8d2'], [-0.4, 6.2, '#ffd37a'], [6.2, 14, '#dff0e2']];
  for (const [a, b, c] of rooms) g.box((a + b) / 2, F, -13.1, b - a, H, WALL, { r: 0, c });
  for (const [x, c] of [[-14.1, '#ffc9bd'], [-5.2, '#fbd9cc'], [-0.4, '#ffe3ab'], [6.2, '#fff0cf'], [14.1, '#dff0e2']]) { const end = Math.abs(x) > 14, z1 = end ? -5.1 : -7.6, d = z1 + 13.2; g.box(x, F, (z1 - 13.2) / 2, WALL, H, d, { r: 0.04, c }); solid(x, (z1 - 13.2) / 2, 0.36, d); }
  solid(0, -13.1, 28.4, 0.4); g.ao = null; U('stone'); for (const [a, b] of [[-14.2, 14.2]]) g.box((a + b) / 2, F + H, -13.1, b - a + 0.1, 0.1, 0.36, { r: 0.03, c: C.white });
  for (const x of [-14.1, -5.2, -0.4, 6.2, 14.1]) { const z1 = Math.abs(x) > 14 ? -5.1 : -7.6; g.box(x, F + H, (z1 - 13.2) / 2, 0.36, 0.1, z1 + 13.3, { r: 0.03, c: C.white }); }
  // upper storey and towers behind the rooms give the villa its skyline
  U('plaster'); g.box(-1, H, -15.4, 17, 3.3, 4.4, { r: 0.06, c: C.white }); g.box(10.6, 0, -15.2, 7.4, 4.5, 4, { r: 0.06, c: '#ffe2d2' }); g.lathe(-11.4, 0, -15.85, [[0, 0], [2.5, 0], [2.4, 6.6], [2.6, 6.75], [2.6, 6.95], [0, 6.95]], { c: '#ffd9c9', seg: 28 });
  U('roof'); const tiles = (x0, x1, z0, z1, y, h) => { for (const [f, d] of [[1, 0], [-1, 1]]) g.surf(Math.round((x1 - x0) * 3.2), 9, (u, v) => { const x = lerp(x0, x1, u), z = f > 0 ? lerp(z1, (z0 + z1) / 2, v) : lerp(z0, (z0 + z1) / 2, v), s = Math.abs(((u * (x1 - x0) * 1.6) % 1) - 0.5) * 2, st = (v * 9) % 1; return [x, y + h * v + 0.07 * Math.sqrt(1 - Math.min(1, s * s)) - (v > 0 && v < 1 ? 0.02 : 0), z]; }, { c: (u, v) => mix('#e07a4c', '#c4522f', 0.5 + 0.5 * Math.sin(u * 91 + Math.round(v * 9) * 5.1)), open: true, flip: f < 0 }); };
  tiles(-10, 8, -18.2, -12.7, H + 3.25, 1.5); tiles(6.6, 14.7, -17.6, -12.9, 4.45, 1.15);
  g.lathe(-11.4, 6.9, -15.85, [[3.05, 0], [2.2, 0.75], [1.1, 1.75], [0.12, 2.65], [0, 2.7]], { c: (u, v) => mix('#d9a95e', '#a9763a', 0.5 + 0.5 * Math.sin(u * 160)), seg: 40 });
  // the show's sign: a halved papaya
  U('glow'); g.at(-0.7, H + 2.55, -12.95, () => { g.tube(hearts(30, 0.92), 0.055, { loop: true, n: 60, seg: 7, c: '#ff5f8f' }); g.tube(hearts(24, 0.42), 0.022, { loop: true, n: 48, seg: 6, c: '#ffd07a' }); });
  { const HT = hearts(48, 1), at = u => HT[Math.round(u * 48) % 48]; U('cloth').surf(48, 7, (u, v) => { const p = at(u), r = 0.9 * v; return [-0.7 + p[0] * r, H + 2.55 + p[1] * r + 0.02 * (1 - v), -12.97 + 0.05 * v * (1 - v) * 4 * (v > 0.45 ? 1 : 0)]; }, { c: (u, v) => (v < 0.44 ? '#ffc070' : v > 0.93 ? '#ffb45a' : '#ff8a3c'), wrap: true });
    U('gloss'); for (const [n, r, o] of [[11, 0.29, 0], [5, 0.13, 2]]) for (let i = 0; i < n; i++) { const p = at(((i + 0.5) / n + o * 0.02) % 1); g.ball(-0.7 + p[0] * r, H + 2.6 + p[1] * r * 0.92, -12.95, 0.043, 0.052, 0.035, { c: C.ink, su: 8, sv: 6 }); } }

  /* ---------- furniture ---------- */
  const S = new Site('home', 4); furnish(S); front(S, H); terrace(S, { POOL, FIRE, TUB, DOCK, SHELL, BAR, POOL_Y, SEA, poolR, beachY });

  /* ---------- planting ---------- */
  const palms = [], bushes = [], blooms = [];
  for (const [x, z, s, l] of [[15.9, 7.3, 0.9, -0.1], [-15.6, 8.9, 1.15, 0.35], [16.8, 10.4, 1.2, -0.2], [-6.5, 9.6, 0.95, 0.2], [14.6, 12.6, 1.0, -0.25], [-6.2, -19.5, 1.7, 0.15], [4.2, -20, 1.75, -0.1], [15.3, -19.4, 1.6, -0.2], [-16.5, -19.4, 1.6, 0.2], [9.5, -21, 1.8, 0.1]]) { palms.push([x, terrainY(x, z), z, s, l, r() * TAU]); if (Math.abs(x) < 16.4 && z > -5) round(x, z, 0.32); }
  const bush = (x, z, s, y) => bushes.push([x, y ?? (Math.abs(x) < 16 && z < 8 && z > -5 ? 0 : terrainY(x, z)), z, s, r() * TAU, r()]);
  for (let i = 0; i < 26; i++) bush(lerp(-15, 15, r()), -18.6 - r() * 5, 1.1 + r() * 1.2); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) bush(s * (4.4 + i * 1.35), 8.72 + r() * 0.24, 0.5 + r() * 0.22, -0.52);
  for (const [x, z, s] of [[15.4, 0.4, 0.7], [-15.5, 7.4, 0.6], [6.9, 7.4, 0.5], [-8.1, 7.4, 0.5], [15.4, 7.5, 0.6]]) { bush(x, z, s); round(x, z, 0.45); }
  for (const [x, y, z, w, h, n] of [[-14.1, 2.9, -5.2, 1.6, 0.9, 60], [14.1, 2.9, -5.2, 1.5, 0.9, 55], [6.2, 3.0, -5, 0.8, 0.5, 26], [-5.2, 3.0, -5, 0.8, 0.5, 26], [-0.4, 3.0, -5, 0.7, 0.4, 20], [-3.6, 4.2, -11.7, 1.4, 0.7, 40], [2.0, 4.2, -11.7, 1.4, 0.7, 40], [8, 4.7, -13, 1.8, 0.7, 40], [-8.9, 6.1, -13, 1.6, 0.8, 40]]) for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()); blooms.push([x + Math.cos(a) * q * w, y + Math.sin(a) * q * h - Math.abs(Math.cos(a) * q) * 0.45, z + (r() - 0.3) * 0.55, 0.12 + r() * 0.1, r() * TAU, r()]); }
  for (const [x, z, s] of [[-7.8, -3.9, 1.15], [4.9, -3.95, 1.05], [8.4, 7.0, 1.0], [-9.6, 7.1, 1.1]]) { plant(x, 0, z, s, 10); round(x, z, 0.34); contact(x, z, 0.5 * s, 0.5 * s); }
  /* ---------- the letterbox ---------- */
  // a papaya on a post, halved, with the seeds showing. The flag and whatever is sticking out of it belong to stuff.js
  g.at(POST[0], 0, POST[1], () => {
    U('plaster').cyl(0, 0, 0, 0.36, 0.33, 0.07, { c: C.white, seg: 18 }); U('matte').tube([[0, 0.05, 0], [0.012, 0.36, 0], [0, 0.7, 0]], t => 0.066 - 0.012 * t, { n: 5, seg: 9, c: C.wood });
    const skin = (u, v) => mix(mix('#ff8a2a', '#ffb52e', smooth(0, 0.55, v)), '#5fae3f', smooth(0.66, 0.98, v)), R = v => 0.31 * Math.sin(Math.PI * Math.min(1, v * 0.97 + 0.03)) ** 0.62 * (1.1 - 0.42 * v); U('gloss').surf(24, 14, (u, v) => { const a = u * TAU, r = R(v); return [Math.sin(a) * r, 0.62 + v * 0.8, Math.cos(a) * r * 0.86 - 0.02]; }, { c: skin, wrap: true });
    const face = (k, z, y0, y1, c, m) => U(m).surf(20, 6, (u, v) => { const a = u * TAU, y = lerp(y0, y1, 0.5 + 0.5 * Math.cos(a) * v), q = (y - 0.62) / 0.8, w = Math.sqrt(Math.max(0, 1 - (Math.cos(a) * v) ** 2)); return [Math.sin(a) * v * R(clamp(q, 0.04, 0.96)) * k / Math.max(0.35, w) * w, y, z + 0.02 * (1 - v * v)]; }, { c, wrap: true, open: true, flip: true }); face(0.92, 0.215, 0.66, 1.33, '#ffd9a0', 'matte'); face(0.8, 0.224, 0.69, 1.28, '#ff9a4d', 'matte');
    U('gloss'); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, x = Math.sin(a) * 0.088, y = 0.9 + Math.cos(a) * 0.13; g.ball(x + Math.sin(i * 7) * 0.012, y + Math.cos(i * 5) * 0.012, 0.25, 0.02, 0.024, 0.014, { c: '#2b2536', su: 8, sv: 6 }); } g.box(0, 1.125, 0.248, 0.25, 0.052, 0.024, { r: 0.01, c: C.white }); g.box(0, 1.138, 0.262, 0.2, 0.024, 0.006, { r: 0.004, c: '#3a2a3a' });
    U('leaf'); for (let i = 0; i < 5; i++) leafBlade(g, [0, 1.38, -0.02], i / 5 * TAU + 0.3, 0.34, 0.42, 0.09, i % 2 ? '#4fae4a' : '#3a9440'); U('matte').cyl(0, 1.37, -0.02, 0.03, 0.022, 0.07, { c: '#7a5a30', seg: 8 }); U('gloss').ball(0.275, 1.02, 0.0, 0.026, 0.026, 0.026, { c: '#d9dde4', su: 8, sv: 6 });
  }, POST[2]); solid(POST[0], POST[1], 0.56, 0.56); contact(POST[0], POST[1], 0.66, 0.6);
  solids.push(...S.solids); lamps.push(...S.lamps); return { g, S, solids, lamps, palms, bushes, shades: S.shades };
}

function hearts(n, s) { return Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [s * Math.sin(t) ** 3, s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16.5, 0]; }); }
function papaya(g, x, y, z, s, i) { g.ball(x, y, z, s * 0.78, s * 0.78, s * 1.15, { c: (u, v, p) => mix('#ff9a3d', '#9dbf3f', clamp((p[2] - z) / s + 0.35 + (i % 3) * 0.12)), su: 10, sv: 7 }); }
function stoolChair(g, x, y, z, ry) { g.at(x, y, z, () => { g.use('wood').box(0, 0.36, 0, 0.42, 0.05, 0.4, { c: '#8a5530', r: 0.02 }); for (const [a, b] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) g.box(a, 0, b, 0.04, 0.37, 0.04, { r: 0, c: '#8a5530' }); g.box(0, 0.42, -0.19, 0.42, 0.42, 0.04, { c: '#c08350', r: 0.02 }); g.use('cloth').box(0, 0.4, 0.01, 0.36, 0.05, 0.34, { c: '#ff7a63', r: 0.02 }); }, ry); }
/** One arching leaf, folded along its spine. */
export function leafBlade(g, o, a, len, up, w, c, seg = 5, droop = 1) {
  const ca = Math.cos(a), sa = Math.sin(a), pt = t => { const d = len * t, y = up * len * (t * 1.6 - droop * t * t * 1.5); return [o[0] + ca * d, o[1] + y, o[2] + sa * d]; };
  g.surf(2, seg, (u, v) => { const p = pt(v), q = (u - 0.5) * 2, W = w * Math.sin(Math.min(1, v * 0.93 + 0.07) * Math.PI) ** 0.8; return [p[0] - sa * q * W, p[1] - Math.abs(q) * W * 0.35 + 0.0, p[2] + ca * q * W]; }, { c: (u, v) => shade(c, 0.72 + 0.42 * v + (u === 0.5 ? 0.1 : 0)), open: true, flip: false, uv: (u, v) => [u, v] });
}
/** A palm: [trunk geo, crown geo], built once and instanced. */
export function buildPalm() {
  const g = new Geo(), H = 5.2, bend = t => 1.15 * t * t; g.use('wood').tube(Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [bend(t), t * H, 0]; }), t => 0.2 * (1 - t * 0.5) * (1 + 0.09 * Math.abs(Math.sin(t * 34))) + (t < 0.05 ? 0.06 : 0), { n: 30, seg: 9, c: t => mix('#b98a5a', '#8f6a45', 0.5 + 0.5 * Math.sin(t * 68)) });
  g.use('gloss'); for (let i = 0; i < 5; i++) { const a = i * 1.25; g.ball(bend(1) + Math.cos(a) * 0.2, H - 0.16, Math.sin(a) * 0.2, 0.13, 0.15, 0.13, { c: i % 2 ? '#8a5a3b' : '#7f9b3a', su: 9, sv: 7 }); }
  g.use('leaf'); for (let k = 0; k < 13; k++) { const a = k * 2.39996, ring = k / 13, up = lerp(0.85, 0.05, ring), len = 2.35 + 0.35 * Math.sin(k * 5), ca = Math.cos(a), sa = Math.sin(a), n = 11; const at = t => [bend(1) + ca * len * t * (1 - 0.16 * t), H + up * len * t - 1.15 * len * t * t * lerp(0.42, 0.62, ring), sa * len * t * (1 - 0.16 * t)];
    for (const s of [-1, 1]) { for (let i = 0; i < n; i++) { const t = 0.1 + i / n * 0.9, p = at(t), q = at(Math.min(1, t + 0.085)), w = 0.62 * Math.sin(Math.min(1, t * 0.86 + 0.16) * Math.PI) ** 0.6, tip = at(Math.min(1.05, t + 0.2)), c = shade(mix('#4fae4a', '#a8d655', t * 0.8 + 0.1 * Math.sin(k)), 0.75 + 0.35 * t), nx = -sa * s, nz = ca * s, d = -w * 0.45; const A = [p[0], p[1] + 0.02, p[2]], B = [q[0], q[1] + 0.02, q[2]], T = [tip[0] + nx * w, tip[1] + d, tip[2] + nz * w], u1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], u2 = [T[0] - A[0], T[1] - A[1], T[2] - A[2]]; let N = [u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]]; if (N[1] < 0) N = N.map(v => -v); const e = t * 0.9, i0 = g.vert(A, N, shade(c, 0.8), e, 0), i1 = g.vert(B, N, shade(c, 0.8), e, 0), i2 = g.vert(T, N, c, e, 1); g.b.idx.push(i0, i1, i2); } }
  }
  return g;
}
/** Two bush shapes for instancing: broad leaves and a flowering ball. */
export function buildBush(kind) {
  const g = new Geo(), r = rng(kind * 31 + 9); g.use('leaf');
  if (kind === 0) for (let i = 0; i < 16; i++) { const a = i * 2.39996, q = i / 16; leafBlade(g, [0, 0.05, 0], a, 0.65 + 0.4 * r(), lerp(1.25, 0.35, q), 0.17 + 0.05 * r(), mix('#2f8f4a', '#8fce5a', r() * 0.75), 4, 0.75); }
  else { for (let i = 0; i < 30; i++) { const k = i + 0.5, b = Math.acos(1 - k / 30), a = i * 2.39996, o = [Math.sin(b) * Math.cos(a) * 0.3, Math.cos(b) * 0.36 + 0.12, Math.sin(b) * Math.sin(a) * 0.3]; leafBlade(g, o, a, 0.32 + 0.12 * r(), Math.cos(b) * 1.1 + 0.1, 0.1, mix('#2a8245', '#74c057', r()), 3, 0.6); } for (let i = 0; i < 7; i++) { const b = Math.acos(1 - (i + 0.5) / 9), a = i * 2.39996 + 1, p = [Math.sin(b) * Math.cos(a) * 0.55, Math.cos(b) * 0.55 + 0.2, Math.sin(b) * Math.sin(a) * 0.55]; for (let k = 0; k < 5; k++) leafBlade(g, [p[0], p[1] + 0.02, p[2]], k / 5 * TAU, 0.13, 0.5, 0.05, i % 2 ? '#ff5f8f' : '#ff8a5a', 1, 0.8); } }
  return g;
}
