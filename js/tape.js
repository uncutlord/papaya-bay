// The last three minutes on the island, kept so they can be watched again: where everybody was, what they were doing and what was said.
// Nothing here is a film. The same people act it out once more, so it can be seen from anywhere, through any camera, at any speed.
import * as THREE from 'three';
import { get, set } from './store.js';
import { clamp, lerp } from './geo.js';

const HZ = 8, SECS = 180, N = HZ * SECS, F = 18, X = 24, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), nil = v => (v === undefined || v === null ? NaN : v), some = v => (Number.isNaN(v) ? undefined : v);
export { SECS };

export class Tape {
  constructor(engine) { this.e = engine; this.on = false; this.clear(); }
  get life() { return this.e.life; }
  clear() { if (this.on) this.close(); this.n = 0; this.T = new Float64Array(N); this.who = new Map(); this.extra = new Float32Array(N * X).fill(NaN); this.riders = []; this.talks = []; this.marks = []; this.last = -9; this.t = 0; }
  /** The oldest and newest moments that can be shown, in island seconds. */
  get start() { return this.n ? this.T[Math.max(0, this.n - N) % N] : 0; }
  get end() { return this.n ? this.T[(this.n - 1) % N] : 0; }
  get length() { return this.end - this.start; }

  /* ---------- keeping ---------- */
  /** Something worth finding again: { kind, ids, text } for a moment, or { say, id, d } and { fx, id } for the details. */
  mark(o) { this.marks.push({ t: this.life.now, ...o }); if (this.marks.length > 900) this.marks.splice(0, 200); }
  rec() {
    const L = this.life, now = L.now; if (this.on || now - this.last < 1 / HZ) return; this.last = now; const i = this.n % N, old = this.n - N; this.T[i] = now;
    for (const r of L.list) {
      let q = this.who.get(r.p.id); if (!q) this.who.set(r.p.id, (q = { from: this.n, buf: new Float32Array(N * F), log: [], look: new THREE.Vector3() })); const b = q.buf, o = i * F, a = r.av, g = a.group, l = a.look3; b[o] = g.position.x; b[o + 1] = g.position.y; b[o + 2] = g.position.z; b[o + 3] = g.rotation.y; b[o + 4] = g.rotation.x; b[o + 5] = g.rotation.z; b[o + 6] = a.speed; b[o + 7] = a.rise || 0; b[o + 8] = a.open || 0; b[o + 9] = nil(a.air); b[o + 10] = nil(a.glide); b[o + 11] = a.lean || 0; b[o + 12] = a.hit || 0; b[o + 13] = l ? l.x : NaN; b[o + 14] = l ? l.y : 0; b[o + 15] = l ? l.z : 0; b[o + 16] = a.talking > 0.03 ? 1 : 0; b[o + 17] = r.off ? 0 : 1;
      const s = this.grab(r), p = q.log[q.log.length - 1]; if (!p || KEYS.some(k => p[k] !== s[k])) q.log.push({ n: this.n, ...s }); while (q.log.length > 1 && q.log[1].n <= old) q.log.shift();
    }
    const e = this.extra, o = i * X, R = L.rides, T = R.trip, B = R.net?.ball.position, S = this.e.stage, h = S?.shelly?.group; e.fill(NaN, o, o + X); if (T) e.set([T.x, T.y, T.z, T.yaw, T.lean || 0, T.pitch || 0], o); if (B) e.set([B.x, B.y, B.z], o + 6); if (L.ring.visible) e.set([L.ring.position.x, L.ring.position.y, L.ring.position.z], o + 9); if (h?.visible) e.set([h.position.x, h.position.y, h.position.z, h.rotation.y], o + 12); this.riders[i] = [...R.skiers, ...R.boards].map(r => r?.p.id || null); const D = S && !S.roam && S.duo; this.talks[i] = L.talks.length ? L.talks.map(t => [t.id, t.a.p.id, t.b.p.id, t.kind, t.who, t.born]) : D?.[1] ? [['s' + S.scene, D[0], D[1], 'deep', S.speaker === D[0], now]] : null; this.n++;
  }
  /** Everything about somebody that changes in steps. */
  grab(r) { const a = r.av; return { pose: a.pose, seat: a.seat, seated: !!a.seated, act: a.act?.p || null, held: a.held || null, hn: a.heldN || 0, emo: a.emotion, k: Math.round(a.k * 10) / 10, side: a.side, manual: a.manual || null, slot: a.slot, at: r.at, ride: r.ride ? (r.ride.sport ? 2 : 1) : 0 }; }

