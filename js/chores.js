// Errands with things in people's hands: writing at a desk, picking flowers, creeping up to somebody's bed, reading a letter where nobody can see.
// things.js knows what it all means. routine.js asks this for something to do, and tells it when somebody has got there.
import { SAY, ALOUD } from './letters.js';
import { GOODS, DEAL } from './things.js';
import { fresh } from './overheard.js';
import { PLACES } from './places.js';
import { groundY } from './ground.js';
import { ONE } from './props.js';
import { sfx } from './sound.js';
import { sees } from './cams.js';

const R = (a, b) => a + Math.random() * (b - a), any = L => L[Math.random() * L.length | 0], PI = Math.PI, one = p => p?.name.split(' ')[0] || 'somebody';
const SEAT = new Set(['sit', 'read', 'eat']), FEET = new Set(['idle', 'talk', 'hipsOut', 'crossed', 'think', 'wave', 'clap', 'cheer', 'toast', 'stir', 'mirror']);
/** Where somebody writes, and where they open what they have been sent. */
const DESK = { snug: 1.7, garden: 1.3, lounge: 1, balcony: 1.3, hideaway: 1, dock: 1.3, blue: 0.7, bedroom: 0.8, dining: 0.7, marina: 0.8, beach: 0.6, roof: 0.8, hammocks: 0.7, fire: 0.5, kitchen: 0.4, bonfire: 0.6 };
const NOOK = { ...DESK, sandcastle: 0.6, dressing: 0.7, bath: 0.5, mail: 0.4, pool: 0.3, frame: 0.4 };
/** What fetching each thing looks like. */
const REACHING = { flowers: 'stash', bracelet: 'stash', towel: 'stash', chocolates: 'stir', drink: 'stir', snack: 'stir' };
/** How long each errand takes, in seconds. */
const LONG = { write: [9, 13], read: [8, 9.5], fetch: [4, 5.4], leave: [3.4, 3.8], post: [3.6, 4], mail: [3.6, 4], slip: [1.8, 2], look: [6.5, 8.5], eat: [4.5, 6], tear: [2.6, 2.8], snap: [3.4, 3.8], film: [9, 13] };
/** The little mark that goes with a feeling. */
const SIGN = { 'In love': 'heart', Excited: 'spark', Embarrassed: 'sweat', Awkward: 'sweat', Shocked: 'shock', Jealous: 'flame', Betrayed: 'broken', Crying: 'drop', Angry: 'anger', Annoyed: 'anger', Suspicious: 'dots', 'Extremely happy': 'spark', Confused: 'what', Smug: 'spark' };

export class Chores {
  constructor(days) { this.D = days; this.L = days.life; this.gap = 0; this.shots = 45; }
  get H() { return this.D.H; }
  get T() { return this.D.H.stuff; }
  /** Is the player close enough to see what is on the paper? */
  near(r) { return r.p.id === this.L.eye || r.pos.distanceTo(this.L.near) < 2.6; }
  /** What something looks like in a hand: [model, which one]. */
  prop(x, open) { return !x ? null : x.note ? [open ? 'note' : 'letter', x.n] : x.shot ? ['photo', x.n] : x.clip ? ['phone', this.T.of(x.who || x.from).find(y => y.k === 'phone')?.n || 0] : x.wrap ? ['box', x.wrap - 1] : [x.k, x.n]; }
  carry(r, p) { r.carry = p; p ? r.av.hold(...p) : r.av.hold(null); }

