// Dates and get-togethers, out on the island. Each one is a little play: everybody walks there, the things they need appear,
// and a script (acts.js for two, parties.js for more) decides what happens next. plans.js does the sums, so what people do with their turns is what counts.
import * as THREE from 'three';
import { PLANS, DATES, PARTIES, choose, lands, swing, warmth, STEP, finish, keep, unseen, missed, ideas, guests, clamp } from './plans.js';
import { REACT, MEH, FINE, LAST, BARGE } from './dates.js';
import { ACTS } from './acts.js';
import { SHOWS } from './parties.js';
import { build, scrap } from './kits.js';
import { fresh, reading } from './overheard.js';
import { groundY } from './ground.js';
import { PLACES } from './places.js';
import { babble, sfx } from './sound.js';
import { get, set } from './store.js';

const R = (a, b) => a + Math.random() * (b - a), any = L => L[Math.random() * L.length | 0], PI = Math.PI, one = p => p?.name.split(' ')[0] || 'somebody', wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), SCRIPT = { ...ACTS, ...SHOWS };
/** The little drawing that goes with a feeling. */
const SIGN = { 'In love': 'heart', Flirty: 'heart', Shy: 'heart', Angry: 'anger', Annoyed: 'anger', Shocked: 'shock', Confused: 'what', Heartbroken: 'broken', Sad: 'drop', 'Extremely happy': 'laugh', Excited: 'spark', Nervous: 'sweat', Embarrassed: 'sweat', Awkward: 'sweat', Smug: 'spark', Suspicious: 'dots', Bored: 'dots', Disappointed: 'dots', Jealous: 'flame', Happy: 'note' };
/** Lying on your back, you do not sit up for every word. */
const STILL = new Set(['gaze', 'pushup', 'easel', 'strum', 'mic', 'juggle', 'drive', 'steer', 'sleep']);
/** Seats that are needed, or that nobody else should be in. */
const ON = [0, 1, 2, 3, 4, 5].map(k => ['terrace', k]), KEEP = { picnic: [['beach', 3], ['beach', 4]], tub: [['tub', 0], ['tub', 1], ['tub', 2]], cook: [['kitchen', 4], ['kitchen', 5]], quiz: [['snug', 0], ['snug', 1]], jets: [['skis', 0], ['skis', 1]], volley: [0, 1, 2, 3].map(k => ['volley', k]), race: [['bouncy', 0], ['bouncy', 1], ['bouncy', 2], ['bouncy', 3], ['slide', 0]], swap: Array.from({ length: 11 }, (_, k) => ['fire', k]), karaoke: ON, dance: ON, talent: ON, boat: [0, 1, 2, 3, 4].map(k => ['cruiser', k]) };
/** Two things that need the same patch of ground cannot happen at once. */
const zone = k => ({ truth: 'lawn', hunt: 'lawn', karaoke: 'terrace', dance: 'terrace', talent: 'terrace' }[k] || PLANS[k].at + k);

