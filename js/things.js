// Belongings. Who has what, who gave it to them, what is written on it, and what somebody makes of it when they find it.
// H is everyday life or a season. Plain data and arithmetic: a letter does the same whether or not anybody is watching.
import { NOTE, ART } from './letters.js';

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; };
/** Everything that can be given away. n: its name. s: how people say it. from: where it is picked up, and how much. likes: whoever has these loves it.
 *  sweet: how romantic it is. days: how long it lasts. wear: where it is worn. looks: how many different ones there are. */
export const GOODS = {
  flowers: { n: 'Bunch of flowers', s: 'flowers', from: { garden: 1 }, get: 'Picking flowers', likes: ['Plants', 'Painting', 'Hiking'], sweet: 1, days: 3, looks: 5 },
  chocolates: { n: 'Box of chocolates', s: 'chocolates', from: { kitchen: 1 }, get: 'Choosing chocolates', likes: ['Baking', 'Cooking'], sweet: 0.8, days: 1, eat: 1, looks: 1 },
  bear: { n: 'Cuddly bear', s: 'a cuddly bear', from: { games: 1 }, get: 'Winning a bear', likes: ['Gaming', 'Magic'], sweet: 0.7, looks: 4 },
  necklace: { n: 'Necklace', s: 'a necklace', from: { marina: 1, dressing: 0.5 }, get: 'Choosing a necklace', likes: ['Fashion', 'Karaoke'], sweet: 1, wear: 'neck', looks: 6 },
  bracelet: { n: 'Friendship bracelet', s: 'a friendship bracelet', from: { hammocks: 1, beach: 1, garden: 0.5 }, get: 'Threading beads', likes: ['Surfing', 'Painting', 'Fashion'], sweet: 0.25, wear: 'wrist', looks: 6 },
  shades: { n: 'Sunglasses', s: 'sunglasses', from: { shack: 1, eastsun: 0.6 }, get: 'Trying on sunglasses', likes: ['Surfing', 'Skating', 'Fashion'], sweet: 0.2, wear: 'eyes', looks: 4 },
  phones: { n: 'Headphones', s: 'headphones', from: { lounge: 1 }, get: 'Finding some headphones', likes: ['Vinyl', 'Gaming', 'Dancing'], sweet: 0.2, wear: 'ears', looks: 4 },
  book: { n: 'Book', s: 'a book', from: { snug: 1, lounge: 0.6 }, get: 'Choosing a book', likes: ['Books', 'Stargazing', 'Magic'], sweet: 0.3, looks: 1 },
  globe: { n: 'Island in a glass ball', s: 'a tiny island in a glass ball', from: { marina: 1 }, get: 'Choosing a souvenir', likes: ['Stargazing', 'Hiking', 'Magic'], sweet: 0.35, looks: 2 },
  tote: { n: 'Beach bag', s: 'a bag', from: { shack: 1, dressing: 0.6 }, get: 'Choosing a bag', likes: ['Fashion', 'Baking'], sweet: 0.15, wear: 'back', looks: 4 },
  shirt: { n: 'New T-shirt', s: 'a T-shirt', from: { dressing: 1 }, get: 'Choosing a T-shirt', likes: ['Fashion', 'Skating', 'Gym'], sweet: 0.15, wear: 'top', looks: 5 },
  towel: { n: 'Beach towel', s: 'a towel', from: { pool: 1, eastsun: 0.6, bath: 0.5 }, get: 'Choosing a towel', likes: ['Surfing', 'Gym'], sweet: 0.05, looks: 4 },
  drink: { n: 'Papaya smoothie', s: 'a smoothie', from: { bar: 1, shack: 1 }, get: 'Mixing a smoothie', likes: ['Gym', 'Cooking', 'Karaoke'], sweet: 0.15, days: 0.5, eat: 1, looks: 1 },
  snack: { n: 'Home-made cookie', s: 'a cookie', from: { kitchen: 1 }, get: 'Baking a cookie', likes: ['Baking', 'Cooking', 'Books'], sweet: 0.25, days: 1, eat: 1, looks: 1 },
};
/** What nobody gives away. */
export const OWN = { phone: { n: 'Phone', looks: 4 }, camera: { n: 'Camera', looks: 1 } };
export const PAPER = { note: { n: 'Note' }, photo: { n: 'Photo' }, clip: { n: 'Recording' } };
/** Why something is given. */
export const WHY = { crush: 'Because of a crush', mate: 'Just because', friend: 'For a friend', sorry: 'To say sorry' };
/** What two people can do about a thing between them, and what it looks like from across the lawn. */
export const DEAL = { gift: ['fun', 3], hand: ['deep', 2], show: ['gossip', 2], face: ['row', 4], ask: ['flirt', 4], thanks: ['flirt', 3], back: ['deep', 6], swap: ['fun', 0] };
const SIGNED = new Set(['love', 'mate', 'sorry', 'thanks', 'cheer', 'draw']), MANY = 11;

export class Things {
  constructor(H) { this.H = H; const s = H.s; if (!s.things || !Array.isArray(s.things.L)) s.things = { n: 0, L: [], seen: {} }; this.s = s.things; this.s.seen ??= {}; this.used = []; }
  /** Quarters of a day since the beginning. */
  get now() { const s = this.H.s; return s.day * 4 + s.phase; }
  get L() { return this.s.L; }
  get(id) { return this.s.L.find(x => x.id === id) || null; }
  of(id) { return this.s.L.filter(x => x.who === id); }
  /** Lying about somewhere. w: pillow, mail, bag or lost. */
  at(w, of) { return this.s.L.filter(x => x.at?.w === w && (of === undefined || x.at.of === of)); }
  add(k, who, o = {}) { const n = GOODS[k]?.looks || OWN[k]?.looks || 1, x = { id: 't' + (this.s.n = (this.s.n || 0) + 1), k, n: o.n ?? (this.H.r() * n | 0), who, at: null, d: this.now, ...o, h: [] }; this.s.L.push(x); return x; }
  drop(x) { const i = this.s.L.indexOf(x); if (i >= 0) this.s.L.splice(i, 1); }
  log(x, t, who) { (x.h ??= []).push([this.now, t, who || null]); if (x.h.length > 9) x.h.splice(1, 1); return x; }
  /** The player knows what is inside. */
  know(x) { if (x) this.s.seen[x.id] = 1; }
  known(x) { return !!this.s.seen[x.id]; }
  name(id, x) { return this.H.P[id] ? this.H.name(id) : x?.fn || 'somebody who has left'; }
  todo(a) { const p = this.H.s.people[a]; return (p.todo ??= []); }
  want_(a, k, b, x, o = {}) { const L = this.todo(a); if (L.some(t => t.k === k && t.it === x?.id)) return; L.push({ k, b, it: x?.id || null, d: this.now, ...o }); if (L.length > 4) L.shift(); }
  done(a, k, it) { const p = this.H.s.people[a]; if (p?.todo) p.todo = p.todo.filter(t => !(t.k === k && (it === undefined || t.it === it))); }