  /* ---------- finding something to do ---------- */
  next(r) {
    const { D, H, T, L } = this, id = r.p.id, me = H.s.people[id], now = L.now; if (!me) return null; const bag = T.at('bag', id)[0]; if (bag && now > (bag.see ??= now + R(8, 25))) { T.take(id, bag); return this.open(r, bag); } const mine = T.of(id).find(x => x.to === id); if (mine) return this.open(r, mine);
    if (T.at('mail', id).length && now > (r.mailT || 0)) { r.mailT = now + 20; const s = D.spot(r, { mail: 1 }, new Set(['post']), { near: 200 }); if (s) return { ...s, job: { t: 'mail' } }; } const x = T.parcel(id); if (x) { const at = this.deliver(r, x); if (at) return at; }
    if (me.todo?.length && Math.random() < 0.8) for (const t of me.todo) if (t.b && D.reach(r, D.body(t.b)) > 0) { const at = D.call(r, H.about({ a: id, b: t.b, kind: t.k, it: t.it, how: t.how, c: t.c })); if (at) return at; }
    if (now > this.gap && now > (r.craft ??= now + R(5, 60)) && !L.wet(r.pos)) { r.craft = now + R(45, 100); if (Math.random() < 0.6) { const p = T.project(id), at = p && this.begin(r, p); if (at) { this.gap = now + R(9, 20) * Math.max(0.5, Math.min(1.6, 9 / L.list.length)); return at; } } }
    const food = T.of(id).find(y => GOODS[y.k]?.eat && !y.to && now > (y.eatT ??= now + R(15, 60))); if (food) { const s = D.spot(r, { [r.at?.place || 'fire']: 1, ...DESK }, SEAT, { near: 7 }); if (s) return { ...s, s: [s.s[0], s.s[1], s.s[2], food.k === 'drink' ? 'sip' : 'eat', s.s[4]], has: this.prop(food), job: { t: 'eat', it: food.id } }; }
    if (Math.random() < 0.035) { const L_ = T.of(id).filter(y => !y.to && (y.note || y.shot || y.clip || y.home || (y.from && y.from !== id && !GOODS[y.k].eat))), y = L_.length && any(L_), s = y && D.spot(r, NOOK, SEAT, { near: 12, alone: 1 }); if (s) return { ...s, s: [s.s[0], s.s[1], s.s[2], 'read', s.s[4]], has: this.prop(y, 1), job: { t: 'look', it: y.id } }; } return null;
  }
  /** Start on something for somebody else. */
  begin(r, p) {
    const { D, T } = this, id = r.p.id; if (p.t === 'note') { const s = D.spot(r, DESK, SEAT, { near: 18, alone: 1 }); return s && { ...s, s: [s.s[0], s.s[1], s.s[2], 'write', s.s[4]], has: ['pen', 0], job: { t: 'write', p } }; }
    const k = p.k || T.choose(id, p.b, p.why), s = D.spot(r, GOODS[k].from, FEET, { near: 60 }); return s && { ...s, s: [s.s[0], s.s[1], s.s[2], REACHING[k] || 'think'], job: { t: 'fetch', p: { ...p, k } } };
  }
  /** Take a letter or a parcel where it is going. */
  deliver(r, x) {
    const { D, H, T, L } = this, q = D.body(x.to), far = { near: 200 }; if (!q || !H.s.people[x.to]) { x.to = null; return null; } if ((x.tries = (x.tries || 0) + 1) > 14) { x.tries = 0; x.how = x.how === 'mail' || H.guest ? 'hand' : 'mail'; }
    if (x.how === 'hand') { if (x.sent && q.state !== 'act' && !q.off && !q.at?.sleep && !L.wet(q.pos) && !q.ride && !q.at?.job) { if (q.talk && q.talk.a !== r && q.talk.b !== r) L.end(q); q.wait = Math.max(q.wait, 24); q.hush = L.now + 24; } else if (!(D.reach(r, q) > 0)) return null; const at = D.call(r, H.about({ a: r.p.id, b: x.to, kind: x.note ? 'hand' : 'gift', it: x.id })); if (at) this.carry(r, this.prop(x)); return at; }
    if (x.how === 'pillow') { const b = D.beds()[x.to]; if (!b || H.guest) { x.how = 'mail'; return null; } const s = b[2]; if (L.list.some(o => o.dozing && Math.hypot(o.pos.x - s[0], o.pos.z - s[1]) < 0.9) || L.taken(b[0], 'tuck' + b[1], r)) return null; return { place: b[0], k: 'tuck' + b[1], s: [s[0], s[1] - 0.34, PI, 'tuck', s[4] - 0.08], has: this.prop(x), job: { t: 'leave', it: x.id, bed: [b[0], b[1]], xyz: [s[0], groundY(s[0], s[1]) + s[4] - 0.1, s[1] - 0.93] } }; }
    if (x.how === 'mail') { const s = D.spot(r, { mail: 1 }, new Set(['post']), far); return s && { ...s, has: this.prop(x), job: { t: 'post', it: x.id } }; }
    if (q.off || q.talk || q.dozing || q.state !== 'stay' || L.wet(q.pos) || q.ride) return null; const p = this.behind(q, r); if (!p) return null; q.wait = Math.max(q.wait, 9); return { place: L.whereabouts(q), k: -1, s: [p[0], p[1], p[2], 'hand'], has: this.prop(x), to: q, job: { t: 'slip', it: x.id, n0: (r.at?.job?.n0 || 0) + 1 } };
  }
  /** The player's word: a letter to write or a present to fetch, starting now. */
  order(id, p) { const { D, L } = this, r = D.body(id); if (!D.on || !r || r.off || r.dozing || r.at?.sleep || !D.body(p.b)) return false; if (r.talk) L.end(r); if (r.at?.job || r.at?.for) D.quit(r); const at = this.begin(r, { ...p, sent: 1 }); if (!at) return false; L.go(r, at); if (r.path) r.hurry = Math.max(r.hurry || 0, 1.9); return true; }
  /** The player hides something: under somebody's pillow, or in their bag. */
  hide(x, id, w) { const { D, T, H } = this, b = w === 'pillow' && !H.guest ? D.beds()[id] : null; if (w === 'pillow' && !b) return false; const s = b?.[2]; x.who = null; x.on = 0; x.left = T.now; x.at = b ? { w, of: id, place: b[0], k: b[1], x: s[0], y: groundY(s[0], s[1]) + s[4] - 0.1, z: s[1] - 0.93, r: R(-0.5, 0.5) } : { w: 'bag', of: id }; return true; }
  /** Close behind somebody who has not noticed. */
  behind(q, r) { const X = q.pos.x, Z = q.pos.z, y = groundY(X, Z), a0 = q.av.group.rotation.y + PI; for (const d of [0.78, 0.95, 1.15]) for (const o of [0, 0.5, -0.5, 0.95, -0.95, 1.4, -1.4]) { const x = X + Math.sin(a0 + o) * d, z = Z + Math.cos(a0 + o) * d; if (this.D.floor(x, z, y, [q, r])) return [x, z, Math.atan2(X - x, Z - z)]; } return null; }
  /** Somewhere to open this without an audience. */
  open(r, x) { const s = this.D.spot(r, NOOK, new Set([...SEAT, 'idle', 'talk', 'think']), { near: 13, alone: 1 }), box = !x.note && !x.shot && !x.clip, P = this.prop(x), sit = s && SEAT.has(s.s[3]); if (!s) return null; return { ...s, s: [s.s[0], s.s[1], s.s[2], box ? (sit ? 'lap' : 'carry') : sit ? 'read' : 'note', s.s[4]], has: P, job: { t: 'read', it: x.id } }; }
  /** What waits under the pillow of the bed they are going to. */
  under(r, bed) { const x = bed && this.T.L.find(y => y.at?.w === 'pillow' && y.at.place === bed.place && y.at.k === bed.k); if (!x) return null; const s = bed.s; return { place: bed.place, k: 'tuck' + bed.k, s: [s[0], s[1] - 0.34, PI, 'tuck', s[4] - 0.08], job: { t: 'found', it: x.id } }; }