export class Outings {
  constructor(days) { this.D = days; this.on = []; this.n = 0; this.idle = 9; this.root = new THREE.Group(); this.had = {}; }
  get H() { return this.D.H; }
  get L() { return this.D.life; }
  /** What has been booked for later. It is kept with everything else they remember. */
  get bill() { const s = this.H?.s; if (!s || this.H.guest) return []; const o = (s.outs ??= { n: 0, L: [], last: {} }); return (o.bill ??= []); }
  cancel(b) { const L = this.bill, i = L.indexOf(b); if (i >= 0) L.splice(i, 1); this.ping(); }
  /** The next part of the day this can happen in. */
  next(k) { const w = PLANS[k].when, p = this.H.s.phase; return w.find(x => x > p) ?? w[0]; }
  /** Why these people cannot do this now, in words, or nothing at all. */
  no(k, ids) {
    const { H, L } = this, P = PLANS[k], nm = id => one(H.P[id]); if (ids.some(id => !id || !H.s.people[id]) || new Set(ids).size < ids.length) return 'Pick two people'; for (const id of ids) { const r = this.D.body(id); if (!r || r.off) return `${nm(id)} is not here`; if (this.of(id)) return `${nm(id)} is already busy`; if (r.dozing || r.at?.sleep) return `${nm(id)} is asleep`; if (r.ride?.busy) return `${nm(id)} is out on the water`; } if (P.two) { const [a, b] = ids; for (const [x, y] of [[a, b], [b, a]]) if (H.rel(x, y).mad > 0.5) return `${nm(x)} is too angry with ${nm(y)}`; for (const [x, y] of [[a, b], [b, a]]) { const r = H.rel(x, y), m = H.partner(x); if (m && m !== y && P.hot > 0.42 && H.t(x, 'loyalty') > 0.45 && r.spark < 0.4) return `${nm(x)} is with ${nm(m)}, and would rather not`; } } if (!P.when.includes(H.s.phase)) return ''; if (k === 'boat' && (L.rides.trip || L.rides.crew.size)) return 'Somebody else has the boat'; return this.open(k) ? '' : 'Somebody else is already doing that';
  }
  /** Nobody wants to watch them walk. */
  arrive(o) { for (const id of o.ids) { const r = this.D.body(id); if (r?.at?.job?.o === o && r.state !== 'stay') { r.path = null; this.L.place(r, r.at); } } }
  /** The player has answered. what: pick or got */
  give(o, what, v) { if (this.on.includes(o)) o[what] = v; }
  /** The outing somebody is part of, if any. */
  of(id) { return this.on.find(o => o.ids.includes(id) || o.extra === id) || null; }
  get(id) { return this.on.find(o => o.id === id) || null; }
  /** Something about it has changed: tell the screen. */
  ping() { set({ out: ++this.n }); }
  /** Is the player close enough to care? */
  near(o) { const e = this.L.eye; return (!!e && (o.ids.includes(e) || o.extra === e)) || o.ids.some(id => { const r = this.D.body(id); return r && r.pos.distanceTo(this.L.near) < 7; }); }
  /** Can this happen right now? */
  open(k) { const P = PLANS[k], L = this.L; if (!P || !SCRIPT[k] || this.on.some(o => zone(o.k) === zone(k))) return false; if (PLACES[P.at]?.site && !L.island.has(PLACES[P.at].site)) return false; if (k === 'boat') return !L.rides.trip && !L.rides.crew.size; if (k === 'jets') return !L.rides.skiers.some(Boolean); return true; }
  /** Is this seat being kept for the two of them? */
  kept(place, k, r) { for (const o of this.on) if (!o.ids.includes(r?.p.id) && (o.keep || KEEP[o.k])?.some(q => q[0] === place && q[1] === k)) return true; return false; }
  /** Awake, and not in the middle of something that cannot wait. */
  up(id) { const r = this.D.body(id); return !!r && !r.off && !r.dozing && !r.at?.sleep && r.slot !== 'bed' && !this.of(id) && !r.ride?.busy; }
  start(k, ids, { by = ids[0], sent = 0 } = {}) {
    const { D, H, L } = this, P = PLANS[k]; if (!D.on || H.guest || !this.open(k) || ids.length < (P.two ? 2 : P.min) || !ids.every(id => this.up(id))) return null;
    for (const id of ids) { const r = D.body(id); if (r.talk) L.end(r); if (r.at?.job || r.at?.for) D.quit(r); r.carry = null; r.av.hold(null); }
    const o = { id: 'o' + (H.s.outs?.n || 0) + '_' + (++this.n), k, ids: ids.slice(), by, sent, warm: warmth(H, ids), used: {}, set: [], cells: [], loops: [], clock: 0, beat: 0, of: 5, pick: null, ask: null, res: null, score: {}, view: null, extra: null, photo: null, log: [] }; o.x = new Cue(this, o); o.gen = SCRIPT[k](o.x); this.on.push(o); D.news?.(null, { kind: 'out', what: 'start', plan: k, ids: o.ids, a: ids[0], b: ids[1] }); this.ping(); return o;
  }
  step(dt) {
    const { D, H, L } = this; if (!D.on) return; const now = performance.now(), real = dt > 0 ? Math.min(0.12, (now - (this.last || now)) / 1000) : 0; this.last = now; for (const o of [...this.on]) {
      o.clock += dt; for (const q of [o.ask, o.game]) if (q) q.left -= real; for (const l of [...o.loops]) if ((l.t += dt) >= l.sec) { if (l.once) o.loops.splice(o.loops.indexOf(l), 1); l.f(l.t); l.t = 0; } if (o.wait && o.ids.some(id => { const r = D.body(id); return !r || r.off || !H.s.people[id] || r.at?.job?.o !== o; })) { this.close(o, true); continue; } for (const m of o.set) { m.tick?.(dt, o.clock); if (m.pop < 1) { m.pop = Math.min(1, m.pop + dt * 3.2); const k = m.pop, e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; m.scale.setScalar(Math.max(0.01, e) * m.big); } }
      if (o.t?.line) { const s = o.t.who ? o.t.a : o.t.b; for (const id of o.ids) { const r = D.body(id); if (r !== o.t.a && r !== o.t.b && !STILL.has(r.av.pose)) r.av.look3 = s.av.face((r.eye ??= new THREE.Vector3())); } } else if (o.look) for (const id of o.ids) { const r = D.body(id); if (!r.talk && !STILL.has(r.av.pose)) r.av.look3 = o.look; }
      const w = o.wait; if (w) { w.t += dt; w.tick?.(dt, w.t); if (w.until ? !(w.until() || w.t > (w.max ?? 60)) : w.t < w.sec) continue; } let r; try { r = o.gen.next(); } catch (e) { console.error('outing ' + o.k, e); this.close(o, true); continue; } if (r.done) this.close(o); else o.wait = { t: 0, ...r.value };
    } const tune = this.on.find(o => o.tune && this.near(o))?.tune || null; if (tune !== this.tune) { this.tune = tune; this.hear?.(tune); } if (!H.guest) this.think(dt);
  }
  /** Everybody goes back to their own day. cut: it stopped half way. */
  close(o, cut = false) {
    const { D, L, H } = this; if (o.done) return; this.on = this.on.filter(x => x !== o); o.done = 1; o.loops = []; o.ask = o.game = null; if (o.t && L.talks.includes(o.t)) L.end(o.t.a.talk === o.t ? o.t.a : o.t.b); for (const m of o.set) { this.root.remove(m); scrap(m); } L.island.nav.clear?.(o.cells); for (const id of [...o.ids, o.extra]) { const r = id && D.body(id); if (r && r.at?.job?.o === o) this.let(r); } o.hush?.(); if (cut && !o.res && H && PLANS[o.k].two && o.ids.every(id => H.s.people[id])) this.result(o); this.ping();
  }
  let(r) { const { D, L } = this; L.release(r); if (L.wet(r.pos) || r.ride) { const at = D.spot(r, { sunbeds: 1, beach: 1, marina: 1, eastsun: 1, bonfire: 0.6, bar: 0.6 }, new Set(['idle', 'talk', 'sit', 'hipsOut', 'wave']), { near: 14 }); if (at) L.go(r, at); else L.place(r); } else { r.at = { place: L.whereabouts(r), k: -1, s: [r.pos.x, r.pos.z, r.av.group.rotation.y, 'idle'] }; r.wait = R(0.8, 3); } r.carry = null; r.av.hold(null); r.av.look3 = null; r.av.act = null; r.av.manual = null; r.hush = L.now + R(5, 12); r.brief = undefined; D.mood(r); }
  /** How it went, for good. */
  result(o) { const H = this.H, P = PLANS[o.k]; if (P.two) { const [a, b] = o.ids, r = finish(H, o.k, a, b, o.warm); o.res = { ...r, warm: Math.round(o.warm * 100) }; o.kept = keep(H, { k: o.k, ids: [a, b], end: r.end, warm: o.res.warm, d: H.s.day, p: H.s.phase, ...(o.photo ? { img: o.photo } : {}) }); this.D.news?.(null, { kind: 'out', what: 'end', plan: o.k, a, b, ids: [a, b], end: r.end, pair: r.pair }); } else { o.res ??= { end: 'fun', warm: 60 }; o.kept = keep(H, { k: o.k, ids: o.ids.slice(), end: o.res.end, win: o.res.win || null, warm: o.res.warm || 60, d: H.s.day, p: H.s.phase, ...(o.photo ? { img: o.photo } : {}) }); this.D.news?.(null, { kind: 'out', what: 'end', plan: o.k, ids: o.ids, a: o.res.win || o.ids[0], b: o.ids.find(x => x !== (o.res.win || o.ids[0])), end: o.res.end, win: o.res.win, team: o.res.team }); } if (this.near(o) || o.helped || o.sent) this.show?.(o); return o.res; }

