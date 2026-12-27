// A day in the life. Everybody gets up when they like, gets dressed, eats, does what they love, goes looking for people, and goes to bed in their own bed.
// home.js knows how they feel and what they want. This turns it into somewhere to walk, something to say, and somebody storming off across the lawn.
import { Home } from './home.js';
import { OPEN, ANSWER, END, HOUR, MUTTER, ASIDE } from './lines.js';
import { TALK, script, fresh, reading } from './overheard.js';
import { PLACES, MARK } from './places.js';
import { groundY } from './ground.js';
import { fit, layer as Y } from './looks.js';
import { ASLEEP } from './together.js';
import { Chores, DEAL } from './chores.js';
import { Outings } from './outings.js';
import { PLANS, unseen } from './plans.js';
import { ASK, REPLY } from './dates.js';
import { clamp } from './geo.js';

const R = (a, b) => a + Math.random() * (b - a), any = L => L[Math.random() * L.length | 0], hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }, one = p => p?.name.split(' ')[0] || 'somebody', MOODS = ['morning', 'afternoon', 'evening', 'night'];
const weigh = (L, f) => { let t = 0; const w = L.map(x => { const v = Math.max(0, f(x)); t += v; return v; }); if (!(t > 0)) return null; let k = Math.random() * t; for (let i = 0; i < L.length; i++) if ((k -= w[i]) <= 0) return L[i]; return L[L.length - 1]; };
/** The day is counted from six in the morning, so that late nights belong to the day before. */
const DAWN = 360, since = m => (m - DAWN + 1440) % 1440, EDGE = [0, 360, 690, 930];
/** The part of the day at a time on the clock: 0 morning, 1 afternoon, 2 evening, 3 night. */
export const phaseAt = clock => { const m = since(clock); return m < 360 ? 0 : m < 690 ? 1 : m < 930 ? 2 : 3; };

/** Where each meal is eaten, and how much people like it there. */
const FOOD = { breakfast: { dining: 3, kitchen: 2.6, balcony: 1.8, shack: 1.2, marina: 0.7 }, lunch: { grill: 2.6, shack: 2, dining: 1.3, cart: 1.2, bar: 1, marina: 1.5 }, dinner: { dining: 2.8, grill: 2.6, marina: 1.9, balcony: 1.6, kitchen: 1, roof: 0.8 } };
const BITE = new Set(['eat', 'stir', 'sip', 'toast']), WASH = new Set(['wash', 'mirror']);
/** Where somebody goes to be on their own. */
const QUIET = { snug: 1.6, hideaway: 1.4, dock: 1.8, hammocks: 1.6, beach: 1.4, garden: 1.4, balcony: 1.2, marina: 1, roof: 1, sandcastle: 0.8 };
/** What people with an interest do about it: places they lean towards, and what they do there. */
const LOVES = { Stargazing: [{ balcony: 1, roof: 1.4, dock: 0.6 }, 'scope'], Surfing: [{ paddle: 1.4, skis: 1.2, beach: 0.8, rafts: 0.6 }, 'ski paddle swim'], Baking: [{ kitchen: 1.6 }, 'stir'], Dancing: [{ roof: 1, rafts: 0.8, bonfire: 0.8, bar: 0.5 }, 'dance'], Gaming: [{ games: 2 }, 'gaming cue dart'], Vinyl: [{ lounge: 1.2, snug: 1, roof: 0.6 }, 'dance sit'], Fashion: [{ dressing: 1.2, frame: 1.2 }, 'mirror snap photo'], Plants: [{ garden: 2 }, ''], Gym: [{ gym: 2, volley: 0.8 }, 'lift jog cycle punch yoga volley'], Books: [{ snug: 1.2, garden: 1, blue: 0.8, hammocks: 0.8 }, 'read'], Magic: [{ bonfire: 0.8, snug: 0.8, shell: 0.4 }, ''], Skating: [{ rafts: 0.8, slide: 0.8, gym: 0.5 }, 'balance jog'], Cooking: [{ kitchen: 1.2, grill: 1.2 }, 'stir'], Hiking: [{ beach: 0.8, dock: 0.6, sandcastle: 0.6, marina: 0.8, hammocks: 0.5 }, 'scope'], Painting: [{ garden: 1, sandcastle: 1, balcony: 0.6 }, 'dig'], Karaoke: [{ bar: 1.2, bonfire: 1, roof: 0.6 }, 'dance toast'] };
/** How a place pulls with 0, 1, 2... people already there, before asking who they are. */
const PULL = [1, 1.6, 1.8, 1.7, 1.4, 1.05, 0.8, 0.6];
/** Things to say that need two people on their feet, face to face. */
const STAND = new Set(['confess', 'answer', 'kiss', 'part', 'sorry']);
/** The kind of talk each thing looks like from across the lawn, and how much a camera would like it. */
const LOOKS = { invite: 'flirt', chat: 'fun', joke: 'fun', dance: 'fun', deep: 'deep', tell: 'deep', comfort: 'deep', sorry: 'deep', part: 'deep', flirt: 'flirt', confess: 'flirt', answer: 'flirt', kiss: 'flirt', gossip: 'gossip', lie: 'gossip', row: 'row', snipe: 'row', ...Object.fromEntries(Object.entries(DEAL).map(([k, v]) => [k, v[0]])) }, BIG = { ...Object.fromEntries(Object.entries(DEAL).map(([k, v]) => [k, v[1]])), confess: 7, answer: 7, invite: 3, kiss: 5, part: 7, row: 2, sorry: 3, snipe: -4, tell: 2, comfort: 1, lie: 1 };