  /* ---------- what people own ---------- */
  /** Everybody arrives with a phone, one or two things they could not leave behind, and sometimes a camera. */
  pack(id) { const me = this.H.s.people[id], p = this.H.P[id]; if (!me || me.packed || !p) return; me.packed = 1; const luck = k => (hash(id + k) % 1000) / 1000; this.add('phone', id, { n: hash(id) % 4 }); if (p.likes.some(k => ['Fashion', 'Hiking', 'Painting', 'Stargazing', 'Surfing'].includes(k)) || luck('cam') < 0.22) this.add('camera', id); const L = Object.keys(GOODS).filter(k => !GOODS[k].eat && k !== 'flowers' && GOODS[k].likes.some(l => p.likes.includes(l))); if (L.length) this.add(L[hash(id + 'own') % L.length], id, { by: id }); if (me.motive === 'ex') this.add('photo', id, { by: id, home: 1 }); else if (luck('bear') < 0.18) this.add('bear', id, { by: id, home: 1 }); }
  /** How much somebody likes something: 2 loves it, 1 is polite, 0 cannot stand it. */
  taste(id, k) { const p = this.H.P[id], G = GOODS[k]; if (!p || !G) return 1; const v = (hash(id + k + 'gift') % 1000) / 1000 * 0.62 + (G.likes.some(l => p.likes.includes(l)) ? 0.42 : 0) + (G.sweet > 0.6 ? 0.1 * p.traits.kindness : 0); return v > 0.5 ? 2 : v < 0.075 ? 0 : 1; }
  /** What they have on that somebody gave them. */
  worn(id) { return this.s.L.filter(x => x.who === id && x.on); }
  put(x) { const w = GOODS[x.k]?.wear; if (!w || !x.who) return false; for (const y of this.worn(x.who)) if (GOODS[y.k].wear === w) y.on = 0; x.on = 1; x.onT = this.now; return true; }

  /* ---------- wanting to ---------- */
  /** Has a comforted b, or b given a something, lately? People write to say thank you. */
  owes(a, b) { return this.H.s.log.some(l => (l.t === 'comfort' || l.t === 'gift') && l.a === b && l.b === a && (l.k ?? 2) > 1 && this.H.s.day - l.d < 2); }
  /** Everything a might write or fetch for somebody: [[how much, what]]. */
  wants(a) {
    const H = this.H, s = H.s, me = s.people[a], A = H.P[a].traits, K = [], mate = H.partner(a), shy = 1.35 - A.confidence, add = (w, o) => { if (w > 0.03) K.push([w, o]); };
    for (const b of H.near(a)) {
      const r = H.rel(a, b), q = H.rel(b, a), fancy = H.pull(a, b) > 0, gap = this.now - (me.sent?.[b] ?? -99); if (gap < 3) continue;
      if (mate === b) { add(0.12 + 0.3 * r.spark, { t: 'note', kind: 'mate', b }); add(0.16 + 0.24 * A.kindness, { t: 'gift', why: 'mate', b }); }
      else if (fancy && r.spark > 0.36 && r.know > 0.08 && (!mate || A.loyalty < 0.5)) { const hot = r.spark - 0.28; add(hot * 2.1 * shy, { t: 'note', kind: A.confidence < 0.42 || mate || H.partner(b) ? 'anon' : 'love', b }); add(hot * (0.7 + A.charm), { t: 'gift', why: 'crush', b }); }
      if (q.mad > 0.28 && r.mad < 0.45) { const w = 0.35 * A.kindness + 0.6 * r.bond + 0.25 * Math.max(0, r.like); add(w * shy * 1.5, { t: 'note', kind: 'sorry', b }); add(w * 0.7, { t: 'gift', why: 'sorry', b }); }
      if (r.mad > 0.4 && A.kindness < 0.5) add((r.mad - 0.28) * (0.4 + A.drama) * (1.15 - A.honesty) * 1.3, { t: 'note', kind: 'mean', b }); if (s.people[b].mood < -0.15 && r.like > 0.12) add(0.5 * A.kindness + 0.3 * r.bond, { t: 'note', kind: 'cheer', b });
      if (r.like > 0.3 && r.mad < 0.2) { add(this.owes(a, b) ? 0.6 : 0.045 + 0.1 * A.humour, { t: 'note', kind: this.owes(a, b) ? 'thanks' : 'draw', b }); add(0.06 * (0.5 + A.kindness), { t: 'gift', why: 'friend', b }); }
      if (!H.guest && A.drama + (1 - A.honesty) > 0.85) { const d = H.dirt(a, b).find(x => H.sting(x, b) > 0.3); if (d) add(0.2 + 0.5 * A.drama, { t: 'note', kind: 'tip', b, q: d.id }); }
    }
    return K;
  }
  project(a) { return this.H.weigh(this.wants(a), x => x[0])?.[1] || null; }
  /** What to give: something they love, if the giver knows them well enough to have noticed. */
  choose(a, b, why) { const H = this.H, know = H.rel(a, b).know, has = new Set(this.of(b).map(x => x.k)), sweet = why === 'crush' || why === 'mate'; return H.weigh(Object.keys(GOODS), k => { const G = GOODS[k], T = this.taste(b, k); return (0.35 + (sweet ? 1.3 * G.sweet : 0.4 * (1 - G.sweet))) * (1 + know * [-0.85, 0, 2.6][T]) * (has.has(k) && !G.eat ? 0.2 : 1) * (why === 'sorry' && G.eat ? 1.5 : 1); }); }
  /** How a letter gets to where it is going. */
  way(a, b, kind) { const A = this.H.P[a].traits, open = SIGNED.has(kind); return this.H.weigh(['hand', 'pillow', 'mail', 'bag'], w => ({ hand: open ? 0.15 + A.confidence * 0.9 : 0, pillow: this.H.guest ? 0 : 0.75, mail: 0.6, bag: 0.35 + 0.3 * A.drama })[w]); }