  /* ---------- whose idea was it ---------- */
  /** Now and then somebody has a plan. Booked ones come first. */
  think(dt) {
    if ((this.idle -= dt) > 0) return; this.idle = R(5, 9); const { H, D } = this, p = H.s.phase, up = H.in().filter(id => this.up(id)); for (const b of [...this.bill]) { if (b.d < H.s.day || (b.d === H.s.day && b.p < p)) { this.bill.splice(this.bill.indexOf(b), 1); continue; } if (b.d !== H.s.day || b.p !== p) continue; const ids = b.ids.filter(id => up.includes(id)); if (this.open(b.k) && ids.length >= (PLANS[b.k].two ? 2 : PLANS[b.k].min) && (ids.length === b.ids.length || (b.tries = (b.tries || 0) + 1) > 6)) { this.bill.splice(this.bill.indexOf(b), 1); this.start(b.k, ids); return; } }
    const key = H.s.day + ':' + p, most = H.in().length < 7 ? 1 : H.in().length < 15 ? 2 : 3; if (this.on.length >= most || up.length < 3 || this.had[key]) return; if (Math.random() > 0.2) return; const L = PARTIES.filter(k => PLANS[k].when.includes(p) && PLANS[k].min <= up.length && this.open(k)), last = H.s.outs?.last || {}, k = H.weigh(L, q => { const P = PLANS[q], n = up.filter(id => P.likes.some(l => H.P[id].likes.includes(l))).length; return (0.4 + n / up.length * 2) * (P.best === p ? 1.7 : 1) * (last[q] === undefined ? 1.6 : Math.min(1, 0.05 + 0.3 * (H.s.day - last[q]))); }); this.had = { [key]: 1 }; if (!k) return; const from = H.weigh(up, id => 0.2 + H.t(id, 'confidence') + H.t(id, 'charm') * 0.5 + (PLANS[k].likes.some(l => H.P[id].likes.includes(l)) ? 0.7 : 0)); void D; this.start(k, guests(H, k, up, from), { by: from });
  }
  /** What a would suggest to b at this time of day. */
  idea(a, b) { const H = this.H; return this.on.length < (H.in().length < 7 ? 1 : H.in().length < 17 ? 2 : 3) && this.up(a) && this.up(b) ? ideas(H, a, b, H.s.phase, k => this.open(k)) : null; }
  /** Later today, or tonight. */
  book(k, ids, p) { const H = this.H, L = this.bill, i = L.findIndex(b => b.ids.some(x => ids.includes(x)) && b.p === p); if (i >= 0) L.splice(i, 1); L.push({ k, ids: ids.slice(), p, d: H.s.day + (p <= H.s.phase ? 1 : 0) }); if (L.length > 6) L.shift(); this.ping(); }
  /** Time is being skipped: whatever is on comes to an end now, and somebody goes on a date while nobody is looking. */
  flush() { const out = []; for (const o of [...this.on]) { const two = PLANS[o.k].two; if (!o.res) { const [a, b] = o.ids; if (two) { const r = finish(this.H, o.k, a, b, o.warm); o.res = r; keep(this.H, { k: o.k, ids: [a, b], end: r.end, warm: Math.round(o.warm * 100), d: this.H.s.day, p: this.H.s.phase }); out.push({ kind: 'out', what: 'end', plan: o.k, a, b, ids: [a, b], end: r.end, pair: r.pair }); } else if (o.beat && o.ids.every(id => this.H.s.people[id])) { o.res = { end: 'fun' }; out.push(missed(this.H, o.k, o.ids)); } else o.res = {}; } this.close(o); } return out; }
  imagine(p, awake, min = 300) { const H = this.H, out = [], L = []; for (const b of [...this.bill]) if (b.d === H.s.day && b.p === p && min > 60) { this.bill.splice(this.bill.indexOf(b), 1); const L_ = b.ids.filter(id => H.s.people[id]); if (PLANS[b.k].two) { if (L_.length === 2) out.push(unseen(H, b.k, L_[0], L_[1])); } else if (L_.length >= PLANS[b.k].min) out.push(missed(H, b.k, L_)); } if (min < 120) return out; for (const a of H.in()) for (const b of H.in()) if (a < b && awake(a) && awake(b)) { const v = H.partner(a) === b ? 0.6 : Math.min(H.rel(a, b).spark, H.rel(b, a).spark) - 0.25; if (v > 0) L.push([a, b, v]); } if (!L.length || H.r() < 0.45) return out; const c = H.weigh(L, x => x[2]); if (!c) return out; const k = ideas(H, c[0], c[1], p); if (k) out.push(unseen(H, k, c[0], c[1])); return out; }
  clear() { for (const o of this.on) { o.done = 1; o.hush?.(); for (const m of o.set) { this.root.remove(m); scrap(m); } this.L.island.nav.clear?.(o.cells); for (const id of [...o.ids, o.extra]) { const r = id && this.D.body(id); if (r?.at?.job?.o === o) { this.L.end(r); r.at = { ...r.at, job: null }; r.wait = 1; r.av.hold(null); } } } this.on = []; this.had = {}; if (this.tune) { this.tune = null; this.hear?.(null); } this.ping(); }
  /** Somebody is on a mark that is needed. */
  shoo(at, id) { const { D, L } = this; for (const r of L.list) if (!r.off && r.p.id !== id && r.state === 'stay' && r.at && !r.at.job?.o && !r.dozing && ((at.k >= 0 && r.at.place === at.place && r.at.k === at.k) || (!L.wet(r.pos) && Math.hypot(r.pos.x - at.s[0], r.pos.z - at.s[1]) < 0.7))) { if (r.talk) L.end(r); if (r.at.job || r.at.for) D.quit(r); const n = D.wander(r, L.haunts); n ? L.go(r, n) : L.place(r); } }