/** Presents are held out in both hands, letters in one. */
const BIG_ = new Set(['box', 'flowers', 'bear', 'chocolates', 'towel', 'tote', 'shirt', 'globe', 'phones', 'shades']);
const W = '#ffffff', SOCK = Y(1, '#eef0f4'), pj = (top, c, p, c2, bot, shoes, sc, more = {}) => fit(top, c, p, bot, c, p, shoes, sc, { tc2: c2, bc2: c2, sc2: W, ...more });
/** Nightwear. Everybody has a favourite, and it says a lot about them. */
const PYJAMAS = [pj(21, '#bcd6f4', 9, W, 17, 18, '#ffb7c9'), pj(22, '#ffc9d8', 8, '#f2355b', 17, 18, W), pj(22, '#b3202e', 16, '#26346e', 17, 11, '#f4ecd8'), pj(16, '#d9c3a5', 24, W, 17, 18, '#9aa0ab'), pj(21, '#bfe6d0', 1, W, 0, 18, '#a5d65a'), pj(16, '#fff1d6', 11, '#ff6b35', 17, 6, '#ff9f1c'), pj(0, W, 20, '#2b2b30', 17, 18, '#ff9db8'), pj(1, '#ffd23f', 3, W, 0, 0, '#ffd23f', { legs: SOCK }), pj(16, '#26346e', 9, '#ffd23f', 17, 18, '#fff1d6'), pj(21, '#d8c8f4', 13, '#8f5bff', 0, 11, '#8f5bff')];
const beds = new WeakMap();
/** The same person, ready for bed: hats and glasses off. */
export const nightwear = p => { let l = beds.get(p.look); if (!l) beds.set(p.look, (l = { ...p.look, fits: { ...p.look.fits, bed: PYJAMAS[hash(p.id + 'pj') % PYJAMAS.length] }, acc: { ...p.look.acc, glasses: { ...p.look.acc.glasses, s: 0 }, head: { ...p.look.acc.head, s: 0 } } })); return l; };
/** Two sides of nine beds: [place, side, spot]. Whoever is left over camps out somewhere soft. */
const BEDS = [...[0, 1, 2, 3, 4].map(i => [0, 1].map(j => ['bedroom', i * 2 + j, PLACES.bedroom.spots[i * 2 + j]])), ...[0, 1, 2].map(i => [0, 1].map(j => ['blue', i * 2 + j, PLACES.blue.spots[i * 2 + j]])), [0, 1].map(j => ['hideaway', -2 - j, [-31.2 + (j ? 0.4 : -0.4), -10.75, 0, 'sleep', 0.47]])], CAMP = [['hammocks', 0], ['hammocks', 1], ['roof', 4], ['roof', 5], ['eastsun', 0], ['eastsun', 1], ['eastsun', 2], ['eastsun', 3], ['sunbeds', 0], ['sunbeds', 1], ['sunbeds', 2], ['sunbeds', 3]].map(([p, k]) => [p, k, PLACES[p].spots[k]]).filter(b => b[2]?.[3] === 'lounge');

export class Days {
  constructor(life) { this.life = life; this.chores = new Chores(this); this.outings = new Outings(this); this.H = null; this.clock = 540; this.news = null; this.mutters = []; this.n = 0; }
  /** Everyday life in the villa. saved: how they left it. */
  open(cast, saved, show, clock) { this.H = Home.open(cast, saved, show); this.clock = clock; this.H.s.phase = phaseAt(clock); this.cast = cast; this.H.plans = (a, b) => this.outings.idea(a, b); this.reset(); this.arrange(); return this.H; }
  /** Between the scenes of a season: the same feelings, on their best behaviour. */
  sit(S) { if (this.H?.s === S.s) return; this.H = new Home(S.s, Object.values(S.P), true); this.reset(); }
  reset() { this.outings.clear(); this.mutters = []; this.bed_ = null; for (const r of this.life.list) this.drop(r); }
  drop(r) { r.plan = r.been = r.mutter = r.carry = null; r.hush = 0; r.dozing = 0; r.craft = r.lens = undefined; }
  close() { const s = this.H?.guest ? null : this.H?.s; if (this.H) this.reset(); this.H = null; return s; }
  get on() { return !!this.H && !this.life.together; }
  /** Somebody moved in, moved out or was changed in the creator. */
  fit(cast) { const H = this.H; if (!H || H.guest || cast === this.cast) return; this.cast = cast; H.P = Object.fromEntries(cast.map(p => [p.id, p])); H._ch = H._mem = null; H.fit(); this.bed_ = null; }
  body(id) { return this.life.list.find(r => r.p.id === id); }
  get m() { return since(this.clock); }

  /* ---------- the shape of a day ---------- */
  /** When somebody does what today, in minutes since six in the morning. */
  plan(r) {
    const day = this.H.s.day; if (r.plan?.day === day) return r.plan; const t = r.p.traits, h = k => (hash(r.p.id + day + k) % 1000) / 1000, wake = clamp(45 + 120 * h('w') + 45 * t.drama - 35 * t.loyalty, 40, 215), book = ['Books', 'Gaming', 'Vinyl', 'Baking'].some(k => r.p.likes.includes(k));
    return (r.plan = { day, wake, dress: wake + 24 + 60 * h('d') ** 2 + 20 * t.humour, swim: 275 + 95 * h('s'), lunch: 375 + 70 * h('l'), eve: 665 + 75 * h('e'), dinner: 745 + 70 * h('n'), bed: clamp(985 + 110 * h('b') + 70 * (t.confidence + t.drama) - 40 * t.kindness, 985, 1195), dry: h('dry') < (book ? 0.3 : 0.1), done: {} });
  }
  abed(r, m = this.m) { const P = this.plan(r); return m >= P.bed || m < P.wake; }
  /** What they should be wearing by now. */
  outfit(r, m = this.m) { const P = this.plan(r); return m < P.dress || m >= P.bed - 20 ? 'bed' : m < P.swim ? 'day' : m < P.eve ? (P.dry ? 'day' : 'swim') : 'night'; }
  meal(r, m = this.m) { const P = this.plan(r); return m > P.wake && m < P.wake + 120 ? 'breakfast' : m > P.lunch && m < P.lunch + 80 ? 'lunch' : m > P.dinner && m < P.dinner + 95 ? 'dinner' : null; }
  /** Everybody has their own side of a bed. Couples share, then friends, then whoever is left. */
  beds() {
    const H = this.H, key = H.s.day + ':' + H.s.pairs.map(p => p.a + p.b).join() + this.life.list.length; if (this.bed_?.key === key) return this.bed_.of; const of = {}, free = BEDS.map(b => b.slice()), ids = this.life.list.map(r => r.p.id).filter(id => H.s.people[id]); for (const p of H.s.pairs) if (ids.includes(p.a) && ids.includes(p.b)) { const b = free.find(x => x.length === 2 && !x.used); if (b) { [of[p.a], of[p.b]] = b; b.used = 1; } } const left = ids.filter(id => !of[id]), open = free.filter(b => !b.used); left.slice(0, open.length).forEach((id, i) => { of[id] = open[i][0]; open[i].who = id; }); for (const id of left.slice(open.length)) { const b = open.filter(x => x.who && !x.full).sort((x, y) => H.rel(id, y.who).like + H.rel(y.who, id).like - H.rel(id, x.who).like - H.rel(x.who, id).like)[0]; if (b) { of[id] = b[1]; b.full = 1; } } left.filter(id => !of[id]).forEach((id, i) => { of[id] = CAMP[i % CAMP.length]; }); this.bed_ = { key, of }; return of;
  }
  bed(r) { const b = this.beds()[r.p.id]; if (!b) return null; return { place: b[0], k: b[1], s: b[2], sleep: 1 }; }