  /* ---------- doing it ---------- */
  /** They have got there. */
  settled(r, at) { const j = at.job; r.wait = 1e4; if (j.t === 'out') { r.brief = undefined; return; } r.brief = undefined; j.n = 0; j.end = j.t === 'found' ? 2.4 : R(...(LONG[j.t] || [3, 4])); if (j.talk && !this.L.talks.includes(j.talk)) return this.finish(r, 0.5); if (j.t === 'write' && this.near(r)) sfx('scribble'); }
  /** One frame of whatever it is. */
  step(r, at, dt) {
    if (at.job.t === 'out') return; const { D, T, L } = this, j = at.job, id = r.p.id, x = j.it && T.get(j.it), was = j.n; j.n += dt; const past = t => was < t && j.n >= t; if (j.it && !x) return this.finish(r);
    if (j.t === 'write') { if (this.near(r) && Math.floor(j.n / 1.7) !== Math.floor(was / 1.7)) sfx('scribble'); if (past(1)) { const n = T.write(id, j.p); if (j.p.sent) n.sent = 1; j.it = n.id; if (this.near(r)) { T.know(n); this.show?.(n, r, 'write'); } this.tell('writing', id); } }
    if (j.t === 'read' && past(1.9)) this.reveal(r, at, x); if (j.t === 'look' && past(1.6)) this.mull(r, x); if (j.t === 'slip') { const q = at.to; if (q && past(0.35) && q.pos.distanceTo(r.pos) > 1.7) { r.at = { ...at, job: null }; r.wait = 0.2; if (j.n0 > 3) x.how = 'mail'; return; } }
    if (j.t === 'tear' && Math.floor(j.n / 0.65) !== Math.floor(was / 0.65)) { L.fx?.emit('confetti', r.av.face(undefined, -0.32), { n: 5, burst: 0.4, rise: 0.3, fall: 1.3, size: 0.05, life: 1.3, spread: 0.12 }); if (this.near(r)) sfx('paper'); } if (j.t === 'snap' || j.t === 'film') this.shooting(r, at, was, past);
    if (j.n >= j.end) this.done(r, at, x);
  }
  /** Back to their own day. */
  finish(r, wait = R(0.6, 2)) { r.at = { ...r.at, job: null, has: null }; r.wait = wait; r.av.look3 = null; r.av.act = null; if (!r.carry) r.av.hold(null); this.D.mood(r); }
  done(r, at, x) {
    const { D, H, T, L } = this, j = at.job, id = r.p.id, a = r.av; if (j.t === 'write') { this.carry(r, null); this.finish(r, 0.4); a.play('proud', 1.4); return; }
    if (j.t === 'fetch') { const n = T.fetch(id, j.p); if (j.p.sent) n.sent = 1; this.finish(r, 0.5); this.carry(r, this.prop(n)); L.fx?.emit('spark', a.face(undefined, -0.25), { n: 5, burst: 0.7, rise: 0.4, spread: 0.3, size: 0.12, life: 0.9 }); a.feel_('Excited', 0.8); this.tell('fetched', id); return; }
    if (j.t === 'leave') { T.leave(x, 'pillow', x.to, { place: j.bed[0], k: j.bed[1], x: j.xyz[0], y: j.xyz[1], z: j.xyz[2], r: R(-0.5, 0.5) }); this.sneak(r); this.tell('pillow', id, x.at.of); return; } if (j.t === 'post') { T.leave(x, 'mail', x.to); this.carry(r, null); this.finish(r); a.feel_('Happy', 0.7); this.tell('posted', id); return; }
    if (j.t === 'slip') { const q = at.to; T.leave(x, 'bag', x.to); this.sneak(r); if (q && Math.random() < 0.3) { q.av.play('think', 1.8); q.av.pass?.('Confused', 0.7, 1.8); } this.tell('slipped', id, x.at.of); return; }
    if (j.t === 'mail') { for (const y of T.at('mail', id)) T.take(id, y); this.finish(r, 0.2); const y = T.of(id).find(z => z.to === id); if (y) this.carry(r, this.prop(y)); a.feel_('Excited', 0.8); this.tell('mail', id); return; } if (j.t === 'found') { T.take(id, x); this.tell('found', id); r.at = { ...at, s: [at.s[0], at.s[1] + 0.34, 0, 'read', at.s[4]], has: this.prop(x), job: { t: 'read', it: x.id, bed: 1 } }; L.place(r, r.at); return; }
    if (j.t === 'eat') { H.feed(id, { food: 0.35 }); H.feel(id, 0.05); T.drop(x); this.carry(r, null); this.finish(r); a.play('joy', 1.4); return; } if (j.t === 'tear') { T.drop(x); this.carry(r, null); this.finish(r); return; } if (j.t === 'read') return this.after(r, at, x, j.o || {}); this.carry(r, null); this.finish(r);
  }
  /** Away on tiptoe, very pleased with themselves. */
  sneak(r) { this.carry(r, null); this.finish(r, 0.2); r.av.feel_(any(['Smug', 'Nervous', 'Excited']), 0.8); r.sly = 1; }

