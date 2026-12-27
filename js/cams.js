// Every way of watching: behind somebody, like the telly, two faces at once, through their eyes, on your own two feet, or wherever you drag it.
// One of these has the camera whenever no scene is playing. Scenes belong to the director in stage.js.
import * as THREE from 'three';
import { get, set } from './store.js';
import { groundY } from './ground.js';
import { SEA } from './land.js';
import { PLACES } from './places.js';
import { clamp, lerp } from './geo.js';
import { qrot } from './rig.js';
import { Rig } from './studio.js';
import { VIEWS, SEEN, WALLS } from './views.js';

const V = () => new THREE.Vector3(), PI = Math.PI, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R = (a, b) => a + Math.random() * (b - a), ease = k => k * k * (3 - 2 * k), any = L => L[Math.random() * L.length | 0], calm = () => get().prefs.calm;
/** [id, name, icon, what it does]. The view from above is the map, which looks after itself. */
export const CAMS = [
  ['follow', 'Follow', 'behind', 'Stays with one person wherever they go'],
  ['drama', 'Drama', 'flame', 'Cuts to whatever is kicking off'],
  ['cinema', 'Cinematic', 'reel', 'Films one person like a movie'],
  ['split', 'Split screen', 'split', 'Both faces in a conversation'],
  ['eyes', 'Their eyes', 'eye', 'See what they see'],
  ['walk', 'Walk about', 'walk', 'Stroll round the island yourself'],
  ['free', 'Free camera', 'orbit', 'One finger turns, two fingers move'],
  ['map', 'From above', 'map', 'The whole island, and who is where'],
];
/** These need somebody to point at. */
export const NEEDS = new Set(['cinema', 'eyes']);
/** Inside the villa and its wings the rooms are open to the front only. */
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', FLAT = new Set(['lounge', 'sleep', 'swim', 'ring']);
const indoors = p => p.z < -4.7 && p.z > -13.3 && Math.abs(p.x) < 34.5 && p.y < 2.4, FRONT = 0.62, STEP = PI / 12;
/** How much a conversation wants a camera on it. */
export const HEAT = { row: 10, flirt: 8, deep: 5, gossip: 5, fun: 3 };
const CRAFT = new Set(['ski', 'boat']), LAND = [-92, -70, 92, 68];

/** The layers of WALLS, unpacked the first time they are needed. */
let layers; const wall = (k, x, z) => { const { nx, nz, c } = WALLS, i = Math.floor((x - WALLS.x) / c), j = Math.floor((z - WALLS.z) / c); if (i < 0 || j < 0 || i >= nx || j >= nz) return 0; layers ??= WALLS.L.map(t => { const o = new Uint8Array(nx * nz), b = atob(t); let at = 0, on = 0; for (let q = 0; q < b.length; ) { let n = 0, s = 0, v; do { v = b.charCodeAt(q++); n |= (v & 127) << s; s += 7; } while (v & 128); if (on) o.fill(1, at, at + n); at += n; on ^= 1; } return o; }); return layers[k][j * nx + i]; };

/** Is there nothing solid between two pairs of eyes? */
export function sees(ax, ay, az, bx, by, bz) { const d = Math.hypot(bx - ax, bz - az); for (let q = 0.35; q < d - 0.35; q += 0.26) { const t = q / d, X = ax + (bx - ax) * t, Z = az + (bz - az) * t, H = ay + (by - ay) * t - groundY(X, Z), k = H < 0.7 ? -1 : H < 1.6 ? 0 : H < 2.5 ? 1 : H < 3.6 ? 2 : -1; if (H < 0.1 || (k >= 0 && wall(k, X, Z))) return false; } return true; }

export class Cams {
  constructor(e) { this.e = e; this.mode = ''; this.idle = 99; this.off = [0, 0]; this.stick = [0, 0]; this.a = V(); this.b = V(); this.eye = V(); this.rig2 = new Rig(); this.cam2 = new THREE.PerspectiveCamera(); this.seen = new Map(); this.now = 0; this.side = 1; }
  get life() { return this.e.life; }

  /* ---------- what the player's hands do ---------- */
  /** A drag, in radians. True when it has been dealt with here. */
  turn(dx, dy) {
    this.idle = 0; const m = this.mode, G = this.foot; if (m === 'walk' && G) { G.mine = 1; G.yaw += dx * 1.05; G.pitch = clamp(G.pitch + dy * 0.95, -0.85, 0.75); return true; }
    if (m === 'eyes') { this.off[0] = clamp(this.off[0] + dx, -1.5, 1.5); this.off[1] = clamp(this.off[1] + dy, -0.6, 0.6); return true; }
    if (m === 'cinema' || m === 'drama' || m === 'split') { this.off[0] -= dx; this.off[1] = clamp(this.off[1] - dy, -0.5, 0.35); return true; } return false;
  }
  /** Two fingers slide the free camera over the ground. */
  get slides() { return this.mode === 'free' || (this.mode === 'follow' && !get().follow); }
  pan(dx, dy) { this.idle = 0; this.e.rig.slide(dx, dy, this.e.free?.h || innerHeight, LAND); }
  get zooms() { return this.mode !== 'walk' && this.mode !== 'eyes'; }