  /* ---------- where to ---------- */
  /** Who is there, seen through their eyes: a crush is a magnet and a grudge is a very good reason to go for a swim instead. */
  company(r, place) { const H = this.H, id = r.p.id; let n = 0, v = 0; for (const q of this.life.list) { if (q === r || q.off || q.at?.place !== place || q.at.sleep) continue; n++; if (!H.s.people[q.p.id]) continue; const x = H.rel(id, q.p.id); v += x.like * 0.35 + x.spark * 0.7 + x.bond * 0.3 - x.mad * 1.2 - x.rival * 0.2 + (H.partner(id) === q.p.id ? 0.6 : 0); } return (PULL[n] ?? 0.45) * (n && this.life.list.length < 7 ? 2 : 1) * clamp(1 + v, 0.1, 3.2); }
  /** A free spot in one of these places. places: { name: weight }. poses: only spots for these. */
  spot(r, places, poses, { near = 15, alone } = {}) { const L = this.life, C = []; for (const place in places) { if (!PLACES[place]) continue; const S = L.spots(place, r).filter(([s, k]) => (!poses || poses.has(s[3])) && !L.taken(place, k, r)); if (!S.length) continue; const P = PLACES[place], d = Math.hypot(P.at[0] - r.pos.x, P.at[2] - r.pos.z), c = alone ? 1 / (1 + 3 * L.list.filter(q => q !== r && !q.off && q.at?.place === place).length) : this.company(r, place); C.push([place, S, places[place] * c / (1 + (d / near) ** 1.4)]); } const c = weigh(C, x => x[2]); if (!c) return null; const [s, k] = any(c[1]); return { place: c[0], k, s }; }
  /** Somewhere to spend a while: what suits the hour, what they love, who is there, and where they have not been yet. */
  wander(r, haunts) {
    const L = this.life, H = haunts[L.mood], likes = r.p.likes, been = (r.been ??= {}), W = []; for (const place in H) { const S = L.spots(place, r).filter(([, k]) => !L.taken(place, k, r)); if (!S.length) continue; let w = H[place], poses = ''; for (const k of likes) { const q = LOVES[k]; if (q?.[0][place]) { w += q[0][place] * 1.5; poses += ' ' + q[1]; } } if ((L.mood === 'night' || L.mood === 'morning') && (place === 'bedroom' || place === 'blue')) w *= 0.3; const P = PLACES[place], d = Math.hypot(P.at[0] - r.pos.x, P.at[2] - r.pos.z); w *= this.company(r, place) * (1 + 0.8 / (1 + (been[place] || 0))) * (r.at?.place === place ? 0.3 : 1) / (1 + (d / 17) ** 1.3); W.push([place, S, w ** 1.2, poses]); }
    const c = weigh(W, x => x[2]); if (!c) return null; const mine = c[3] && c[1].filter(([s]) => c[3].includes(s[3].replace(/\d$/, ''))), [s, k] = c[0] === 'cruiser' && c[1][0][1] === 0 ? c[1][0] : any(mine?.length && Math.random() < 0.75 ? mine : c[1]); return { place: c[0], k, s };
  }
  /** Somewhere to change. */
  change(r, slot) { const L = this.life, C = []; for (const [place, w] of [['dressing', 2.4], ['bedroom', 1.6], ['bath', 1.4], ['blue', 1.4], ['hideaway', 0.8], ['snug', 1]]) for (const [s, k] of L.spots(place, r)) if (!L.taken(place, k, r) && ['mirror', 'talk', 'idle', 'hipsOut', 'wash'].includes(s[3]) && !s[5]) C.push([{ place, k, s, dress: slot }, w / (1 + (Math.hypot(s[0] - r.pos.x, s[1] - r.pos.z) / 13) ** 1.6)]); const c = weigh(C, x => x[1]); if (!c) { L.wear(r, slot); return null; } r.brief = 7; return c[0]; }
  /** What somebody does next: { place, k, s, ... } for life.go, 'stay' for a while longer, or null when they cannot think of anything. */
  next(r, haunts) {
    const L = this.life, H = this.H, me = H.s.people[r.p.id]; if (!me) return null; const due = H.stuff.parcel(r.p.id); if (due?.sent && r.slot !== 'bed') { const at = this.chores.deliver(r, due); if (at) { at.sent = 1; return at; } }
    if (!H.guest) {
      const P = this.plan(r), want = this.outfit(r); if (want !== r.slot) { const at = this.change(r, want); if (at) return at; } const bed = this.bed(r), off = bed ? Math.hypot(bed.s[0] - r.pos.x, bed.s[1] - r.pos.z) : 99, note = (this.abed(r) || off < 2.5 || off < 8 && Math.random() < 0.5) && this.chores.under(r, bed); if (note) return note; if (this.abed(r)) return bed; if (!P.done.wash && this.m < P.dress + 20) { P.done.wash = 1; const s = this.spot(r, { bath: 3, dressing: 1 }, WASH); if (s) { r.brief = R(8, 13); return s; } }
      const meal = this.meal(r); if (meal && !P.done[meal]) { P.done[meal] = 1; const s = this.spot(r, FOOD[meal], BITE); if (s) { H.feed(r.p.id, { food: 0.75 }); r.brief = R(14, 24); return s; } }
    }
    const job = this.chores.next(r); if (job) return job; if ((r.hush || 0) < L.now && Math.random() < 0.4 + 0.2 * r.p.traits.confidence + 0.2 * (1 - me.needs.social) + (this.hears(r) ? 0.35 : 0)) { const at = this.visit(r); if (at) return at; } if (r.at?.k >= 0 && (r.stays = (r.stays || 0) + 1) < 3 && Math.random() < 0.42) return 'stay'; r.stays = 0; return this.wander(r, haunts);
  }