  /* ---------- reading ---------- */
  /** The moment it sinks in. */
  reveal(r, at, x) {
    const { H, T, L } = this, id = r.p.id, a = r.av, own = x.to === id || !x.to; void own; const box = !x.note && !x.shot && !x.clip, o = (at.job.o = T.open(id, x)); if (box) { this.carry(r, this.prop(x)); L.fx?.emit('spark', a.face(undefined, -0.3), { n: 8, burst: 0.9, rise: 0.5, spread: 0.3, size: 0.12, life: 0.9 }); } else a.hold(...this.prop(x, 1)); r.sad = L.now + 12; r.mood = [o.emo, 0.8]; a.feel_(o.emo, 0.95); if (this.near(r)) sfx('paper');
    const s = SIGN[o.emo]; if (s) setTimeout(() => L.fx?.emit(s, a.face(undefined, 0.5), { n: s === 'heart' ? 4 : 1, size: 0.2, rise: 0.38, spread: 0.16 }), 500); this.aloud(r, o.say, { a: o.a || x.from, b: x.to || x.at?.of || o.b, c: o.c }, x); if (this.near(r)) { T.know(x); this.show?.(x, r, 'read'); } this.tell('read', id, o.a || x.from, { x, o });
  }
  /** Something said out loud to nobody. */
  aloud(r, k, w, x) { const L = ALOUD[k]; if (!L) return; const N = z => (this.H.P[z] ? this.H.name(z) : x?.fn || 'somebody'), text = fresh(w.c ? L : L.filter(s => !s.includes('{c}')).length ? L.filter(s => !s.includes('{c}')) : L).replace(/\{([abc])\}/g, (_, q) => (q === 'c' && !w.c ? 'them' : N(w[q]))), sec = Math.max(2.2, text.length * 0.062) + 0.8; this.D.mutters.push({ id: r.p.id, text, n: ++this.D.n, t: this.L.now + sec }); this.L.said?.(r, text, sec); r.av.say(Math.min(2.4, sec * 0.6)); r.mut = R(12, 20); }
  /** They have read it. What now? */
  after(r, at, x, o) {
    const { D, H, T, L } = this, id = r.p.id; if (o.end === 'tear') { r.at = { ...at, s: at.s.slice(), job: { t: 'tear', it: x.id, n: 0, end: 2.6 } }; r.av.act = null; r.av.setPose(r.av.seated ? 'read' : 'tear'); r.av.feel_('Annoyed', 0.9); if (this.near(r)) sfx('paper'); return; }
    this.carry(r, null); this.finish(r); r.mood = [o.emo, 0.55]; r.av.feel_(o.emo, 0.7); r.sad = L.now + 8; if (o.end === 'pass' && H.P[x.to]) { x.how = 'hand'; x.tries = 0; } else if (x.who === id && x.to && x.to !== id) x.to = null; if (o.end === 'hurt' || (o.end === 'tear' && o.emo === 'Crying') || o.emo === 'Crying') { r.wait = 1; D.flee(r, 'cry'); } else if (o.end === 'yes' && x.note?.kind === 'love' && !r.av.seated) r.av.play('joy', 2); if (at.job.bed && !H.guest && D.abed(r)) r.wait = 0.3; if (x.on) this.wear(r);
  }
  /** Looking at something they kept, and thinking about whoever it came from. */
  mull(r, x) {
    const { H, T } = this, id = r.p.id, c = x.from, rel = c && c !== id && H.P[c] ? H.rel(id, c) : null, ex = rel && H.partner(id) !== c && H.s.log.some(l => l.t === 'part' && ((l.a === id && l.b === c) || (l.a === c && l.b === id))), mad = rel && rel.mad > 0.4, k = x.home && H.s.people[id].motive === 'ex' ? 'ex' : ex ? 'ex' : x.clip?.secret ? 'proof' : x.clip ? 'clip' : x.shot ? 'photo' : 'keep'; const emo = k === 'ex' ? 'Sad' : mad ? 'Annoyed' : k === 'proof' ? 'Smug' : x.note?.kind === 'love' ? 'In love' : 'Happy';
    H.feel(id, k === 'ex' || mad ? -0.08 : 0.1); if (rel && !mad) { H.shift(id, c, { bond: 0.03, spark: rel.spark > 0.3 && !ex ? 0.03 : 0 }); H.s.people[id].last = null; } r.av.feel_(emo, 0.8); r.sad = this.L.now + 9; r.mood = [emo, 0.6]; this.aloud(r, k, { a: c }, x); if (this.near(r)) { T.know(x); this.show?.(x, r, 'look'); if (x.home && k === 'ex') this.D.hint(id, 3); }
  }
  /** Clothes keep up with what people have been given, whoever changed it and however. */
  dressed(dt) { if ((this.dressT = (this.dressT ?? 0.4) - dt) > 0) return; this.dressT = 0.7; for (const r of this.L.list) if (!r.want && (r.wornK ?? '') !== this.T.worn(r.p.id).map(x => x.k + x.n).join()) this.wear(r); }
  /** They look different now: something they were given is on. */
  wear(r) { this.L.queue(r, r.want || r.slot); }

