// Things that move people about: trampolines, the big slide, the iceberg, beams, boards, jet skis, the boat and a volleyball.
// Somebody who settles on one of these spots gets a ride: { tick(dt), off(), busy }. busy means they cannot wander off yet.
import { SEA } from './land.js';
import { groundY } from './ground.js';
import { sfx } from './sound.js';
import { clamp, lerp } from './geo.js';
import { PUNCH } from './poses.js';

const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), WET = SEA - 0.62;
/** A round trip through some points, measured in metres. */
export class Loop {
  constructor(P) { const n = P.length, L = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let k = 0; k < 12; k++) { const t = k / 12; L.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } this.p = L; this.d = [0]; for (let i = 1; i <= L.length; i++) { const a = L[i - 1], b = L[i % L.length]; this.d.push(this.d[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } this.len = this.d[L.length]; }
  /** Where you are after s metres: [x, z, heading]. */
  at(s) { s = ((s % this.len) + this.len) % this.len; let a = 0, b = this.p.length; while (b - a > 1) { const m = (a + b) >> 1; this.d[m] <= s ? (a = m) : (b = m); } const p = this.p[a], q = this.p[(a + 1) % this.p.length], t = (s - this.d[a]) / Math.max(1e-4, this.d[a + 1] - this.d[a]); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), Math.atan2(q[0] - p[0], q[1] - p[1])]; }
}
/** Out past the pier, along the coast and home again. */
const SKI = [27.2, 28.9, 30.7].map((z, i) => { const k = 1 + i * 0.09; return new Loop([[-41.4, z], [-45.6, z - 0.3], [-52, 28.6 + i], [-60, 32 * k], [-66, 40 * k], [-64, 50 * k], [-55, 56 * k], [-40, 58 * k], [-22, 55 * k], [-7, 49 * k], [4, 43 * k], [7, 36 * k], [-1, 31.5 * k], [-11, 33 * k], [-20, 41 * k], [-28, 47 * k], [-39, 47.5 * k], [-47.5, 43 * k], [-49.5, 36 + i], [-46.4, 31.5 + i]]); });
/** How long the way round is for each jet ski. */
export const lane = i => SKI[i].len;
const PADDLE = [[-49.6, 18.6], [-52.6, 19.4]].map(([x, z], i) => new Loop([[x, z], [x + 1.2, z + 3.2 + i], [x - 1.5, z + 7 + i], [x - 6.5, z + 8 + i], [x - 9.5, z + 4.4 + i], [x - 6, z + 1.4 + i * 0.6]]));
const BOAT = new Loop([[-32.9, 23.4], [-32.6, 27], [-28.6, 31.6], [-24, 39], [-14, 47], [4, 52], [24, 53], [42, 51], [54, 45], [59, 37], [62, 45], [55, 56], [36, 62], [12, 63], [-8, 60], [-20, 52], [-25, 42], [-27.4, 34], [-30, 26.6], [-32.4, 20.4]]);
/** The middle of the big slide, from the top platform to the water: [z, y]. */
const CHUTE = [[22.7, 2.15], [23.2, 2.3], [24.0, 2.03], [25.6, 1.03], [27.4, 0.08], [29.2, -0.58], [30.4, -0.66]];
const chute = u => { const f = clamp(u) * (CHUTE.length - 1), i = Math.min(CHUTE.length - 2, f | 0), t = f - i, g = k => CHUTE[clamp(k, 0, CHUTE.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };

export class Rides {
  constructor(life) { this.life = life; this.isl = life.island; this.t = 0; this.crew = new Map(); this.trip = null; this.skiers = [null, null, null]; this.boards = [null, null]; this.crewT = 0; }
  /** Moving parts of a district, once it stands. */
  bit(site, k) { return this.isl.bits(site)?.find(p => p[k] !== undefined); }
  close(r, d = 14) { return r.pos.distanceTo(this.life.near) < d; }
  drops(p, n = 3, o = {}) { this.life.fx?.emit('drop', p, { n, rise: 1.1, fall: 5, burst: 0.7, size: 0.1, life: 0.6, spread: 0.18, ...o }); }
  /** Into the sea, with a splash, for a few strokes. */
  dunk(r, x, z, sec = 2.2) { const L = this.life, job = r.at?.job?.o ? r.at.job : undefined; if (!job) L.tell?.(r.at?.place === 'slide' ? 'slide' : 'splash', [r]); r.at = { place: r.at?.place || 'rafts', k: -1, s: [x, z, r.av.group.rotation.y, 'swim', 0, 1, WET], ...(job ? { job } : {}) }; L.unride(r); r.brief = sec; L.hop(r, [x, WET, z], 'stay'); }
  /** Start whatever this spot is for. */
  start(r, s) { const f = this[s[3] + '_']; return f ? f.call(this, r, s) : null; }
  /** Once a frame, before people are moved. */
  step(dt) { this.t += dt; this.wire(); this.ferry(dt); }
  /** Let the volleyball, the boats and the boards know who is using them. */
  wire() {
    if (!this.net && (this.net = this.bit('beachE', 'ball'))) { this.net.players = () => this.life.list.filter(r => !r.off && r.ride?.team !== undefined); this.net.hit = r => { r.av.hit = 1; if (this.close(r, 9)) sfx('pop'); }; }
    if (!this.dock && (this.dock = this.bit('marina', 'ski'))) { this.dock.rider = i => this.skiers[i]; this.dock.ferry = () => this.trip; }
    if (!this.rack && (this.rack = this.bit('beachW', 'boards'))) this.rack.rider = i => this.boards[i];
  }
  /** Is the spot open right now? The boat may be out, or the ball court empty. */
  free(place, s, r) { return !(s[3] === 'boat' && (this.trip || (this.mine && !this.mine.includes(r?.p.id)))); }

  /* ---------- at the gym ---------- */
  jog_(r) { const b = this.isl.toys.find(p => p.belt); return { tick: dt => { b.run = 0.3; }, off() {} }; }
  cycle_(r) { const w = this.isl.toys.find(p => p.wheel); return { tick: () => { w.run = 0.3; }, off() {} }; }
  punch_(r) { const bag = this.isl.toys.find(p => p.bag); let was = [0, 0]; return { tick: () => { const k = r.av.act ? [0, 0] : PUNCH(r.av.t); k.forEach((v, i) => { if (v > 0.9 && was[i] <= 0.9) { bag.v += i ? 1.5 : 0.9; bag.w += i ? 0.35 : -0.3; if (this.close(r, 8)) sfx('pop'); } }); was = k; }, off() {} }; }

  /* ---------- on the water park ---------- */
  bounce_(r, s) {
    const soft = r.at.place === 'bouncy', H = soft ? R(0.32, 0.5) : R(0.62, 0.92), T = 2 * Math.sqrt(2 * H / 7.2), y0 = this.life.height(s), wild = r.p.traits.confidence > 0.6; let t = Math.random() * T, n = 0, spin = 0, w = R(0, TAU); const yaw = s[2];
    return { sport: 1, tick: dt => { t += dt; w += dt * 0.6; if (t >= T) { t -= T; n++; r.av.boing(soft ? 0.5 : 0.4); spin = n % (wild ? 3 : 6) === 2 ? (Math.random() < 0.5 ? -1 : 1) : 0; if (n % 5 === 4) r.av.flash({ jaw: 0.6, mL: 1, mR: 1 }, 0.7); } const q = t / T, a = 4 * q * (1 - q); r.av.air = a; r.pos.set(s[0] + Math.sin(w) * 0.24, y0 + H * a, s[1] + Math.cos(w * 0.8) * 0.2); r.av.group.rotation.y = yaw + Math.sin(w * 0.5) * 0.6 + spin * TAU * sm(q); }, off: () => { r.av.air = undefined; r.pos.y = y0; } };
  }
  slide_(r, s) {
    let t = 0, go = r.eager ? 0.12 : R(1.2, 3), wet = false; const g = r.av.group; r.pos.set(s[0], 2.15, 22.7); g.rotation.y = 0;
    const ride = { busy: true, sport: 1, tick: dt => { t += dt; if (t < go) { if (!ride.on && t > go - 0.8) { ride.on = 1; r.av.boing(0.4); } return; } const k = (t - go) / 1.75, u = clamp(k * k * 0.55 + k * 0.45); if (k < 1) { const [z, y] = chute(u), [z2, y2] = chute(Math.min(1, u + 0.02)); r.pos.set(s[0], y, z); g.rotation.x = Math.atan2(y - y2, Math.max(0.01, z2 - z)) * 0.9; if (u > 0.8 && !wet) { wet = true; this.drops({ x: s[0], y: SEA + 0.15, z: 30.6 }, 10, { rise: 2, burst: 1.2 }); } return; } g.rotation.x = 0; this.dunk(r, s[0] + 1.35 + R(-0.2, 0.2), 31.45, 1.6); }, off: () => { g.rotation.x = 0; } };
    return ride;
  }
  climb_(r, s) {
    let h = 0, mode = 'up', wait = 0; const y0 = SEA + 0.38, top = R(0.55, 0.78), set = v => { const q = 1.45 * (1 - v ** 1.25); r.pos.set(s[0], y0 + v * 2.7 - 0.12, 28.1 + q + 0.24); }; r.av.group.rotation.y = Math.PI;
    return { sport: 1, tick: dt => { if (mode === 'up') { h += dt * 0.12; r.av.glide = h * 34; if (h >= top) { if (Math.random() < 0.6) { mode = 'hurrah'; wait = 1.6; r.av.play('cheer', 1.6); r.av.flash({ jaw: 0.6, mL: 1, mR: 1 }, 1.4); } else { mode = 'slip'; r.av.flash({ jaw: 0.8, brL: 1, brR: 1 }, 0.9); } } else if (h > 0.2 && Math.random() < dt * 0.09) { mode = 'slip'; r.av.flash({ jaw: 0.8, brL: 1, brR: 1 }, 0.9); } set(h); } else if (mode === 'hurrah') { if ((wait -= dt) <= 0) mode = 'slip'; } else { h = Math.max(0, h - dt * 0.95); set(h); if (h <= 0) { if (Math.random() < 0.35) this.dunk(r, s[0] + R(-0.6, 0.6), 31.4, 2); else { mode = 'up'; r.av.boing(0.8); } } } }, off: () => { r.av.glide = undefined; } };
  }
  balance_(r, s) {
    const dir = s[2] > 0 ? 1 : -1, y = this.life.height(s); let t = 0, fall = R(5, 13), w = 0; const nerve = r.p.traits.confidence;
    return { sport: 1, tick: dt => { t += dt; const k = Math.sin(t * 0.42), v = Math.cos(t * 0.42); r.pos.set(s[0] + dir * k * 0.95, y, s[1]); const want = v * dir > 0 ? Math.PI / 2 : -Math.PI / 2; r.av.group.rotation.y += wrap(want - r.av.group.rotation.y) * Math.min(1, dt * 6); if (t > fall) { if (!w) { w = 0.001; r.av.play('wobble', 1.5); r.av.flash({ jaw: 0.5, brL: 1, brR: 1 }, 1.5); } w += dt; if (w > 1.35) { if (Math.random() < 0.75 - nerve * 0.45) this.dunk(r, r.pos.x, s[1] + 1.25, 2); else { w = 0; fall = t + R(6, 12); } } } }, off() {} };
  }
  swim_(r, s) { if (s[6] === undefined) return null; const a = R(0, TAU), q = R(0.5, 1.1), v = R(0.24, 0.42); let t = 0; if (r.at.k < 0) return null; return { tick: dt => { t += dt; const e = Math.min(1, t / 2), x = s[0] + (Math.sin(a + t * v) - Math.sin(a)) * q * e, z = s[1] + (Math.cos(a + t * v) - Math.cos(a)) * q * e, dx = x - r.pos.x, dz = z - r.pos.z; r.pos.x = x; r.pos.z = z; r.pos.y = WET + Math.sin(this.t * 1.3 + a) * 0.03; if (!r.talk && Math.hypot(dx, dz) > 1e-4) r.av.group.rotation.y += wrap(Math.atan2(dx, dz) - r.av.group.rotation.y) * Math.min(1, dt * 2); }, off() {} }; }
  /* ---------- sport ---------- */
  volley_(r, s) { let w = R(0, TAU); return { sport: 1, team: s[0] < 25 ? 0 : 1, tick: dt => { r.av.hit = Math.max(0, (r.av.hit || 0) - dt * 3.4); w += dt * 1.3; r.pos.x = s[0] + Math.sin(w) * 0.28; r.pos.z = s[1] + Math.cos(w * 0.7) * 0.36; r.pos.y = groundY(r.pos.x, r.pos.z) + (r.av.hit > 0.55 ? 0.1 * Math.sin((1 - r.av.hit) / 0.45 * Math.PI) : 0); const b = this.net?.ball; r.av.look3 = b ? b.position : null; }, off: () => { r.av.hit = 0; r.av.look3 = null; } }; }
  /* ---------- boats and boards ---------- */
  ski_(r, s) {
    const i = r.at.k, P = SKI[i], g = r.av.group; if (!P || this.skiers[i]) return null; let d = 0, v = 0, yaw = s[2], spray = 0, set = R(1, 2.4); r.lean = 0; this.skiers[i] = r; const top = 6.5 + 2.6 * r.p.traits.confidence;
    const ride = { busy: true, sport: 1, tick: dt => { if (r.brake || (set -= dt) > 0) { if (!r.brake && r.top) set = 0; r.pos.y = SEA + 0.44 + Math.sin(this.t * 1.1 + i) * 0.04; return; } const left = P.len - d, goal = Math.min((r.top || top) * (r.pace || 1), 1.2 + d * 0.9, 0.7 + left * 0.42); v += (goal - v) * Math.min(1, dt * 1.6); d += v * dt; r.run = d / P.len; if (left < 0.25) { r.run = 1; ride.busy = false; r.wait = R(0.2, 1); r.lean = 0; r.pos.set(s[0], SEA + 0.44, s[1]); g.rotation.set(0, s[2], 0); v = 0; d = 0; set = 1e9; return; } const [x, z, h] = P.at(d), turn = wrap(h - yaw); yaw += turn * Math.min(1, dt * 5); r.lean += (clamp(-turn * 2.2, -0.5, 0.5) - r.lean) * Math.min(1, dt * 4); r.pos.set(x, SEA + 0.44 + Math.sin(this.t * 2.3 + i) * 0.05 + Math.min(0.1, v * 0.012), z); g.rotation.y = yaw; g.rotation.z = r.lean * 0.7; r.av.lean = r.lean; if (v > 2 && (spray -= dt) < 0 && this.close(r, 46)) { spray = 0.09; this.drops({ x: x - Math.sin(yaw) * 0.95, y: SEA + 0.1, z: z - Math.cos(yaw) * 0.95 }, 3, { rise: 1.5, size: 0.16, life: 0.7 }); } if (Math.random() < dt * 0.12) r.av.flash({ jaw: 0.6, mL: 1, mR: 1 }, 1); }, off: () => { this.skiers[i] = null; g.rotation.x = g.rotation.z = 0; r.av.lean = 0; r.lean = 0; } };
    return ride;
  }
  paddle_(r, s) {
    const i = r.at.k, P = PADDLE[i], g = r.av.group; if (!P || this.boards[i]) return null; let d = 0, yaw = P.at(0)[2], laps = 0, fall = Math.random() < 0.3 ? R(8, 26) : 1e9, t = 0; this.boards[i] = r;
    const ride = { busy: true, tick: dt => { t += dt; const push = 0.62 + 0.3 * Math.sin(t * 1.7); d += push * dt; const [x, z, h] = P.at(d); yaw += wrap(h - yaw) * Math.min(1, dt * 1.6); r.pos.set(x, SEA + 0.17 + Math.sin(this.t * 1.2 + i * 2) * 0.03, z); g.rotation.y = yaw; g.rotation.z = Math.sin(this.t * 1.5 + i) * 0.03; if (d > P.len) { d -= P.len; if (++laps >= 1) { ride.busy = false; r.wait = Math.random() < 0.5 ? 0.2 : R(8, 20); } } if (t > fall) { fall = 1e9; r.av.play('wobble', 1.2); r.av.flash({ jaw: 0.6, brL: 1, brR: 1 }, 1.4); setTimeout(() => { if (r.ride === ride) this.dunk(r, r.pos.x + Math.cos(yaw) * 0.9, r.pos.z - Math.sin(yaw) * 0.9, 3); }, 1000); } }, off: () => { this.boards[i] = null; g.rotation.z = 0; } };
    return ride;
  }
  /** Passengers sit still. The boat does the moving, for all of them at once. */
  boat_(r, s) { const seat = [s[0] + 32.9, 0.07, s[1] - 23.4], k = r.at.k; this.crew.set(r, { seat, k, yaw: s[2] }); this.crewT = 0; const ride = { busy: true, tick() {}, off: () => { this.crew.delete(r); r.av.group.rotation.x = r.av.group.rotation.z = 0; r.av.lean = 0; } }; r.wait = 1e9; return ride; }
  ferry(dt) {
    const C = this.crew, D = this.dock; if (!D) return; const bob = k => D.bob(this.t, k); if (!this.trip) { if (!C.size) return; this.crewT += dt; if (this.mine ? C.size < this.mine.length || this.crewT < 5 : C.size < 5 && this.crewT < (C.size > 1 ? 5 : 9)) { this.seat(C, -32.9, SEA + 0.36 + bob(0), 23.4, 0, 0); return; } if (![...C.values()].some(c => c.k === 0)) { const [r, c] = [...C].sort((a, b) => b[1].k - a[1].k)[0]; c.k = 0; c.yaw = 0; c.seat = [0, 0.07, 0.05]; r.at.k = 0; r.av.seated = false; r.av.setPose('steer'); } this.trip = { d: 0, v: 0, x: -32.9, z: 23.4, y: SEA + 0.36, yaw: 0, lean: 0, wake: 0 }; this.life.tell?.('boat', [...C.keys()]); if ([...C.keys()].some(r => this.close(r, 24))) sfx('horn'); }
    const T = this.trip, left = BOAT.len - T.d, goal = Math.min(this.easy || 6.4, 0.5 + T.d * 0.35, 0.45 + left * 0.3); T.v += (goal - T.v) * Math.min(1, dt * 0.9); T.d += T.v * dt; const home = left < 0.2, [x, z, h] = BOAT.at(Math.min(T.d, BOAT.len - 0.01)); const turn = wrap(h - T.yaw); T.yaw += turn * Math.min(1, dt * 1.7); T.lean += (clamp(turn * 0.8, -0.16, 0.16) - T.lean) * Math.min(1, dt * 2); T.x = x; T.z = z; T.y = SEA + 0.36 + bob(0) * (1 + T.v * 0.15); T.pitch = -Math.min(0.07, T.v * 0.011); if (T.v > 1.5 && (T.wake -= dt) < 0 && Math.hypot(x - this.life.near.x, z - this.life.near.z) < 60) { T.wake = 0.1; for (const q of [-1, 1]) this.drops({ x: x - Math.sin(T.yaw) * 2.9 + Math.cos(T.yaw) * 0.7 * q, y: SEA + 0.12, z: z - Math.cos(T.yaw) * 2.9 - Math.sin(T.yaw) * 0.7 * q }, 2, { rise: 1.2, size: 0.2, life: 0.9 }); }
    this.seat(C, T.x, T.y, T.z, T.yaw, T.lean); if (home || (!C.size && T.d < 6)) { if (T.turn === undefined) T.turn = 0; T.d = BOAT.len; T.v = 0; T.turn += dt; const k = 1 - Math.exp(-dt * 1.8); T.yaw += wrap(-T.yaw) * k; if (T.turn > 2.6 || !C.size) { this.trip = null; for (const r of [...C.keys()]) { r.ride.busy = false; r.wait = R(0.1, 2.4); } this.crewT = -30; } }
  }
  seat(C, X, Y, Z, yaw, lean) { const c = Math.cos(yaw), s = Math.sin(yaw); for (const [r, q] of C) { if (r.state !== 'stay') continue; const [x, y, z] = q.seat; r.pos.set(X + c * x + s * z, Y + y, Z - s * x + c * z); r.av.group.rotation.y = yaw + q.yaw; r.av.lean = lean; } }
}