  /* ---------- finding each other ---------- */
  /** Can somebody be walked up to, and how easily? 0 to 1. */
  reach(r, q) { const L = this.life; if (!q || q === r || q.off || q.talk || q.state !== 'stay' || q.at?.sleep || q.at?.for || q.at?.dress || q.at?.job || q.ride || !q.at || L.busy(q) || L.wet(q.pos) || (q.asked || 0) > L.now) return 0; return 1 / (1 + (Math.hypot(q.pos.x - r.pos.x, q.pos.z - r.pos.z) / 20) ** 1.4); }
  /** Is there anybody worth walking a few steps for? */
  hears(r, d = 11) { return this.life.list.some(q => q.pos.distanceTo(r.pos) < d && this.reach(r, q) > 0); }
  visit(r) { const i = this.H.idea(r.p.id, b => this.reach(r, this.body(b))); return i && this.call(r, i); }
  /** Open floor for one more person here? */
  floor(x, z, y, who) { const L = this.life, o = L.island.nav.open(x, z); return !!o && Math.hypot(o[0] - x, o[1] - z) < 0.23 && Math.abs(groundY(x, z) - y) < 0.2 && !L.list.some(q => !q.off && !who.includes(q) && Math.hypot(q.pos.x - x, q.pos.z - z) < 0.62); }
  /** Somewhere to stand beside somebody, in front of them if there is room. */
  beside(q, r, X = q.pos.x, Z = q.pos.z, a0 = q.av.group.rotation.y) { const y = groundY(X, Z); for (const d of [1.02, 1.25, 1.5]) for (const o of [0.35, -0.35, 0.8, -0.8, 0, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) { const x = X + Math.sin(a0 + o) * d, z = Z + Math.cos(a0 + o) * d; if (this.floor(x, z, y, [q, r])) return [x, z, Math.atan2(X - x, Z - z)]; } return null; }
  /** Set off to see somebody about something. */
  call(r, i, tries = 0) { const L = this.life, q = this.body(i.b), s = q && q.state !== 'stay' && q.state !== 'held' && q.at?.s, p = q && (s ? this.beside(q, r, s[0], s[1], s[2]) : this.beside(q, r)); if (!p) return null; if (!i.ready) this.H.about(i); r.brief = 15; q.asked = L.now + 16; const far = Math.hypot(p[0] - r.pos.x, p[1] - r.pos.z); q.wait = Math.max(q.wait, Math.min(26, 3 + far / 1.7)); return { place: L.whereabouts(q), k: -1, s: [p[0], p[1], p[2], 'talk'], for: i, to: q, tries, hold: 0 }; }
  /** The player wants somebody to go and do something about it. Returns false if there is nobody to do it with. */
  send(a, b, kind, o = {}) { const L = this.life, r = this.body(a), q = this.body(b); if (!this.on || !r || !q || r.off || q.off) return false; if (q.at?.sleep || r.at?.sleep || this.outings.of(a) || this.outings.of(b)) return false; const i = this.H.about({ a, b, kind, ...o }); if (r.talk) L.end(r); if (q.talk) L.end(q); if (L.wet(q.pos) || q.ride) { const at = this.spot(q, { sunbeds: 1, beach: 1, bar: 1, garden: 0.6, eastsun: 1, cart: 1, marina: 0.8, bonfire: 0.8, volley: 0.6 }, new Set(['talk', 'idle', 'sit', 'hipsOut', 'wave', 'clap', 'cheer', 'toast']), { near: 12 }); if (at) L.go(q, at); q.brief = 40; } else if (q.state === 'stay') q.wait = Math.max(q.wait, 30); q.hush = L.now + 30; const at = this.call(r, i); if (!at) return false; at.sent = 1; const x = o.it && DEAL[kind] && this.H.stuff.get(o.it); if (x) this.chores.carry(r, this.chores.prop(x, kind === 'show')); L.go(r, at); if (r.path) r.hurry = Math.max(r.hurry || 0, 1.9); return true; }
  /** Two people happen to be close enough to talk. What about? null when they would rather not. */
  meet(a, b) { const H = this.H, A = a.p.id, B = b.p.id; if (!H.s.people[A] || !H.s.people[B] || (a.hush || 0) > this.life.now || (b.hush || 0) > this.life.now) return null; const wet = this.life.wet(a.pos) || this.life.wet(b.pos), i = H.idea(A, x => (x === B ? 1 : 0)); if (!i || (wet && (STAND.has(i.kind) || i.kind === 'dance'))) return null; return H.about(i); }
  /** Room for two to stand face to face near them: both marks, or null. */
  square(a, b) { const mx = (a.pos.x + b.pos.x) / 2, mz = (a.pos.z + b.pos.z) / 2, y = groundY(b.pos.x, b.pos.z), yaw = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z), who = [a, b]; for (const d of [0, 0.5, 0.9, 1.3, 1.8]) for (let k = 0; k < (d ? 8 : 1); k++) { const t = yaw + k * Math.PI / 4, cx = mx + Math.sin(t) * d, cz = mz + Math.cos(t) * d; for (const o of [0, 0.6, -0.6, 1.2, -1.2, 1.57]) { const X = Math.sin(yaw + o) * 0.47, Z = Math.cos(yaw + o) * 0.47; if (this.floor(cx - X, cz - Z, y, who) && this.floor(cx + X, cz + Z, y, who)) return [[cx - X, cz - Z, yaw + o], [cx + X, cz + Z, yaw + o + Math.PI]]; } } return null; }