  /* ---------- pictures ---------- */
  /** Is something going on that somebody would want a picture of? Asked now and then. */
  eye(dt) {
    if ((this.shots -= dt) > 0) return; this.shots = R(5, 9); const { D, H, T, L } = this, secret = this.rules?.() || false, W = []; for (const t of L.talks) { if (t.walk > 0 || t.film || t.shut) continue; const k = t.what, dear = k === 'confess' || k === 'answer' || k === 'kiss' || k === 'gossip' || k === 'lie' || k === 'tell', open = ['dance', 'joke', 'flirt', 'row', 'comfort', 'gift', 'swap'].includes(k), a = t.a.p.id, b = t.b.p.id, taken = (H.partner(a) && H.partner(a) !== b) || (H.partner(b) && H.partner(b) !== a); for (const r of L.list) {
      if (r === t.a || r === t.b || r.off || r.talk || r.state !== 'stay' || r.dozing || r.at?.job || r.at?.for || r.at?.dress || r.ride || L.wet(r.pos) || L.busy(r) || (r.lens || 0) > L.now) continue; const d = r.pos.distanceTo(t.a.pos); if (d > 13 || Math.abs(r.pos.y - t.a.pos.y) > 1) continue; const A = r.p.traits, cam = T.of(r.p.id).some(x => x.k === 'camera'), sly = secret && !H.guest && (dear || (k === 'flirt' && taken) || k === 'row') ? (0.2 + A.drama) * (1.2 - A.kindness) * (H.s.people[r.p.id].motive === 'stir' ? 2 : 1) : 0;
      if (sly > 0.35) W.push([t, r, 1, sly * 1.3]); if (open) W.push([t, r, 0, (cam ? 1 : 0.35) * (0.3 + A.humour * 0.6) * (k === 'row' ? A.drama * 1.4 : 1)]); } }
    if (!W.length || Math.random() < 0.35) return; let n = Math.random() * W.reduce((s, w) => s + w[3], 0); for (const [t, r, sly, w] of W) if ((n -= w) <= 0) { const at = this.aim(r, t, sly); if (at) { this.shots = R(38, 70) * Math.max(0.6, Math.min(1.5, 9 / L.list.length)); r.lens = L.now + R(80, 150); L.go(r, at); if (r.path) r.hurry = 1.9; } return; }
  }
  /** Somewhere with a view of the two of them. */
  aim(r, t, sly) {
    const { D, L, T } = this, mx = (t.a.pos.x + t.b.pos.x) / 2, mz = (t.a.pos.z + t.b.pos.z) / 2, y = groundY(mx, mz), yaw = Math.atan2(t.b.pos.x - t.a.pos.x, t.b.pos.z - t.a.pos.z) + PI / 2, clip = sly || !T.of(r.p.id).some(x => x.k === 'camera') || Math.random() < 0.3; let best = null; for (const d of sly ? [4.4, 5.2, 3.8] : [2.7, 3.3, 2.3]) for (const s of [0, PI]) for (const o of [0, 0.45, -0.45, 0.85, -0.85]) { const x = mx + Math.sin(yaw + s + o) * d, z = mz + Math.cos(yaw + s + o) * d; if (!D.floor(x, z, y, [r]) || !sees(x, y + 1.05, z, t.a.pos.x, t.a.pos.y + 1, t.a.pos.z) || !sees(x, y + 1.05, z, t.b.pos.x, t.b.pos.y + 1, t.b.pos.z) || L.list.some(q => { if (q === r || q === t.a || q === t.b || q.off) return false; const ex = mx - x, ez = mz - z, k = Math.max(0, Math.min(1, ((q.pos.x - x) * ex + (q.pos.z - z) * ez) / (ex * ex + ez * ez))); return Math.hypot(x + ex * k - q.pos.x, z + ez * k - q.pos.z) < 0.55; })) continue; const far = Math.hypot(x - r.pos.x, z - r.pos.z) + Math.abs(o) * 1.4; if (!best || far < best[3]) best = [x, z, Math.atan2(mx - x, mz - z), far]; } if (!best) return null; t.film = r.p.id;
    return { place: L.whereabouts(t.a), k: -1, s: [best[0], best[1], best[2], clip ? 'film' : 'photo'], has: clip ? ['phone', T.of(r.p.id).find(x => x.k === 'phone')?.n || 0] : ['camera', 0], job: { t: clip ? 'film' : 'snap', talk: t, sly, ids: [t.a.p.id, t.b.p.id], what: t.what, from: (t.told || []).length } };
  }
  shooting(r, at, was, past) {
    const { H, T, L, D } = this, j = at.job, t = j.talk, live = L.talks.includes(t); r.av.look3 = t.a.av.face((r.eye ??= t.a.pos.clone())); if (j.t === 'snap') { if (past(1.5)) { L.fx?.emit('spark', r.av.face(undefined, 0.02), { n: 3, burst: 0.3, rise: 0.1, size: 0.3, life: 0.4, spread: 0.05 }); if (this.near(r)) sfx('shutter'); const x = T.shoot({ by: r.p.id, ids: j.ids, what: j.what, place: at.place }); this.picture?.(r, j.ids, x); if (this.near(r)) T.know(x); this.tell('photo', r.p.id, null, { ids: j.ids }); } return; }
    if (was === 0 || !j.shots) j.shots = []; const told = t.told || [], n = Math.min(4, 1 + Math.floor(j.n / 2.6)); if (j.shots.length < n && live) { const k = {}; j.shots.push(k); this.picture?.(r, j.ids, k); } if (!live && j.n < j.end - 1) j.end = j.n + 0.8;
    // somebody holding up a phone is not hard to spot
    if (j.sly && !j.seen && Math.floor(j.n / 2.4) !== Math.floor(was / 2.4) && Math.random() < 0.09) { j.seen = any([t.a, t.b]); }
    if (j.n >= j.end) { const lines = told.slice(Math.max(0, j.from - 1), Math.max(0, j.from - 1) + 6); if (!lines.length || !j.shots.length) return; const x = T.shoot({ by: r.p.id, ids: j.ids, what: j.what, place: at.place, clip: 1, lines, secret: j.sly }); x.clip.imgs = j.shots.map(k => k.img).filter(Boolean); if (this.near(r)) T.know(x); this.tell(j.sly ? 'bugged' : 'filmed', r.p.id, null, { ids: j.ids }); if (j.seen) { T.want_(j.seen.p.id, 'face', r.p.id, x, { how: 'film' }); const q = j.seen; if (q.state === 'stay') { q.turn = Math.atan2(r.pos.x - q.pos.x, r.pos.z - q.pos.z); q.av.feel_('Shocked', 0.95); q.av.play('shock', 2); q.sad = L.now + 8; } this.tell('spotted', q.p.id, r.p.id); } }
    void H; void D;
  }