  /* ---------- talking ---------- */
  /** Somebody says something, in the middle of whatever they are doing. Returns how long it takes to read. */
  voice(o, id, to, text, emo = 'Happy', pose, sec) {
    const { D, L } = this, r = D.body(id), q = (to && to !== id && D.body(to)) || D.body(o.ids.find(x => x !== id)) || r; let t = o.t; if (!t || !L.talks.includes(t)) { t = o.t = { a: r, b: q, kind: PLANS[o.k].two ? 'flirt' : 'fun', what: 'out', outing: o, idea: null, big: 3, lines: [], i: 0, more: 0, t: 0, who: true, id: ++L.tid, born: L.now, told: [], n: 0, spark: 0, warm: 0, az: o.az }; L.talks.push(t); } else if (!(t.a === r && t.b === q) && !(t.b === r && t.a === q)) { for (const x of [t.a, t.b]) if (x !== r && x !== q) { x.talk = null; x.av.look3 = null; } t.a = r; t.b = q; }
    r.talk = q.talk = t; t.who = t.a === r; t.line = text; t.n++; sec ??= Math.max(1.7, reading(text)); t.t = sec; t.told.push([id, text, emo]); if (t.told.length > 14) t.told.shift(); L.said?.(r, text, sec); r.av.feel_(emo, 0.95); r.av.say(sec * 0.72); if (r.state === 'stay' && !r.ride && !STILL.has(r.av.pose) && pose !== 'none') r.av.play(pose || 'talk', sec); if (q.state === 'stay' && !q.ride && !STILL.has(q.av.pose) && !q.av.act) q.av.play('listen', sec); L.heard?.(r, [emo, 0.95]); const s = SIGN[emo]; if (s && Math.random() < 0.75) setTimeout(() => L.fx?.emit(s, r.av.face(undefined, 0.52), { n: s === 'heart' ? 3 : 1, size: 0.2, rise: 0.38, spread: 0.1 }), 350); return sec;
  }
}