  /* ---------- making things ---------- */
  /** Put pen to paper. Everything the player leaves out is made up. */
  write(a, { kind, b, q, text, sign, art, draw, how }) {
    const H = this.H, s = q && H.s.secrets.find(z => z.id === q); if (kind === 'tip' && !s && !text) kind = 'anon'; if (!text) { const L = NOTE[kind].filter(t => !this.used.includes(t)); text = H.pick(L.length ? L : NOTE[kind]); this.used.push(text); if (this.used.length > 30) this.used.shift(); text = text.replace(/\{b\}/g, H.name(b)).replace(/\{c\}/g, s ? H.name(s.by) : 'them').replace(/\{d\}/g, s?.about ? H.name(s.about) : 'the big secret'); }
    if (art === undefined) art = draw ? null : H.r() < (kind === 'draw' ? 1 : 0.55) ? H.pick(ART[kind]) : null; (H.s.people[a].sent ??= {})[b] = this.now; return this.log(this.add('note', a, { n: hash(text) % 97, from: a, fn: H.name(a), to: b, was: b, how: how || this.way(a, b, kind), note: { kind, text, sign: sign ?? SIGNED.has(kind), ...(art ? { art } : {}), ...(draw ? { draw } : {}), ...(q ? { q } : {}) } }), 'wrote', a);
  }
  /** Bring something back for somebody. */
  fetch(a, { b, why, k }) { k ??= this.choose(a, b, why); const H = this.H, A = H.P[a].traits; (H.s.people[a].sent ??= {})[b] = this.now; const small = !['bear', 'towel', 'tote', 'flowers', 'drink', 'snack'].includes(k), shy = why === 'crush' && A.confidence < 0.5; return this.log(this.add(k, a, { from: a, fn: H.name(a), to: b, why, ...(small && H.r() < 0.6 ? { wrap: 1 + (H.r() * 5 | 0) } : {}), how: shy && H.r() < 0.55 && !H.guest ? 'pillow' : 'hand', ...(shy ? { shy: 1 } : {}) }), 'got', a); }
  /** What a is carrying for somebody, oldest first. b: only what is for them, and only what goes from hand to hand. */
  parcel(a, b) { return this.s.L.find(x => x.who === a && x.to && x.to !== a && (b ? x.to === b && x.how === 'hand' : true)) || null; }
  /** Leave it somewhere. w: pillow, mail, bag or lost. */
  leave(x, w, of, o = {}) { const a = x.who; x.who = null; x.at = { w, of, ...o }; x.left = this.now; return this.log(x, w, a); }
  take(b, x) { x.who = b; x.at = null; if (x.on) x.on = 0; return x; }