  /* ---------- between two people ---------- */
  /** How a conversation about a thing starts. */
  words(t) {
    const { T, D } = this, i = t.idea, k = i.kind, x = T.get(i.it), a = t.a.p.id, b = t.b.p.id; if (!x && k !== 'face') return D.cue(fresh(SAY.show_photo), t); t.x = x && GOODS[x.k] ? GOODS[x.k].s : 'it'; const y = i.it2 && T.get(i.it2); t.y = y ? GOODS[y.k].s.replace(/^an? /, '') : '';
    if (['gift', 'hand', 'show', 'back', 'swap', 'ask', 'thanks'].includes(k)) this.carry(t.a, this.prop(x, ['show', 'ask', 'thanks'].includes(k))); else if (k === 'face' && x && i.how !== 'film') this.carry(t.a, this.prop(x, 1)); if (k === 'thanks' && !x.note) this.carry(t.a, null);
    const L = k === 'gift' ? (x.why === 'mate' && Math.random() < 0.6 ? SAY.gift_mate : x.why === 'sorry' ? SAY.gift_sorry : SAY.gift) : k === 'hand' ? (x.from === a ? SAY.hand : SAY.pass) : k === 'show' ? SAY['show_' + (i.how || 'photo')] || SAY.show_photo : k === 'face' ? SAY['face_' + (i.how || 'mean')] : SAY[k]; void b; return D.cue(fresh(L), t, 'a', i.c);
  }
  /** What came of it: the rest of the conversation, with things changing hands at the right moment. */
  ending(t, o) {
    const { T, D } = this, i = t.idea, k = o.kind, x = T.get(i.it), L = [], say = (n, first, who = o.c || i.c) => { if (SAY[n]) L.push(...D.cue(fresh(SAY[n]), t, first, who)); }, pass = (from, to, open) => L.push({ do: () => { const p = this.prop(x, open); this.carry(from, null); if (p) this.carry(to, p); if (this.near(to)) sfx('paper'); }, sec: 0.25 }), both = p => L.push({ act: p, sec: p === 'kiss' ? 2.8 : 2.5 }); if (this.near(t.a) || this.near(t.b)) { if (x && (k === 'show' || k === 'face' || k === 'ask')) T.know(x); }
    if (k === 'gift') { const no = o.end === 'no' || o.end === 'cross'; if (!no) { if (t.a.carry?.[0] === 'box') L.push({ do: () => { const p = t.a.carry; this.carry(t.a, null); this.carry(t.b, p); t.b.av.play('cherish', 1.6); t.b.av.feel_('Excited', 0.9); }, sec: 1.5 }); pass(t.b.carry ? t.b : t.a, t.b); L.push({ do: () => { this.carry(t.a, null); this.L.fx?.emit(o.end === '0' ? 'sweat' : o.end === 'love' ? 'heart' : 'spark', t.b.av.face(undefined, 0.45), { n: o.end === '0' ? 1 : 5, burst: 0.5, rise: 0.45, size: 0.15, spread: 0.2 }); }, sec: 0.05 }); } say({ love: 'got2_love', 2: 'got2', 1: 'got1', 0: 'got0', no: 'gotno', sorry: 'gotsorry', cross: 'gotcross' }[o.end], 'b'); if (o.end === 'sorry' || o.end === 'love') both('hug'); }
    else if (k === 'hand') pass(t.a, t.b); else if (k === 'show') { if (o.end === 'hurt') say('proof_hurt', 'b'); else if (o.end === 'calm') say('proof_calm', 'b'); else if (o.end === 'clue') say('show_clue', 'b'); else if (o.end === 'guilty') say('show_guilty', 'b'); else if (o.end === 'kind') say('show_kind', 'b'); } else if (k === 'face') say('face_' + o.end, 'b'); else if (k === 'ask') { say('ask_' + o.end, 'b'); if (o.pair) say('pair', 'a'); } else if (k === 'thanks') { say('thanks_' + o.end, 'a'); if (o.pair) say('pair', 'b'); if (o.end === 'sorry') both('hug'); }
    else if (k === 'back') { pass(t.a, t.b); say('back_end', 'b'); } else if (k === 'swap') { const y = T.get(o.it2); L.push({ do: () => { this.carry(t.a, this.prop(y)); this.carry(t.b, this.prop(x)); }, sec: 1.6 }); } return L;
  }
  /** Afterwards. */
  over(t, o) { const { D } = this; for (const r of [t.a, t.b]) { r.carry = null; if (!r.av.seated && r.state === 'stay') setTimeout(() => { if (!r.carry && !r.at?.has && !r.off) r.av.hold(null); }, 5200); } const k = o.kind; if (['gift', 'swap'].includes(k)) { this.wear(t.b); if (k === 'swap') this.wear(t.a); } if ((k === 'thanks' && ['friend', 'taken'].includes(o.end)) || k === 'back') D.flee(t.b, 'cry'); else if (k === 'gift' && o.end === 'no') D.flee(t.a, 'cry'); else if (k === 'show' && o.end === 'hurt') D.flee(t.b, Math.random() < 0.5 ? 'cry' : 'sulk'); else if (k === 'face' && o.end === 'bad') D.flee(t.a, 'sulk'); }
  /** Everything worth a line in the news. */
  tell(kind, a, b, o = {}) { this.D.news?.(null, { kind: 'thing', what: kind, a, b, ...o }); }
}
/* ---------- wearing presents ---------- */
const kept = new WeakMap(), SHADES = ['#23242c', '#f42d67', '#ffffff', '#ffc52e'], CANS = ['#f42d67', '#ffc52e', '#f4f4f8', '#0aa5a0'], TOTE = ['#fff1d6', '#ffb7c9', '#bfe6d0', '#ffd98f'], TEE = ['#0aa5a0', '#ffc52e', '#f42d67', '#7b4fd0', '#ffffff'];
/** The same person, with what they have been given on. */
export function dressedIn(look, W, slot) {
  const L = W.filter(x => x.k !== 'bracelet' && (slot !== 'bed') && (slot === 'day' || !['shirt', 'tote'].includes(x.k))); if (!L.length) return look; const key = slot + L.map(x => x.k + x.n).sort().join(), M = kept.get(look) || kept.set(look, new Map()).get(look); if (M.has(key)) return M.get(key); const f = { ...look.fits[slot] }, acc = { ...look.acc };
  for (const { k, n } of L) { if (k === 'shades') acc.glasses = { ...acc.glasses, s: [5, 10, 11, 20][n % 4], c: SHADES[n % 4], l: '#2a3550' }; if (k === 'phones') { if (acc.head.s === 11 || acc.head.s === 19) acc.head = { ...acc.head, c: CANS[n % 4] }; else f.neck = { ...f.neck, s: 12, c: CANS[n % 4] }; } if (k === 'necklace') acc.neck = { ...acc.neck, s: n % 2 ? 2 : 9, c: n % 2 ? '#d9dde4' : '#f5c542' }; if (k === 'tote') f.bag = { ...f.bag, s: 2, c: TOTE[n % 4], c2: '#f42d67' }; if (k === 'shirt') { f.top = 0; f.tc = TEE[n % 5]; f.tc2 = '#ffffff'; f.tp = 1; } } const out = { ...look, acc, fits: { ...look.fits, [slot]: f } }; M.set(key, out); return out;
}
export { DEAL, ONE };