  /** Somewhere close with room for two, a good view of them, and nobody in the way: { s: both marks, az: where to watch from, place }, or null. */
  aside(a, b, kind) {
    const L = this.life; if (kind === 'kiss' && Math.random() < 0.4 || L.wet(b.pos)) return null; let best = null, bd = 15; for (const k in MARK) { const P = PLACES[k]; if (!P || (P.site && !L.island.has(P.site))) continue; const [x, z, az] = MARK[k], y = groundY(x, z), d = Math.hypot(x - b.pos.x, z - b.pos.z) + Math.abs(y - b.pos.y) * 6; if (d >= bd || L.list.some(q => q !== a && q !== b && !q.off && (Math.hypot(q.pos.x - x, q.pos.z - z) < 1.7 || (q.talk?.az !== undefined && q.at && Math.hypot(q.at.s[0] - x, q.at.s[1] - z) < 1.7)))) continue; const X = Math.cos(az) * 0.48, Z = -Math.sin(az) * 0.48; if (!this.floor(x - X, z - Z, y, [a, b]) || !this.floor(x + X, z + Z, y, [a, b])) continue; best = { s: [[x - X, z - Z, az + 1.05], [x + X, z + Z, az - 1.05]], az, place: k }; bd = d; }
    if (best && Math.hypot(a.pos.x - best.s[1][0], a.pos.z - best.s[1][1]) + Math.hypot(b.pos.x - best.s[0][0], b.pos.z - best.s[0][1]) < Math.hypot(a.pos.x - best.s[0][0], a.pos.z - best.s[0][1]) + Math.hypot(b.pos.x - best.s[1][0], b.pos.z - best.s[1][1])) best.s.reverse(); return best;
  }