  /* ---------- watching again ---------- */
  /** Stop the world and go back. at: island seconds, or how far back when negative. */
  open(at = -15) {
    if (!this.on) { if (this.length < 1) return false; const L = this.life, R = L.rides; this.on = true; this.live = L.list.map(r => { const a = r.av, g = a.group; return { r, s: this.grab(r), act: a.act, look: a.look3, pos: g.position.clone(), rot: [g.rotation.x, g.rotation.y, g.rotation.z], v: [a.speed, a.rise, a.open, a.air, a.glide, a.lean, a.hit, a.talking], off: r.off, own: { state: r.state, path: r.path, talk: r.talk, ride: r.ride, at: r.at } }; }); this.pairs = new Map(); this.was = { talks: L.talks, now: L.now, trip: R.trip, skiers: R.skiers.slice(), boards: R.boards.slice(), ring: [L.ring.visible, L.ring.position.clone()] }; this.saidN = 0; }
    this.play = true; this.go(at < 0 ? this.end + at : at); return true;
  }
  /** Jump to a moment. */
  go(t) { this.t = clamp(t, this.start, this.end); this.jump = true; for (const q of this.who.values()) q.cur = null; this.tell(true); }
  close() {
    if (!this.on) return; this.on = false; const L = this.life, R = L.rides; for (const o of this.live) { const { r, s } = o, a = r.av, g = a.group; g.position.copy(o.pos); g.rotation.set(...o.rot); [a.speed, a.rise, a.open, a.air, a.glide, a.lean, a.hit, a.talking] = o.v; this.wear(a, s); Object.assign(r, o.own); a.act = o.act; a.look3 = o.look; r.off = o.off; g.visible = !o.off; a.fresh = true; } L.talks = this.was.talks; L.now = this.was.now; Object.assign(R, { trip: this.was.trip, skiers: this.was.skiers, boards: this.was.boards }); [L.ring.visible] = this.was.ring; L.ring.position.copy(this.was.ring[1]); this.live = this.was = null; set({ tape: null });
  }
  wear(a, s) { a.seated = s.seated; a.setPose(s.pose, s.seat); a.hold(s.held, s.hn); a.feel_(s.emo, s.k); a.side = s.side; a.manual = s.manual; }
  /** One frame of the replay. speed: 1 is as it happened. */
  step(dt, speed) {
    const was = this.t; if (this.play && !this.held) { this.t = Math.min(this.end, this.t + dt * speed); if (this.t >= this.end - 1e-6) this.play = false; } const L = this.life, t = this.t, lo = Math.max(0, this.n - N); let a = lo, b = this.n - 1; while (b - a > 1) { const m = (a + b) >> 1; this.T[m % N] <= t ? (a = m) : (b = m); } const i = a % N, j = Math.min(this.n - 1, a + 1) % N, k = clamp((t - this.T[i]) / Math.max(1e-6, this.T[j] - this.T[i])), snap = this.jump; this.jump = false; this.at = a; const d = this.play && !this.held ? dt * speed : snap ? 0.05 : 0; this.f = (this.f || 0) + 1; const far = L.list.length > 14;
    L.list.forEach((r, x) => {
      const q = this.who.get(r.p.id), g = r.av.group, v = r.av, A = i * F, B = j * F, here = q && a >= q.from && q.buf[A + 17] === 1; g.visible = here; r.off = !here; if (!here) return; const u = q.buf, mix = o => lerp(u[A + o], u[B + o], k), leap = Math.hypot(u[B] - u[A], u[B + 2] - u[A + 2]) > 1.6; if (leap) g.position.set(u[A], u[A + 1], u[A + 2]); else g.position.set(mix(0), mix(1), mix(2)); g.rotation.set(mix(4), u[A + 3] + (leap ? 0 : wrap(u[B + 3] - u[A + 3]) * k), mix(5)); v.speed = mix(6); v.rise = mix(7); v.open = mix(8); v.air = some(u[A + 9]) === undefined ? undefined : some(mix(9)) ?? u[A + 9]; v.glide = some(u[A + 10]) === undefined ? undefined : some(mix(10)) ?? u[A + 10]; v.lean = mix(11); v.hit = mix(12); if (Number.isNaN(u[A + 13])) v.look3 = null; else v.look3 = q.look.set(u[A + 13], u[A + 14], u[A + 15]); v.talking = u[A + 16] && this.play ? 0.25 : 0;
      let s = q.log[0]; for (const z of q.log) { if (z.n > a) break; s = z; } if (s !== q.cur) { const p = q.cur; q.cur = s; if (!p || p.act !== s.act) { v.act = s.act ? { p: s.act, t: 1e6 } : null; v.ease = 0; } this.wear(v, s); r.at = s.at; r.ride = s.ride ? { sport: s.ride === 2, busy: false } : null; if (snap) v.fresh = true; } r.state = v.speed > 0.3 ? 'walk' : 'stay'; r.path = r.talk = null;
      const m = g.position.distanceTo(this.e.v); v.faceGap = m < 5 ? 0.03 : 0.1; v.visible = m < 24; q.lag = (q.lag || 0) + d; if (snap || m < (far ? 3.2 : 32) || (this.f + x) % (m < 32 ? 2 : 4) === 0) { v.update(q.lag); q.lag = 0; }
    });
    const e = this.extra, A = i * X, B = j * X, R = L.rides, mix = o => (Number.isNaN(e[B + o]) ? e[A + o] : lerp(e[A + o], e[B + o], k)), id = x => L.list.find(r => r.p.id === x) || null, who = this.riders[i] || []; L.now = t; L.talks = (this.talks[i] || []).map(([n, x, y, kind, w, born]) => { const p = id(x), z = id(y); if (!p || !z) return null; let o = this.pairs.get(n); if (!o) this.pairs.set(n, (o = { id: n })); Object.assign(o, { a: p, b: z, kind, who: w, born }); p.talk = z.talk = o; return o; }).filter(Boolean); R.trip = Number.isNaN(e[A]) ? null : { x: mix(0), y: mix(1), z: mix(2), yaw: e[A + 3], lean: mix(4), pitch: mix(5) }; R.skiers = [0, 1, 2].map(x => id(who[x])); R.boards = [3, 4].map(x => id(who[x])); this.ball = Number.isNaN(e[A + 6]) ? null : [mix(6), mix(7), mix(8)]; L.ring.visible = !Number.isNaN(e[A + 9]); if (L.ring.visible) L.ring.position.set(mix(9), mix(10), mix(11));
    const h = this.e.stage?.shelly; if (h) { h.group.visible = !Number.isNaN(e[A + 12]); if (h.group.visible) { h.group.position.set(mix(12), mix(13), mix(14)); h.group.rotation.y = e[A + 15]; if (d) h.update(d); } }
    if (t > was && t - was < 1) for (const m of this.marks) if (m.fx && m.t > was && m.t <= t) { const r = id(m.id); if (r && !r.off) this.e.fx.emit(m.fx, r.av.face(new THREE.Vector3(), 0.52), { n: m.fx === 'heart' ? 3 : 1, size: 0.2, rise: 0.38, spread: 0.1 }); } this.tell();
  }
  /** After the island has moved its toys: put the ball where it was. */
  after() { const b = this.life.rides.net?.ball; if (b && this.ball) b.position.set(...this.ball); }
  /** Let the interface know, a few times a second. */
  tell(now) { if (!this.on) return; const s = get().tape, p = Math.round((this.t - this.start) * 5) / 5; if (now || !s || s.at !== p || s.play !== this.play) set({ tape: { at: p, len: Math.round(this.length), play: this.play } }); }
  /** What is being said at this point of the replay: { id, say }. */
  line() { let x = null; for (const m of this.marks) if (m.say && m.t <= this.t && m.t + m.d * 0.96 > this.t) x = m; return x; }
}
const KEYS = ['pose', 'seat', 'seated', 'act', 'held', 'hn', 'emo', 'k', 'side', 'manual', 'slot', 'at', 'ride'];