/** What a script can ask for. Everything with a star in front takes time: use it with yield*. */
export class Cue {
  constructor(O, o) { this.O = O; this.o = o; this.N = { a: o.ids[0], b: o.ids[1] }; }
  get H() { return this.O.H; } get L() { return this.O.L; } get D() { return this.O.D; } get ids() { return this.o.ids; }
  r(id) { return this.D.body(id); }
  nm(id) { return id ? one(this.H.P[id]) : 'somebody'; }
  /** Is anybody watching closely enough for pictures and noise? */
  get near() { return this.O.near(this.o); }
  sfx(k) { if (this.near) sfx(k); }
  *wait(sec) { yield { sec }; }
  *until(until, max = 30, tick) { yield { until, max, tick }; }
  /** Something appears. at: [x, z, turn, height above the ground] */
  kit(kind, at, o = {}) { const m = build(kind, o); if (!m) return null; const [x, z, yaw = 0] = at; m.position.set(x, o.y ?? groundY(x, z), z); m.rotation.y = yaw; m.big = (o.s || 1) * (m.scale.x || 1); m.pop = o.still ? 1 : 0; if (!o.still) m.scale.setScalar(0.01); else m.scale.setScalar(m.big); this.O.root.add(m); this.o.set.push(m); if (o.solid) this.o.cells.push(...(this.L.island.nav.block?.(x, z, o.solid) || [])); if (!o.quiet) this.L.fx?.emit('spark', { x, y: m.position.y + 0.3, z }, { n: 5, burst: 0.7, rise: 0.5, spread: 0.3, size: 0.12, life: 0.8 }); return m; }
  /** Nothing in their hands. */
  empty(id) { const r = this.r(id); if (r) { r.av.hold(null); if (r.at) r.at.has = null; } }
  /** Something that keeps happening for as long as this is on. sec 0: every frame. */
  every(sec, f) { this.o.loops.push({ sec, f, t: 0 }); }
  calm() { this.o.loops = []; }
  /** Once, a little later. */
  later(sec, f) { this.o.loops.push({ sec, f, t: 0, once: 1 }); }
  /** k goes from 0 to 1. */
  *tween(sec, f) { let k = 0; f(0); yield { until: () => k >= 1, max: sec * 3 + 2, tick: dt => { k = Math.min(1, k + dt / sec); f(k); } }; }
  /** What everybody who is not talking looks at. */
  look(p) { this.o.look = p; }
  /** How the camera should see it, until somebody turns it. az: an angle or a few to try. chase: keep behind or beside whoever is being followed, or with side always on the same side of them. */
  frame({ az = 0, pol = 1.24, h = 2.2, w = 3, at, chase, side, both, lean } = {}) { const L = this.ids.map(id => this.r(id)).filter(Boolean), m = k => L.reduce((s, r) => s + r.pos[k], 0) / (L.length || 1), c = at || [m('x'), m('y') + 0.72, m('z')], view = { x: c[0], y: c[1], z: c[2], pol, h, w, chase, side, both, lean, n: ++this.O.n }; view.az = Array.isArray(az) ? this.O.clear_?.(L, az, pol, h) ?? az[0] : az; this.o.view = view; }
  /** Everybody changes into something, on the spot. */
  dress(slot) { for (const id of this.ids) { const r = this.r(id); if (r.slot === slot) continue; this.L.queue(r, slot); r.av.boing(1.1); this.L.fx?.emit('spark', r.av.face(undefined, -0.3), { n: 7, burst: 0.9, rise: 0.5, spread: 0.4, size: 0.12, life: 0.9 }); } }
  /** A shooting star, right across the picture. */
  comet() { const c = this.O.eye; if (!c?.quaternion) return; const m = this.kit('comet', [0, 0], { y: 0, still: 1, quiet: 1 }), q = c.quaternion.clone(), D = 70, H = Math.tan(c.fov * PI / 360) * D, W = H * c.aspect, s = Math.random() < 0.5 ? -1 : 1, p = (u, v) => new THREE.Vector3(u * W, v * H, -D), A = p(-s * 1.05, 0.72), B = p(s * 0.75, 0.2), d = B.clone().sub(A), o = c.position.clone(); m.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.atan2(d.y, d.x))); const l = Math.min(W, H) * 0.85; let k = 0; m.scale.set(l * 1.15, l * 1.7, 1); m.position.copy(A).applyQuaternion(q).add(o); const f = dt => { k += dt / 1.15; m.position.copy(A).addScaledVector(d, k).applyQuaternion(q).add(o); m.material.opacity = Math.min(1, k * 6, (1.05 - k) * 3); if (k >= 1.05) { this.gone(m); this.o.loops = this.o.loops.filter(x => x.f !== f); } }; this.every(0, f); this.sfx('swish'); }
  /** Something with a bit of skill in it. The player does it for whoever they are with; the others do it as well as they can. Gives back 0 to 1. */
  *play(kind, id, { good = 0.5, sec = 11, n } = {}) { const o = this.o, H = this.H, own = () => clamp(good + (H.r() - 0.5) * 0.85); if (!this.helps(id)) { yield { sec: 1.4 }; return own(); } o.got = null; o.live = 0; o.game = { n: ++this.O.n, kind, who: id, left: sec + 1.5, sec, k: n }; this.O.ping(); yield { until: () => o.got !== null || o.game?.left <= 0 || !this.helps(id), max: sec * 8 }; const v = o.got; o.game = null; o.got = null; this.O.ping(); if (v !== null) o.helped = (o.helped || 0) + 1; return v ?? own(); }
  gone(m) { const i = this.o.set.indexOf(m); if (i >= 0) { this.o.set.splice(i, 1); this.O.root.remove(m); scrap(m); } }
  /** Everybody to their marks. near: which place that is, one for all or by person. view: called as soon as the one being watched is there. M: { id: [x, z, turn, pose, seat, wet, y] or [place, number] }. */
  *to(M, { has = {}, hurry = 2.3, max = 38, near, view } = {}) {
    const { L, o } = this, ids = Object.keys(M); this.send(M, hurry, has, near); let seen = !view;
    yield { until: () => ids.every(id => this.here(id)), max, tick: () => { if (!seen && (M[L.eye] ? this.here(L.eye) : ids.filter(id => this.here(id)).length > ids.length / 2)) { seen = true; view(); } } }; if (!seen) view(); for (const id of ids) { const r = this.r(id); if (r && !this.here(id)) { const at = r.at?.job?.o === o ? r.at : null; if (at) L.place(r, at); } if (r) r.wait = 1e9; }
  }
  /** Is somebody standing where they were sent? */
  here(id) { const r = this.r(id); return !!r && r.state === 'stay' && r.at?.job?.o === this.o; }
  /** The same, without anybody waiting for them to get there. */
  send(M, hurry = 2.3, has = {}, near) {
    const { o, L } = this, ids = Object.keys(M); for (const id of ids) { const r = this.r(id), m = M[id], at = typeof m[0] === 'string' ? { place: m[0], k: m[1], s: PLACES[m[0]].spots[m[1]] } : { place: near?.[id] || (typeof near === 'string' && near) || PLANS[o.k].at, k: -1, s: m }; if (!PLACES[at.place]) at.place = L.whereabouts(r); at.job = { t: 'out', o, n: 0, end: 1e9 }; if (has[id]) at.has = has[id]; if (m[2] && typeof m[0] === 'string') at.s = [...at.s.slice(0, 3), m[2], ...at.s.slice(4)]; this.O.shoo(at, id); if (r.talk) L.end(r); r.carry = null; const d = Math.hypot(r.pos.x - at.s[0], r.pos.z - at.s[1]); if (d < 0.12 && Math.abs(r.pos.y - L.height(at.s)) < 0.1 && r.state === 'stay') { L.release(r); r.at = at; r.turn = at.s[2]; L.settle(r); } else if (d < 1.7 && r.state === 'stay' && !L.wet(r.pos)) { L.release(r); L.unride(r); r.at = at; r.av.act = null; L.hop(r, [at.s[0], L.height(at.s), at.s[1]], 'stay'); } else { L.go(r, at); if (r.path) r.hurry = Math.max(r.hurry || 0, hurry); } }
  }
  /** A tune for what is going on. bpm 0: back to whatever the villa is playing. */
  beat_(bpm, kind) { this.o.tune = bpm ? [kind || (bpm > 110 ? 'dance' : 'playful'), kind ? 0.6 : 0.9] : null; }
  /** Who is told what: "words|Feeling|move", with the names filled in. */
  words(line, n = {}) { const N = { ...this.N, ...n }, [text, emo, pose] = line.split('|'); return [text.replace(/\{([abcd])\}/g, (_, k) => this.nm(N[k])).replace(/\{([xyz])\}/g, (_, k) => N[k] ?? '').replace(/^[a-z]/, c => c.toUpperCase()), emo || 'Happy', pose]; }
  *say(id, line, { to, n, sec } = {}) { if (!line || !this.r(id)) return; const [text, emo, pose] = this.words(line, n), t = this.O.voice(this.o, id, to, text, emo, pose, sec); yield { sec: t + 0.12 }; }
  /** Words thrown over a shoulder: nobody waits for them. */
  shout(id, line, { to, n, sec = 1.7 } = {}) { if (!line || !this.r(id) || !this.near) return; const [text, emo] = this.words(line, n); this.O.voice(this.o, id, to, text, emo, 'none', sec); }
  /** Start one of the little games without waiting for it. The answer lands in o.got. */
  dare(kind, id, { sec = 8, n } = {}) { const o = this.o; if (!this.helps(id)) return false; o.got = null; o.live = 0; o.game = { n: ++this.O.n, kind, who: id, left: sec + 1.5, sec, k: n }; this.O.ping(); return true; }
  /** Has it been answered? Gives back 0 to 1, or null while it is still going on. */
  dared(id, good = 0.5) { const o = this.o; if (o.got === null && o.game && o.game.left > 0 && this.helps(id)) return null; const v = o.got; o.game = null; o.got = null; this.O.ping(); if (v !== null) o.helped = (o.helped || 0) + 1; return v ?? clamp(good + (this.H.r() - 0.5) * 0.85); }
  /** A few lines, a and b taking turns unless it says otherwise. */
  *chat(L, a = this.ids[0], b = this.ids[1], n) { let w = true; for (let x of L) { if (/^[ab]:/.test(x)) { w = x[0] === 'a'; x = x.slice(2); } yield* this.say(w ? a : b, x, { to: w ? b : a, n: { a, b, ...n } }); w = !w; } }
  /** A move without words. */
  act(id, pose, sec = 2) { const r = this.r(id); r?.av.play(pose, sec); }
  pose(id, pose, has) { const r = this.r(id); if (!r) return; r.av.act = null; if (has !== undefined) has ? r.av.hold(...has) : r.av.hold(null); r.at.has = has === undefined ? r.at.has : has; r.av.setPose(pose, r.at.s[4]); r.at.s = [...r.at.s.slice(0, 3), pose, ...r.at.s.slice(4)]; }
  feel(id, e, k = 0.95) { this.r(id)?.av.feel_(e, k); }
  fx(id, k, n = 3, o = {}) { const r = this.r(id); if (r) this.L.fx?.emit(k, r.av.face(undefined, 0.5), { n, size: 0.19, rise: 0.42, spread: 0.18, ...o }); }
  turn_(id, yaw) { const r = this.r(id); if (r) { r.turn = yaw; r.at.s = [r.at.s[0], r.at.s[1], yaw, ...r.at.s.slice(3)]; } }
  /** One moment nearer the end. */
  beat() { this.o.beat++; this.O.ping(); }
  /** Is it the player's place to say what they do? */
  helps(id) { const s = get(); return s.follow === id && s.screen === 'villa' && s.prefs.help !== false && !s.tape && !s.map; }
  /** Ask the player. Q: { q, L: [words] }. Gives back which one, or null when they said nothing. */
  *ask(id, q, L, sec = 11) { const o = this.o; o.pick = null; o.ask = { n: ++this.O.n, who: id, q, L, left: sec, sec }; this.O.ping(); this.r(id)?.av.act || STILL.has(this.r(id)?.av.pose) || this.act(id, 'think', 2.4); yield { until: () => o.pick !== null || !(o.ask?.left > 0) || !this.helps(id), max: sec * 8 }; const p = o.pick; o.pick = null; o.ask = null; this.O.ping(); if (p !== null) o.helped = (o.helped || 0) + 1; return p; }
  /** Somebody has to do something, and the other one has to make something of it. T: a moment from dates.js. */
  *moment(by, to, T, { luck = 0, L = T.L } = {}) {
    const { o, H } = this, used = (o.used[by] ??= {}), n = { a: by, b: to }; let c = choose(H, by, to, L, used); if (this.helps(by)) { const p = yield* this.ask(by, this.words(T.q, n)[0], L.map(l => l[1])); if (p !== null) c = p; } const [tone, , line] = L[c]; yield* this.say(by, line, { to, n }); const lvl = lands(H, by, to, tone, used, luck); used[tone] = (used[tone] || 0) + 1; swing(H, by, to, tone, lvl); o.warm = clamp(o.warm + STEP[lvl]); o.last = { lvl, tone, by, to, c }; if (lvl > 1) this.fx(to, ['', '', 'spark', H.pull(to, by) > 0 ? 'heart' : 'laugh'][lvl], lvl); else if (!lvl) this.fx(to, 'sweat', 1); this.beat(); const line2 = fresh(lvl === 2 ? FINE : lvl === 1 ? MEH : REACT[tone][lvl]); yield* this.say(to, line2, { to: by, n: { a: to, b: by } }); return o.last;
  }
  /** On their feet, face to face, close by. */
  *stand(a = this.ids[0], b = this.ids[1]) { this.o.view = null; this.o.look = null; const { D, L } = this, p = this.r(a), q = this.r(b); for (const r of [p, q]) if (r.talk) L.end(r); const wet = L.wet(p.pos) || L.wet(q.pos) || p.ride || q.ride, M = !wet && p.pos.distanceTo(q.pos) < 3.4 && D.square(p, q); if (M) return yield* this.to({ [a]: [...M[0], 'idle'], [b]: [...M[1], 'idle'] }); const s = D.aside(p, q, 'sorry'); if (s) { this.o.az = s.az; yield* this.to({ [a]: [...s.s[0], 'idle'], [b]: [...s.s[1], 'idle'] }, { near: s.place }); } }
  /** A kiss or a hug. */
  *hold(a, b, p, sec = p === 'kiss' ? 2.8 : 2.4) { const x = this.r(a), y = this.r(b); if (this.o.t) this.o.t.line = null; this.L.hold({ a: x, b: y, az: this.o.az }, p, sec); yield { sec: sec + 1 }; }
  /** Each of them keeps what the other one painted. E: easels, by painter. */
  keepsake(a, b, E) { if (!this.O.paint) return; for (const [by, who] of [[a, b], [b, a]]) { const c = E[by]?.art?.x.canvas; if (!c) continue; const img = this.O.paint(c), H = this.H; H.stuff.log(H.stuff.add('photo', who, { by, from: by, fn: H.name(by), shot: { ids: [who], what: 'portrait', by, place: 'garden', day: H.s.day, phase: H.s.phase, imgs: [img] } }), 'painted', by); H.stuff.keep(who); } }
  /** A picture to remember it by, from wherever there is a clear view of them. */
  photo(ids = this.ids) { const o = this.o; if (o.photo || o.done || !this.near) return; this.O.camera?.(ids, n => { if (!n) return; o.photo = n; const s = this.H?.s.outs?.L; if (o.kept && s?.includes(o.kept)) o.kept.img = n; this.O.ping(); }); }
  /** How a date ends. */
  *finale() {
    const { o, O } = this, [a, b] = this.ids; if (!o.stood) yield* this.stand(); const r = O.result(o), n = { a, b }; if (r.end === 'kiss') { yield* this.chat(fresh(LAST.kiss), a, b); this.later(1.1, () => this.photo()); yield* this.hold(a, b, 'kiss'); this.H.go(a, b, 'kiss', { seen: [], ready: 1 }); yield* this.say(b, fresh(LAST.after), { to: a, n }); } else { yield* this.chat(fresh(LAST[r.end]), a, b); if (r.end === 'close') { this.later(0.9, () => this.photo()); yield* this.hold(a, b, 'hug'); } else if (r.end === 'great') { this.act(a, 'joy', 1.6); this.act(b, 'cheer', 1.6); this.photo(); yield { sec: 1.6 }; } } if (r.pair) { yield* this.chat(fresh(LAST.pair), a, b); this.fx(a, 'heart', 5); this.fx(b, 'heart', 5); this.sfx('good'); } O.ping(); if (r.end === 'bad') this.o.sour = 1; yield { sec: 0.6 };
  }
  /** Somebody who minds comes past. Whoever it is stands there for a while, and somebody has to say something. */
  *barge(odds = 0.3) {
    const { H, D, L, o } = this, [a, b] = this.ids; let who = null, best = 0.35; for (const r of L.list) { const c = r.p.id; if (this.ids.includes(c) || r.off || !H.s.people[c] || !this.O.up(c) || r.talk || r.state !== 'stay' || r.at?.job || r.at?.for || L.wet(r.pos)) continue; const d = r.pos.distanceTo(this.r(a).pos), near = d < 9 ? 0.3 : d < 20 ? 0 : -0.35; for (const [x, y] of [[a, b], [b, a]]) { const v = (H.partner(c) === x ? 0.9 : H.rel(c, x).spark * 0.8) + H.rel(c, y).rival * 0.3 + near; if (v > best) { best = v; who = [c, x, y]; } } } if (!who || Math.random() > odds + (best - 0.35) * 0.4) return false;
    const [c, x, y] = who, r = this.r(c), q = this.r(x), s = D.beside(q, r); if (!s) return false; o.extra = c; const at = { place: L.whereabouts(q), k: -1, s: [s[0], s[1], s[2], 'idle'], job: { t: 'out', o, n: 0, end: 1e9 } }; L.go(r, at); if (r.path) r.hurry = 2.4; yield { until: () => r.state === 'stay' || r.at?.job?.o !== o, max: 16 }; if (r.at?.job?.o !== o) { o.extra = null; return false; } const n = { a: c, b: x, c, d: y }; yield* this.say(c, any(BARGE.in), { to: x, n }); this.feel(y, 'Awkward'); const firm = H.partner(c) !== x && H.r() < 0.35 + 0.5 * H.t(x, 'confidence') + 0.4 * H.rel(x, y).spark - 0.5 * H.rel(x, c).like; let no = firm; if (this.helps(x)) { const p = yield* this.ask(x, `${this.nm(c)} has turned up`, ['Ask for some privacy', 'Ask them to stay']); if (p !== null) no = p === 0; } yield* this.say(x, any(no ? BARGE.no : BARGE.yes), { to: c, n }); H.k = 1;
    if (no) { yield* this.say(c, any(BARGE.off), { to: x, n }); H.shift(c, x, { mad: H.partner(c) === x ? 0.4 : 0.16, doubt: 0.15, spark: -0.05 }); H.shift(c, y, { envy: 0.3, rival: 0.25 }); H.shift(y, x, { trust: 0.06, spark: 0.05, loyal: 0.05 }); H.feel(c, -0.3); o.warm = clamp(o.warm + 0.06); if (H.partner(c) === x) H.owe({ t: 'row', a: c, b: x, c: y, why: 'jealous', w: 0.8 }); this.O.let(r); o.extra = null; D.flee(r, H.t(c, 'drama') > 0.5 ? 'sulk' : 'cry'); } else { yield* this.say(c, any(BARGE.stay), { to: x, n }); H.shift(y, c, { mad: 0.12, rival: 0.12 }); H.shift(y, x, { spark: -0.04, ease: -0.03 }); H.shift(c, x, { ease: 0.04 }); H.feel(y, -0.1); o.warm = clamp(o.warm - 0.12); this.act(y, 'sigh', 2); yield { sec: 1.8 }; this.O.let(r); o.extra = null; } H.note('barge', { a: c, b: x, c: y, k: no ? 0 : 2 }, 0.42, o.k); this.D.news?.(null, { kind: 'out', what: 'barge', plan: o.k, a: c, b: x, c: y, ids: [c, x, y], end: no ? 'off' : 'stay' }); return true;
  }
}
export { DATES, PARTIES, PLANS, R, any, wrap, PI, babble };