  /* ---------- what is said ---------- */
  /** Lines with somebody to say each one. first: who begins. */
  cue(L, t, first = 'a', c = t.c) { const N = { a: one(t.a.p), b: one(t.b.p), c: one(this.H.P[c]) }; let w = first === 'a'; return L.map(x => { let s = x; if (/^[ab]:/.test(s)) { w = s[0] === 'a'; s = s.slice(2); } const [say, emo, pose] = s.split('|'), o = { say: say.replace(/\{([abc])\}/g, (_, k) => N[k]).replace(/\{([xy])\}/g, (_, k) => t[k] || 'it').replace(/^[a-z]/, c => c.toUpperCase()), emo, pose: pose === 'offer' && !BIG_.has((w ? t.a : t.b).av?.held) ? 'hand' : pose, who: w }; w = !w; return o; }); }
  /** What is said on the way to a quieter spot. */
  lead(kind) { return fresh(ASIDE[kind] || ASIDE.confess); }
  /** How a conversation starts. */
  words(t) {
    const { idea: i, a, b } = t, k = i.kind, m = this.m, P = PLACES[t.a.at?.place]; if (DEAL[k]) return this.chores.words(t); if (k === 'row') { const why = { steal: 'steal', jealous: 'cheat', cheat: 'cheat', ex: 'cheat', bad: 'bad', game: 'bad', leak: 'leak' }[i.why]; return this.cue(i.irk !== undefined ? TALK.row[i.irk] : why && (i.c || why === 'cheat') ? fresh(OPEN[why].filter(L => i.c || !L.some(s => s.includes('{c}')))) : fresh(TALK.row.filter(L => i.c || !L.some(s => s.includes('{c}')))), t); }
    if (k === 'invite') return this.cue([fresh(ASK[i.plan])], t); if (k === 'answer') { t.pick = Math.random() * ANSWER.length | 0; return this.cue(ANSWER[t.pick][0], t); } if (k === 'kiss') return this.cue(fresh(i.first ? OPEN.first : OPEN.kiss), t); if (k === 'part') return this.cue(fresh(OPEN[i.how] || OPEN.cold), t); if (OPEN[k]) return this.cue(fresh(OPEN[k]), t);
    if (k === 'chat' || k === 'joke') { const at = this.H.guest ? null : a.slot === 'bed' && m < 330 ? 'wake' : a.slot === 'bed' ? 'night' : this.meal(a) && ['eat', 'stir'].includes(a.at?.s[3]) ? 'meal' : null; if (at && Math.random() < 0.65) return this.cue(fresh(HOUR[at]), t); } const c = this.H.P[i.c] || null; return this.cue(script(LOOKS[k], a.p, b.p, { place: t.a.at?.place, spark: t.spark, c: c || (k === 'gossip' ? null : t.o?.p), story: false, ...(P ? {} : { place: null }) }), t);
  }
  /** Everybody close enough to notice. */
  seen(t) { return this.life.list.filter(q => q !== t.a && q !== t.b && !q.off && !q.at?.sleep && q.pos.distanceTo(t.a.pos) < 7).map(q => q.p.id); }
  /** They have said it. How does it go? Returns the rest of the conversation. */
  ending(t) {
    const i = t.idea, H = this.H; if (!i || !H || !H.s.people[t.a.p.id] || !H.s.people[t.b.p.id]) return null; const a = t.a.p.id, b = t.b.p.id, seen = this.seen(t), o = (t.out = H.go(a, b, i.kind, { ...i, seen })), k = o.kind, c = o.c || i.c, L = [], say = (x, first = 'b', who = c) => { if (x?.length) L.push(...this.cue(x, t, first, who)); }, both = p => L.push({ act: p, sec: p === 'kiss' ? 2.8 : 2.5 });
    if (DEAL[k]) { L.push(...this.chores.ending(t, o)); if (o.then === 'kiss' && !this.life.wet(t.a.pos)) { say(fresh(OPEN.first), 'a'); both('kiss'); say(fresh(END.kiss)); t.kiss = H.go(a, b, 'kiss', { seen, ready: 1 }); } this.news?.(t, o); return L; }
    if (k === 'invite') { say([fresh(REPLY[o.end])]); if (o.end === 'no' || o.end === 'taken') say([fresh(REPLY.ow)], 'a'); this.news?.(t, o); return L; } if (k === 'confess') { say(fresh(END.confess[o.end])); if (o.end === 'yes' || o.end === 'swap') both(Math.random() < 0.6 ? 'kiss' : 'hug'); } else if (k === 'answer') { say(ANSWER[t.pick ?? 0][o.end === 'yes' ? 1 : 2], 'a'); if (o.end === 'yes') both('kiss'); } else if (k === 'kiss') { both('kiss'); say(fresh(END.kiss)); } else if (k === 'part') say(fresh(END.part));
    else if (k === 'sorry') { say(fresh(END.sorry[o.end])); if (o.end === 'good') both('hug'); } else if (k === 'row') { say(fresh(END.row[o.end])); if (o.end === 'good' && Math.random() < 0.5) both('hug'); } else if (k === 'comfort') { const ok = o.tier > 1; say(fresh(END.comfort[ok ? 'good' : 'bad'])); if (ok && Math.random() < 0.7) both('hug'); }
    else if (k === 'gossip') { if (o.sting > 0.2) say(fresh(END.hot)); else if (Math.random() < 0.55) say(fresh(END.cool)); } else if (k === 'flirt') { say(fresh(END.flirt[o.tier])); if (o.then === 'kiss' && !this.life.wet(t.a.pos)) { say(fresh(OPEN.first), 'a'); both('kiss'); say(fresh(END.kiss)); t.kiss = H.go(a, b, 'kiss', { seen, ready: 1 }); } } if (o.caught) say(fresh(OPEN.caught), 'a', o.caught); if (o.slip) say(fresh(OPEN.slip), 'a', o.c);
    this.news?.(t, o); return L;
  }
  /** The conversation is over, and life goes on, sometimes at speed. */
  after(t) {
    const o = t.out, now = this.life.now; for (const r of [t.a, t.b]) { r.hush = now + R(4, 11) * (1.25 - 0.5 * r.p.traits.humour); if (this.H) this.mood(r); } if (!o || !this.H) { for (const r of [t.a, t.b]) if (r.carry) this.chores.carry(r, null); return; } if (DEAL[o.kind]) return this.chores.over(t, o); const k = o.kind, bad = o.end === 'bad'; if (k === 'invite') { if (o.end === 'yes' || o.end === 'pal') { const two = [t.a.p.id, t.b.p.id], O = this.outings; if (!O.start(o.plan, two)) { const n = O.idea(...two); if (n) O.start(n, two); } } return; } if ((k === 'confess' || k === 'answer') && !['yes', 'swap', 'time'].includes(o.end)) this.flee(k === 'answer' ? t.b : t.a, 'cry'); else if (k === 'part') this.flee(t.b, 'cry'); else if (k === 'row' && bad) this.flee(t.a.p.traits.drama > t.b.p.traits.drama + R(-0.25, 0.25) ? t.a : t.b, 'sulk'); else if (o.sting > 0.5) this.flee(t.b, 'sulk'); else if (k === 'snipe' && t.b.p.traits.confidence < 0.4 && Math.random() < 0.6) this.flee(t.b, 'cry');
  }
  /** Off they go, to be cross or sad somewhere else. */
  flee(r, how) { const L = this.life; if (r.off || r.state !== 'stay' || L.wet(r.pos) || r.ride) return; const at = this.spot(r, Object.fromEntries(Object.entries(QUIET).filter(([p]) => p !== r.at?.place)), null, { near: 40, alone: 1 }); if (!at) return; r.brief = R(24, 38); r.hush = L.now + (how === 'cry' ? 14 : 26); L.go(r, { ...at, then: how }); if (r.path) r.hurry = how === 'cry' ? 1.9 : 2.5; r.av.feel_(how === 'cry' ? 'Crying' : 'Angry', 0.95); }
  /** How somebody looks when nobody is talking to them. */
  mood(r) {
    const H = this.H, p = H.s.people[r.p.id]; if (!p || r.dozing) return; const id = r.p.id, love = H.partner(id), close = id_ => { const q = id_ && this.body(id_); return q && !q.off && q.pos.distanceTo(r.pos) < 5; }, foe = H.grudge(id), hurt = p.hurt && H.s.day - p.hurt.day < 2; let e = p.mood > 0.66 ? ['Extremely happy', 0.35] : p.mood > 0.05 ? ['Happy', 0.4] : ['Neutral', 1]; if (hurt && p.mood < 0.1) e = ['Sad', 0.8]; else if (p.mood < -0.4) e = ['Heartbroken', 0.6]; else if (p.mood < -0.15) e = ['Sad', 0.6]; else if (close(foe)) e = ['Annoyed', 0.6]; else if (close(love)) e = ['In love', 0.45]; else if (close(H.crush(id))) e = ['Shy', 0.5]; else if (!H.guest && r.slot === 'bed') e = ['Sleepy', 0.55]; else if (this.H.rel && p.needs.food < 0.2) e = ['Bored', 0.4]; r.mood = e; if (!r.talk && r.state !== 'held') r.av.feel_(...e);
  }