  /* ---------- opening things ---------- */
  /** Who b thinks this is from. Hope has a lot to do with it, and it is often wrong. */
  guess(b, x) { const H = this.H, a = x.from, mean = x.note?.kind === 'mean'; return H.weigh(H.near(b), c => { const r = H.rel(b, c); return Math.max(0.01, (mean ? r.mad * 1.5 + r.rival * 0.6 + Math.max(0, -r.like) + 0.05 : (H.pull(b, c) > 0 ? r.spark * 1.6 : 0) + 0.12 * Math.max(0, r.like)) + (c === a ? 0.25 + 0.5 * r.know : 0)) ** 2.4; }); }
  /** b reads a note, or unwraps something that was left for them. Returns what it does to them: { emo, act, say, end, then, b (who they suspect) }. */
  open(b, x) {
    const H = this.H; (x.read ??= []).includes(b) || x.read.push(b); this.log(x, 'opened', b); if (x.to && x.to !== b) return this.pry(b, x); x.to = null; if (x.shot || x.clip) { const o = this.look(b, x); if (o.end === 'hurt') { x.hush = 0; return { a: x.from, emo: 'Betrayed', act: 'shock', say: 'proof', end: 'hurt', c: o.c }; } return { a: x.from, emo: o.end === 'calm' ? 'Suspicious' : 'Extremely happy', act: o.end === 'calm' ? 'think' : 'cherish', say: o.end === 'calm' ? 'tip' : 'photo', end: 'keep', c: o.c }; } if (!x.note) return this.unwrap(b, x);
    const N = x.note, a = x.from, r = H.P[a] ? H.rel(b, a) : null, B = H.P[b].traits, mate = H.partner(b), fancy = r && H.pull(b, a) > 0, k = N.kind; H.k = 1; let o = { emo: 'Happy', act: 'cherish', say: 'warm', end: 'keep' }; if (!r) return o;
    if (k === 'love' || (k === 'mate' && mate !== a)) { const taken = mate && mate !== a; if (fancy && r.spark > (taken ? 0.42 : 0.16)) { H.shift(b, a, { spark: 0.15, bond: 0.09, ease: 0.05, like: 0.06, respect: 0.03 }); H.feel(b, 0.35); o = { emo: 'In love', act: 'cherish', say: taken ? 'taken' : 'love2', end: 'yes', c: mate }; this.want_(b, 'thanks', a, x); } else if (r.like > 0.02 && r.mad < 0.4) { H.shift(b, a, { like: 0.05, spark: fancy ? 0.05 : 0, respect: 0.05, ease: -0.02 }); H.feel(b, 0.1); o = { emo: 'Embarrassed', act: 'shy', say: taken ? 'taken' : 'love1', end: 'soft', c: mate }; this.want_(b, 'thanks', a, x); } else { H.shift(b, a, { ease: -0.08 }); o = { emo: 'Awkward', act: 'shrug', say: 'love0', end: B.kindness < 0.45 || r.mad > 0.4 ? 'tear' : 'keep' }; } if (taken) x.hush = 1; else if (B.kindness + B.drama > 0.9) this.want_(b, 'show', null, x, { how: 'love', c: a }); H.note('letter', { a, b, k: o.end === 'yes' ? 3 : o.end === 'soft' ? 2 : 0 }, 0.4, k); }
    else if (k === 'mate') { H.shift(b, a, { bond: 0.08, spark: 0.06, trust: 0.05, doubt: -0.06 }); H.feel(b, 0.28); o = { emo: 'In love', act: 'cherish', say: 'mate', end: 'yes' }; H.note('letter', { a, b, k: 3 }, 0.3, k); }
    else if (k === 'anon') { const g = this.guess(b, x); H.feel(b, 0.2); o = { emo: 'Excited', act: 'cherish', say: g && H.rel(b, g).spark > 0.3 ? 'hope' : 'anon', end: 'wonder', b: g, c: g }; if (mate) x.hush = 1; if (g && !mate && H.pull(b, g) > 0) { H.shift(b, g, { spark: 0.06 }); this.want_(b, 'ask', g, x); } if (!mate) this.want_(b, 'show', null, x, { how: 'anon' }); }
    else if (k === 'sorry') { const ok = r.mad < 0.12 || H.r() < 0.5 + 0.3 * B.kindness + 0.35 * r.bond + 0.2 * r.loyal + 0.25 * H.mem(b, a) - 0.35 * r.mad - 0.15 * B.drama; if (ok) { H.shift(b, a, { mad: -0.45, trust: 0.08, respect: 0.08, doubt: -0.1, rival: -0.08, ease: 0.04 }); H.s.due = H.s.due.filter(d => !(d.t === 'row' && d.a === b && d.b === a)); H.feel(b, 0.16); o = { emo: 'Happy', act: 'sigh', say: 'sorry2', end: 'yes' }; this.want_(b, 'thanks', a, x); } else { H.shift(b, a, { mad: -0.06 }); o = { emo: 'Annoyed', act: 'shrug', say: 'sorry0', end: H.r() < 0.5 ? 'tear' : 'keep' }; } H.note('letter', { a, b, k: ok ? 2 : 0 }, 0.34, k); }
    else if (k === 'mean') { const g = this.guess(b, x), hurt = 1.2 - 0.6 * B.confidence; H.feel(b, -0.4 * hurt); if (g) H.shift(b, g, { mad: 0.24, doubt: 0.16, like: -0.1, trust: -0.08 }); o = { emo: B.confidence < 0.45 ? 'Crying' : 'Angry', act: B.confidence < 0.45 ? 'cry' : 'angry', say: 'mean', end: H.r() < 0.4 ? 'tear' : 'keep', b: g }; if (g && B.drama + B.confidence > 0.7) this.want_(b, 'face', g, x, { how: 'mean' }); else this.want_(b, 'show', null, x, { how: 'mean' }); H.note('nasty', { a: b, b: g || a, k: 0 }, 0.42); }
    else if (k === 'tip') { const s = H.s.secrets.find(z => z.id === N.q), h = s ? H.learn(b, s) : 0; o = { emo: h > 0.3 ? 'Betrayed' : 'Suspicious', act: h > 0.3 ? 'shock' : 'think', say: 'tip', end: h > 0.3 ? 'hurt' : 'wonder', c: s?.by }; }
    else { const w = k === 'cheer' ? 0.32 : 0.18; H.shift(b, a, { like: 0.07, ease: 0.06, bond: 0.07, trust: 0.04, spark: fancy && k === 'draw' ? 0.03 : 0 }); H.feel(b, w); o = { emo: 'Extremely happy', act: 'cherish', say: k === 'draw' ? 'draw' : 'warm', end: 'yes' }; if (H.r() < 0.4) this.want_(b, 'thanks', a, x); H.note('letter', { a, b, k: 2 }, 0.26, k); }
    return { a, ...o };
  }
  /** Something that was left for them, with or without a name on it. */
  unwrap(b, x) { const H = this.H, a = x.from; x.wrap = 0; if (!GOODS[x.k] || !H.P[a]) return { emo: 'Happy', act: 'cherish', say: 'keep', end: 'keep' }; const T = this.effect(a, b, x, x.shy ? 0.5 : 1); if (x.shy && !H.partner(b)) { const g = this.guess(b, x); if (g && H.pull(b, g) > 0) this.want_(b, 'ask', g, x); this.want_(b, 'show', null, x, { how: 'anon' }); return { a, b: g, c: g, emo: 'Excited', act: 'cherish', say: g && H.rel(b, g).spark > 0.3 ? 'hope' : 'anon', end: 'wonder' }; } if (x.shy) x.hush = 1; else this.want_(b, 'thanks', a, x); return { a, c: H.partner(b), emo: ['Awkward', 'Happy', 'Extremely happy'][T], act: 'cherish', say: x.shy ? 'taken' : 'warm', end: T ? 'yes' : 'keep' }; }
  /** Reading what was meant for somebody else. */
  pry(c, x) {
    const H = this.H, a = x.from, b = x.to, N = x.note, mate = H.partner(c), C = H.P[c].traits; if (c === a) { return { emo: 'Confused', act: 'think', say: 'own', end: 'keep', a, b }; } if (!H.P[a] || !H.P[b] || !N) return { emo: 'Confused', act: 'think', say: 'wrong', end: 'pass', a, b };
    if (N.kind === 'love' || N.kind === 'mate' || (N.kind === 'anon' && mate === b)) { const s = H.secret('crush', a, b, [a]), h = H.learn(c, s); if (mate === b) { H.shift(c, a, { envy: 0.4, rival: 0.3, like: -0.12 }); H.shift(c, b, { doubt: 0.2, trust: -0.08 }); this.want_(c, 'face', b, x, { how: 'love', c: a }); return { emo: 'Jealous', act: 'shock', say: 'wrong', end: 'hurt', a, b }; } if (h > 0.3) { this.want_(c, 'face', a, x, { how: 'love', c: b }); return { emo: 'Betrayed', act: 'shock', say: 'wrong', end: 'hurt', a, b }; } if (H.rel(c, b).spark > 0.42) { H.shift(c, a, { envy: 0.3, rival: 0.3 }); H.feel(c, -0.2); return { emo: 'Jealous', act: 'sulk', say: 'wrong', end: C.honesty < 0.45 ? 'tear' : 'pass', a, b }; } }
    if (C.drama + (1 - C.honesty) > 1.05) { this.want_(c, 'show', null, x, { how: 'wrong', c: a }); return { emo: 'Smug', act: 'smug', say: 'wrong', end: 'gossip', a, b }; } return { emo: 'Shocked', act: 'awkward', say: 'wrong', end: 'pass', a, b };
  }