  /* ---------- finding a clear view ---------- */
  /** Where somebody settled can be seen from, as measured by a tool on the finished island: [close up, further back], one bit for every 15 degrees. */
  spot(r) { const a = r.at, P = a && r.state === 'stay' && PLACES[a.place]; if (!P || !(a.k >= 0) || !VIEWS[a.place] || Math.hypot(r.pos.x - a.s[0], r.pos.z - a.s[1]) > 1.2) return -1; const n = P.spots.length; return a.k < 100 ? a.k : a.k < 200 ? n + a.k - 100 : n + (P.sit?.length || 0) + a.k - 200; }
  views(r) { const i = this.spot(r); if (i < 0) return null; const q = VIEWS[r.at.place].substr(i * 12, 12); return q.length < 12 ? null : [parseInt(q.slice(0, 6), 16), parseInt(q.slice(6), 16)]; }
  /** Is there a wall, a parasol or somebody else between the camera and this person? r: a resident, or anything with a pos. */
  blocked(r, az, pol, h, skip = [], sure = false) {
    const p = r.pos, W = sure ? [0xffffff, 0xffffff] : this.views(r), S = W ? [] : this.e.island.v.shades, N = this.e.island.v.nets || [], d = h / 2 / Math.tan(17 * PI / 180), up = Math.cos(pol) * d, out = Math.sin(pol) * d, dx = Math.sin(az) * out, dz = Math.cos(az) * out; if (W) { const M = W[h > 2 ? 1 : 0], q = az / STEP, on = i => M >> (((i % 24) + 24) % 24) & 1; if (!on(Math.floor(q)) || !on(Math.ceil(q))) return true; }
    for (const [x0, z0, x1, z1, y0, y1] of N) { const ex = x1 - x0, ez = z1 - z0, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((x0 - p.x) * ez - (z0 - p.z) * ex) / D, u = ((x0 - p.x) * dz - (z0 - p.z) * dx) / D, Y = p.y + 0.95 + up * t; if (t > 0.02 && t < 1.05 && u > -0.05 && u < 1.05 && Y > y0 - 0.25 && Y < y1 + 0.25) return true; }
    if (!W) for (let q = 0.55; q < out + 0.2; q += 0.32) { const t = q / out, X = p.x + dx * t, Z = p.z + dz * t, H = p.y + 1 + up * t - groundY(X, Z), k = H < 0.7 ? -1 : H < 1.6 ? 0 : H < 2.5 ? 1 : H < 3.6 ? 2 : -1; if (H < 0.1 || (k >= 0 && wall(k, X, Z))) return true; }
    for (let t = 0.2; t < 1.12; t += 0.08) { const X = p.x + dx * t, Z = p.z + dz * t, Y = p.y + 0.85 + up * t, wide = Math.max(0, 1 - t) * h * 0.3; for (const [x, z, q, y] of S) if (Y > y - 0.45 && Y < y + 0.4 && Math.hypot(X - x, Z - z) < q + 0.2 + wide) return true; if (t > 0.25) for (const q of this.life.list) if (!q.off && q !== r && q.pos !== p && !skip.includes(q) && Math.hypot(X - q.pos.x, Z - q.pos.z) < 0.5 && Math.abs(Y - q.pos.y - 0.8) < 0.8) return true; } return false;
  }
  /** Keep the camera on the open side of a room, for somebody on the move. */
  open(p, az) { return indoors(p) ? clamp(wrap(az), -FRONT, FRONT) : az; }
  /** The first of some angles that shows these people clearly, or else the nearest one that does. */
  clear(who, L, pol, h, skip = [], far = 12) {
    const Q = Array.isArray(who) ? who : [who], fit = a => !Q.some(r => this.blocked(r, a, pol, h, Q.concat(skip))), known = Q.every(r => r.at && this.views(r)); if (!known) L = L.map(a => this.open(Q[0].pos, a)); const a = L.find(fit); if (a !== undefined) return a; if (known || !indoors(Q[0].pos)) for (let i = 1; i <= far; i++) for (const s of [1, -1]) if (fit(L[0] + s * i * STEP)) return L[0] + s * i * STEP; return this.open(Q[0].pos, L[0]);
  }
  /** Somebody who has settled: the direction that shows most of them, rather from the front, with nobody standing in the way. */
  best(r, i, yaw, pol, h) {
    const S = SEEN[r.at.place]?.substr(i * 36, 36); if (S?.length !== 36) return null; const v = n => { const c = A64.indexOf(S[(n % 72) >> 1]); return (n & 1 ? c & 7 : c >> 3) / 7; }, flat = FLAT.has(r.at.s[3]), L = []; for (let n = 0; n < 72; n++) { const az = n * PI / 36, w = Math.abs(wrap(az - yaw)); L.push([v(n) * 0.5 + (v(n + 1) + v(n + 71)) * 0.25 - (flat ? 0 : Math.max(0, w - 0.75) * 0.4 + Math.max(0, 0.25 - w) * 0.12), az]); }
    L.sort((a, b) => b[0] - a[0]); for (const [k, az] of L) { if (k < 0.3) break; if (!this.blocked(r, az, pol, h, [], true)) return az; } return null;
  }
  /** A good angle on one person, a little to the side of where they face. */
  angle(p, yaw, pol = 1.22, h = 3.1) { const r = this.life.list.find(q => q.pos === p) || { pos: p }, i = r.at ? this.spot(r) : -1; const az = i >= 0 ? this.best(r, i, yaw, pol, h) : null; if (az !== null) return az; const free = !indoors(p) || this.views(r); return this.clear(r, free ? [0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2, -2, 2.7].map(o => yaw + o) : [0.3, -0.3, 0, 0.6, -0.6], pol, h); }
  /** Which side of two people to stand, so nobody swaps places on screen. */
  sideOf(a, b) { const L = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z), room = indoors(a.pos), s = q => { const az = L + q * PI / 2; return Math.cos(a.av.group.rotation.y - az) + Math.cos(b.av.group.rotation.y - az) + (room ? 2 * Math.cos(az) : 0) - (this.blocked(a, az, 1.36, 2.6, [b]) ? 1.6 : 0) - (this.blocked(b, az, 1.36, 2.6, [a]) ? 1.6 : 0); }; return s(1) >= s(-1) ? 1 : -1; }

  /* ---------- the loop ---------- */
  /** Aim. Returns true when it has placed the camera itself and set the point everything is measured from. */
  frame(dt, s, cam, W, H, rect, f) {
    this.now += dt; const Q = this.e.rig, mode = CAMS.some(c => c[0] === s.cam) && s.cam !== 'map' ? s.cam : 'follow'; if (mode !== this.mode) this.swap(mode, f); this.idle = Q.held ? 0 : this.idle + dt; if (this.idle > 2.2) { const k = Math.exp(-dt * 1.8); this.off[0] *= k; this.off[1] *= k; }
    Q.fov = 34; Q.far = 900; Q.floor = 0.25; Q.rate = 3.4; Q.lim = { pol: [0.45, 1.5], zoom: [0.35, 1.8] }; const done = this[mode + '_'](dt, s, cam, W, H, rect, f) === true, r = mode === 'drama' ? this.sub?.a : mode === 'split' ? this.pair?.a : f; this.quiet = mode !== 'walk' && mode !== 'free' && (r ? !r.talk && !(r.hot && this.life.now - r.hot.at < 5) : mode === 'split'); return done;
  }
  /** Change over from one way of watching to another. */
  swap(mode, f) {
    const was = this.mode, Q = this.e.rig; this.mode = mode; this.bare(); for (const r of this.life?.list || []) if (r.av.look3 === this.eye) r.av.look3 = null; if (was === 'walk' && this.foot) { const G = this.foot; Object.assign(Q.b, { x: G.x + Math.sin(G.yaw) * 2.4, y: G.y + 0.8, z: G.z + Math.cos(G.yaw) * 2.4, az: G.yaw + PI, pol: 1.2, h: 3.4, w: 2.6 }); Q.a = { ...Q.b }; } this.foot = null; this.shot = this.sub = this.key = null; this.off = [0, 0]; this.stick = [0, 0]; this.idle = 99; Q.zoom = 1; const s = get(); if (s.onair || s.duo || s.near) set({ onair: null, duo: null, near: null });
    if (mode === 'free') { const h = clamp(Q.need || 6, 3, 16); Q.to({ h, w: h * 0.6, y: Math.max(Q.b.y, 0.8) }); } if (mode === 'walk') this.land(f);
  }
  /** The person a camera needs, when nobody has been picked: whoever is nearest, or a talker. */
  someone() { const L = this.life.list.filter(r => !r.off), v = this.e.v; return L.sort((a, b) => a.pos.distanceTo(v) - (a.talk ? 6 : 0) - b.pos.distanceTo(v) + (b.talk ? 6 : 0))[0] || null; }

  /* ---------- follow ---------- */
  follow_(dt, s, cam, W, H, rect, f) {
    const Q = this.e.rig, B = Q.b; if (!f) { this.key = null; Q.update(dt, cam, W, H, rect); return; }
    const O = this.e.days?.outings?.of(f.p.id); if (O?.view && (f.state === 'stay' || f.state === 'act')) return this.outing_(dt, cam, W, H, rect, f, O);
    const p = f.pos, t = f.talk, q = t && (t.a === f ? t.b : t.a), o = q && !(t.walk > 0) && q.pos.distanceTo(p) < 5 ? q : null, yaw = f.av.group.rotation.y, craft = CRAFT.has(f.at?.s[3]) && f.state === 'stay' && !!f.ride; let left = this.e.tape.on && f.state === 'walk' ? 9 : 0; if (f.state === 'walk' && f.path) { let q = [p.x, p.z]; for (let i = f.i; i < f.path.length && left < 9; i++) { left += Math.hypot(f.path[i][0] - q[0], f.path[i][1] - q[1]); q = f.path[i]; } }
    const way = o ? 't' : craft ? 'c' : left > 5 || (this.key === f.p.id + 'w' && left > 1.2) ? 'w' : 's', key = f.p.id + way, mine = this.idle < 5; if (key !== this.key) { const fresh = !this.key?.startsWith(f.p.id); this.key = key; if (fresh) { Q.zoom = 1; this.trail = undefined; this.side = Math.random() < 0.5 ? 1 : -1; } if (fresh || !mine) { const az = o ? this.pairAngle(f, o, t) : way === 's' ? this.angle(p, yaw) : B.az; B.az += wrap(az - B.az); B.pol = o ? 1.32 : craft ? 1.14 : 1.22; } }
    const gap = o ? Math.hypot(p.x - o.pos.x, p.z - o.pos.z) : 0, k = o ? 0.5 : 0; Object.assign(B, { x: lerp(p.x, o?.pos.x ?? 0, k), y: lerp(p.y, o?.pos.y ?? 0, k) + (craft ? 0.9 : 0.74), z: lerp(p.z, o?.pos.z ?? 0, k), h: craft ? 5.4 : o ? 2.5 : way === 'w' ? 3.2 : 2.8, w: craft ? 4 : o ? gap + 1.5 : way === 'w' ? 2.3 : 2 });
    if (!mine && (way === 'w' || craft)) { if (!craft && (this.trail === undefined || (this.wt -= dt) < 0)) { this.wt = 0.5; const o = this.trail ?? PI - 0.5 * this.side; this.trail = wrap(this.clear(f, [o, PI - 0.5, PI + 0.5, PI, 1.9, -1.9, 1.2, -1.2, 0.4, -0.4].map(a => yaw + a), 1.2, 3.2) - yaw); } const want = yaw + (craft ? PI - 0.5 * this.side : this.trail); B.az += wrap(want - B.az) * (1 - Math.exp(-dt * (craft ? 1.6 : 1.1))); } if (craft) Q.rate = 5; if (!mine && way === 'w') { const c = cam.position, roof = this.e.island.v.shades.some(([x, z, r, y]) => r && c.y > y - 1 && c.y < y + 1.3 && Math.hypot(c.x - x, c.z - z) < r + 0.7); this.duck = (this.duck || 0) + ((roof ? 1 : 0) - (this.duck || 0)) * (1 - Math.exp(-dt * (roof ? 5 : 1.4))); B.pol = 1.22 + 0.24 * this.duck; } Q.update(dt, cam, W, H, rect);
  }
  /** A date or a get-together: the view its script asks for, until the player turns the camera. */
  outing_(dt, cam, W, H, rect, f, O) {
    const Q = this.e.rig, B = Q.b, V = O.view, mine = this.idle < 5, key = f.p.id + 'o' + V.n, yaw = f.av.group.rotation.y; if (key !== this.key) { if (!this.key?.startsWith(f.p.id)) Q.zoom = 1; this.key = key; if (!mine) { B.az += wrap((V.chase && !V.side ? yaw : 0) + V.az - B.az); B.pol = V.pol; } }
    let x = V.x, y = V.y, z = V.z; const t = O.t?.line && !V.chase && !mine && !calm() ? O.t : null, s = t && (t.who ? t.a : t.b), q = t && (t.who ? t.b : t.a); if (!mine && !V.chase) { const lean = s && q && s !== q ? clamp(wrap(Math.atan2(q.pos.x - s.pos.x, q.pos.z - s.pos.z) - V.az) * 0.5, -0.42, 0.42) : 0, want = V.az + lean * (V.lean ?? 1); B.az += wrap(want - B.az) * (1 - Math.exp(-dt * 0.9)); } if (V.chase) { const m = V.both && this.life.list.find(r => r !== f && O.ids.includes(r.p.id)), k = m ? 0.5 : 0; x = lerp(f.pos.x, m?.pos.x ?? 0, k); y = lerp(f.pos.y, m?.pos.y ?? 0, k) + 0.85; z = lerp(f.pos.z, m?.pos.z ?? 0, k); if (!mine) B.az += wrap((V.side ? 0 : yaw) + V.az - B.az) * (1 - Math.exp(-dt * 1.5)); Q.rate = 5; const lead = dt > 0 && V.px !== undefined ? [clamp((x - V.px) / dt, -12, 12) / 5, clamp((z - V.pz) / dt, -12, 12) / 5] : [0, 0]; V.px = x; V.pz = z; x += lead[0]; z += lead[1]; } Object.assign(B, { x, y, z, h: V.h, w: V.w }); Q.update(dt, cam, W, H, rect);
  }
  pairAngle(a, b, t) { if (t?.az !== undefined && !t.walk) return this.clear([a, b], [0, 0.3, -0.3, 0.6, -0.6].map(o => t.az + o), 1.32, 2.6); const L = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z), s = this.sideOf(a, b); return this.clear([a, b], [1.25, 1.57, 0.9, 1.9].map(o => L + s * o), 1.32, 2.6); }

  /* ---------- free ---------- */
  free_(dt, s, cam, W, H, rect) { const Q = this.e.rig, B = Q.b, [x, y] = this.stick; Q.lim = { pol: [0.28, 1.52], zoom: [0.22, 5] }; Q.rate = 6; if (x || y) Q.slide(-x * dt * 420, y * dt * 420, rect.h, LAND); B.y += (Math.max(groundY(B.x, B.z), 0) + 0.8 - B.y) * (1 - Math.exp(-dt * 3)); Q.update(dt, cam, W, H, rect); }

  /* ---------- like the telly ---------- */
  cinema_(dt, s, cam, W, H, rect, f) { const a = f || this.someone(); if (!a) return this.follow_(dt, s, cam, W, H, rect); this.shoot(dt, this.about(a), cam, W, H, rect); }
  /** Somebody, and whoever they are talking to. */
  about(a) { const q = a.talk, t = q && !(q.walk > 0) && q.a.pos.distanceTo(q.b.pos) < 5 ? q : null; return { key: a.p.id + (t ? 't' + t.id : a.state === 'walk' ? 'w' : a.ride ? 'r' : 's'), a, b: t ? (t.a === a ? t.b : t.a) : null, t }; }
  drama_(dt, s, cam, W, H, rect) { const sub = this.lead(s, dt); if (!sub) return this.follow_(dt, s, cam, W, H, rect); this.shoot(dt, sub, cam, W, H, rect); }
  /** What is most worth watching right now. It stays with something for a while before it looks elsewhere. */
  lead(s, dt) {
    const cur = this.sub, T = this.life.talks, ok = r => !r.off && (!s.story || s.story.includes(r.p.id)); if (cur) { cur.on += dt; const k = cur.t ? cur.t.id : cur.a.p.id; this.seen.set(k, (this.seen.get(k) || 0) + dt); } for (const [k, v] of this.seen) { const n = v - dt * 0.12; n <= 0 ? this.seen.delete(k) : this.seen.set(k, n); }
    const gone = !cur || cur.a.off || (cur.t && !T.includes(cur.t)); if (cur && gone && (cur.end = (cur.end || 0) + dt) < 1.3 && !cur.a.off) return cur; if (cur && !gone && cur.on < 3.5) return cur;
    const old = id => (this.seen.get(id) || 0), L = []; for (const t of T) if (!(t.walk > 0) && (ok(t.a) || ok(t.b))) L.push([(HEAT[t.kind] || 3) + (t.big || 0) + (this.life.now - t.born < 6 ? 3 : 0) + (s.story && ok(t.a) && ok(t.b) ? 8 : 0) - old(t.id) * 0.4, { t, a: t.a, b: t.b }]); for (const r of this.life.list) if (ok(r) && !r.talk) L.push([(r.hot && this.life.now - r.hot.at < 5 ? r.hot.v : 0) + (r.ride?.sport ? 2.4 : r.ride ? 2 : r.state === 'walk' ? 0.9 : 1.3) - old(r.p.id) * 0.3 + (r.lucky ??= Math.random()) * 0.6, { a: r, b: null }]);
    L.sort((a, b) => b[0] - a[0]); const top = L[0]; if (!top) return gone ? null : cur; const same = cur && !gone && (cur.t ? cur.t === top[1].t : cur.a === top[1].a); if (same) return cur; if (cur && !gone && cur.on < (cur.t ? 16 : 7)) { const mine = L.find(x => (cur.t ? x[1].t === cur.t : x[1].a === cur.a && !x[1].t)); if (mine && top[0] < mine[0] + 4) return cur; }
    const { t, a, b } = top[1]; this.sub = { key: t ? 't' + t.id : a.p.id + a.state, a, b, t, on: 0 }; const place = this.life.whereabouts(a); set({ onair: { ids: [a, b].filter(Boolean).map(r => r.p.id), kind: t?.kind || null, what: t?.what || null, place, n: Math.random() }, place }); if (t?.kind) this.e.stageLight?.(t.kind); return this.sub;
  }
  /** Film something: pick shots, cut between them, and follow the speaker. */
  shoot(dt, sub, cam, W, H, rect) {
    const Q = this.e.rig, was = this.shot; if (was) was.t += dt; const t = sub.t, flip = was && t && was.key === sub.key && t.who !== was.who; if (flip) { was.who = t.who; was.flip = Math.random() < 0.68; } if ((!was || (was.key !== sub.key && was.t > (was.a === sub.a ? 1.8 : 0)) || was.t > was.dur || (was.flip && was.t > 2.4)) && (!was || this.idle > 2.2 || was.a.off)) this.next(sub);
    const sh = this.shot, o = this.aim(sh); o.az += this.off[0]; o.pol = clamp(o.pol + this.off[1], 0.5, 1.57); o.az = Q.b.az + wrap(o.az - Q.b.az); Object.assign(Q.b, o); Q.rate = 4.2; Q.floor = 0.2; if (sh.snap) { Q.a = { ...Q.b }; Q.z = Q.zoom; Q.up = 0; sh.snap = false; } Q.update(dt, cam, W, H, rect);
  }
  next(sub) {
    const { a, b, t } = sub, was = this.shot, first = !was || was.key !== sub.key, wet = this.life.wet(a.pos), craft = CRAFT.has(a.at?.s[3]) && a.state === 'stay' && a.ride, L = b ? (first ? ['two', 'two', 'wide'] : ['over', 'over', 'face', 'face', 'two']) : craft ? ['chase', 'beside', 'far'] : a.state === 'walk' ? ['lead', 'track', 'behind'] : a.ride?.sport ? ['front', 'orbit', 'wide', 'low'] : wet ? ['front', 'orbit', 'wide'] : ['front', 'close', 'orbit', 'low', 'crane', 'wide'], ok = L.filter(k => k !== was?.k || k === 'over' || k === 'face'); if (first && b) this.side = this.sideOf(a, b);
    const s = this.side, sh = { k: any(ok), key: sub.key, a, b, t: 0, dur: R(4.6, 7.6), who: t?.who, side: b ? s : Math.random() < 0.5 ? 1 : -1, snap: true }, yaw = a.av.group.rotation.y + (a.av.ly || 0); if (b) { const talks = t && (t.who ? t.a : t.b), F = talks && Math.random() < 0.76 ? talks : a === talks ? b : a, G = F === a ? b : a; sh.on = F; const base = Math.atan2(G.pos.x - F.pos.x, G.pos.z - F.pos.z), q = F === a ? s : -s; if (sh.k === 'over' || sh.k === 'face') { const w = sh.k === 'over' ? 0.52 : 0.72, az = this.clear(F, [w, w + 0.25, w - 0.25, w + 0.5].map(o => base + q * o), 1.42, 1.6, [G], 4); if (Math.cos(az - base) < 0.15) sh.k = 'two'; else sh.az = az; } if (sh.az === undefined) sh.az = this.clear([a, b], [1.57, 1.2, 1.9, 0.85].map(o => Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) + s * o), sh.k === 'wide' ? 1.16 : 1.36, sh.k === 'wide' ? 4.6 : 2.4); }
    else if (sh.k === 'wide') { const P = PLACES[this.life.whereabouts(a)]; sh.P = P; sh.az = P ? P.cam[0] : yaw; } else sh.az = this.clear(a, sh.k === 'close' ? [0.3, -0.3, 0.6, -0.6, 0] .map(o => yaw + o) : [0.4 * sh.side, -0.4 * sh.side, 0.9 * sh.side, -0.9 * sh.side, 1.4, -1.4, 2.2].map(o => yaw + o), sh.k === 'low' ? 1.5 : 1.3, sh.k === 'close' ? 1.4 : 2.8); return (this.shot = sh);
  }
  /** Where the camera is for a shot, right now. */
  aim(sh) {
    const q = calm() ? 0 : ease(clamp(sh.t / sh.dur)), a = sh.a, b = sh.b, A = a.av.face(this.a), p = a.pos, yaw = a.av.group.rotation.y, s = sh.side, on = az => (this.views(a) ? az : this.open(p, az));
    if (b) { const B = b.av.face(this.b), gap = Math.hypot(A.x - B.x, A.z - B.z), M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, z: (A.z + B.z) / 2 }; if (sh.k === 'wide') return { x: M.x, y: M.y - 0.15, z: M.z, az: sh.az + 0.18 * q * s, pol: 1.17, h: 4.8 - 0.8 * q, w: gap + 3.4 - 0.7 * q }; if (sh.k === 'two') return { x: M.x, y: M.y - 0.22, z: M.z, az: sh.az + 0.12 * q * s, pol: 1.37, h: 2.3 - 0.35 * q, w: gap + 1.45 - 0.25 * q }; const [F, G] = sh.on === a ? [A, B] : [B, A], c = sh.k === 'over' ? 0.14 : 0.04; return { x: lerp(F.x, G.x, c), y: F.y - 0.1, z: lerp(F.z, G.z, c), az: sh.az, pol: 1.43, h: (c > 0.1 ? 1.6 : 1.28) - 0.13 * q, w: (c > 0.1 ? 1.36 : 1.1) - 0.1 * q }; }
    const at = (h, w, pol, az, y = 0.74) => ({ x: p.x, y: p.y + y, z: p.z, az, pol, h, w }); switch (sh.k) {
      case 'close': return { x: A.x, y: A.y - 0.05, z: A.z, az: sh.az, pol: 1.45, h: 1.24 - 0.14 * q, w: 1.08 - 0.12 * q };
      case 'orbit': return at(3, 2.3, 1.2, on(sh.az + 0.75 * s * q)); case 'low': return at(2.5 - 0.3 * q, 1.8, 1.53, sh.az, 0.62); case 'crane': return at(lerp(7.4, 2.7, q), lerp(5, 2, q), indoors(p) ? 1.12 : lerp(0.8, 1.27, q), sh.az);
      case 'wide': { const P = sh.P, k = P ? 0.45 : 0; return { x: lerp(p.x, P?.at[0] ?? 0, k), y: lerp(p.y + 0.7, P?.at[1] ?? 0, k), z: lerp(p.z, P?.at[2] ?? 0, k), az: on(sh.az + 0.22 * s * (q - 0.5)), pol: P ? P.cam[1] + 0.08 : 1.1, h: 6.6 - 1.3 * q, w: 5 - q }; }
      case 'lead': return at(2.5, 1.8, 1.34, on(yaw + 0.42 * s)); case 'track': return at(2.6, 2, 1.38, on(yaw + 1.32 * s)); case 'behind': return at(3.2, 2.3, 1.2, on(yaw + PI - 0.4 * s));
      case 'chase': return at(5.2, 4, 1.24, yaw + PI - 0.36 * s, 0.9); case 'beside': return at(4.4, 3.6, 1.38, yaw + 1.15 * s, 0.9); case 'far': return at(15 - 3 * q, 11 - 2 * q, 1.2, sh.az, 1);
      default: return { x: A.x, y: A.y - 0.3, z: A.z, az: on(sh.az + 0.1 * s * q), pol: 1.33, h: 2.25 - 0.35 * q, w: 1.7 - 0.25 * q }; }
  }

  /* ---------- both faces ---------- */
  split_(dt, s, cam, W, H, rect, f) {
    const T = this.life.talks; let t = this.pair; if (t && !T.includes(t)) { this.over = (this.over || 0) + dt; if (this.over > 1.1 || t.a.off || t.b.off) t = this.pair = null; } if (this.want) { if (T.includes(this.want)) t = this.want; this.want = null; } if (!t) t = f?.talk || T.filter(x => !x.a.off && !x.b.off).sort((x, y) => (HEAT[y.kind] || 3) - (HEAT[x.kind] || 3) - (this.seen.get(y.id) || 0) + (this.seen.get(x.id) || 0))[0] || null; if (t !== this.pair) { this.pair = t; this.over = 0; this.key = null; }
    if (!t) { if (s.duo) set({ duo: null }); if (!this.wait_) { this.wait_ = 1; set({ onair: { wait: 1 } }); } const one = f || this.someone(); return one ? this.shoot(dt, this.about(one), cam, W, H, rect) : this.follow_(dt, s, cam, W, H, rect); }
    this.seen.set(t.id, (this.seen.get(t.id) || 0) + dt); const Q = this.e.rig, Q2 = this.rig2, a = f && (t.a === f || t.b === f) ? f : t.a, b = t.a === a ? t.b : t.a, flat = rect.w > rect.h * 1.15, cut = Math.round(flat ? rect.x + rect.w / 2 : rect.y + rect.h / 2), snap = this.key !== t.id, base = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); if (snap) { this.key = t.id; this.side = this.sideOf(a, b); this.az2 = [[a, b, base, this.side], [b, a, base + PI, -this.side]].map(([F, G, L, q]) => this.clear(F, [0.9, 1.1, 0.72, 1.3, 0.55].map(o => L + q * o), 1.42, 1.5, [G], 3)); }
    if (this.wait_) this.wait_ = 0; const d = s.duo; if (!d || d.a !== a.p.id || d.b !== b.p.id || d.cut !== cut || d.flat !== flat) set({ duo: { a: a.p.id, b: b.p.id, cut, flat }, onair: null, place: this.life.whereabouts(a) });
    const push = calm() ? 0 : Math.min(1, (this.seen.get(t.id) || 0) / 14), look = (r, G, az, Z) => { const F = r.av.face(this.a), g = G.av.face(this.b); az += this.off[0]; Object.assign(Z.b, { x: lerp(F.x, g.x, 0.05), y: F.y - 0.09, z: lerp(F.z, g.z, 0.05), az: Z.b.az + wrap(az - Z.b.az), pol: clamp(1.43 + this.off[1], 0.6, 1.57), h: 1.22 - 0.14 * push, w: 1.12 - 0.1 * push }); Z.fov = 34; Z.far = 900; Z.floor = 0.2; Z.rate = 4.2; Z.lim = Q.lim; if (snap) { Z.a = { ...Z.b }; Z.z = Q.zoom; Z.up = 0; } };
    look(a, b, this.az2[0], Q); look(b, a, this.az2[1], Q2); Q2.zoom = Q.zoom; Q.update(dt, cam, W, H, flat ? { ...rect, w: cut - rect.x } : { ...rect, y: rect.y + 30, h: cut - rect.y - 30 }); const w = flat ? W - cut : W, h = flat ? H : H - cut; Q2.update(dt, this.cam2, w, h, flat ? { x: 0, y: rect.y, w: rect.x + rect.w - cut, h: rect.h } : { x: rect.x, y: 0, w: rect.w, h: rect.y + rect.h - cut }); this.twin = { w, h, cut, flat };
  }
  /** Above somebody's head in a split screen, in pixels of the whole picture. */
  over_(r, two, cam, W, H) { const t = this.twin, p = r.av.face(V(), 0.5).project(two ? this.cam2 : cam); if (p.z > 1) return null; const w = two ? t.w : W, h = two ? t.h : H; return [(p.x + 1) / 2 * w + (two && t.flat ? t.cut : 0), (1 - p.y) / 2 * h + (two && !t.flat ? t.cut : 0)]; }
  /** The other half of a split screen is drawn first, then laid over the main picture. */
  second(gl, scene, W, H) {
    const t = this.twin, S = gl.shadowMap; if (!t) { if (this.quad?.visible) { this.quad.visible = false; S.autoUpdate = true; } return; } const k = gl.getPixelRatio(), w = Math.max(2, Math.floor(t.w * k)), h = Math.max(2, Math.floor(t.h * k)); if (!this.rt) this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); else if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    if (!this.quad) { this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: true, depthWrite: true, uniforms: { tPic: { value: this.rt.texture }, uFrom: { value: new THREE.Vector2(-1, -1) }, uTo: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'uniform vec2 uFrom; uniform vec2 uTo; varying vec2 vAt;\nvoid main() { vAt = position.xy * 0.5 + 0.5; gl_Position = vec4( mix( uFrom, uTo, vAt ), -0.9999, 1.0 ); }', fragmentShader: 'uniform sampler2D tPic; varying vec2 vAt;\nvoid main() {\ngl_FragColor = vec4( texture2D( tPic, vAt ).rgb, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.quad.frustumCulled = false; this.quad.renderOrder = -1000; this.e.root.add(this.quad); }
    const U = this.quad.material.uniforms; t.flat ? (U.uFrom.value.set(t.cut / W * 2 - 1, -1), U.uTo.value.set(1, 1)) : (U.uFrom.value.set(-1, -1), U.uTo.value.set(1, 1 - t.cut / H * 2)); this.quad.visible = false; const to = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = true; S.autoUpdate = true; gl.setRenderTarget(this.rt); gl.render(scene, this.cam2); gl.setRenderTarget(to); gl.autoClear = auto; S.autoUpdate = false; this.quad.visible = true;
  }

  /* ---------- through their eyes ---------- */
  eyes_(dt, s, cam, W, H, rect, f) {
    if (!f) { const r = this.someone(); if (r) set({ follow: r.p.id }); return this.follow_(dt, s, cam, W, H, rect); } this.peer(dt, cam, W, H, rect, f); return true;
  }
  /** Nobody is being looked through any more: give them their body back. */
  bare() { if (this.hid) { this.hid.av.body.visible = true; this.hid = null; } }
  /** Look out of somebody's head, at whoever they are talking to or wherever they face. Scenes use this too. */
  peer(dt, cam, W, H, rect, f) {
    if (this.hid !== f) { if (this.hid) this.hid.av.body.visible = true; this.hid = f; this.ey = null; } f.av.body.visible = false;
    const h = f.av.hw, p = f.av.face(this.a), d = h ? qrot(h.q, [0, 0, 1]) : [Math.sin(f.av.group.rotation.y), 0, Math.cos(f.av.group.rotation.y)]; let yaw = Math.atan2(d[0], d[2]), pitch = Math.asin(clamp(d[1], -1, 1)) * 0.8; const l = (f.talk || f.state === 'act') && f.av.look3; if (l) { yaw = Math.atan2(l.x - p.x, l.z - p.z); pitch = Math.atan2(l.y - 0.06 - p.y, Math.hypot(l.x - p.x, l.z - p.z)); } const E = (this.ey ??= { yaw, pitch }), k = 1 - Math.exp(-dt * (l ? 4 : 3)); E.yaw += wrap(yaw - E.yaw) * k; E.pitch += (clamp(pitch, -0.7, 0.6) - E.pitch) * k;
    this.stand(cam, W, H, rect, p.x + Math.sin(E.yaw) * 0.1, p.y + 0.04, p.z + Math.cos(E.yaw) * 0.1, E.yaw + this.off[0], clamp(E.pitch + this.off[1], -1.2, 1.2), (E.wide = (E.wide || 0) + ((l && Math.hypot(l.x - p.x, l.z - p.z) < 1.5 ? 1 : 0) - (E.wide || 0)) * k));
  }

  /* ---------- on foot ---------- */
  /** Come down to earth near whatever was on screen, looking at it. */
  land(f) { const B = this.e.rig.a, c = f ? f.pos : { x: B.x, z: B.z }, N = this.e.island.nav, az = f ? this.angle(f.pos, f.av.group.rotation.y) : B.az; let best = null; for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, PI]) for (const d of f ? [2.3, 3.2] : [3, 4.5, 6]) { const x = c.x + Math.sin(az + o) * d, z = c.z + Math.cos(az + o) * d; if (!best && this.stands(x, z)) best = [x, z]; } best ??= N.open(c.x, c.z) || [c.x, c.z]; const [x, z] = best; this.foot = { x, z, y: groundY(x, z), yaw: Math.atan2(c.x - x, c.z - z), pitch: -0.06, vx: 0, vz: 0, step: 0 }; }
  /** Walk about somewhere else on the island. */
  visit(P) { this.e.rig.a = { ...this.e.rig.a, x: P.at[0], z: P.at[2], az: P.cam[0] }; this.land(); }
  /** Could a visitor stand here? */
  stands(x, z, from) {
    if (x < LAND[0] || x > LAND[2] || z < LAND[1] || z > LAND[3]) return false; const y = groundY(x, z); if (y < SEA + 0.02 || (from !== undefined && Math.abs(y - from) > 0.42)) return false; const N = this.e.island.nav; let inside = false; for (const q of N.zones) { if (!q.has(x, z)) continue; const c = q.cell(x, z); if (!q.g[c[1] * q.nx + c[0]]) return true; inside = true; } if (!inside) return !wall(0, x, z);
    for (const l of N.links) for (let i = 1; i < l.pts.length; i++) { const [ax, az] = l.pts[i - 1], [bx, bz] = l.pts[i], dx = bx - ax, dz = bz - az, k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); if (Math.hypot(x - ax - dx * k, z - az - dz * k) < 0.75) return true; } return false;
  }
  walk_(dt, s, cam, W, H, rect, f) {
    const G = this.foot || (this.land(), this.foot), [sx, sy] = this.stick; if (sx || sy) G.mine = 1; if (f && !G.mine) { G.yaw += wrap(Math.atan2(f.pos.x - G.x, f.pos.z - G.z) - G.yaw) * (1 - Math.exp(-dt * 5)); } const push = Math.min(1, Math.hypot(sx, sy)), v = push > 0.94 ? 4 : 2.3, fx = Math.sin(G.yaw), fz = Math.cos(G.yaw), k = 1 - Math.exp(-dt * 9); G.vx += ((fx * sy - fz * sx) * v - G.vx) * k; G.vz += ((fz * sy + fx * sx) * v - G.vz) * k; const nx = G.x + G.vx * dt, nz = G.z + G.vz * dt; if (this.stands(nx, nz, G.y)) { G.x = nx; G.z = nz; } else if (this.stands(nx, G.z, G.y)) { G.x = nx; G.vz = 0; } else if (this.stands(G.x, nz, G.y)) { G.z = nz; G.vx = 0; } else G.vx = G.vz = 0; for (const r of this.life.list) { if (r.off || Math.abs(r.pos.y - G.y) > 1.2) continue; const dx = G.x - r.pos.x, dz = G.z - r.pos.z, d = Math.hypot(dx, dz) || 0.01; if (d > 1.15) continue; const q = (1.15 - d) * Math.min(1, dt * 9), X = G.x + dx / d * q, Z = G.z + dz / d * q; if (this.stands(X, Z, G.y)) { G.x = X; G.z = Z; } else if (this.stands(G.x - dz / d * q, G.z + dx / d * q, G.y)) { G.x -= dz / d * q; G.z += dx / d * q; } } G.y += (groundY(G.x, G.z) - G.y) * (1 - Math.exp(-dt * 11)); const sp = Math.hypot(G.vx, G.vz); G.step += sp * dt * 3.4;
    const y = G.y + 1.24 + (calm() ? 0 : Math.sin(G.step * 2) * 0.018 * Math.min(1, sp)); this.stand(cam, W, H, rect, G.x, y, G.z, G.yaw, G.pitch);
    // people notice a visitor
    let near = null, best = 2.7; for (const r of this.life.list) { if (r.off) continue; const dx = r.pos.x - G.x, dz = r.pos.z - G.z, d = Math.hypot(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - G.yaw)), free = r.state === 'stay' && !r.talk && !r.ride?.busy && r.at?.s[3] !== 'sleep'; if (d < 3 && a < 0.8 && free) { if (!r.av.look3) r.av.look3 = this.eye; if (r.av.look3 === this.eye && (r.hi ?? -99) < this.now - 50 && d < 2.6) { r.hi = this.now; r.av.play('wave', 1.9); r.av.pass?.('Happy', 0.8, 3); } } else if (r.av.look3 === this.eye) r.av.look3 = null; const q = d + a * 1.4; if (q < best && a < 0.7) { best = q; near = r.p.id; } } this.eye.set(G.x, y, G.z); if (near !== (s.near || null)) set({ near }); if ((this.pw = (this.pw || 0) - dt) < 0) { this.pw = 0.8; const w = this.where(G.x, G.z); if (w !== s.place) set({ place: w }); } return true;
  }
  /** The nearest named place. */
  where(x, z) { let d = 1e9, best = 'pool'; for (const k in PLACES) { const q = Math.hypot(PLACES[k].at[0] - x, PLACES[k].at[2] - z); if (q < d) { d = q; best = k; } } return best; }
  /** Look from a point instead of round one, and tell the island where that is. */
  stand(cam, W, H, rect, x, y, z, yaw, pitch, wide = 0) { const Q = this.e.rig; Q.stand(cam, W, H, rect, x, y, z, yaw, pitch, (rect.h > rect.w ? 72 : 54) + 14 * wide); Object.assign(Q.b, { x, y, z, az: yaw + PI, pol: 1.3, h: 3, w: 2.2 }); Q.a = { ...Q.b }; this.e.v.set(x + Math.sin(yaw) * 1.7, y - 0.35, z + Math.cos(yaw) * 1.7); }
}
