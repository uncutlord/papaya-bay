// Stagecraft: puts people on their marks, points the cameras, and turns the scripts into something to watch.
// Every method the scripts call on io lives here. Words and buttons go to the interface through the store.
import * as THREE from 'three';
import { FIRE, DOCK, SEA, groundY } from './villa.js';
import { SEATED } from './poses.js';
import { PLACES, round } from './places.js';
import { get, set, save } from './store.js';
import { on } from './bus.js';
import { Shelly, Boat } from './host.js';
import { MOODS, PHASES } from './season.js';
import { sfx, babble } from './sound.js';
import { music } from './music.js';
import { clamp, lerp } from './geo.js';
import * as T from './text.js';

export const STOP = Symbol('stop');
/** Where two people stand and which way the camera looks from: [x, z, angle]. 0 looks in from the sea, pi looks out to it. */
export const MARK = { pool: [-2.8, -1.9, Math.PI - 0.2], sunbeds: [1.0, 5.3, Math.PI], fire: [10.6, 5.75, 0.8], shell: [-12.6, 3.6, 0.5], gym: [-12.6, 5.1, 2.1], tub: [-8.4, -0.7, 1.1], bar: [9.0, -1.6, -1.9], bedroom: [-9.6, -7.0, 0], dressing: [-2.7, -7.2, -0.15], lounge: [3.0, -7.0, 0], kitchen: [9.6, -6.3, -0.35], beach: [2.4, 12.2, Math.PI], dock: [-10, 17.1, 1.75],
  hideaway: [-31.2, -6.9, 0], blue: [-25.3, -7.0, 0], bath: [-19.9, -7.0, 0.1], balcony: [-23.9, -16.3, 0.22], garden: [-27.2, 3.4, -0.35], dining: [20.1, -6.7, 0], games: [26.2, -7.0, 0], snug: [31.6, -7.0, 0], roof: [24.0, -15.9, Math.PI + 0.2], grill: [22.4, 7.0, 0.05],
  bonfire: [-25.5, 13.9, 0.1], sandcastle: [-22.6, 14.0, -0.5], hammocks: [-33.0, 13.3, 0.25], frame: [-48.6, 8.72, 0], paddle: [-45.8, 13.4, Math.PI + 0.3], volley: [22.4, 14.2, 0.15], cart: [30.3, 10.7, -0.3], shack: [40.2, 12.0, 0], eastsun: [47.5, 13.9, 0.1],
  bouncy: [32.4, 22.5, 1.0], slide: [36.0, 22.4, -1.0], rafts: [34, 31.2, 0.2], marina: [-35.4, 37.0, 0.25], skis: [-38.6, 29.4, -1.2], cruiser: [-35.9, 22.85, -1.5] };