  /* ---------- between two people ---------- */
  /** What a has in mind for b because of something in a pocket. add(kind, how much, idea) */
  urges(a, b, add) {
    const H = this.H, me = H.s.people[a], x = this.parcel(a, b); if (x) add(x.note ? 'hand' : 'gift', 5, { it: x.id }); const L = me.todo; if (L?.length) { me.todo = L.filter(t => this.now - t.d < 7 && (!t.it || this.get(t.it))); for (const t of me.todo) { if (t.b === b) add(t.k, { thanks: 3.2, ask: 3, face: 3.4 }[t.k] || 2, { it: t.it, how: t.how, c: t.c }); else if (t.k === 'show' && !t.b) { const y = this.get(t.it), r = H.rel(a, b); if (y && y.from !== b && y.to !== b && t.c !== b && !(y.read || []).includes(b) && (r.like > 0.12 || r.ease > 0.4) && H.partner(a) !== b) add('show', 0.5 + r.like * 1.2 + r.trust * 0.5, { it: y.id, how: t.how, c: t.c }); } } }
    if (H.guest) return; const r = H.rel(a, b), old = this.s.L.find(y => y.who === a && y.from === b && !y.to && GOODS[y.k] && !GOODS[y.k].eat && y.k !== 'flowers'), over = old && H.partner(a) !== b && H.s.log.some(l => l.t === 'part' && H.s.day - l.d < 4 && ((l.a === a && l.b === b) || (l.a === b && l.b === a))); if (old && (over || r.mad > 0.62)) add('back', (over ? 1.1 : 0.4) + r.mad, { it: old.id }); if (r.like > 0.2 && !L?.length) { const s = this.fair(a, b); if (s) add('swap', 0.16, s); }
  }
  /** Two things that would be better the other way round. */
  fair(a, b) { const free = id => this.of(id).filter(y => GOODS[y.k] && !y.to && !y.on && !y.home && !(y.from && y.from !== id && this.H.partner(id) === y.from)); for (const x of free(a)) if (this.taste(b, x.k) === 2 && this.taste(a, x.k) < 2 && x.from !== b) for (const y of free(b)) if (this.taste(a, y.k) === 2 && this.taste(b, y.k) < 2 && y.k !== x.k && y.from !== a) return { it: x.id, it2: y.id }; return null; }
  /** What a present does to whoever gets it. Returns how much they like it, 0 to 2. */
  effect(a, b, x, k = 1) { const H = this.H, G = GOODS[x.k], T = this.taste(b, x.k), love = H.pull(b, a) > 0 ? G.sweet * (x.why === 'crush' || x.why === 'mate' ? 1 : 0.35) : 0; H.shift(b, a, T === 2 ? { like: 0.11 * k, ease: 0.06 * k, bond: 0.08 * k, trust: 0.05 * k, respect: 0.04 * k, spark: 0.12 * love * k, mad: -0.12 * k } : T ? { like: 0.05 * k, bond: 0.03 * k, ease: 0.02, spark: 0.05 * love * k, mad: -0.06 * k } : { ease: -0.03, like: -0.01 }); H.feel(b, [0, 0.12, 0.26][T] * k); this.s.tastes ??= {}; this.s.tastes[b + '|' + x.k] = T; H.note('gift', { a, b, k: T + 1 }, 0.26 + 0.07 * T, x.k); if (T && GOODS[x.k].wear) this.put(x); return T; }
  /** One of the things in DEAL happens. Returns { end, tier, x, ... } for the stage. */
  deal(a, b, kind, i, seen = []) {
    const H = this.H, x = this.get(i.it), s = H.s, A = H.P[a].traits, B = H.P[b].traits, r = H.rel(b, a), back = (end, tier, o = {}) => ({ end, tier, it: i.it, x: x && GOODS[x.k] ? GOODS[x.k].s : '', ...o }); if (!x && kind !== 'face') return { kind: 'chat', end: 'gone', tier: 1 }; this.done(a, kind, i.it);
    if (kind === 'gift') {
      const mate = H.partner(b), G = GOODS[x.k], sweet = x.why === 'crush' && G.sweet > 0.5; H.shift(a, b, { know: 0.05 }); if (x.why === 'sorry') { const ok = H.r() < 0.42 + 0.16 * this.taste(b, x.k) + 0.3 * B.kindness + 0.3 * r.bond - 0.4 * r.mad; if (!ok) { x.to = null; x.how = null; H.shift(b, a, { mad: -0.05 }); H.feel(a, -0.16); H.note('gift', { a, b, k: 0 }, 0.34, x.k); return back('cross', 0); } this.take(b, x).to = null; this.effect(a, b, x, 0.7); H.shift(b, a, { mad: -0.45, trust: 0.07, doubt: -0.08 }); H.feel(a, 0.16); s.due = s.due.filter(d => !(d.t === 'row' && d.a === b && d.b === a)); return back('sorry', 3); }
      if (sweet && mate && mate !== a && H.r() < B.loyalty * 0.9 - r.spark * 0.4) { x.to = null; x.how = null; H.shift(a, b, { spark: -0.1 }); H.feel(a, -0.24); H.shift(b, mate, { loyal: 0.04 }); H.note('gift', { a, b, k: 0 }, 0.4, x.k); return back('no', 0); } this.take(b, x).to = null; x.wrap = 0; this.log(x, 'given', a); const T = this.effect(a, b, x); H.feel(a, [-0.08, 0.08, 0.18][T]); if (sweet) H.ripple(a, b, 'flirt', 2, seen); if (mate && mate !== a && sweet) x.hush = 1; const love = T === 2 && sweet && H.pull(b, a) > 0 && r.spark > 0.22; return back(love ? 'love' : String(T), T + 1);
    }
    if (kind === 'hand') { this.take(b, x); x.at = null; this.log(x, 'handed', a); H.shift(b, a, { know: 0.03 }); s.people[b].inbox = (s.people[b].inbox || 0) + 1; return back('ok', 2); }
    if (kind === 'swap') { const y = this.get(i.it2); if (!y || y.who !== b) return { kind: 'chat', end: 'gone', tier: 1 }; const n = GOODS[y.k].s; this.take(b, x); this.take(a, y); for (const [z, p, q] of [[x, b, a], [y, a, b]]) { z.from = q; z.fn = H.name(q); this.log(z, 'swapped', q); if (GOODS[z.k].wear) this.put(z); H.shift(p, q, { like: 0.05, ease: 0.04 }); H.feel(p, 0.12); } H.note('swap', { a, b, k: 2 }, 0.24, y.k); return back('ok', 3, { it2: y.id, y: n }); }
    if (kind === 'back') { this.take(b, x); x.back = a; this.log(x, 'back', a); H.shift(b, a, { bond: -0.12, spark: -0.06, ease: -0.06 }); H.shift(a, b, { bond: -0.08, mad: -0.08 }); H.feel(b, -0.34); H.feel(a, -0.1); H.note('back', { a, b, k: 0 }, 0.46, x.k); return back('bad', 0); }
    if (kind === 'thanks') {
      const N = x.note, k = N?.kind, mine = H.rel(a, b), taken = H.partner(a) && H.partner(a) !== b; if (k === 'sorry') { H.shift(a, b, { mad: -0.3, bond: 0.05, trust: 0.05 }); H.shift(b, a, { bond: 0.06, ease: 0.05 }); H.feel(b, 0.24); H.note('sorry', { a: b, b: a, k: 2 }, 0.4); return back('sorry', 3); }
      if (k === 'love') { if (taken && H.P[a].traits.loyalty > 0.35) { H.shift(b, a, { spark: -0.12, respect: 0.05 }); H.feel(b, -0.28); return back('taken', 0, { c: H.partner(a) }); } if (H.pull(a, b) > 0 && mine.spark > 0.3) { H.shift(a, b, { spark: 0.1, bond: 0.09, ease: 0.06 }); H.shift(b, a, { spark: 0.12, bond: 0.09, ease: 0.08 }); H.feel(a, 0.25); H.feel(b, 0.35); if (taken) H.secret('crush', a, b, [a, b]); const pair = this.both(a, b); return back('love', 3, { pair, then: pair || (!taken && mine.spark > 0.42 && r.spark > 0.42 && H.r() < 0.4) ? 'kiss' : null }); } H.shift(b, a, { spark: -0.15, ease: -0.03, respect: 0.04 }); H.feel(b, -0.3); return back('friend', 1); } H.shift(b, a, { like: 0.06, bond: 0.05, ease: 0.04 }); H.shift(a, b, { bond: 0.04 }); H.feel(b, 0.2); return back('warm', 2);
    }
    if (kind === 'ask') {
      if (b === x.from) { const own = H.r() < 0.4 + 0.5 * B.confidence + 0.3 * r.spark; if (!own) { H.shift(a, b, { doubt: 0.05 }); H.feel(a, -0.06); return back('shy', 1); } if (x.note) x.note.sign = true; x.shy = 0; x.hush = 0; H.shift(a, b, { spark: 0.14, bond: 0.1, ease: 0.06 }); H.shift(b, a, { spark: 0.12, bond: 0.1, ease: 0.08 }); H.feel(a, 0.35); H.feel(b, 0.35); H.note('found', { a, b, k: 3 }, 0.5); const pair = this.both(a, b); return back('yes', 3, { pair, then: pair || (H.rel(a, b).spark > 0.4 && r.spark > 0.4 && !H.partner(a) && !H.partner(b) && H.r() < 0.5) ? 'kiss' : null }); }
      if (B.honesty < 0.52 && H.pull(b, a) > 0 && !H.guest && H.r() < (0.58 - B.honesty) * 1.9 + 0.3 * r.spark) { H.shift(a, b, { spark: 0.2, trust: 0.06, bond: 0.06, like: 0.06 }); H.feel(a, 0.3); H.shift(b, a, { spark: 0.05 }); if (H.P[x.from]) { const q = H.secret('lie', b, x.from, [b], '{a} took the credit for a letter that {c} wrote'); q.to = a; q.letter = x.id; } x.claim = b; H.note('claim', { a: b, b: a, c: x.from, k: 2 }, 0.44); return back('claim', 2); } H.shift(a, b, { ease: -0.05 }); H.feel(a, -0.1); if (H.rel(b, a).spark > 0.42) H.shift(b, x.from, { envy: 0.2 }); if (H.r() < 0.6) this.want_(a, 'ask', this.guess(a, x) === b ? null : this.guess(a, x), x); return back('no', 0);
    }
    if (kind === 'show') return this.show(a, b, x, i, back); if (kind === 'face') return this.face(a, b, x, i, back); return back('ok', 1);
  }
  /** It is all in writing, and both of them mean it: are they together now? Only in everyday life. A season has its own evenings for that. */
  both(a, b) { const H = this.H, p = H.rel(a, b), q = H.rel(b, a); if (H.guest || H.partner(a) || H.partner(b) || Math.min(p.spark, q.spark) < 0.42 || H.r() > 0.12 + 0.5 * (p.spark + q.spark) + 0.2 * p.bond - 0.4 * (p.doubt + q.doubt)) return 0; H.couple(a, b, 'love'); for (const [x, y] of [[a, b], [b, a]]) { H.shift(x, y, { bond: 0.12, trust: 0.07 }); H.feel(x, 0.35); } H.note('confess', { a: b, b: a, k: 3 }, 0.66, 'yes'); return 1; }
  /** b sees a picture. by: who showed it, if anybody did. Returns { end, c, sting }. */
  look(b, x, by = null) {
    const H = this.H, S = x.shot || x.clip, q = S.q && H.s.secrets.find(z => z.id === S.q), h = q ? H.learn(b, q, by) : 0; if (h > 0.2) { H.note('proof', { a: by || b, b, c: q.by, k: 0 }, 0.6); return { end: 'hurt', c: q.by, sting: h }; } if (q && q.by !== b && q.about !== b) return { end: 'calm', c: q.by };
    if (S.mis && this.mind(b, S.ids) && H.r() < 0.2 + 0.5 * H.t(b, 'jealousy')) { const mate = H.partner(b), o = S.ids.find(z => z !== mate); H.shift(b, mate, { doubt: 0.25, trust: -0.14, mad: 0.24 }); if (o && H.P[o]) H.shift(b, o, { envy: 0.3, rival: 0.2 }); H.feel(b, -0.25); H.owe({ t: 'row', a: b, b: mate, c: o || null, why: 'jealous', w: 0.55 }); H.note('proof', { a: by || b, b, c: mate, k: 1 }, 0.5); return { end: 'hurt', c: mate, sting: 0.4, mis: 1 }; } H.feel(b, 0.1); return { end: 'fun' };
  }
  /** a shows b something. Friends help, gossips do not, and proof is proof. */
  show(a, b, x, i, back) {
    const H = this.H; (x.read ??= []).push(b); H.shift(b, a, { ease: 0.04, bond: 0.03, know: 0.04 }); H.shift(a, b, { bond: 0.04, trust: 0.03 }); if (x.shot || x.clip) { const o = this.look(b, x, a); if (o.end === 'fun') H.feel(a, 0.08); return back(o.end, { hurt: 0, calm: 1, fun: 2 }[o.end], o); }
    const N = x.note, how = i.how; if (how === 'love' && H.P[x.from]) { H.secret('crush', x.from, a, [x.from, a, b]); if (H.rel(b, a).spark > 0.42) H.shift(b, x.from, { envy: 0.24, rival: 0.2 }); if (H.rel(b, x.from).spark > 0.42) { H.shift(b, a, { envy: 0.3, rival: 0.25 }); H.feel(b, -0.2); } return back('love', 2, { c: x.from }); }
    if (how === 'anon') { const sure = H.P[x.from] && b !== x.from && H.r() < 0.15 + 0.6 * H.rel(b, x.from).know; if (sure) { this.done(a, 'ask', x.id); this.want_(a, 'ask', x.from, x); } return back(sure ? 'clue' : 'love', 2, { c: sure ? x.from : null }); } if (how === 'mean') { H.feel(a, 0.16); H.shift(a, b, { bond: 0.07, loyal: 0.06, ease: 0.04 }); if (N && b === x.from) { H.feel(b, -0.2); return back('guilty', 0); } return back('kind', 2); }
    if (how === 'wrong' && H.P[x.from] && H.P[x.to]) { const s = H.secret('crush', x.from, x.to, [x.from, a]), h = H.learn(b, s, a); return back(h > 0.2 ? 'hurt' : 'gossip', 1, { c: x.from, sting: h }); } return back('fun', 2);
  }
  /** Would b mind seeing these people together? */
  mind(b, ids) { const m = this.H.partner(b); return !!m && ids.includes(m) && !ids.includes(b); }
  /** a has found something out from something b wrote, kept or filmed. */
  face(a, b, x, i, back) {
    const H = this.H, B = H.P[b].traits, how = i.how, r = H.rel(a, b), own = 0.25 + 0.55 * B.honesty + 0.2 * r.bond; if (how === 'film') { const ok = H.r() < own; H.shift(a, b, ok ? { trust: -0.14, mad: -0.1, respect: -0.05 } : { trust: -0.24, mad: 0.26, respect: -0.15, like: -0.12 }); H.shift(b, a, { ease: -0.08 }); H.fame(b, -4); H.feel(b, -0.2); if (ok && x) this.drop(x); H.note('film', { a, b, k: ok ? 1 : 0 }, 0.6); return back(ok ? 'goodfilm' : 'bad', ok ? 1 : 0); }
    if (how === 'love') { const c = i.c, soft = c && H.rel(b, c).spark > 0.42, ok = H.r() < own - (soft ? 0.35 : 0) + 0.1; H.shift(a, b, ok ? { doubt: -0.14, trust: 0.03, mad: -0.1, bond: 0.03 } : { doubt: 0.24, trust: -0.2, mad: 0.34, like: -0.08 }); H.shift(b, a, ok ? { ease: 0.02 } : { ease: -0.1, mad: 0.14 }); H.feel(a, ok ? 0.05 : -0.3); H.feel(b, ok ? 0 : -0.2); if (!ok) H.owe({ t: 'row', a, b, c: c || null, why: 'jealous', w: 0.5 }); H.note('row', { a, b, ...(c ? { c } : {}), why: 'jealous', end: ok ? 'good' : 'bad' }, 0.6); return back(ok ? 'goodlove' : 'bad', ok ? 2 : 0, { c }); }
    const did = x?.from === b, ok = did && H.r() < own; if (ok) { H.shift(a, b, { mad: -0.24, respect: 0.05, trust: -0.03 }); H.feel(b, -0.12); } else { H.shift(a, b, { mad: 0.16, trust: -0.1, doubt: 0.12 }); H.shift(b, a, { mad: did ? 0.08 : 0.24, ease: -0.08, like: did ? 0 : -0.08 }); H.feel(a, -0.1); } if (did && x) { x.note.sign = true; H.fame(b, -3); } H.note('row', { a, b, why: 'bad', end: ok ? 'good' : 'bad' }, 0.5); return back(ok ? 'good' : 'bad', ok ? 2 : 0, { did });
  }