  /* ---------- every frame ---------- */
  step(dt, clock) {
    if (clock !== undefined && !this.H?.guest) this.tide(clock); if (!this.on) return; const L = this.life, H = this.H, now = L.now;
    for (const r of L.list) {
      if (r.off || r.state === 'act' || r.state === 'held') continue; const at = r.at; if (r.dozing) { if (H.guest || !this.abed(r)) this.wake(r); else if ((r.zz = (r.zz ?? R(0, 4)) - dt) < 0) { r.zz = R(3.4, 5.5); if (r.pos.distanceTo(L.near) < 11) L.fx?.emit('sleep', r.av.face(undefined, 0.3), { n: 1, size: 0.15, rise: 0.22, spread: 0.06, life: 2.4 }); } continue; }
      if (at?.for && !r.talk) this.errand(r, at, dt); else if (at?.job && r.state === 'stay' && !r.talk) this.chores.step(r, at, dt); else if (at?.dress && r.state === 'stay' && r.stayed > 1.5) this.dressed(r, at);
      if ((r.tk = (r.tk ?? R(0, 6)) - dt) < 0) { r.tk = R(4, 7); if (!r.talk && r.state === 'stay' && !r.at?.job && (r.sad || 0) < now) this.mood(r); if (!H.guest && !r.talk && r.state === 'stay' && !r.at?.for && !r.at?.dress && !r.at?.job && !r.ride?.busy && r.wait > 6 && (this.abed(r) || (this.outfit(r) === 'bed' && r.slot !== 'bed'))) r.wait = R(0, 5); }
      if (!r.talk && r.state !== 'hop') this.mutter(r, dt);
    }
    if (H.guest) { const q = H.s.day * 4 + H.s.phase; if (this.q_ !== undefined && q > this.q_) H.stuff.tick(); this.q_ = q; } this.outings.step(dt); this.chores.eye(dt); this.chores.dressed(dt); if (this.mutters.length && this.mutters[0].t < now) this.mutters = this.mutters.filter(q => q.t >= now);
  }
  /** On the way to see somebody, or waiting for a word with them. */
  errand(r, at, dt) {
    const L = this.life, q = at.to, d = q.pos.distanceTo(r.pos), lost = q.off || q.at?.sleep || q.state === 'act'; if (r.state === 'walk') { if (lost) this.quit(r); else if ((d < 8 || at.sent) && q.state === 'stay' && !q.talk && !q.at?.dress) q.wait = Math.max(q.wait, 5); return; } if (r.state !== 'stay') return; if (lost) return this.quit(r); r.av.look3 = q.av.face((r.eye ??= q.pos.clone()));
    if (d > 2.6 || q.state === 'walk') { if (q.state !== 'walk' && at.tries < (at.sent ? 7 : 2)) { const n = this.call(r, at.for, at.tries + 1); if (n) { n.sent = at.sent; return void L.go(r, n); } if (!at.sent) return this.quit(r); } } else if (!q.talk && q.state === 'stay' && !q.ride?.busy && !q.at?.for && !q.at?.dress) { r.at = { ...at, for: null, to: null }; return void L.start(r, q, at.for); } r.wait = Math.max(r.wait, 3); if ((at.hold += q.state === 'walk' && d < 45 ? dt * 0.35 : dt) > (at.sent ? 50 : 13)) this.quit(r);
  }
  quit(r) { if (r.carry) this.chores.carry(r, null); if (r.at) r.at = { ...r.at, for: null, to: null }; r.av.look3 = null; r.wait = R(0.5, 2); r.hush = this.life.now + 8; }
  dressed(r, at) { const L = this.life; r.at = { ...at, dress: null }; L.wear(r, at.dress); r.av.boing(1.1); if (r.pos.distanceTo(L.near) < 14) L.fx?.emit('spark', r.av.face(undefined, -0.3), { n: 7, burst: 0.9, rise: 0.5, spread: 0.4, size: 0.12, life: 0.9 }); this.mood(r); if (at.dress !== 'bed') r.av.play(any(['proud', 'joy', 'excited']), 1.8); r.wait = R(2, 4); }
  /** They have got where they were going. */
  settled(r) { const at = r.at, L = this.life; if (!at) return; (r.been ??= {})[at.place] = (r.been[at.place] || 0) + 1; if (at.job) return this.chores.settled(r, at); if (at.sleep) { r.dozing = 1; r.wait = 1e9; r.av.look3 = null; r.av.manual = ASLEEP; r.av.feel_('Neutral', 1); r.av.act = null; r.zz = R(1, 4); const p = this.H?.s.people[r.p.id]; if (p && !this.H.guest) p.needs.rest = Math.max(p.needs.rest, 0.4); } else if (at.then) { const how = at.then; r.at = { ...at, then: null }; r.sad = L.now + 14; r.av.feel_(how === 'cry' ? 'Crying' : 'Angry', 0.95); r.mood = how === 'cry' ? ['Sad', 0.9] : ['Annoyed', 0.9]; if (!r.av.seated) r.av.play(how === 'cry' ? 'cry' : 'sulk', 9); } else if (!at.dress && !r.ride && r.brief === undefined && this.hears(r, 9)) r.wait = Math.min(r.wait, R(4, 12)); }
  wake(r) { r.dozing = 0; r.av.manual = null; r.wait = R(1.5, 5); r.av.feel_('Sleepy', 0.8); r.mut = R(2, 9); }

