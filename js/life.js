// Everyday life in the villa: residents pick somewhere to be, walk there, settle, and fall into conversation.
import * as THREE from 'three';
import { Avatar } from './avatar.js';
import { groundY, POOL_Y } from './villa.js';
import { PLACES, round } from './places.js';
import { babble, sfx } from './sound.js';
import { DANCES, SEATED } from './poses.js';
import { SEA } from './land.js';
import { Rides } from './rides.js';
import { clamp, lerp } from './geo.js';
import { chemistry } from './chemistry.js';
import { crowd } from './store.js';
import { script, reading } from './overheard.js';
import { embrace, glide } from './together.js';
import { nightwear, LOOKS, BIG, STAND } from './routine.js';
import { dressedIn } from './chores.js';

/** How much people like to be somewhere at each time of day. */
export const HAUNTS = {
  morning: { kitchen: 2.4, dining: 2.2, bath: 2, gym: 1.8, pool: 1.6, sunbeds: 1.4, garden: 1.4, balcony: 1.2, dressing: 1.2, shack: 1.2, volley: 1.1, blue: 1, beach: 0.8, lounge: 0.8, hammocks: 0.7, cart: 0.6, marina: 0.5, games: 0.5 },
  afternoon: { terrace: 0.5, pool: 2.6, volley: 2.6, bouncy: 2.4, rafts: 2.4, slide: 2.2, skis: 2, sunbeds: 1.8, shack: 1.8, eastsun: 1.6, cruiser: 1.6, sandcastle: 1.5, cart: 1.4, paddle: 1.4, beach: 1.2, hammocks: 1.2, tub: 1, frame: 1, bar: 0.8, marina: 0.6, gym: 0.5, games: 0.5, garden: 0.5 },
  evening: { terrace: 1.5, fire: 3, bonfire: 2.4, roof: 2.4, balcony: 2.2, grill: 2, games: 1.8, bar: 1.6, marina: 1.6, dining: 1.4, snug: 1.4, dressing: 1.2, lounge: 1.2, cruiser: 1, hideaway: 0.8, dock: 0.8, kitchen: 0.8, frame: 0.8, garden: 0.8, pool: 0.3 },
  night: { terrace: 1.1, fire: 3, bonfire: 2.6, roof: 1.8, snug: 1.6, games: 1.6, lounge: 1.4, marina: 1.4, tub: 1.2, bar: 1.2, hideaway: 1.2, balcony: 1.2, dock: 1, bedroom: 0.8, blue: 0.8, hammocks: 0.6 },
};
/** Coral Cove, while the villa is split in two. */
const COVE = { bonfire: 3, hammocks: 2, beach: 1.4, sandcastle: 1.2, marina: 1 }, COVE_ = new Set([...Object.keys(COVE), 'frame', 'paddle', 'skis', 'cruiser', 'dock']);
/** What they hold for each thing they do, and what is too busy for a chat. */
const HOLD = { sip: 'drink', cue: 'cue', dart: 'dart', paddle: 'paddle', read: 'book', gaming: 'pad', photo: 'camera', eat: 'snack', stir: 'spoon', dig: 'spade', lift: 'bells' }, BUSY = new Set(['sleep', 'yoga', 'lift', 'jog', 'cycle', 'punch', 'bounce', 'slide', 'climb', 'balance', 'ski', 'paddle', 'volley', 'photo', 'scope', 'dart']);
/** Company is nice, a crush is not: how a place pulls with 0, 1, 2... people already there. */
const PULL = [1, 1.7, 1.9, 1.7, 1.35, 1, 0.75, 0.55];
/** The little drawing that goes with a feeling, when somebody says something they mean. */
const SIGN = { 'In love': 'heart', Flirty: 'heart', Shy: 'heart', Angry: 'anger', Furious: 'anger', Annoyed: 'anger', Shocked: 'shock', Confused: 'what', Heartbroken: 'broken', Betrayed: 'broken', Crying: 'drop', Sad: 'drop', 'Extremely happy': 'laugh', Excited: 'spark', Nervous: 'sweat', Embarrassed: 'sweat', Awkward: 'sweat', Smug: 'spark', Suspicious: 'dots', Sarcastic: 'dots', Disappointed: 'dots', Jealous: 'flame', Happy: 'note' };
/** Things are handed over standing up, face to face. */
const FACE = new Set(['gift', 'hand', 'back', 'ask', 'thanks', 'swap', 'face']);
const PLAIN = new Set(['idle', 'talk', 'hipsOut', 'crossed', 'wave', 'clap', 'cheer', 'think']);
export const outfitFor = mood => (mood === 'afternoon' ? 'swim' : mood === 'morning' ? 'day' : 'night');
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export { chemistry };
/** Conversation flavours: [speaker feels, listener feels, speaker pose, marks]. */
const TALKS = {
  flirt: [[['Flirty', 0.9], ['Shy', 0.8], 'talk', 'heart'], [['Confident', 0.8], ['Happy', 0.8], 'talk', 'spark'], [['Shy', 0.7], ['In love', 0.8], 'talk', 'heart'], [['Flirty', 1], ['Embarrassed', 0.8], 'blowkiss', 'lips']], fun: [[['Happy', 0.9], ['Extremely happy', 0.7], 'talk', 'laugh'], [['Excited', 0.8], ['Happy', 0.8], 'talk', 'note'], [['Extremely happy', 0.9], ['Extremely happy', 0.8], 'laugh', 'laugh']], gossip: [[['Suspicious', 0.7], ['Shocked', 0.8], 'talk', 'shock'], [['Smug', 0.8], ['Confused', 0.7], 'talk', 'what'], [['Sarcastic', 0.8], ['Awkward', 0.7], 'talk', 'dots']], deep: [[['Sad', 0.5], ['Neutral', 1], 'talk', 'dots'], [['Nervous', 0.5], ['Happy', 0.4], 'talk', 'heart']], row: [[['Angry', 0.9], ['Annoyed', 0.9], 'argue', 'anger'], [['Furious', 0.85], ['Betrayed', 0.8], 'argue', 'anger'], [['Annoyed', 1], ['Sarcastic', 0.9], 'talk', 'anger']],
};
export class Resident {
  constructor(p, slot, face, q, cloth) { this.p = p; this.av = new Avatar(p.look, slot, { face, q, cloth, faceGap: 0.05 }); this.state = 'stay'; this.wait = R(3, 14); this.speed = 0.72 + 0.4 * p.traits.confidence; this.y = 0; this.mood = ['Happy', 0.35]; }
  get pos() { return this.av.group.position; }
  feel(e, k = 0.8) { this.av.feel_(e, k); }
}
export class Life {
  constructor(island, people, { small, slot = 'day', face = 512 } = {}) {
    this.island = island; this.fx = null; this.mood = 'evening'; this.slot = slot; this.small = small; this.face = small ? 256 : face; this.list = []; this.talks = []; this.chatIn = 2; this.dress = []; this.root = new THREE.Group(); this.near = new THREE.Vector3(); this.rides = new Rides(this); this.n = 0; this.now = 0; this.tid = 0; this.mind = null; this.haunts = HAUNTS; this.az = 0; this.eye = null;
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 14, 36), new THREE.MeshStandardMaterial({ color: '#ff7eb6', roughness: 0.35 })); this.ring.rotation.x = -Math.PI / 2; this.ring.castShadow = true; this.ring.visible = false; this.root.add(this.ring);
  }
  add(p) { const many = crowd().length > 16, r = new Resident(p, this.slot, this.face, this.small ? (many ? 0.38 : 0.45) : many ? 0.6 : 0.75, this.small ? 512 : 1024); r.slot = this.slot; this.list.push(r); this.root.add(r.av.group); if (this.home) this.mind.settleIn(r); else this.place(r); return r; }
  /** Everyday life with nobody directing it. */
  get home() { return !!this.mind?.on && !this.mind.H.guest; }
  busy(r) { return BUSY.has(r.at?.s[3]); }
  /** Get changed. */
  wear(r, slot) { r.slot = slot; r.want = null; const W = this.mind?.on ? this.mind.H.stuff.worn(r.p.id) : []; r.wornK = W.map(x => x.k + x.n).join(); r.av.set(dressedIn(slot === 'bed' ? nightwear(r.p) : r.p.look, W, slot), slot); const b = W.find(x => x.k === 'bracelet'); r.av.band(b ? b.n : null); }
  /** Get changed when there is a moment: new clothes take a while to draw. */
  queue(r, slot) { r.want = slot; if (!this.dress.includes(r)) this.dress.push(r); }
  /** Only these people are about today. null brings everybody back. */
  cast(ids) { this.only = ids; for (const r of this.list) { const off = !!ids && !ids.includes(r.p.id); if (off && !r.off) { this.end(r); this.unride(r); r.at = null; } else if (!off && r.off) { r.off = false; this.place(r); } r.off = off; r.av.group.visible = !off; } if (!ids) { for (const r of [...this.list]) if (r.extra) { this.unride(r); this.root.remove(r.av.group); r.av.dispose(); this.list.splice(this.list.indexOf(r), 1); } this.camps = null; } }
  show(ids) { for (const id of ids) { const r = this.list.find(x => x.p.id === id); if (r?.off) { r.off = false; r.av.group.visible = true; } } }
  hide(id) { const r = this.list.find(x => x.p.id === id); if (r) { this.end(r); this.unride(r); r.off = true; r.at = null; r.state = 'stay'; r.av.group.visible = false; } }
  /** Somebody new steps off the boat: build them if they are not here yet. */
  async ensure(id) { if (this.list.some(r => r.p.id === id)) return; const p = crowd().find(x => x.id === id); if (!p) return; this.add(p); this.todo = this.todo?.filter(x => x !== id); await new Promise(q => setTimeout(q, 0)); }
  /** Back to their own day. */
  free(r) { if (!r || r.state !== 'act') return; r.slide = null; r.state = 'stay'; r.wait = R(0.4, 2.5); r.at = { place: '', k: -1, s: [r.pos.x, r.pos.z, r.av.group.rotation.y, 'idle'] }; r.av.look3 = null; r.av.open = 0; r.av.rise = 0; r.av.manual = null; r.lips = null; r.av.act = null; r.av.hold(null); if (r.off) return; if (this.wet(r.pos) || !this.island.nav.open(r.pos.x, r.pos.z)) this.place(r); }
  /** In the pool or out at sea. */
  wet(p) { return p.y < SEA - 0.2 || p.y < groundY(p.x, p.z) - 0.3; }
  free_(ids) { for (const id of ids) this.free(this.list.find(r => r.p.id === id)); }
  /** Someone's look changed in the creator. */
  sync(people) { this.mind?.fit(people); for (const r of [...this.list]) { const p = people.find(x => x.id === r.p.id); if (!p && r.extra) continue; if (!p) { this.end(r); this.unride(r); this.root.remove(r.av.group); r.av.dispose(); this.list.splice(this.list.indexOf(r), 1); } else { if (p !== r.p) { const new_ = p.look !== r.p.look; r.p = p; if (new_) this.wear(r, r.slot); } } } this.todo = people.filter(p => !this.list.some(r => r.p.id === p.id)).filter(p => !this.only || this.only.includes(p.id)).slice(0, Math.max(0, (this.only ? 60 : 24) - this.list.length)).map(p => p.id); if (this.together && !this.todo.length) this.gather(); }
  /** New faces are built one at a time, between frames, so nothing stutters. */
  arrive(dt) { if (!this.todo?.length || (this.todoT = (this.todoT ?? 0.1) - dt) > 0) return; this.todoT = 0.14; const id = this.todo.shift(), p = crowd().find(x => x.id === id); if (!p || this.list.some(r => r.p.id === id)) return; const r = this.add(p); if (this.only && !this.only.includes(id)) { r.off = true; r.av.group.visible = false; } else if (this.now > 20 && !this.together) this.tell?.('arrive', [r]); if (this.together) { this.gather(); r.av.play('wave', 2.2); } }
  taken(place, k, me) { return this.list.some(r => r !== me && r.at && r.at.place === place && r.at.k === k); }
  spots(place, r) { const home = this.home, wet = (home && r?.slot || outfitFor(this.mood)) === 'swim', P = PLACES[place]; if (P.site && !this.island.has(P.site)) return []; return [...P.spots.map((s, k) => [s, k]), ...(P.sit || []).map((s, i) => [s, 100 + i]), ...(P.stand || []).map((s, i) => [s, 200 + i])].filter(([s, k]) => (wet || !s[5]) && (s[3] !== 'sleep' || !home && this.mood === 'night' && Math.random() < 0.3) && this.rides.free(place, s, r) && !this.mind?.outings?.kept(place, k, r)); }
  /** Pick somewhere to go: what suits the hour, where company is, and not too far to walk. */
  choose(r, walk) {
    const camp = this.camps?.[r.p.id], H = camp === 'c' ? COVE : HAUNTS[this.mood], n = {}; let best = null; for (const q of this.list) if (q !== r && !q.off && q.at) n[q.at.place] = (n[q.at.place] || 0) + 1;
    const W = []; let sum = 0; for (const place in H) { if (camp === 'v' && COVE_.has(place)) continue; const open = this.spots(place, r).filter(([, k]) => !this.taken(place, k, r)); if (!open.length) continue; const P = PLACES[place], far = walk ? Math.hypot(P.at[0] - r.pos.x, P.at[2] - r.pos.z) : 0, w = (H[place] * (PULL[n[place] || 0] ?? 0.45) * (r.at?.place === place ? 0.3 : 1) / (1 + far / 34)) ** 1.25; W.push([place, open, w]); sum += w; }
    let x = Math.random() * sum; for (const [place, open, w] of W) if ((x -= w) <= 0) { const [s, k] = place === 'cruiser' && !this.taken(place, 0, r) && open[0][1] === 0 ? open[0] : pick(open); best = { place, k, s }; break; } return best;
  }
  height(s) { return s[6] ?? (s[5] ? (s[3] === 'swim' ? POOL_Y - 0.62 : s[3] === 'ring' ? POOL_Y - 0.02 : 0.1) : groundY(s[0], s[1])); }
  /** Down from whatever they were riding. */
  unride(r) { const q = r.ride; if (!q) return; r.ride = null; q.off(); r.av.fresh = true; }
  /** Put someone straight onto a spot, without walking. */
  place(r, at = this.choose(r)) { if (!at) return; this.release(r); this.unride(r); r.at = at; r.state = 'stay'; r.pos.set(at.s[0], this.height(at.s), at.s[1]); r.av.group.rotation.y = at.s[2]; this.settle(r); r.av.fresh = true; }
  /** Everyone round the fire, for the opening shot. */
  gather() { for (const t of [...this.talks]) this.end(t.a); const on = this.list.filter(r => !r.off), n = on.length; on.forEach((r, i) => { r.av.act = null; r.path = null; r.turn = undefined; this.place(r, { place: 'fire', k: i, s: round(i, n) }); r.wait = 1e9; }); this.together = true; }
  /** The show moves on: people drift back to their own evenings. */
  scatter() { if (!this.together) return; this.together = false; for (const t of [...this.talks]) this.end(t.a); for (const r of this.list) r.at = null; for (const r of this.list) { if (r.off) continue; r.av.act = null; this.place(r); r.wait = R(4, 30); } }
  /** Where most of the action is. */
  busiest() { const n = {}; for (const r of this.list) if (!r.off) { const k = this.whereabouts(r); n[k] = (n[k] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'pool'; }
  /** The nearest place to where somebody is standing. */
  whereabouts(r) { if (r.at && PLACES[r.at.place] && r.state !== 'walk') return r.at.place; let d = 1e9, best = 'pool'; for (const k in PLACES) { const P = PLACES[k]; if (P.site && !this.island.has(P.site)) continue; const [x, y, z] = P.at, q = Math.hypot(x - r.pos.x, z - r.pos.z) + Math.abs(y - r.pos.y - 0.6) * 1.5; if (q < d) { d = q; best = k; } } return best; }
  settle(r) {
    this.unride(r); const s = r.at.s, a = r.av, k = s[3]; a.speed = 0; let p = PLAIN.has(k) ? 'idle' : k === 'toast' ? 'sip' : k.startsWith('dance') ? pick(DANCES) : { bounce: 'bounce', slide: 'whee', ski: 'drive', boat: r.at.k ? 'sit' : 'steer' }[k] || k; a.seated = SEATED.has(p); const own = r.at.has || (r.carry && !HOLD[p] ? r.carry : null); own ? a.hold(...own) : a.hold(r.at.place === 'cart' && p === 'sip' ? 'cone' : HOLD[p] || null); a.setPose(p, s[4]);
    if (p === 'ring' && s[6] === undefined) { this.ring.visible = true; this.ring.position.set(s[0], POOL_Y + 0.05, s[1]); r.ring = 1; } r.wait = r.brief ?? (this.home ? R(7, 20) : R(15, 40)) * (k === 'sleep' ? 2.5 : 1); r.brief = undefined; r.stayed = 0; const q = this.rides.start(r, s); if (q) { r.ride = q; r.turn = undefined; } if (this.mind?.on) this.mind.settled(r);
  }
  /** Let go of whoever they were holding, and open their eyes. */
  release(r) { if (r.state === 'held') { r.state = 'stay'; r.turn = r.home?.[2]; } if (r.lips || r.hug || r.dozing || r.slide && r.state !== 'act') { r.lips = r.slide = null; r.hug = r.dozing = 0; r.av.manual = null; r.av.open = 0; r.av.rise = 0; } }
  /** A kiss or a hug between two people on their feet. Anybody sitting down or swimming blows one instead. */
  hold(t, p, sec) {
    const { a, b } = t, up = r => r.state === 'stay' && !r.av.seated && !this.wet(r.pos) && !r.ride, near = a.pos.distanceTo(b.pos); a.av.look3 = b.av.look3 = null; if (!up(a) || !up(b) || near > 2.2 || Math.abs(a.pos.y - b.pos.y) > 0.25) { a.av.play(p === 'kiss' ? 'blowkiss' : 'cheer', sec); b.av.play(p === 'kiss' ? 'swoon' : 'happy', sec); } else { for (const [r, q] of [[a, b], [b, a]]) { r.home = [r.pos.x, r.pos.z, t.az !== undefined && r.at ? r.at.s[2] : Math.atan2(q.pos.x - r.pos.x, q.pos.z - r.pos.z)]; r.state = 'held'; r.lips = null; r.heldT = sec + 0.75; r.turn = undefined; r.av.hold(null); r.av.side = r === a ? 1 : -1; } embrace(a, b, p, sec, this.az); a.av.play(p, sec); b.av.play(p, sec); }
    for (const r of [a, b]) { r.av.feel_('In love', p === 'kiss' ? 1 : 0.5); this.marked?.(r, 'heart'); setTimeout(() => this.fx?.emit('heart', r.av.face(new THREE.Vector3(), 0.45), { n: p === 'kiss' ? 4 : 2, spread: 0.24, rise: 0.45, size: 0.17 }), 500); } if (a.pos.distanceTo(this.near) < 9) sfx('love');
  }
  go(r, at) { this.end(r); this.release(r); r.turn = undefined; const from = r.pos.y; this.unride(r); r.goal = at; r.at = at; const e = this.island.nav.path(r.pos.x, r.pos.z, at.s[0], at.s[1]); if (!e) { this.place(r, at); return; } if (r.ring) { r.ring = 0; this.ring.visible = false; } let l = 0; for (let i = 1; i < e.length; i++) l += Math.hypot(e[i][0] - e[i - 1][0], e[i][1] - e[i - 1][1]); r.hurry = this.home ? (l > 30 ? R(3, 3.5) : l > 8 ? R(2.1, 2.7) : r.speed * 1.35) : l > 36 ? R(2.7, 3.2) : l > 15 ? R(1.9, 2.5) : 0; r.path = e; r.i = 1; r.carry || at.has ? r.av.hold(...(r.carry || at.has)) : r.av.hold(null); r.av.look3 = null; const c = e[0], wet = this.wet(r.pos); if (r.av.seated || wet || Math.abs(from - groundY(c[0], c[1])) > 0.25 || Math.hypot(c[0] - r.pos.x, c[1] - r.pos.z) > 0.35) { if (wet) this.splash(r); this.hop(r, [c[0], groundY(c[0], c[1]), c[1]], 'walk'); } else r.state = 'walk'; r.av.seated = false; r.av.setPose('idle'); }
  hop(r, to, then) { r.state = 'hop'; r.from = [r.pos.x, r.pos.y, r.pos.z]; r.to = to; r.ht = 0; r.then = then; r.yaw0 = r.av.group.rotation.y; r.av.speed = 0; }
  splash(r) { this.fx?.emit('drop', { x: r.pos.x, y: (r.pos.y < SEA ? SEA : POOL_Y) + 0.1, z: r.pos.z }, { n: 16, rise: 2.1, fall: 6, burst: 1.3, size: 0.12, life: 0.9, spread: 0.2 }); if (r.pos.distanceTo(this.near) < 12) sfx('splash'); }
  end(r) { const t = r.talk; if (!t) return; for (const q of [t.a, t.b]) { this.release(q); q.talk = null; q.av.look3 = null; q.av.act = null; q.av.feel_(...q.mood); if (q.state === 'stay') { q.turn = q.at.s[2]; q.wait = Math.max(q.wait, R(2, 8)); } } this.talks.splice(this.talks.indexOf(t), 1); }
  /** What two people feel for each other: the season's own numbers when one is on (bond), first impressions otherwise. */
  feels(a, b) { return this.bond?.(a.p.id, b.p.id) || chemistry(a.p, b.p); }
  start(a, b, i) {
    const c = this.feels(a, b), live = this.mind?.on; if (live && !i?.kind) i = typeof i === 'string' ? this.mind.H.about({ a: a.p.id, b: b.p.id, kind: i === 'fun' ? 'chat' : i }) : this.mind.meet(a, b); if (live && !i) return null;
    const kind = live ? LOOKS[i.kind] : i ?? (c.kind || (c.spark > 0.55 && Math.random() < 0.55 ? 'flirt' : c.warm < -0.12 && Math.random() < 0.6 ? 'row' : Math.random() < 0.3 ? 'gossip' : c.warm > 0.15 || Math.random() < 0.6 ? 'fun' : 'deep')), o = pick(this.list.filter(r => r !== a && r !== b && !r.off)), t = { a, b, kind, what: live ? i.kind : kind, idea: live ? i : null, big: live ? BIG[i.kind] || 0 : 0, o, c: (live && i.c) || (live && ['fun', 'deep', 'flirt'].includes(kind) ? null : o?.p.id), i: 0, more: (live ? ['chat', 'joke', 'deep'].includes(i.kind) && Math.random() < 0.25 : Math.random() < 0.4) ? 1 : 0, spark: c.spark, warm: c.warm, t: 0, who: false, id: ++this.tid, born: this.now };
    a.av.look3 = b.av.look3 = null; t.lines = this.words(t); const stand = live && (STAND.has(i.kind) || FACE.has(i.kind)) && !this.wet(a.pos) && !this.wet(b.pos), away = stand && STAND.has(i.kind) && this.mind.aside(a, b, i.kind); if (away) { t.az = away.az; t.walk = 16; t.line = this.mind.lead(i.kind); t.who = true; t.t = 2.4; [a, b].forEach((r, k) => { const s = away.s[k], at = { place: away.place, k: -1, s: [s[0], s[1], s[2], 'idle'] }; if (!r.av.seated && r.state === 'stay' && Math.hypot(r.pos.x - s[0], r.pos.z - s[1]) < 0.15) { r.at = at; r.turn = s[2]; } else { this.go(r, at); if (r.path) r.hurry = Math.max(r.hurry || 0, 1.7); } }); a.av.say(1.4); this.said?.(a, t.line, 2.2); } a.talk = b.talk = t; const M = stand && !away && this.mind.square(a, b); if (away) { /* they are on their way */ } else if (M) { t.t = 0.8; [a, b].forEach((r, k) => { const s = M[k]; r.at = { place: r.at?.place || 'pool', k: -1, s: [s[0], s[1], s[2], 'idle'] }; r.home = s; if (r.av.seated || Math.hypot(r.pos.x - s[0], r.pos.z - s[1]) > 0.12) this.hop(r, [s[0], groundY(s[0], s[1]), s[1]], 'stay'); else r.turn = s[2]; }); } else for (const [x, y] of [[a, b], [b, a]]) if (!x.av.seated && x.at.s[3] !== 'swim') x.turn = Math.atan2(y.pos.x - x.pos.x, y.pos.z - x.pos.z); this.talks.push(t); this.tell?.('talk', [a, b], t); return t;
  }
  words(t) { return t.idea && this.mind?.on ? this.mind.words(t) : script(t.kind, t.a.p, t.b.p, { place: t.a.at?.place, spark: t.spark, c: this.list.find(r => r.p.id === t.c && !r.off)?.p, story: !!this.only }); }
  update(dt, focus) {
    this.near.copy(focus); this.n++; this.now += dt; this.arrive(dt); this.rides.step(dt); this.mind?.step(dt, this.clock); const live = this.mind?.on; this.chatIn -= dt; if (this.chatIn < 0) { this.chatIn = R(1.2, 3); const free = this.list.filter(r => !r.off && !(live && ((r.hush || 0) > this.now || (r.sad || 0) > this.now || r.at?.for || r.at?.dress || r.at?.job || r.at?.sleep)) && r.state === 'stay' && !r.talk && r.at && !BUSY.has(r.at.s[3]) && !r.ride?.busy && !((r.stayed || 0) > 55)); outer: for (const a of free.sort(() => Math.random() - 0.5)) for (const b of free) if (a !== b && a.at.place === b.at.place && a.pos.distanceTo(b.pos) < 2.9) { if (this.start(a, b)) break outer; a.hush = this.now + 5; break; } }
    if (this.dress.length && (this.dressT = (this.dressT || 0) - dt) < 0) { const r = this.dress.shift(); this.dressT = 0.12; this.wear(r, r.want ?? this.slot); if (!this.home && !r.off && r.state !== 'act' && !r.ride?.busy && (!r.at || !PLACES[r.at.place] || !this.spots(r.at.place).some(([, k]) => k === r.at.k))) { const n = this.choose(r, true); if (n) this.go(r, n); } }
    for (const t of [...this.talks]) try { this.talk(t, dt); } catch (e) { console.error('a conversation went wrong', e); this.talks = this.talks.filter(q => q !== t); for (const r of [t.a, t.b]) if (r.talk === t) { r.talk = null; r.av.look3 = r.av.act = null; if (r.state === 'held') r.state = 'stay'; r.wait = 4; } }
    for (const r of this.list) {
      if (r.off) continue; const g = r.av.group, p = g.position, d = p.distanceTo(focus); if (r.turn !== undefined && r.state === 'stay') { const e = wrap(r.turn - g.rotation.y); g.rotation.y += e * Math.min(1, dt * 5); if (Math.abs(e) < 0.02) r.turn = undefined; }
      if (r.state === 'stay') { r.ride?.tick(dt); r.wait -= dt; r.stayed = (r.stayed || 0) + dt; if (!r.talk && r.wait < 0 && !r.ride?.busy && !r.at?.job?.o && r.state === 'stay') { const n = (live && this.mind.next(r, HAUNTS)) || this.choose(r, true); n === 'stay' ? (r.wait = R(6, 13)) : n ? this.go(r, n) : (r.wait = 5); } else if (!r.talk && Math.random() < dt * 0.05 && r.av.pose === 'idle') r.av.play(pick(['wave', 'think', 'shrug', 'laugh', 'yawn', 'happy']), R(1.6, 3)); }
      if (r.state === 'held') { glide(r, dt); if ((r.heldT -= dt) < 0) this.release(r); }
      if (r.state === 'walk') { const q = r.path[r.i]; if (!q && !this.rides.free(r.at.place, r.at.s, r)) { const n = this.choose(r, true); n ? this.go(r, n) : (r.state = 'stay'); } else if (!q) { const s = r.at.s, y = this.height(s); if (Math.hypot(s[0] - p.x, s[1] - p.z) > 0.12 || Math.abs(y - p.y) > 0.2) this.hop(r, [s[0], y, s[1]], 'stay'); else { r.state = 'stay'; r.turn = s[2]; this.settle(r); } } else { const dx = q[0] - p.x, dz = q[1] - p.z, l = Math.hypot(dx, dz), e = wrap(Math.atan2(dx, dz) - g.rotation.y); g.rotation.y += e * Math.min(1, dt * 8); const v = (r.hurry && r.path.length - r.i > 1 ? r.hurry : r.speed) * clamp(1.2 - Math.abs(e)); let sx = 0, sz = 0; for (const o of this.list) if (o !== r && !o.off) { const ox = p.x - o.pos.x, oz = p.z - o.pos.z, m = Math.hypot(ox, oz); if (m < 0.95 && m > 0.01) { const k = (0.95 - m) * 1.5; sx += (ox / m - oz / m * 0.7) * k; sz += (oz / m + ox / m * 0.7) * k; } } r.av.speed += (v - r.av.speed) * Math.min(1, dt * 7); const st = Math.min(l, r.av.speed * dt); p.x += Math.sin(g.rotation.y) * st; p.z += Math.cos(g.rotation.y) * st; if ((sx || sz) && Math.abs(groundY(p.x + sx * dt * 3, p.z + sz * dt * 3) - p.y) < 0.3) { p.x += sx * dt; p.z += sz * dt; } const gy = groundY(p.x, p.z); if (gy > p.y - 0.45) p.y += (gy - p.y) * Math.min(1, dt * 12); if (l < 0.16 + st) r.i++; } }
      if (r.state === 'hop') { r.ht += dt / 0.46; const k = clamp(r.ht), e = k * k * (3 - 2 * k), wet = r.to[1] < SEA - 0.2 || r.to[1] < groundY(r.to[0], r.to[2]) - 0.3; p.set(lerp(r.from[0], r.to[0], e), lerp(r.from[1], r.to[1], e) + Math.sin(k * Math.PI) * 0.34, lerp(r.from[2], r.to[2], e)); if (r.then === 'stay') g.rotation.y = r.yaw0 + wrap(r.at.s[2] - r.yaw0) * e; if (r.ht > 0.35 && r.then === 'stay' && !r.sat) { r.sat = 1; this.settle(r); } if (r.ht >= 1) { r.sat = 0; r.state = r.then; r.av.boing(0.5); if (wet) this.splash(r); } }
      // far away or off screen: fewer face repaints
      r.av.faceGap = d < 5 ? 0.03 : d < 11 ? 0.07 : 0.16; r.av.visible = d < 24; r.lag = (r.lag || 0) + dt; if (d < (this.list.length > 14 ? 3.2 : 32) || (this.n + (r.odd ??= Math.random() * 4 | 0)) % (d < 32 ? 2 : 4) === 0) { r.av.update(r.lag); r.lag = 0; }
    }
  }
  talk(t, dt) {
    // part of a date or a get-together: outings.js says who says what
    if (t.outing) { const [s, q] = t.who ? [t.a, t.b] : [t.b, t.a]; if ((t.t -= dt) < 0) t.line = null; if (t.a.state !== 'held' && s !== q) for (const [x, y] of [[s, q], [q, s]]) if (x.av.pose !== 'easel') x.av.look3 = y.av.face((x.eye ??= new THREE.Vector3())); if (s.av.talking > 0 && s.pos.distanceTo(this.near) < 8 && (t.b8 = (t.b8 || 0) - dt) < 0) { t.b8 = R(0.11, 0.2); babble(s.p.voice, 0); } return; }
    // walking to a quieter spot first
    if (t.walk > 0) { t.walk -= dt; if ((t.t -= dt) < 0) t.line = null; if (t.walk <= 0 || (t.a.state === 'stay' && t.b.state === 'stay')) { t.walk = 0; t.t = 0.55; t.line = null; t.who = false; for (const r of [t.a, t.b]) { r.wait = 40; r.turn = r.at?.s[2]; } } return; }
    t.t -= dt; const [s] = t.who ? [t.a, t.b] : [t.b, t.a]; if (t.a.state !== 'held') for (const [x, y] of [[t.a, t.b], [t.b, t.a]]) x.av.look3 = y.av.face((x.eye ??= new THREE.Vector3())); if (s.av.talking > 0 && s.pos.distanceTo(this.near) < 8) { t.b8 = (t.b8 || 0) - dt; if (t.b8 < 0) { t.b8 = R(0.11, 0.2); babble(s.p.voice, t.kind === 'row' ? 0.5 : 0); } }
    if (t.t > 0) return; if (t.i >= t.lines.length && t.more) { t.more--; t.i = 0; t.who = false; t.lines = this.words(t); }
    // everything has been said: now it turns out how it went
    if (t.i >= t.lines.length && !t.shut) { t.shut = 1; const L = t.idea && this.mind?.on ? this.mind.ending(t) : null; if (L?.length) { t.lines = L; t.i = 0; } } if (t.i >= t.lines.length) { this.end(t.a); if (t.idea && this.mind?.on) this.mind.after(t); return; }
    const x = t.lines[t.i++], q = typeof x === 'string' ? { say: x } : x; if (q.do) { t.line = null; q.do(t); t.t = q.sec ?? 0.1; return; } if (q.act) { t.line = null; this.hold(t, q.act, q.sec); t.t = q.sec + 0.9; return; } t.who = q.who ?? !t.who; t.line = q.say; t.n = (t.n || 0) + 1; const [a, b] = t.who ? [t.a, t.b] : [t.b, t.a], [ea, eb, pose, mark] = pick(TALKS[t.kind]), emo = q.emo ? [q.emo, 0.95] : ea, sign = q.emo ? SIGN[q.emo] : mark; t.t = Math.max(1.9, reading(t.line)); (t.told ??= []).push([a.p.id, t.line, emo[0]]); this.said?.(a, t.line, t.t); a.av.feel_(...emo); if (!t.big) b.av.feel_(...eb); this.heard?.(a, emo); if (!t.big) this.heard?.(b, eb); a.av.say(t.t * 0.72); const step = t.what === 'dance' && t.idea && !a.av.seated && !b.av.seated; a.av.play(step ? DANCES[(t.id + t.i) % 4] : q.pose || (q.emo ? 'talk' : pose), t.t); b.av.play(step ? DANCES[(t.id + t.i + 1) % 4] : t.kind === 'row' && Math.random() < 0.6 ? 'crossed' : 'listen', t.t);
    if (sign && Math.random() < 0.7) { const v = a.av.face(new THREE.Vector3(), 0.52); this.marked?.(a, sign); setTimeout(() => this.fx?.emit(sign, v, { n: sign === 'heart' ? 3 : 1, size: 0.2, rise: 0.38, spread: 0.1 }), 350); }
  }
  setMood(m) { this.mood = m; if (this.home) return; if (this.together) return void (this.slot = outfitFor(m)); const s = outfitFor(m); if (s !== this.slot || this.list.some(r => r.slot !== s)) { this.slot = s; this.dress = [...this.list].sort(() => Math.random() - 0.5); for (const r of this.list) r.want = null; } for (const r of this.list) if (!r.ride?.busy) r.wait = Math.min(r.wait, R(0.5, 9)); }
}