  /* ---------- pictures ---------- */
  /** A photograph or a recording of people being themselves. o: { by, ids, kind, place, lines, imgs, secret, clip } */
  shoot({ by, ids, what, place, lines, imgs, secret, clip }) {
    const H = this.H, a = ids[0], S = { ids: ids.slice(0, 4), what, place, day: H.s.day, phase: H.s.phase, ...(imgs ? { imgs } : {}), ...(lines ? { lines: lines.slice(0, 6) } : {}), ...(secret ? { secret: 1 } : {}) };
    const x = this.log(this.add(clip ? 'clip' : 'photo', by, { by, from: by, fn: H.name(by), [clip ? 'clip' : 'shot']: S }), clip ? 'filmed' : 'took', by), q = this.clue(x, by); if (!ids.includes(by)) { const hurt = q && ids.concat(H.in()).find(z => z !== by && H.sting(q, z) > 0.3); if (hurt && (secret || H.P[by].traits.drama > 0.4)) this.want_(by, 'show', hurt, x, { how: 'proof' }); else if (!secret) this.want_(by, 'show', H.r() < 0.6 ? a : null, x, { how: clip ? 'clip' : 'photo' }); } this.keep(by); return x;
  }
  /** What a picture gives away: a secret, something that only looks like one, or nothing at all. */
  clue(x, by) { const H = this.H, S = x.shot || x.clip, [a, b] = S.ids; if (!b || !H.P[a] || !H.P[b]) return null; const love = S.what === 'flirt' || S.what === 'kiss' || S.what === 'confess', taken = (H.partner(a) && H.partner(a) !== b) || (H.partner(b) && H.partner(b) !== a), q = love && taken ? H.secret(S.what === 'kiss' ? 'kiss' : 'crush', a, b, [a, b, by].filter(Boolean)) : null; if (q) S.q = q.id; else if (['deep', 'comfort', 'dance', 'joke', 'tell', 'sorry', 'gift', 'chat'].includes(S.what)) S.mis = 1; return q; }
  /** Phones and albums fill up: the oldest pictures nobody cares about go first. */
  keep(id) { const L = this.of(id).filter(x => x.shot || x.clip); while (L.length > 5) { const x = L.shift(); this.drop(x); } }