/** Groups need more floor than couples do. */
export const CROWD = { ...MARK, pool: [-1.3, -2.5, 0.05], beach: [2.4, 12.6, 0.1], bar: [8.0, -2.4, -0.85], kitchen: [9.4, -6.6, -0.35], sunbeds: [-1.4, -2.5, 0.05], bonfire: [-25.6, 14.0, 0.1], volley: [20.6, 14.4, 0.25] };
/** A look at the island before each part of the day: two views each, taken in turn. [x, y, z, angle, tilt, metres high, metres wide] */
const WIDE = { morning: [[0, 1.6, -1, 0.35, 1.28, 8.5, 7], [-3, 1, 14, 2.0, 1.42, 6, 5]], afternoon: [[-3, 0.6, 1, -0.75, 1.24, 7, 5], [-2.5, 0.6, 1.5, 2.5, 1.22, 6.5, 5]], evening: [[10.6, 0.8, 2.7, 0.45, 1.22, 6, 5], [-10, 1, 17, 0.9, 1.42, 6, 5]], night: [[10.6, 0.8, 2.7, -0.35, 1.2, 6.5, 5], [2, 1.7, -3, -0.45, 1.34, 7.5, 6]] };
/** Dates sit down: two seats at each place, and the camera for them. */
const TABLE = { balcony: [0, 1, 0.05, 0.5], marina: [0, 1, 0.2, 0.5], snug: [0, 1, 0, 0.35, 1.42], roof: [0, 1, 0.1, 0.25], hideaway: [2, 3, 0, 0.35], dock: [0, 1, 0.35, 0.55], beach: [3, 4, 0.12, 0.3], tub: [0, 1, 0.2, 0.5], bar: [0, 1, Math.PI - 1.05, 0.1], sunbeds: [2, 3, 0.35, 0.2] };
/** The big moments get black bars, like the telly. */
const CINE = new Set(['close', 'dock', 'win']);
/** Pairs stand part way round to the camera and let their eyes do the rest, so both faces can be read. */
const CHEAT = 0.72, OPEN = 0.5;
const HUG = { lidL: 0, lidR: 0, sqL: 0.5, sqR: 0.5, jaw: 0, pout: 0, press: 0, mL: 0.75, mR: 0.75, mw: 0.1, brL: 0.35, brR: 0.35, blush: 0.7, hy: 0, hp: 0, ht: 0 }, KISS = { heart: 0, lidL: 0, lidR: 0, sqL: 0.25, sqR: 0.25, pout: 1, jaw: 0, press: 0, mL: 0.1, mR: 0.1, mw: -0.6, brL: 0.3, brR: 0.3, blush: 0.8, hy: 0, hp: 0, ht: 0 };
const LOVE = new Set(['kiss', 'hug', 'slow']), V = () => new THREE.Vector3(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Nothing left over from a ride. */
const a_ = r => { r.av.group.rotation.x = r.av.group.rotation.z = 0; r.brief = undefined; };

export class Stage {
  constructor(engine) {
    this.e = engine; this.life = engine.life; this.isl = engine.island; this.fxs = engine.fx; this.t = 0; this.timers = []; this.shot = { k: 'wide' }; this.on = []; this.place_ = null; this.fast = false; this.dead = false; this.look = V(); this.v = V(); this.near = {}; this.seq = 0; this.wait_ = null; this.voice = null; this.tickers = new Set();
    this.shelly = new Shelly(); this.shelly.group.visible = false; this.boat_ = new Boat(); this.boat_.group.visible = false; this.isl.root.add(this.shelly.group, this.boat_.group); const a = -1.12; this.shelly.group.position.set(FIRE.x + Math.cos(a) * 2.32, 0, FIRE.z - Math.sin(a) * 2.32); this.shelly.group.rotation.y = Math.atan2(-Math.cos(a), Math.sin(a)); this.boat_.y0 = SEA + 0.42;
    const poke = () => { this.poked = this.t; }; addEventListener('pointerdown', poke, true); addEventListener('keydown', poke, true); this.off = [() => { removeEventListener('pointerdown', poke, true); removeEventListener('keydown', poke, true); }, on('air', k => this.answer(k)), on('skip', () => { this.fast = true; this.answer(null, true); })];
  }
  /** Stop the script that is running and let everybody go. */
  stop() { this.dead = true; const w = this.wait_; this.wait_ = null; w?.no(STOP); for (const t of this.timers) t.no(STOP); this.timers = []; for (const f of this.off) f(); this.isl.root.remove(this.shelly.group, this.boat_.group); this.life.cast(null); this.dark(false); this.rain(false); music.mood(null); set({ thought: null, air: null, live: [], chips: [], cine: false }); }
  /* ---------- waiting ---------- */
  ok() { if (this.dead) throw STOP; }
  hold() { return new Promise((yes, no) => { this.wait_ = { yes, no }; }); }
  answer(x, skip) { const w = this.wait_; if (!w || (skip && this.need)) return; this.wait_ = null; w.yes(x); }
  async wait(s) { this.ok(); if (this.fast) return; await new Promise((yes, no) => this.timers.push({ t: s, yes, no })); }
  air(o) { if (o && get().map) set({ map: null }); set({ air: o ? { ...o, n: ++this.seq } : null }); }
  /** Show something and carry on when it is tapped, or by itself after auto seconds. */
  async show_(o, auto) { this.ok(); if (this.fast) return; this.air(o); this.need = false; const p = this.hold(); if (auto || get().prefs.auto) this.timers.push({ t: auto || 1.3 + (o.text?.length || 30) * 0.052, yes: () => this.seq === n && this.answer(), no: () => {} }); const n = this.seq; await p; this.ok(); }
  /** Ask the player something. Nothing skips past a choice. */
  async ask_(o) { this.ok(); this.fast = false; this.air(o); this.need = true; const x = await this.hold(); this.need = false; this.ok(); this.air(null); return x; }

  /* ---------- people ---------- */
  r(id) { return this.life.list.find(x => x.p.id === id); }
  av(id) { return this.r(id)?.av; }
  /** Take somebody out of their day and stand them on a mark. */
  mark(id, x, z, yaw, pose = 'idle', seat, y) { const r = this.r(id); if (!r) return; this.life.end(r); this.life.unride(r); if (pose === 'eat' || pose === 'read') pose = 'sit'; r.state = 'act'; r.path = null; a_(r); r.turn = undefined; if (r.ring) { r.ring = 0; this.life.ring.visible = false; } const a = r.av; a.act = null; a.speed = 0; a.hold(null); a.look3 = null; a.open = 0; a.rise = 0; r.lips = null; r.hug = 0; a.manual = null; a.seated = SEATED.has(pose); a.setPose(pose, seat ?? 0.3); r.pos.set(x, y ?? groundY(x, z), z); a.group.rotation.y = yaw; r.home = [x, z, yaw]; r.slide = null; a.fresh = true; a.feel_(...this.calm(id)); }
  calm(id) { const m = this.S?.s.people[id]?.mood ?? 0.3; return m > 0.35 ? ['Happy', 0.45] : m < -0.35 ? ['Sad', 0.5] : m < -0.1 ? ['Bored', 0.3] : ['Happy', 0.25]; }
  /** Clear the view: nobody else hangs about in front of the camera. */
  clear(cx, cz, ids, az) { for (const r of this.life.list) { if (r.off || ids.includes(r.p.id) || r.state === 'act' && this.on.includes(r.p.id)) continue; const dx = r.pos.x - cx, dz = r.pos.z - cz, f = dx * Math.sin(az) + dz * Math.cos(az), s = Math.abs(dx * Math.cos(az) - dz * Math.sin(az)); if (Math.hypot(dx, dz) < 1.9 || (f > -0.5 && f < 4.6 && s < 1.3)) for (let i = 0; i < 6; i++) { this.life.place(r); if (Math.hypot(r.pos.x - cx, r.pos.z - cz) > 3) break; } } }
  spots(place, ids) { const out = [], [mx, mz, az] = CROWD[place], R = [Math.cos(az), -Math.sin(az)], F = [Math.sin(az), Math.cos(az)], n = ids.length, cols = (this.cols = Math.min(innerWidth / innerHeight < 0.85 ? 4 : 6, Math.ceil(n * 0.55))), used = []; for (let i = 0; i < n; i++) { const row = i / cols | 0, k = i % cols, m = Math.min(cols, n - row * cols), u = (k - (m - 1) / 2) * 0.76 + (row % 2 && (cols - m) % 2 === 0 ? 0.38 : 0), w = 0.1 - row * 0.86 - Math.abs(u) * 0.1, x = mx + R[0] * u + F[0] * w, z = mz + R[1] * u + F[1] * w, q = this.isl.nav.open(x, z); let p = q && Math.hypot(q[0] - x, q[1] - z) > 0.25 ? q : [x, z]; while (used.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.4)) p = [p[0] + 0.45 * R[0], p[1] + 0.45 * R[1]]; used.push(p); out.push([p[0], p[1], az - u * 0.16]); } return out; }
  async set(ids, place, o = {}) { const site = PLACES[place]?.site; if (site) this.isl.need(site); music.place(place);
    this.ok(); this.scene = (this.scene || 0) + 1; ids = ids.filter(id => this.r(id)); if (!ids.length) return; if (o.form === 'crowd' && ids.length > 12) { const S = this.S?.s, first = x => (x === S?.you ? 3 : x === S?.star ? 2 : 0) + Math.random(); ids = ids.map(x => [x, first(x)]).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]); } const same = place === this.place_ && o.form !== 'solo', form = o.form || 'two'; this.life.show(ids); if (!same && !this.fast) await this.wipe(); for (const id of this.on) if (!ids.includes(id)) this.life.free(this.r(id)); this.on = ids; this.place_ = place; this.form = form; this.duo = null; this.broad = 1; this.ask3 = null; this.shelly.group.visible = !!o.host && place === 'fire'; if (get().chips) set({ chips: null }); if (!o.keep) this.air(null); const [mx, mz, az] = (form === 'crowd' ? CROWD : MARK)[place] || MARK.pool; this.az = az; this.swing = 0.6; let cx = mx, cz = mz;
    if (form === 'ring') { this.seats = ids.slice(); this.seat(); cx = FIRE.x; cz = FIRE.z; this.cut({ k: 'ring' }); if (o.lantern) for (const id of ids) this.av(id)?.hold('lantern'); }
    else if (form === 'solo') { const P = PLACES[place], want = o.pose, s = (place === 'shell' ? P.spots : P.spots.filter(q => (q[3] === want && (want !== 'stir' || Math.abs(q[2]) < 1.5)) || want === 'sleep' && q[3] === 'lounge'))[0]; if (s) { this.mark(ids[0], s[0], s[1], s[2], s[3] === 'lounge' && want === 'sleep' ? 'sleep' : s[3], s[4], this.life.height(s)); cx = s[0]; cz = s[1]; } else this.mark(ids[0], mx, mz, az, want || 'idle'); this.az = place === 'shell' ? 0.72 : s ? s[2] + (s[3] === 'stir' ? 0.3 : 0.5) : az + 0.15; this.cut({ k: 'solo', a: ids[0] }); }
    else if (form === 'crowd') { const Q = this.spots(place, ids); ids.forEach((id, i) => this.mark(id, Q[i][0], Q[i][1], Q[i][2])); if (o.host) { this.shelly.group.visible = false; } this.cut({ k: 'crowd' }); }
    else if (o.date && TABLE[place]) { const [i, j, a, w, b = 1] = TABLE[place], P = PLACES[place].spots; this.swing = w; this.broad = b; ids.slice(0, 2).forEach((id, n) => { const s = P[n ? j : i]; this.mark(id, s[0], s[1], s[2], s[3], s[4], this.life.height(s)); }); this.az = a; cx = (P[i][0] + P[j][0]) / 2; cz = (P[i][1] + P[j][1]) / 2; this.duo = ids.slice(0, 2); for (const id of this.duo) this.av(id).open = 0.3; this.cut({ k: 'two' }); }
    else { const R = [Math.cos(az), -Math.sin(az)], g = 0.5; ids.slice(0, 2).forEach((id, i) => { const s = i ? 1 : -1; this.mark(id, mx + R[0] * g * s, mz + R[1] * g * s, az - s * (Math.PI / 2 - CHEAT)); this.av(id).side = i ? -1 : 1; this.av(id).open = OPEN; }); this.duo = ids.slice(0, 2); const [a, b] = this.duo; if (b) { this.gaze(a, b); this.gaze(b, a); } this.cut({ k: 'two' }); if (o.lantern) for (const id of ids) this.av(id)?.hold('lantern'); }
    this.clear(cx, cz, ids, this.az);
  }
  /** Everybody round the fire in order, standing in a curve behind the sofa when it is full. */
  seat() { this.ask3 = null; const L = this.seats, n = L.length; L.forEach((id, i) => { const s = round(i, n); this.mark(id, s[0], s[1], s[2], s[3] === 'sit' ? 'sit' : 'idle', s[4]); }); for (const id of L) this.gaze(id, 'host'); }
  /** Give somebody a place on the sofa: they swap with whoever is sitting nearest. */
  front(id, keep) { const L = this.seats, i = L?.indexOf(id) ?? -1; if (i < 11) return; const n = L.length, [x, z] = round(i, n), j = [...Array(11).keys()].filter(k => L[k] !== keep).sort((a, b) => { const p = round(a, n), q = round(b, n); return Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z); })[0]; [L[i], L[j]] = [L[j], L[i]]; this.seat(); }
  /** Whoever speaks from the back of a crowd steps to the front of it. */
  forward(id) { let i = this.on.indexOf(id); if (this.form === 'crowd' && i < 0 && this.on.length > 1 && this.r(id)) { const k = this.on.length - 1, out = this.r(this.on[k]), p = out?.home; if (p) { this.life.free(out); this.on[k] = id; this.life.show([id]); this.mark(id, ...p); this.life.place(out); i = k; } } const j = i - (this.cols || 4); if (this.form !== 'crowd' || j < 0) return; const a = this.r(id), b = this.r(this.on[j]); if (!a?.home || !b?.home) return; const p = a.home, q = b.home; this.on[i] = b.p.id; this.on[j] = id; this.mark(b.p.id, ...p); this.mark(id, ...q); }
  gaze(id, at) { const a = this.av(id); if (!a) return; a.look3 = at === 'host' ? (this.hostEye ??= V()) : at ? (this.near[at] ??= V()) : null; }

  /* ---------- cameras ---------- */
  cut(s, glide) { this.shot = { ...s, t: 0, sn: !glide }; const c = CINE.has(s.k) || !!(this.ask3 && s.k === 'on'); if (c !== !!get().cine) set({ cine: c }); }
  cam(k, a, b) { if (k === 'on') this.forward(a); this.cut({ k, a, b }); }
  face(id, out = this.v) { const a = this.av(id); return a ? a.face(out) : out.set(0, 1, 0); }
  /** Timers, voices and props: runs whether or not a scene is on. */
  clock(dt) {
    this.t += dt; this.sail(dt); if (this.booms > 0 && (this.boomIn -= dt) <= 0) { this.booms--; this.boomIn = 0.25 + Math.random() * 0.55; const c = Math.cos(this.az), s = Math.sin(this.az), q = (Math.random() - 0.5) * 11, [x, z] = MARK.fire; this.fxs.boom({ x: x - s * 19 + c * q, y: 5.6 + Math.random() * 3, z: z - c * 19 - s * q }); this.sfx('boom'); } for (const f of this.tickers) f(dt); for (const t of [...this.timers]) if ((t.t -= dt) <= 0 || this.fast) { this.timers.splice(this.timers.indexOf(t), 1); t.yes(); } for (const k in this.near) this.face(k, this.near[k]); if (this.hostEye) this.shelly.face(this.hostEye); if (this.shelly.group.visible) { const s = this.speaker; this.shelly.look = s && s !== 'host' && this.av(s) ? this.face(s, (this.sl ??= V())) : null; this.shelly.update(dt); } if (this.boat_.group.visible) this.boat_.update(dt);
    if (this.voice) { const v = this.voice; v.t -= dt; v.n -= dt; if (v.n < 0) { v.n = 0.1 + Math.random() * 0.09; babble(v.p, v.m); } if (v.t <= 0) this.voice = null; }
  }
  frame(dt, cam, W, H, rect) {
    for (const r of this.life.list) if (r.slide) { const s = r.slide, k = 1 - Math.exp(-dt * 9); r.pos.x += (s[0] - r.pos.x) * k; r.pos.z += (s[1] - r.pos.z) * k; if (r.lips) this.meet(r, dt); if (s[2] !== undefined && (s[2] -= dt) <= 0) { if (r.lips || r.hug) { r.lips = null; r.hug = 0; r.av.manual = null; } r.slide = r.home ? [r.home[0], r.home[1]] : null; if (r.home && this.duo?.includes(r.p.id)) r.av.open = OPEN; } if (s[2] === undefined && r.home) r.av.rise *= 1 - k; if (s[2] === undefined && r.home) r.av.group.rotation.y += wrap(r.home[2] - r.av.group.rotation.y) * k; }
    const s = this.shot, R = this.e.rig, o = this.view(s); s.t = (s.t || 0) + dt; const calm = get().prefs.calm, push = calm ? 0 : Math.min(1, s.t / 7); o.h *= 1 - 0.045 * push; o.w *= 1 - 0.045 * push; if (!calm) o.az += 0.035 * Math.sin(this.t * 0.31); R.fov = 34; R.far = 900; R.floor = 0.18; R.rate = 4.2; if (o.az !== undefined) o.az = R.b.az + wrap(o.az - R.b.az); if (get().lens === 'wide') { o.h = o.h * 1.7 + 1.4; o.w = o.w * 1.7 + 1.2; o.pol = Math.min(o.pol, 1.2); } Object.assign(R.b, o); R.zoom = 1; if (s.sn || calm && s.t < 0.1) { R.a = { ...R.b }; R.z = 1; s.sn = false; }
    const C = this.e.cams, lens = get().lens, eye = lens && lens !== 'wide' && this.on.includes(lens) && this.r(lens); this.look.set(R.a.x, R.a.y, R.a.z); this.life.update(dt, this.look); if (eye) { C.off[0] *= 0.98; C.off[1] *= 0.98; C.peer(dt, cam, W, H, rect, eye); this.look.copy(this.e.v); } else { C.bare(); R.update(dt, cam, W, H, rect); } this.isl.part(cam, this.look); this.isl.update(dt, this.look, clamp(R.d * 0.75, 4.5, this.e.small ? 10 : 12));
  }
  /** Work out a framing. Close-ups stay on the same side of the pair, so nobody swaps places on screen. */
  view(s) {
    const v = this.v, D = this.duo, up = 1.4; if (s.k === 'ring' || (s.k === 'on' && !this.r(s.a))) return { x: FIRE.x, y: 0.75, z: FIRE.z - 0.1, az: -0.1 + (get().prefs.calm ? 0 : 0.22 * Math.sin(this.t * 0.11)), pol: 1.13, h: 4.3 + 0.07 * Math.max(0, (this.seats?.length || 0) - 11), w: 5.0 + 0.13 * Math.max(0, (this.seats?.length || 0) - 11) };
    if (s.k === 'wide') { const [x, y, z, az, pol, h, w] = WIDE[this.isl.mood][(this.S?.s.day || 1) % 2 ? 0 : 1], q = get().prefs.calm ? 0 : Math.min(1, (s.t || 0) / 12); return { x, y, z, az: az + 0.16 * q, pol, h: h * (1 - 0.08 * q), w: w * (1 - 0.08 * q) }; }
    if (s.k === 'think' && this.r(s.a)) { const A = this.av(s.a), yaw = A.group.rotation.y + 0.2; this.face(s.a, v); return { x: v.x + Math.cos(yaw) * 0.2, y: v.y + 0.1, z: v.z - Math.sin(yaw) * 0.2, az: yaw, pol: 1.42, h: 1.62, w: 1.42 }; }
    if (s.k === 'free') return s.f(); if (s.k === 'host') { this.shelly.face(v); return { x: v.x, y: v.y - 0.05, z: v.z, az: this.shelly.group.rotation.y + 0.5, pol: 1.3, h: 1.45, w: 1.35 }; }
    if (s.k === 'crowd') { const [x, z, az] = CROWD[this.place_] || MARK.fire, y = groundY(x, z); return { x, y: y + 0.8, z: z - 0.4 * Math.cos(az), az, pol: 1.13, h: 2.5, w: 0.75 + (this.cols || 4) * 0.74 }; }
    if (s.k === 'solo') { this.face(s.a, v); return { x: v.x, y: v.y - 0.22, z: v.z, az: this.az, pol: 1.36, h: 1.75, w: 1.5 }; }
    if (s.k === 'dock') { const b = this.boat_.group.position, q = s.b && this.r(s.b)?.pos, k = q ? 0.5 : 0; return { x: q ? lerp(b.x, q.x, k) : b.x, y: 0.45, z: q ? Math.min(lerp(b.z, q.z, k), q.z + 3) : b.z, az: Math.PI - 0.42, pol: 1.34, h: 2.5, w: 2.5 }; }
    if (D && D[1]) { const a = this.face(D[0], (this.f0 ??= V())), b = this.face(D[1], (this.f1 ??= V())), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2; if (s.k === 'win') return { x: mx, y: my + 0.72, z: mz, az: this.az, pol: 1.58, h: 3.1, w: 2.3 }; if (s.k === 'close') return { x: mx, y: my - 0.02, z: mz, az: this.az, pol: 1.47, h: 1.12, w: 1.42 }; if (s.k === 'on') { const i = s.a === D[0] ? 0 : 1, f = i ? b : a, o = i ? a : b; return { x: lerp(f.x, o.x, 0.12), y: f.y - 0.1, z: lerp(f.z, o.z, 0.12), az: this.az + (i ? -this.swing : this.swing), pol: up, h: 1.22, w: 1.05 }; } return { x: mx, y: my - 0.24, z: mz, az: this.az, pol: 1.38, h: 1.75, w: 2.05 * (this.broad || 1) }; }
    // somebody has stood up to speak: they face the fire, with the person they mean sitting just behind them
    const Q = this.ask3; if (Q && s.k === 'on' && (s.a === Q.a || s.a === Q.b) && this.r(Q.b)) { const t = s.a === Q.a ? 0.42 : 0.6; const a = this.face(Q.a, (this.f0 ??= V())), b = this.face(Q.b, (this.f1 ??= V())); return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) - 0.12, z: lerp(a.z, b.z, t), az: Q.ang + Math.PI + 0.42, pol: 1.3, h: 1.42, w: 1.45 }; }
    if (s.a && this.r(s.a)) { const A = this.av(s.a), p = A.group.position, ring = this.form === 'ring', far = ring ? 0.5 : this.form === 'crowd' ? 0.35 : 0.95, L = A.look3, yaw = A.group.rotation.y + (L ? clamp(wrap(Math.atan2(L.x - p.x, L.z - p.z) - A.group.rotation.y) * 0.8, -far, far) : 0); this.face(s.a, v); return { x: v.x, y: v.y - 0.1, z: v.z, az: yaw + (ring ? 0.16 * (s.a < 'm' ? 1 : -1) : 0.25), pol: ring ? 1.2 : up, h: 1.25, w: 1.12 }; }
    const P = PLACES[this.place_ || 'fire']; return { x: P.at[0], y: P.at[1], z: P.at[2], az: P.cam[0], pol: P.cam[1], h: 3.4, w: 3.4 };
  }
  /** Somebody across the terrace wants the player's attention. */
  async peek(id, m) { this.ok(); const r = this.r(id); if (!r) return; this.fast = false; if (r.state !== 'act') { const p = r.pos.clone(), yaw = r.av.group.rotation.y, sit = r.av.seated, pose = r.av.pose, seat = r.av.seat, at = r.at?.place, wet = this.life.wet(p) || !!r.ride; if (wet) this.mark(id, ...(MARK[at] || MARK.pool).slice(0, 2), (MARK[at]?.[2] ?? Math.PI) - 0.2); else this.mark(id, p.x, p.z, yaw, sit ? pose : 'idle', seat, p.y); this.on = [id]; } this.duo = null; this.ask3 = null; this.form = 'solo'; r.av.look3 = null; r.av.feel_(m[0], m[1]); r.av.play(m[2], 6); this.clear(r.pos.x, r.pos.z, [id], r.av.group.rotation.y + 0.25); this.cut({ k: 'on', a: id }); }
  async wipe() { set({ wipe: Math.random() }); await this.wait(0.3); }
  /** Somebody's thought bubble opens: they stop where they are, and the scribble over their head turns into what it was all along. */
  async think(id, kind) { this.ok(); const r = this.r(id); if (r && r.state !== 'act') { const m = MARK[this.life.whereabouts(r)] || MARK.pool; this.mark(id, m[0], m[1], m[2]); this.on = [id]; } await this.peek(id, ['Confused', 0.4, 'think']); this.cut({ k: 'think', a: id }); set({ thought: { id, kind, n: ++this.seq } }); this.sfx('pop'); await this.wait(1.15); }
  thought(x) { set({ thought: x }); }
  /** Something to eat. */
  eat(id, prop) { const a = this.av(id); if (!a) return; a.hold(prop); a.play('sip', 2.6); this.timers.push({ t: 6, yes: () => a.hold(null), no: () => {} }); }

  /* ---------- acting ---------- */
  feel(id, e, k = 0.8) { this.av(id)?.feel_(e, k); this.hear(id, e, k); }
  /** The band hears it too: loudest from the player and whoever is in the shot, faintly from the rest. */
  hear(id, e, k) { if (!this.fast) music.feel(e, k, id === this.S?.you || id === this.speaker || this.duo?.includes(id) ? 1 : 0.72); }
  pose(id, p, sec = 2.4) { const r = this.r(id); if (!r) return; r.av.play(p, sec); if (LOVE.has(p)) { r.av.hold(null); if (this.duo?.includes(id) && !r.av.seated) this.hug(p, sec); } }
  /** Get up from the table first. */
  async up(a, b) { this.ok(); if (this.fast || !(this.av(a)?.seated || this.av(b)?.seated)) return; await this.set([a, b], this.place_, { form: 'two' }); }
  /** Bring two people together for a kiss or a hug: heads are big, so how close depends on both of them. */
  hug(p, sec) { const [a, b] = this.duo.map(id => this.r(id)); if (!a || !b || a.state !== 'act' || b.state !== 'act' || a.av.seated || b.av.seated) return; const wide = r => r.av.HD.W * r.av.F.hs * r.av.F.scale, d = p === 'hug' ? clamp(wide(a) + wide(b) + 0.09, 0.52, 0.72) : 0.56, mx = (a.home[0] + b.home[0]) / 2, mz = (a.home[1] + b.home[1]) / 2, ux = b.home[0] - a.home[0], uz = b.home[1] - a.home[1], l = Math.hypot(ux, uz) || 1, X = ux / l, Z = uz / l;
    // a kiss opens a little towards the camera, eyes closed, and the lips find each other whatever their heights
    if (p === 'kiss') { const e = 0.36, ce = Math.cos(e), fx = Math.sin(this.az) * Math.sin(e), fz = Math.cos(this.az) * Math.sin(e), up = (b.av.lips(V()).y - a.av.lips(V()).y); for (const [r, q] of [[a, 1], [b, -1]]) { const dx = q * X * ce + fx, dz = q * Z * ce + fz, f = r.av.HD.front(0, r.av.HD.mouthY) * r.av.F.hs * r.av.F.scale; r.av.group.rotation.y = Math.atan2(dx, dz); r.av.open = 0.86; r.av.manual = KISS; r.slide = [mx - dx * f, mz - dz * f, sec]; if (!r.lips) r.lips = { x: mx, z: mz, up: clamp(q * up, -0.34, 0.34) }; } return; }
    // a hug opens towards the camera too, so both faces can be seen
    const e = p === 'hug' ? 0.98 : 0, cx = Math.sin(this.az) * Math.sin(e), cz = Math.cos(this.az) * Math.sin(e), ce = Math.cos(e); for (const [r, q] of [[a, 1], [b, -1]]) { r.slide = [mx - q * X * d / 2, mz - q * Z * d / 2, sec]; r.av.group.rotation.y = Math.atan2(q * X * ce + cx, q * Z * ce + cz); r.av.open = e ? 0.86 : 0; r.av.manual = e ? HUG : null; if (e) r.hug = 1; } }
  /** Nudge somebody until their lips are where the kiss is. */
  meet(r, dt) { const m = r.av.lips(this.lp ??= V()), k = 1 - Math.exp(-dt * 6); r.slide[0] = r.pos.x + r.lips.x - m.x; r.slide[1] = r.pos.z + r.lips.z - m.z; r.av.rise += (r.lips.up * (r.lips.up > 0 ? 0.55 : 0.3) - r.av.rise) * k; }
  fx(k, id, n = 3) { const a = this.av(id); if (!a) return; if (!this.fast) { if (k === 'broken' || k === 'shock') music.sting(k); else if (k === 'heart' && n > 5) music.sting('heart'); else if (k === 'sweat' && n > 2) music.sting('fail'); } const p = a.face(V(), 0.42), o = { heart: { n, spread: 0.22, rise: 0.5, size: 0.17 }, confetti: { n: Math.min(40, n), rise: 1.7, fall: 1.5, burst: 1.1, size: 0.06, life: 2.6, spread: 0.4 }, broken: { n, spread: 0.2, rise: 0.35, fall: 0.2 }, spark: { n, burst: 0.7, rise: 0.5, spread: 0.3, size: 0.12 }, anger: { n, spread: 0.2, rise: 0.25, size: 0.18 } }[k] || { n, spread: 0.14, rise: 0.34, size: 0.18 }; this.fxs.emit(k, p, o); }
  sfx(n) { if (!this.fast) sfx(n); }
  /** The tune of the scene and how much is at stake, 0 to 1. Nothing: back to the time of day. */
  music(m, k) { music.mood(m || MOODS[this.S.s.phase], k); }
  dark(x) { this.isl.dim = x ? 1 : 0; }
  /** Night falls while everybody watches. */
  dusk() { this.isl.setMood('night'); this.life.mood = 'night'; set({ mood: 'night' }); }
  rain(x) { this.isl.storm = !!x; set({ rain: !!x }); music.rain(!!x); }

  /* ---------- talking ---------- */
  async say(id, text, o = {}) {
    this.ok(); const r = this.r(id); if (!r || this.fast) return; const p = r.p; this.forward(id); this.speaker = id; if (o.emo) this.feel(id, ...o.emo); if (o.pose) r.av.play(o.pose, Math.min(5, 1.6 + text.length * 0.05)); for (const q of this.on) if (q !== id && this.form !== 'two') this.gaze(q, id); if (o.to) { if (this.ask3?.a !== id) this.gaze(id, o.to); const l = this.av(o.to); if (l && !l.act) l.play('listen', 3); } const sec = clamp(text.length * 0.058, 0.7, 3.8); r.av.say(sec); music.talk(sec); this.voice = { t: sec, n: 0, p: p.voice, m: ['Angry', 'Furious'].includes(o.emo?.[0]) ? 0.5 : 0 };
    if (o.shell) this.cut({ k: 'solo', a: id }); else if (this.form === 'two' && this.duo?.[1]) { const big = ['Angry', 'Furious', 'Heartbroken', 'In love', 'Betrayed', 'Crying', 'Shocked'].includes(o.emo?.[0]); this.lines = (this.lines || 0) + 1; this.cut(this.lines % 3 === 1 && !big ? { k: 'two' } : { k: 'on', a: id }, get().prefs.calm); } else this.cut({ k: 'on', a: id });
    await this.show_({ k: 'line', id, name: p.name.split(' ')[0], text, emo: o.emo?.[0] });
  }
  async host(text) { this.ok(); if (this.fast) return; this.speaker = 'host'; music.talk(clamp(text.length * 0.055, 1, 4)); if (this.shelly.group.visible) { this.shelly.say(clamp(text.length * 0.055, 1, 4)); if (this.form === 'ring') for (const id of this.on) this.gaze(id, 'host'); this.cut({ k: 'host' }); } this.voice = { t: clamp(text.length * 0.055, 1, 4), n: 0, p: 0.97, m: 0.3 }; await this.show_({ k: 'line', host: 1, name: 'Shelly Fontaine', text }); if (this.form === 'ring') this.cut({ k: 'ring' }); }
  caption(text) { return this.show_({ k: 'line', name: null, text }); }
  tip(text) { return this.show_({ k: 'tip', text }, 1.4 + text.length * 0.045); }
  secret(text, kind = 'shell') { sfx('swish'); if (!this.fast && kind !== 'letter') music.sting('reveal'); return this.show_({ k: 'paper', text, kind }); }
  card(title, sub, o = {}) { this.fast = this.fast && !!o.small; if (!this.fast) { sfx('swish'); if (!o.small && !o.big) music.sting('card'); } if (get().chips) set({ chips: null }); return this.show_({ k: 'card', title, sub, big: o.big, small: o.small }, o.big ? 3.4 : 2.1); }
  async ask(opts, o = {}) { if (o.who && !this.life.list.some(r => r.off && r.p.id === o.who) && this.r(o.who)?.state === 'act') { if (this.duo?.[1]) this.cut({ k: 'two' }, true); else this.cut({ k: 'on', a: o.who }, true); } return this.ask_({ k: 'ask', opts, title: o.title, who: o.who }); }
  choose(ids, o = {}) { return this.ask_({ k: 'choose', ids, title: o.title, sub: o.sub, notes: o.note ? Object.fromEntries(ids.map(x => [x, o.note(x)])) : null }); }
  /** Little signs of what a conversation did, for the player's own conversations. */
  async show(b, a, to, from) { this.ok(); const y = this.S.you; if (this.fast || !y || (a !== y && b !== y)) return; const who = a === y ? b : a, d = a === y ? to : from, L = []; const W = { spark: ['Spark', 'heart'], like: ['Closer', 'face'], trust: ['Trust', 'check'], know: ['Knows you better', 'eye'], mad: ['Anger', 'mask'], envy: ['Jealousy', 'eye'] }; for (const k in d || {}) if (Math.abs(d[k]) > (k === 'know' ? 0.09 : 0.012)) L.push({ k, up: d[k] > 0, t: W[k][0], i: W[k][1], v: Math.min(3, 1 + (Math.abs(d[k]) / 0.07 | 0)) }); if (L.length) { set({ chips: { id: who, L: L.slice(0, 3), n: ++this.seq } }); sfx(L.some(x => x.k === 'spark' && x.up) ? 'love' : 'tick'); await this.wait(0.7); } }
  /** The people at home have opinions. */
  feed(S, k, a, b) { const L = T.FEED[k]; if (!L || !a) return; const n = 1 + (Math.random() * 2 | 0), out = []; for (let i = 0; i < n; i++) { const t = S.fill(S.line(L), { a, c: b || a, b }); out.push({ id: Math.random(), h: T.HANDLE[Math.random() * T.HANDLE.length | 0], t, w: Date.now() + i * 900 }); } S.s.feed = [...out.map(x => [x.h, x.t]), ...(S.s.feed || [])].slice(0, 40); set({ live: [...(get().live || []), ...out].slice(-6) }); }

  /* ---------- set pieces ---------- */
  async intro(id, text) { this.ok(); if (this.fast) return; const r = this.r(id), p = r?.p; if (!p) return; this.cut({ k: 'on', a: id }); this.speaker = id; for (const q of this.on) if (q !== id) this.gaze(q, id); r.av.look3 = null; r.av.play(['wave', 'proud', 'shy', 'happy', 'sass'][Math.random() * 5 | 0], 2.6); r.av.feel_('Happy', 0.8); set({ banner: { id, name: p.name, sub: [p.age, p.job].filter(Boolean).join(', '), n: ++this.seq } }); if (text) { r.av.say(2); this.voice = { t: 1.8, n: 0, p: p.voice, m: 0 }; await this.show_({ k: 'line', id, name: p.name.split(' ')[0], text }); set({ banner: null }); } else setTimeout(() => set({ banner: null }), 3200); }
  /** A quick hello: name, job, next. */
  async hello(id) { this.ok(); if (this.fast) return; const r = this.r(id), p = r?.p; if (!p) return; this.cut({ k: 'on', a: id }); this.speaker = id; r.av.look3 = null; r.av.play(['wave', 'proud', 'happy', 'sass'][Math.random() * 4 | 0], 2); r.av.feel_('Happy', 0.9); set({ banner: { id, name: p.name, sub: [p.age, p.job].filter(Boolean).join(', '), n: ++this.seq } }); await this.wait(1.15); set({ banner: null }); }
  /** Somebody gets up and crosses to the person they are choosing. */
  async step(a, b) { this.ok(); const r = this.r(a), q = this.r(b); if (!r || !q) return; this.front(b, a); const i = this.seats?.indexOf(b) ?? -1; if (i < 0) return; const ang = Math.atan2(q.pos.x - FIRE.x, q.pos.z - FIRE.z), x = FIRE.x + Math.sin(ang) * 1.5 + Math.cos(ang) * 0.42, z = FIRE.z + Math.cos(ang) * 1.5 - Math.sin(ang) * 0.42; this.mark(a, x, z, ang + Math.PI, 'idle'); r.av.hold('lantern'); q.av.hold('lantern'); this.gaze(a, 'host'); this.gaze(b, a); this.ask3 = { a, b, ang }; this.cut({ k: 'on', a }); await this.wait(0.5); }
  async pairUp(a, b) { this.ok(); const L = this.seats; if (!L) return; const i = L.indexOf(b), j = L.indexOf(a), n = L.length; if (i >= 0 && j >= 0) { const k = i + 1 < n && i + 1 !== j ? i + 1 : i > 0 ? i - 1 : i + 1; if (k < n && k !== j) [L[k], L[j]] = [L[j], L[k]]; this.seat(); for (const id of L) this.av(id)?.hold('lantern'); this.gaze(a, b); this.gaze(b, a); this.feel(a, 'In love', 0.8); this.feel(b, 'In love', 0.8); } this.cut({ k: 'ring' }); if (!this.fast) await this.wait(0.9); }
  async boat(id) { this.ok(); await this.life.ensure(id); this.life.show([id]); if (!this.fast) await this.wipe(); const B = this.boat_, G = B.group; G.visible = true; this.place_ = 'dock'; this.form = 'solo'; this.duo = null; this.on = [id]; const x = DOCK.x + 3.6, z = 20.4; G.position.set(x, B.y0, z + 9); G.rotation.y = Math.PI; this.mark(id, x, z + 9, Math.PI, 'wave', 0.3, B.y0 - 0.1); this.cut({ k: 'dock', a: id }); this.ride = [id, z + 9, z, 0, 3.1]; if (!this.fast) await this.wait(3.1); this.ride = null; G.visible = false; this.mark(id, DOCK.x + 1.6, 19.4, 0.6, 'idle'); this.cut({ k: 'on', a: id }); }
  async leave(id, pal) { this.ok(); if (this.fast) { this.life.hide(id); return; } await this.wipe(); this.shelly.group.visible = false; const B = this.boat_, G = B.group, x = DOCK.x + 3.6, z = 20.6; G.visible = true; G.position.set(x, B.y0, z); G.rotation.y = 0; this.place_ = 'dock'; this.form = 'solo'; this.duo = null; this.on = pal ? [id, pal] : [id]; if (pal) { this.mark(pal, DOCK.x + 1.9, 20.6, 1.2, 'wave'); this.feel(pal, 'Sad', 0.9); this.near[id] ??= V(); this.gaze(pal, id); } this.mark(id, x, z, Math.PI, 'wave', 0.3, B.y0 - 0.1); this.feel(id, 'Sad', 0.7); this.cut({ k: 'dock', a: id, b: pal }); this.ride = [id, z, z + 13, 0, 4.6]; await this.wait(4.4); this.ride = null; G.visible = false; this.life.hide(id); this.on = pal ? [pal] : []; }
  async place(n, a, b) { this.ok(); await this.set([a, b], 'fire', { form: 'two' }); this.fast = false; if (n === 1) { music.mood('victory', 1); this.pose(a, 'joy', 4); this.pose(b, 'joy', 4); this.feel(a, 'Extremely happy', 1); this.feel(b, 'Extremely happy', 1); this.booms = 16; this.boomIn = 0.3; this.cut({ k: 'win' }); } await this.show_({ k: 'card', title: ['', 'The winners', 'Second place', 'Third place', 'Fourth place'][n], sub: `${this.S.name(a)} and ${this.S.name(b)}`, big: n === 1, small: n > 1 }, n === 1 ? 4 : 2.4); }
  board(title, L, mine) { this.fast = false; music.sting('win'); return this.show_({ k: 'board', title, L, mine }); }
  async news(L, title) { if (L.length) await this.show_({ k: 'news', L, title }); }
  /** On the sand without the boat ride: for the back of a long queue. */
  async land(id) { this.ok(); await this.life.ensure(id); this.life.show([id]); this.place_ = 'dock'; this.form = 'solo'; this.duo = null; this.on = [id]; this.mark(id, DOCK.x + 1.6, 19.4, 0.6, 'idle'); }
  async phase(S) { this.S = S; this.ok(); this.fast = false; this.shelly.group.visible = false; this.life.free_(this.on); this.on = []; this.place_ = null; this.duo = this.ask3 = null; this.form = 'wide'; const m = MOODS[S.s.phase]; this.life.cast(S.in()); this.life.camps = S.s.split ? Object.fromEntries(S.in().map(id => [id, S.s.people[id].camp])) : null; this.life.setMood(m); set({ mood: m, day: S.s.day, chips: null, banner: null }); this.isl.setMood(m, S.s.phase === 0); music.mood(m); for (const id of S.in()) { const a = this.av(id); a && a.feel_(...this.calm(id)); } this.cut({ k: 'wide' }); await this.show_({ k: 'card', title: S.s.phase ? PHASES[S.s.phase] : `Day ${S.s.day}`, sub: S.s.phase ? `Day ${S.s.day}` : S.s.day === S.s.days ? 'The last day' : 'Morning', small: S.s.phase > 0 }, 1.8); }
  async previously(L) { await this.show_({ k: 'news', L, title: 'Previously' }); }
  /** Coming back part way through a phase. */
  async back(S) { const m = MOODS[S.s.phase]; this.life.camps = S.s.split ? Object.fromEntries(S.in().map(id => [id, S.s.people[id].camp])) : null; this.life.setMood(m); this.isl.setMood(m, true); set({ mood: m }); music.mood(m); this.cut({ k: 'wide' }); }
  async recap(S) { this.fast = false; await this.show_({ k: 'recap', day: S.s.day }); }
  async end(S) { this.fast = false; this.checkpoint(S); await this.ask_({ k: 'end' }); }
  /** Whoever the player was deciding for has gone home. The show, and the player, carry on. */
  async out(S, id) { this.fast = false; S.s.you = null; if (S.s.star === id) S.s.star = null; await this.tip(`${S.name(id)} has gone home. Tap anybody else to follow them.`); }
  async turn(S) { this.ok(); this.fast = false; this.life.free_(this.on); this.on = []; this.place_ = null; this.duo = null; this.shelly.group.visible = false; this.roam = true; const star = !S.you && S.s.people[S.s.star]?.in ? S.s.star : null; set({ follow: null, chips: null, banner: null, thought: null }); this.e.roam(S.you || star ? this.r(S.you || star) : null, S.you && S.s.split && S.s.people[S.you].camp === 'c' ? 'beach' : null); this.air({ k: 'turn' }); if (star) set({ follow: star }); this.need = true; this.drift(this.seq); const x = await this.hold(); this.need = false; this.roam = false; this.ok(); const b = { ...this.e.rig.b }; this.cut({ k: 'free', f: () => ({ ...b }) }, true); this.air(null); set({ follow: null }); return x; }
  /** With nobody to decide for, free time can pass by itself. Touching the screen, or an open page, holds it. */
  drift(n) { const arm = t => this.timers.push({ t, yes: go, no: () => {} }), go = () => { if (this.dead || this.seq !== n || !this.wait_) return; if (!get().prefs.auto || this.S.you || get().tape || get().tray || get().cam !== 'follow' || get().speed !== 1 || this.t - (this.poked ?? -99) < 7 || document.querySelector('.veil')) return arm(2.5); this.answer({ do: 'end' }); }; arm(13); }
  /** Nobody is the main character, so ask whose go the player would like to take. */
  async playFor(ids, name) { this.ok(); if (this.fast || get().prefs.auto) return null; const L = ids.filter(id => this.r(id)); return L.length ? (await this.ask_({ k: 'choose', ids: L, title: 'Whose go do you want to take?', sub: `Your score in ${name} will be theirs.`, none: 'Just watch' })) || null : null; }
  async game(name, o) { this.ok(); this.fast = false; const x = await this.ask_({ k: 'game', name, me: o.me, mate: o.mate }); return clamp(x ?? 0.4); }
  checkpoint(S) { set({ show: JSON.parse(JSON.stringify(S.s)) }); save(); }
  /** The boat and whoever is in it. */
  sail(dt) { const q = this.ride; if (!q) return; q[3] = Math.min(1, q[3] + dt / q[4]); const k = q[2] > q[1] ? q[3] * q[3] : 1 - (1 - q[3]) ** 2, z = lerp(q[1], q[2], k), g = this.boat_.group.position; g.z = z; const r = this.r(q[0]); if (r) { r.pos.set(g.x, g.y - 0.12, z); } }
}