  /* ---------- thinking aloud ---------- */
  /** Followed for long enough, everybody gives themselves away a little. */
  mutter(r, dt) {
    const L = this.life, H = this.H, watched = r.p.id === L.eye; if (!watched && r.pos.distanceTo(L.near) > 3.4) return; if ((r.mut = (r.mut ?? R(4, 12)) - dt) > 0) return; r.mut = watched ? R(13, 24) : R(24, 50); if (this.mutters.some(q => q.t > L.now)) return; const id = r.p.id, p = H.s.people[id]; if (!p || r.at?.for || r.at?.job) return; const mate = H.partner(id), crush = H.crush(id), foe = H.grudge(id), rival = H.rival(id), green = H.top(id, 'envy', 0.3), m = this.m, P = H.guest ? null : this.plan(r), K = [['mate', mate ? 1 : 0, mate], ['crush', crush ? 0.6 + H.rel(id, crush).spark : 0, crush], ['grudge', foe ? 0.5 + H.rel(id, foe).mad : 0, foe], ['rival', rival ? 0.6 : 0, rival], ['green', green ? 0.9 : 0, green], ['sad', p.mood < -0.15 ? 1.6 : 0], ['tired', !H.guest && m > (P?.bed ?? 9999) - 60 ? 0.9 : 0], ['wake', P && m < P.wake + 45 ? 2 : 0], ['hungry', p.needs.food < 0.25 ? 0.5 : 0], ['explore', !H.guest && r.state === 'walk' && !(r.been?.[r.at?.place]) ? 0.6 : 0], [p.motive, 0.55]], c = weigh(K.filter(x => MUTTER[x[0]]), x => x[1]); if (!c) return;
    const text = fresh(MUTTER[c[0]]).replace(/\{b\}/g, one(H.P[c[2]])), sec = reading(text) + 0.6; this.mutters.push({ id, text, n: ++this.n, t: L.now + sec }); L.said?.(r, text, sec); if (c[0] === p.motive) this.hint(id, 2); if (c[0] === 'crush') this.learn(id, 'crush', c[2]);
  }
  /** The player has noticed something. Enough of it, and they know. */
  hint(id, n = 1) { const H = this.H, p = H.s.people[id]; p.tells = (p.tells || 0) + n; if (p.tells >= 9 && !p.seen) { p.seen = 1; this.news?.(null, { kind: 'motive', a: id }); } }
  learn(id, k, v) { const K = (this.H.s.known ??= {}), me = (K[id] ??= {}); if (me[k] !== v) me[k] = v; }

  /* ---------- the tide of the day ---------- */
  /** The clock has moved. A little is time passing; a lot is somebody pressing a button. */
  tide(clock) { if (!this.H || this.H.guest) return; const by = (clock - this.clock + 1440) % 1440; if (!by) return; if (by > 14 && by < 1436) return void this.leap(clock); if (by >= 1436) return; const p = phaseAt(this.clock), q = phaseAt(clock); this.clock = clock; if (q !== p) { this.H.tick(); this.H.s.phase = q; this.save?.(); } }
  /** Skip ahead. Nobody stops living because nobody is looking: what they would have got up to happens, and is written down. */
  leap(clock) {
    const L = this.life, H = this.H; const out = this.outings.flush(); for (const t of [...L.talks]) L.end(t.a, true); let left = (clock - this.clock + 1440) % 1440, m = this.m; while (left > 0.01) { const p = m < 360 ? 0 : m < 690 ? 1 : m < 930 ? 2 : 3, end = [360, 690, 930, 1440][p], d = Math.min(left, end - m), day = H.s.day; for (let k = Math.max(1, Math.round(d / 130)), i = 0; i < k; i++) { const at = m + d * (i + 0.5) / k; for (const a of H.mix(H.in())) { const r = this.body(a); if (r && this.abed(r, at)) continue; const up = b => { const q = this.body(b); return q && this.abed(q, at) ? 0 : 1; }, j = Math.random() < 0.85 && H.idea(a, up); if (!j) continue; const o = H.go(j.a, j.b, j.kind, { ...j, seen: H.mix(H.near(a)).filter(x => x !== j.b).slice(0, 2) }); if (o.kind === 'invite') { if (o.end === 'yes' || o.end === 'pal') out.push(unseen(H, o.plan, j.a, j.b)); continue; } out.push(o); if (o.then === 'kiss') out.push(H.go(j.a, j.b, 'kiss', { seen: [] })); } } out.push(...H.stuff.skip(id => { const r = this.body(id); return !!r && this.abed(r, m + d / 2); })); out.push(...this.outings.imagine(p, id => { const r = this.body(id); return !!r && !this.abed(r, m + d / 2); }, d)); m += d; left -= d; if (m >= end - 0.01) { H.tick(); if (end === 1440) m = 0; H.s.phase = (p + 1) % 4; } void day; }
    this.clock = clock; H.s.phase = phaseAt(clock); this.arrange(); this.save?.(); this.missed?.(out); return out;
  }
  /** Put everybody where they would be by now, dressed for it. */
  arrange() { const L = this.life; if (!this.on) return; for (const t of [...L.talks]) L.end(t.a, true); for (const r of L.list) { L.unride(r); r.at = null; r.path = null; r.carry = null; if (r.dozing) { r.dozing = 0; r.av.manual = null; } } for (const r of L.list) { if (r.off || r.state === 'act') continue; this.settleIn(r); } }
  settleIn(r) { const L = this.life; if (!this.H?.s.people[r.p.id]) return L.place(r, L.choose(r)); const want = this.outfit(r), P = this.plan(r), m = this.m; for (const [k, t] of [['wash', P.dress], ['breakfast', P.wake + 120], ['lunch', P.lunch + 80], ['dinner', P.dinner + 95]]) if (m > t) P.done[k] = 1; if (r.slot !== want || r.want) L.queue(r, want); const was = r.slot; r.slot = want; let at = null; if (this.abed(r)) at = this.bed(r); else { const meal = this.meal(r); if (meal && !P.done[meal]) { at = this.spot(r, FOOD[meal], BITE); if (at) { P.done[meal] = 1; r.brief = R(8, 26); } } at ||= this.wander(r, L.haunts); } r.slot = was; L.place(r, at || L.choose(r)); if (!r.dozing && r.wait > 6) r.wait = R(3, 24); }
  /** Late enough, with nearly everybody in bed: nothing much is going to happen before breakfast. */
  get quiet() { if (!this.on || this.H.guest || (this.m < 1050 && this.m > 60)) return false; const L = this.life.list.filter(r => !r.off); return L.length > 0 && L.filter(r => r.dozing).length >= L.length * 0.75; }
  /** Is the whole villa asleep? */
  get still() { return this.on && !this.H.guest && this.life.list.length > 0 && this.life.list.every(r => r.off || r.dozing); }
}
export { MOODS, LOOKS, BIG, STAND };