  /* ---------- time ---------- */
  /** A quarter of a day goes by. Flowers wilt, cookies disappear, and people stop wearing things from somebody they cannot stand. */
  tick() {
    const H = this.H, t = this.now; for (const x of this.s.L.slice()) { const G = GOODS[x.k]; if (G?.days && x.who && !x.to && t - x.d >= G.days * 4) { this.drop(x); if (G.eat) H.feed(x.who, { food: 0.3 }); } else if (x.on && x.from && x.from !== x.who && H.P[x.from] && H.rel(x.who, x.from).mad > 0.5) x.on = 0; else if (x.on === 1 && (G?.wear === 'top' || G?.wear === 'back') && t - (x.onT ?? t) > 3) x.on = 0; if (x.to && x.who === x.from && t - x.d > 9) { x.to = null; if (x.note) x.unsent = 1; } }
    for (const id of H.in()) { const mine = this.of(id).filter(x => !OWN[x.k] && !x.to), p = H.s.people[id]; if (mine.length > MANY) { const w = x => (x.on ? 9 : 0) + (x.home ? 9 : 0) + (x.from && x.from !== id && H.P[x.from] ? H.rel(id, x.from).bond * 6 + H.rel(id, x.from).spark * 5 : 0) + (this.taste(id, x.k) === 2 ? 2 : 0) - (t - x.d) * 0.12; for (const x of mine.sort((p_, q) => w(p_) - w(q)).slice(0, mine.length - MANY)) this.drop(x); } if (p.todo) p.todo = p.todo.filter(z => t - z.d < 9 && (!z.it || this.get(z.it))); } for (const x of this.s.L.slice()) if (x.at && t - (x.left ?? t) > 16) this.drop(x); if (this.s.L.length > 220) for (const x of this.s.L.filter(y => y.note || y.shot || y.clip).slice(0, 30)) this.drop(x); for (const k in this.s.seen) if (!this.get(k)) delete this.s.seen[k];
  }
  /** Time was skipped: what would have been written, left and found is, and comes back as things that happened. asleep(id): not that one. */
  skip(asleep = () => false) {
    const H = this.H, out = []; for (const a of H.mix(H.in())) { if (asleep(a)) continue; if (H.r() < 0.1) { const p = this.project(a); if (p) p.t === 'note' ? this.write(a, p) : this.fetch(a, p); } const x = this.parcel(a); if (x && H.P[x.to] && H.r() < 0.7) { if (x.how === 'hand' && !asleep(x.to)) out.push(H.go(a, x.to, x.note ? 'hand' : 'gift', { it: x.id, ready: 1 })); else if (x.how !== 'hand') this.leave(x, x.how, x.to); } }
    for (const b of H.in()) { if (asleep(b)) continue; const L = [...this.s.L.filter(x => x.at && x.at.of === b), ...this.of(b).filter(x => x.note && x.to === b)]; for (const x of L.slice(0, 2)) if (H.r() < 0.75) { if (x.at) this.take(b, x); const o = this.open(b, x); out.push({ kind: 'read', a: b, from: x.from, it: x.id, what: x.note?.kind || x.k, end: o.end }); if (o.end === 'tear') this.drop(x); else if (o.end === 'pass' && H.P[x.to]) { x.how = 'hand'; } } for (const t of (H.s.people[b].todo || []).slice(0, 2)) if (t.b && H.P[t.b] && !asleep(t.b) && H.r() < 0.5) out.push(H.go(b, t.b, t.k, { it: t.it, how: t.how, c: t.c, ready: 1 })); }
    return out;
  }
  /** Keep in step with who is here. */
  fit() { const has = id => !!this.H.P[id]; this.s.L = this.s.L.filter(x => x.who ? has(x.who) : x.at && (x.at.of ? has(x.at.of) : true)); for (const x of this.s.L) if (x.to && !has(x.to)) { x.to = null; x.unsent = x.note ? 1 : undefined; } for (const id of this.H.in()) this.pack(id); }
}
/** What people have in their pockets when a season begins, or ends. */
export function carryThings(from, to, has) { if (!from?.L?.length) return to; const L = JSON.parse(JSON.stringify(from.L)).filter(x => x.who && has(x.who)); for (const x of L) if (x.to && !has(x.to)) x.to = null; return { n: from.n, L, seen: { ...from.seen }, tastes: { ...from.tastes } }; }
export const nameOf = x => (x.note ? 'Note' : GOODS[x.k]?.n || OWN[x.k]?.n || PAPER[x.k]?.n || 'Something');
export { clamp };
