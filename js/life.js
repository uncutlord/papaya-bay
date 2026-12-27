// Everyday life in the villa: residents pick somewhere to be, walk there, settle, and fall into conversation.
import * as THREE from 'three';
import { Avatar } from './avatar.js';
import { groundY, POOL_Y } from './villa.js';
import { PLACES } from './places.js';
import { babble, sfx } from './sound.js';
import { DANCES } from './poses.js';
import { clamp, lerp } from './geo.js';
import { chemistry } from './chemistry.js';
import { crowd } from './store.js';

export const HAUNTS = { morning: { kitchen: 3, pool: 2, gym: 2, sunbeds: 2, beach: 1, dressing: 1.5, lounge: 1 }, afternoon: { pool: 4, sunbeds: 3, beach: 2.5, bar: 1, tub: 1.5, gym: 0.6 }, evening: { fire: 4, bar: 2, dressing: 1.5, lounge: 2, dock: 1, kitchen: 1, pool: 0.6 }, night: { fire: 4, tub: 1.5, lounge: 2, dock: 1.2, bar: 1.5, bedroom: 0.8 } };
export const outfitFor = mood => (mood === 'afternoon' ? 'swim' : mood === 'morning' ? 'day' : 'night');
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export { chemistry };
/** Conversation flavours: [speaker feels, listener feels, speaker pose, marks]. */
const TALKS = {
  flirt: [[['Flirty', 0.9], ['Shy', 0.8], 'talk', 'heart'], [['Confident', 0.8], ['Happy', 0.8], 'talk', 'spark'], [['Shy', 0.7], ['In love', 0.8], 'talk', 'heart'], [['Flirty', 1], ['Embarrassed', 0.8], 'blowkiss', 'lips']], fun: [[['Happy', 0.9], ['Extremely happy', 0.7], 'talk', 'laugh'], [['Excited', 0.8], ['Happy', 0.8], 'talk', 'note'], [['Extremely happy', 0.9], ['Extremely happy', 0.8], 'laugh', 'laugh']], gossip: [[['Suspicious', 0.7], ['Shocked', 0.8], 'talk', 'shock'], [['Smug', 0.8], ['Confused', 0.7], 'talk', 'what'], [['Sarcastic', 0.8], ['Awkward', 0.7], 'talk', 'dots']], deep: [[['Sad', 0.5], ['Neutral', 1], 'talk', 'dots'], [['Nervous', 0.5], ['Happy', 0.4], 'talk', 'heart']], row: [[['Angry', 0.9], ['Annoyed', 0.9], 'argue', 'anger'], [['Furious', 0.85], ['Betrayed', 0.8], 'argue', 'anger'], [['Annoyed', 1], ['Sarcastic', 0.9], 'talk', 'anger']],
};
export class Resident {
  constructor(p, slot, face, q) { this.p = p; this.av = new Avatar(p.look, slot, { face, q, faceGap: 0.05 }); this.state = 'stay'; this.wait = R(3, 14); this.speed = 0.72 + 0.4 * p.traits.confidence; this.y = 0; this.mood = ['Happy', 0.35]; }
  get pos() { return this.av.group.position; }
  feel(e, k = 0.8) { this.av.feel_(e, k); }
}
export class Life {
  constructor(island, people, { small, slot = 'day', face = 512 } = {}) {
    this.island = island; this.fx = null; this.mood = 'evening'; this.slot = slot; this.small = small; this.face = small ? 256 : face; this.list = []; this.talks = []; this.chatIn = 2; this.dress = []; this.root = new THREE.Group(); this.near = new THREE.Vector3();
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 14, 36), new THREE.MeshStandardMaterial({ color: '#ff7eb6', roughness: 0.35 })); this.ring.rotation.x = -Math.PI / 2; this.ring.castShadow = true; this.ring.visible = false; this.root.add(this.ring);
  }
  add(p) { const r = new Resident(p, this.slot, this.face, this.small ? 0.45 : 0.75); this.list.push(r); this.root.add(r.av.group); this.place(r); return r; }
  /** Only these people are about today. null brings everybody back. */
  cast(ids) { this.only = ids; for (const r of this.list) { const off = !!ids && !ids.includes(r.p.id); if (off && !r.off) { this.end(r); r.at = null; } else if (!off && r.off) { r.off = false; this.place(r); } r.off = off; r.av.group.visible = !off; } if (!ids) { for (const r of [...this.list]) if (r.extra) { this.root.remove(r.av.group); r.av.dispose(); this.list.splice(this.list.indexOf(r), 1); } this.camps = null; } }
  show(ids) { for (const id of ids) { const r = this.list.find(x => x.p.id === id); if (r?.off) { r.off = false; r.av.group.visible = true; } } }
  hide(id) { const r = this.list.find(x => x.p.id === id); if (r) { this.end(r); r.off = true; r.at = null; r.state = 'stay'; r.av.group.visible = false; } }
  /** Somebody new steps off the boat: build them if they are not here yet. */
  async ensure(id) { if (this.list.some(r => r.p.id === id)) return; const p = crowd().find(x => x.id === id); if (!p) return; this.add(p); this.todo = this.todo?.filter(x => x !== id); await new Promise(q => setTimeout(q, 0)); }
  /** Back to their own day. */
  free(r) { if (!r || r.state !== 'act') return; r.slide = null; r.state = 'stay'; r.wait = R(0.4, 2.5); r.at = { place: '', k: -1, s: [r.pos.x, r.pos.z, r.av.group.rotation.y, 'idle'] }; r.av.look3 = null; r.av.open = 0; r.av.rise = 0; r.av.manual = null; r.lips = null; r.av.act = null; r.av.hold(null); if (r.off) return; if (r.pos.y < -0.2) this.place(r); }
  free_(ids) { for (const id of ids) this.free(this.list.find(r => r.p.id === id)); }
  /** Someone's look changed in the creator. */
  sync(people) { for (const r of [...this.list]) { const p = people.find(x => x.id === r.p.id); if (!p && r.extra) continue; if (!p) { this.end(r); this.root.remove(r.av.group); r.av.dispose(); this.list.splice(this.list.indexOf(r), 1); } else { if (p !== r.p) { if (p.look !== r.p.look) r.av.set(p.look); r.p = p; } } } this.todo = people.filter(p => !this.list.some(r => r.p.id === p.id)).slice(0, Math.max(0, 16 - this.list.length)).map(p => p.id); if (this.together && !this.todo.length) this.gather(); }
  /** New faces are built one at a time, between frames, so nothing stutters. */
  arrive(dt) { if (!this.todo?.length || (this.todoT = (this.todoT ?? 0.1) - dt) > 0) return; this.todoT = 0.14; const id = this.todo.shift(), p = crowd().find(x => x.id === id); if (!p || this.list.some(r => r.p.id === id)) return; const r = this.add(p); if (this.only && !this.only.includes(id)) { r.off = true; r.av.group.visible = false; } if (this.together) { this.gather(); r.av.play('wave', 2.2); } }
  taken(place, k, me) { return this.list.some(r => r !== me && r.at && r.at.place === place && r.at.k === k); }
  spots(place) { const wet = outfitFor(this.mood) === 'swim', P = PLACES[place]; return [...P.spots.map((s, k) => [s, k]), ...(P.sit || []).map((s, i) => [s, 100 + i]), ...(P.stand || []).map((s, i) => [s, 200 + i])].filter(([s]) => (wet || !s[5]) && (s[3] !== 'sleep' || this.mood === 'night' && Math.random() < 0.3)); }
  choose(r) { const camp = this.camps?.[r.p.id], H = camp === 'c' ? { beach: 3, dock: 2 } : HAUNTS[this.mood]; let best = null, bs = -1; for (const place in H) if (!(camp === 'v' && (place === 'beach' || place === 'dock'))) for (const [s, k] of this.spots(place)) { if (this.taken(place, k, r)) continue; const crowd = this.list.filter(q => q !== r && !q.off && q.at?.place === place).length, v = H[place] * (1 + Math.min(3, crowd) * 0.45) * Math.random() ** 0.5 * (r.at?.place === place ? 0.35 : 1); if (v > bs) { bs = v; best = { place, k, s }; } } return best; }
  height(s) { return s[5] ? (s[3] === 'swim' ? POOL_Y - 0.62 : s[3] === 'ring' ? POOL_Y - 0.02 : 0.1) : groundY(s[0], s[1]); }
  /** Put someone straight onto a spot, without walking. */
  place(r, at = this.choose(r)) { if (!at) return; r.at = at; r.state = 'stay'; r.pos.set(at.s[0], this.height(at.s), at.s[1]); r.av.group.rotation.y = at.s[2]; this.settle(r); r.av.fresh = true; }
  /** Everyone round the fire, for the opening shot. */
  gather() { for (const t of [...this.talks]) this.end(t.a); const S = PLACES.fire.spots; const on = this.list.filter(r => !r.off), n = on.length, mid = Math.min(S.length, 11); on.forEach((r, i) => { const k = n <= mid ? Math.round(lerp((mid - 1) / 2 - (n - 1) / 2, (mid - 1) / 2 + (n - 1) / 2, n > 1 ? i / (n - 1) : 0.5)) : i, s = S[k] || [10.6 + (i - 11.5) * 0.9, 6.4, Math.PI, 'idle']; r.av.act = null; r.path = null; r.turn = undefined; this.place(r, { place: 'fire', k, s }); r.wait = 1e9; }); this.together = true; }
  /** The show moves on: people drift back to their own evenings. */
  scatter() { if (!this.together) return; this.together = false; for (const t of [...this.talks]) this.end(t.a); for (const r of this.list) r.at = null; for (const r of this.list) { if (r.off) continue; r.av.act = null; this.place(r); r.wait = R(4, 30); } }
  /** Where most of the action is. */
  busiest() { const n = {}; for (const r of this.list) if (!r.off) { const k = this.whereabouts(r); n[k] = (n[k] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'pool'; }
  /** The nearest place to where somebody is standing. */
  whereabouts(r) { let d = 1e9, best = 'pool'; for (const k in PLACES) { const [x, , z] = PLACES[k].at, q = Math.hypot(x - r.pos.x, z - r.pos.z); if (q < d) { d = q; best = k; } } return best; }
  settle(r) { const s = r.at.s, a = r.av; a.speed = 0; a.seated = ['sit', 'lounge', 'sleep', 'ring'].includes(s[3]); a.hold(s[3] === 'toast' ? 'drink' : null); let p = s[3]; if (['idle', 'talk', 'hipsOut', 'crossed', 'wave', 'mirror'].includes(p) && p !== 'mirror') p = 'idle'; if (p === 'toast') p = 'sip'; if (p.startsWith('dance')) p = pick(DANCES); a.setPose(p, s[4]); if (p === 'ring') { this.ring.visible = true; this.ring.position.set(s[0], POOL_Y + 0.05, s[1]); r.ring = 1; } r.wait = R(9, 26) * (s[3] === 'sleep' ? 3 : 1); }
  go(r, at) { this.end(r); r.goal = at; r.at = at; const e = this.island.nav.path(r.pos.x, r.pos.z, at.s[0], at.s[1]); if (!e) { this.place(r, at); return; } if (r.ring) { r.ring = 0; this.ring.visible = false; } r.path = e; r.i = 1; r.av.hold(null); const c = e[0]; if (r.av.seated || r.pos.y < -0.3 || Math.hypot(c[0] - r.pos.x, c[1] - r.pos.z) > 0.35) { if (r.pos.y < -0.3) this.splash(r); this.hop(r, [c[0], groundY(c[0], c[1]), c[1]], 'walk'); } else r.state = 'walk'; r.av.seated = false; r.av.setPose('idle'); }
  hop(r, to, then) { r.state = 'hop'; r.from = [r.pos.x, r.pos.y, r.pos.z]; r.to = to; r.ht = 0; r.then = then; r.yaw0 = r.av.group.rotation.y; r.av.speed = 0; }
  splash(r) { this.fx?.emit('drop', { x: r.pos.x, y: POOL_Y + 0.1, z: r.pos.z }, { n: 16, rise: 2.1, fall: 6, burst: 1.3, size: 0.12, life: 0.9, spread: 0.2 }); if (r.pos.distanceTo(this.near) < 12) sfx('splash'); }
  end(r) { const t = r.talk; if (!t) return; for (const q of [t.a, t.b]) { q.talk = null; q.av.look3 = null; q.av.act = null; q.av.feel_(...q.mood); if (q.state === 'stay') { q.turn = q.at.s[2]; q.wait = Math.max(q.wait, R(2, 8)); } } this.talks.splice(this.talks.indexOf(t), 1); }
  start(a, b, kind) { const c = chemistry(a.p, b.p); kind ??= c.spark > 0.55 && Math.random() < 0.55 ? 'flirt' : c.warm < -0.12 && Math.random() < 0.6 ? 'row' : Math.random() < 0.3 ? 'gossip' : c.warm > 0.15 || Math.random() < 0.6 ? 'fun' : 'deep'; const t = { a, b, kind, left: R(4, 8) | 0, t: 0, who: Math.random() < 0.5 }; a.talk = b.talk = t; for (const [x, y] of [[a, b], [b, a]]) if (!x.av.seated && x.at.s[3] !== 'swim') x.turn = Math.atan2(y.pos.x - x.pos.x, y.pos.z - x.pos.z); this.talks.push(t); return t; }
  update(dt, focus) {
    this.near.copy(focus); this.arrive(dt); this.chatIn -= dt; if (this.chatIn < 0) { this.chatIn = R(1.2, 3); const free = this.list.filter(r => !r.off && r.state === 'stay' && !r.talk && !['sleep', 'yoga', 'lift'].includes(r.at?.s[3])); outer: for (const a of free.sort(() => Math.random() - 0.5)) for (const b of free) if (a !== b && a.at.place === b.at.place && a.pos.distanceTo(b.pos) < 2.9) { this.start(a, b); break outer; } }
    if (this.dress.length && (this.dressT = (this.dressT || 0) - dt) < 0) { const r = this.dress.shift(); this.dressT = 0.12; r.av.set(r.p.look, this.slot); if (!r.off && r.state !== 'act' && (!r.at || !PLACES[r.at.place] || !this.spots(r.at.place).some(([, k]) => k === r.at.k))) { const n = this.choose(r); if (n) this.go(r, n); } }
    for (const t of [...this.talks]) this.talk(t, dt);
    for (const r of this.list) {
      if (r.off) continue; const g = r.av.group, p = g.position, d = p.distanceTo(focus); if (r.turn !== undefined && r.state === 'stay') { const e = wrap(r.turn - g.rotation.y); g.rotation.y += e * Math.min(1, dt * 5); if (Math.abs(e) < 0.02) r.turn = undefined; }
      if (r.state === 'stay') { r.wait -= dt; if (!r.talk && r.wait < 0) { const n = this.choose(r); n ? this.go(r, n) : (r.wait = 5); } else if (!r.talk && Math.random() < dt * 0.05 && r.av.pose === 'idle') r.av.play(pick(['wave', 'think', 'shrug', 'laugh', 'yawn', 'happy']), R(1.6, 3)); }
      if (r.state === 'walk') { const q = r.path[r.i]; if (!q) { const s = r.at.s, y = this.height(s); if (Math.hypot(s[0] - p.x, s[1] - p.z) > 0.12 || Math.abs(y - p.y) > 0.2) this.hop(r, [s[0], y, s[1]], 'stay'); else { r.state = 'stay'; r.turn = s[2]; this.settle(r); } } else { const dx = q[0] - p.x, dz = q[1] - p.z, l = Math.hypot(dx, dz), e = wrap(Math.atan2(dx, dz) - g.rotation.y); g.rotation.y += e * Math.min(1, dt * 8); const v = r.speed * clamp(1.2 - Math.abs(e)); let sx = 0, sz = 0; for (const o of this.list) if (o !== r && !o.off) { const ox = p.x - o.pos.x, oz = p.z - o.pos.z, m = Math.hypot(ox, oz); if (m < 0.95 && m > 0.01) { const k = (0.95 - m) * 1.5; sx += (ox / m - oz / m * 0.7) * k; sz += (oz / m + ox / m * 0.7) * k; } } r.av.speed += (v - r.av.speed) * Math.min(1, dt * 7); const st = Math.min(l, r.av.speed * dt); p.x += Math.sin(g.rotation.y) * st + sx * dt; p.z += Math.cos(g.rotation.y) * st + sz * dt; p.y += (groundY(p.x, p.z) - p.y) * Math.min(1, dt * 12); if (l < 0.16 + st) r.i++; } }
      if (r.state === 'hop') { r.ht += dt / 0.46; const k = clamp(r.ht), e = k * k * (3 - 2 * k), wet = r.to[1] < -0.3; p.set(lerp(r.from[0], r.to[0], e), lerp(r.from[1], r.to[1], e) + Math.sin(k * Math.PI) * 0.34, lerp(r.from[2], r.to[2], e)); if (r.then === 'stay') g.rotation.y = r.yaw0 + wrap(r.at.s[2] - r.yaw0) * e; if (r.ht > 0.35 && r.then === 'stay' && !r.sat) { r.sat = 1; this.settle(r); } if (r.ht >= 1) { r.sat = 0; r.state = r.then; r.av.boing(0.5); if (wet) this.splash(r); } }
      // far away or off screen: fewer face repaints
      r.av.faceGap = d < 5 ? 0.03 : d < 11 ? 0.07 : 0.16; r.av.visible = d < 24; r.av.update(dt);
    }
  }
  talk(t, dt) {
    t.t -= dt; const [s, l] = t.who ? [t.a, t.b] : [t.b, t.a]; for (const [x, y] of [[t.a, t.b], [t.b, t.a]]) x.av.look3 = y.av.face((x.eye ??= new THREE.Vector3())); if (s.av.talking > 0 && s.pos.distanceTo(this.near) < 8) { t.b8 = (t.b8 || 0) - dt; if (t.b8 < 0) { t.b8 = R(0.11, 0.2); babble(s.p.voice, t.kind === 'row' ? 0.5 : 0); } }
    if (t.t > 0) return; if (t.left-- <= 0) return this.end(t.a); t.who = !t.who; const [a, b] = t.who ? [t.a, t.b] : [t.b, t.a], [ea, eb, pose, mark] = pick(TALKS[t.kind]); t.t = R(2.1, 3.6); a.av.feel_(...ea); b.av.feel_(...eb); this.heard?.(a, ea); this.heard?.(b, eb); a.av.say(t.t * 0.72); a.av.play(pose, t.t); b.av.play(t.kind === 'row' && Math.random() < 0.6 ? 'crossed' : 'listen', t.t); if (Math.random() < 0.7) { const v = a.av.face(new THREE.Vector3(), 0.52); setTimeout(() => this.fx?.emit(mark, v, { n: mark === 'heart' ? 3 : 1, size: 0.2, rise: 0.38, spread: 0.1 }), 350); }
  }
  setMood(m) { this.mood = m; if (this.together) return void (this.slot = outfitFor(m)); const s = outfitFor(m); if (s !== this.slot) { this.slot = s; this.dress = [...this.list].sort(() => Math.random() - 0.5); } for (const r of this.list) r.wait = Math.min(r.wait, R(0.5, 9)); }
}
