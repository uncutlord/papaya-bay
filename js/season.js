// The show's brain: who feels what about whom, what they get up to, what leaks out, and what the director does about it.
// Plain data and arithmetic only. The state is one JSON object, so a season can be saved, resumed and tested without a screen.
import * as T from './text.js';
import { chemistry } from './chemistry.js';

export const PHASES = ['Morning', 'Afternoon', 'Evening', 'Night'], MOODS = ['morning', 'afternoon', 'evening', 'night'], MOMENTS = [2, 2, 1, 1];
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }, round = x => Math.round(x * 1000) / 1000;
export const STYLE = { w: 'warm', f: 'funny', b: 'bold', h: 'honest', s: 'sly' };
/** What each kind of moment does when it goes well, what it takes, and which needs it feeds. */
export const ACTS = {
  chat: { like: 0.1, know: 0.15, trust: 0.03, ease: 0.07, skill: ['humour', 'kindness'], need: { social: 0.32 } }, deep: { like: 0.06, trust: 0.12, know: 0.2, spark: 0.03, ease: 0.07, bond: 0.05, respect: 0.05, loyal: 0.04, doubt: -0.05, skill: ['honesty', 'kindness'], need: { social: 0.36 } }, joke: { like: 0.11, spark: 0.02, know: 0.04, ease: 0.09, rival: -0.02, skill: ['humour', 'confidence'], need: { fun: 0.34, social: 0.12 } }, flirt: { spark: 0.16, like: 0.03, know: 0.05, bond: 0.03, ease: 0.02, skill: ['charm', 'confidence'], need: { romance: 0.36 } },
  comfort: { like: 0.14, trust: 0.11, know: 0.05, bond: 0.1, loyal: 0.12, respect: 0.05, ease: 0.08, doubt: -0.06, rival: -0.08, skill: ['kindness', 'kindness'], need: { social: 0.2 } }, dance: { spark: 0.09, like: 0.07, ease: 0.06, bond: 0.03, skill: ['confidence', 'charm'], need: { fun: 0.36, romance: 0.14 } }, gossip: { like: 0.06, trust: -0.02, know: 0.03, ease: 0.05, respect: -0.03, skill: ['drama', 'charm'], need: { fun: 0.2, social: 0.16 } }, date: { spark: 0.17, like: 0.09, trust: 0.07, know: 0.12, ease: 0.1, bond: 0.12, loyal: 0.05, skill: ['charm', 'kindness'], need: { romance: 0.6, fun: 0.3 } },
};
/** Everything one person can feel about another. Each is a number of its own and moves by itself: you can love somebody you do not trust, and miss somebody you cannot stand. [key, name, what a lot of it means, what none of it means] */
export const FEELS = [['spark', 'Attraction', 'Smitten', 'Not that way'], ['like', 'Friendship', 'Best friends', 'Not a fan'], ['bond', 'Attachment', 'Would be lost without them', 'Could take them or leave them'], ['ease', 'Comfort', 'Completely themselves', 'Still on best behaviour'], ['trust', 'Trust', 'Would tell them anything', 'Counts the spoons'], ['loyal', 'Loyalty', 'Would take their side', 'Every one for themselves'], ['respect', 'Respect', 'Looks up to them', 'Rolls their eyes'], ['envy', 'Jealousy', 'Green all over', 'Not jealous'], ['doubt', 'Suspicion', 'Checks everything they say', 'Suspects nothing'], ['rival', 'Rivalry', 'Has to win', 'No contest'], ['mad', 'Resentment', 'Has not forgiven them', 'Nothing to forgive']];
/** Which memories warm somebody up, and which ones ache. */
const FOND = { chat: 0.12, joke: 0.14, deep: 0.2, comfort: 0.34, flirt: 0.12, dance: 0.14, kiss: 0.36, pair: 0.36, sorry: 0.22, date: 0.3, letter: 0.24, gift: 0.2, swap: 0.12, found: 0.34 }, SORE = { row: 0.34, part: 0.6, leak: 0.3, no: 0.36, vote: 0.4, lie: 0.5, irk: 0.14, snipe: 0.12, nasty: 0.22, back: 0.3, film: 0.4, claim: 0 };
const DEEP = ['loyal', 'respect', 'doubt', 'ease', 'bond', 'rival'], GOOD = new Set(['like', 'trust', 'ease', 'bond', 'loyal', 'respect']);
/** How much people enjoy each tone, from who they are. */
const TASTE = { w: t => 0.34 + 0.6 * t.kindness - 0.18 * t.drama, f: t => 0.24 + 0.72 * t.humour, b: t => 0.2 + 0.42 * t.confidence + 0.3 * t.charm, h: t => 0.24 + 0.68 * t.honesty, s: t => 0.12 + 0.74 * t.drama - 0.2 * t.kindness };
/** Which evenings hold what. The director may swap any "twist" for whatever the villa needs most. */
const PLANS = {
  10: { '1.0': 'arrivals', '1.2': 'first', '2.1': 'challenge', '2.2': 'date', '3.0': 'arrive', '3.2': 'newdates', '4.1': 'challenge', '4.2': 'lanterns', '5.0': 'split', '5.2': 'twist', '6.0': 'bottle', '6.2': 'reunion', '7.1': 'challenge', '7.2': 'secrets', '8.0': 'twist', '8.2': 'vote', '9.1': 'challenge', '9.2': 'lanterns', '10.0': 'letters', '10.2': 'finale' },
  5: { '1.0': 'arrivals', '1.2': 'first', '2.0': 'arrive', '2.1': 'challenge', '2.2': 'date', '3.0': 'split', '3.1': 'bottle', '3.2': 'reunion', '4.0': 'secrets', '4.1': 'challenge', '4.2': 'vote', '5.0': 'letters', '5.2': 'finale' },
};

/** The end of "Nobody knows that Ana..." however it was typed: no leading she, he or they, no full stop. */
export const hush = t => (t || '').replace(/[{}]/g, '').trim().replace(/^(she|he|they|i)\s+/i, '').replace(/[.!\s]+$/, '');

export class Season {
  constructor(state, cast) { this.s = state; this.P = Object.fromEntries(cast.map(p => [p.id, p])); }
  /** starters live in the villa from day one; late ones wait on the boat. you: somebody the player is deciding for just now. Nobody, to begin with: there is no main character. */
  static start({ cast, starters, late = [], you = null, days = 10, seed = 1 }) {
    const s = { v: 1, seed, rng: seed >>> 0 || 1, days, day: 1, phase: 0, step: 'open', left: 0, you, over: false, people: {}, rel: {}, pairs: [], secrets: [], log: [], due: [], used: [], heat: 0.25, calm: 0, beats: [], split: false, safe: null, out: [], ep: [] }, S = new Season(s, cast);
    for (const id of starters) S.join(id); s.late = late.slice(); S.seedSecrets(); return S;
  }
  r() { let t = (this.s.rng = (this.s.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  pick(a) { return a[this.r() * a.length | 0]; }
  mix(a) { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = this.r() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; }
  /** Weighted choice. f gives a weight; nothing positive means null. */
  weigh(a, f) { const w = a.map(x => Math.max(0, f(x))), t = w.reduce((p, q) => p + q, 0); if (!(t > 0)) return null; let k = this.r() * t; for (let i = 0; i < a.length; i++) if ((k -= w[i]) <= 0) return a[i]; return a[a.length - 1]; }
  /** A line nobody has said yet this season, if there is one. */
  /** Has everything in this list been said already? */
  stale(list) { return list.every(x => this.s.used.includes(hash(Array.isArray(x) ? x[0] + x[1] : x) % 1e6)); }
  line(list) { const key = x => hash(Array.isArray(x) ? x[0] + x[1] : x) % 1e6, u = this.s.used, free = list.filter(x => !u.includes(key(x))), x = this.pick(free.length ? free : list); u.push(key(x)); if (u.length > 520) u.splice(0, 120); return x; }
  name(id) { return this.P[id]?.name.split(' ')[0] || 'somebody'; }
  fill(t, o = {}) { return t.replace(/\{([abcp])\}/g, (_, k) => (o[k] ? this.name(o[k]) : 'somebody')).replace('{place}', o.place || 'the pool'); }
  t(id, k) { return this.P[id].traits[k]; }

  /* ---------- people ---------- */
  join(id, o = {}) { const s = this.s; s.people[id] = { in: true, camp: 'v', mood: 0.35, fame: 46 + 8 * this.t(id, 'charm') + 6 * this.r(), needs: { social: 0.6, romance: 0.4, rest: 0.8, fun: 0.6 }, day: s.day, kisses: 0, rows: 0, spot: 'pool', ...o }; for (const b of this.in()) if (b !== id) { this.rel(id, b); this.rel(b, id); } this.baggage(id); }
  /** What the player wrote about somebody comes in with their suitcase: the secret they are hiding and the person they already like. */
  baggage(id) {
    const s = this.s, P = this.P[id], seen = (s.bags ??= []), x = hush(P.secret); if (x && !seen.includes(id)) { seen.push(id); this.secret(P.heavy ? 'game' : 'past', id, null, [id], '{a} ' + x); }
    for (const a of this.in()) { const c = this.P[a].crush; if (!c || a === c || (a !== id && c !== id) || seen.includes(a + '>' + c) || !s.people[c]?.in) continue; seen.push(a + '>' + c); const r = this.rel(a, c); r.spark = Math.max(r.spark, 0.44); r.like = Math.max(r.like, 0.28); r.know = Math.max(r.know, 0.1); this.secret('crush', a, c, [a]); }
  }
  in() { return Object.keys(this.s.people).filter(id => this.s.people[id].in && this.P[id]); }
  /** Everybody a person can reach right now. */
  near(id) { const c = this.s.people[id]?.camp; return this.in().filter(b => b !== id && this.s.people[b].camp === c); }
  npcs() { return this.in().filter(id => id !== this.s.you); }
  get you() { const y = this.s.you; return y && this.s.people[y]?.in ? y : null; }
  third(a, b, f = () => 1) { return this.weigh(this.near(a).filter(c => c !== b), c => f(c)) || this.in().find(c => c !== a && c !== b) || null; }

  /* ---------- feelings ---------- */
  chem(a, b) { return (this._ch ??= {})[a < b ? a + b : b + a] ??= chemistry(this.P[a], this.P[b]); }
  /** The most a could ever fancy b. Nought if b is not who a falls for. Luck is new every season. */
  pull(a, b) { const A = this.P[a], B = this.P[b]; if (!A || !B) return 0; if (A.crush === b) return 0.96; if (!A.into.includes(B.who)) return 0; const luck = (hash(this.s.seed + a + '>' + b) % 1000) / 1000, both = B.into.includes(A.who) ? 1 : 0.8, T = A.type || [], want = T.length ? 0.4 * luck + 0.36 * T.reduce((t, k) => t + (B.traits[k] ?? 0.5), 0) / T.length : 0.52 * luck + 0.16 * B.traits.charm; return clamp((0.3 + want + 0.1 * A.likes.filter(x => B.likes.includes(x)).length) * both); }
  rel(a, b) { const k = a + '>' + b, r = (this.s.rel[k] ??= { like: round(0.12 * (this.chem(a, b).warm + 0.4)), spark: round(this.pull(a, b) * 0.3), trust: round(0.42 + 0.12 * this.t(a, 'kindness')), know: 0, mad: 0, envy: 0 }); return r.ease === undefined ? this.deepen(a, b, r) : r; }
  /** The quieter feelings, worked out from the louder ones the first time they are asked for. Saves from before they existed are filled in the same way. */
  deepen(a, b, r) { const mate = this.partner(a) === b, L = Math.max(0, r.like); return Object.assign(r, { loyal: round(clamp(0.06 + 0.12 * this.t(a, 'loyalty') + 0.35 * L * r.know + (mate ? 0.25 : 0))), respect: round(clamp(0.38 + 0.12 * this.t(b, 'honesty') + 0.12 * this.t(b, 'kindness') - 0.06 * this.t(b, 'drama') + 0.15 * r.like - 0.2 * r.mad)), doubt: round(clamp(0.03 + 0.12 * this.t(a, 'jealousy') * (1 - this.t(b, 'honesty')) + Math.max(0, 0.45 - r.trust) * 0.7)), ease: round(clamp(0.04 + 0.05 * Math.max(0, this.chem(a, b).warm) + 0.5 * r.know + 0.15 * L)), bond: round(clamp((mate ? 0.3 : 0) + 0.35 * r.know * Math.max(r.spark, L))), rival: round(clamp(0.35 * r.mad + 0.35 * r.envy)) }); }
  /** What a's memories of b are worth: good ones make the next good thing count for more, bad ones make it count for less. -1 to 1. */
  mem(a, b) { const n = this.s.log.length, k = a + '>' + b, c = (this._mem ??= {})[k]; if (c && c.n === n) return c.v; let v = 0; for (let i = n - 1, seen = 0; i >= 0 && seen < 14; i--) { const l = this.s.log[i]; if (!((l.a === a && l.b === b) || (l.a === b && l.b === a))) continue; seen++; v += (FOND[l.t] ? (l.k === 0 ? -0.5 : FOND[l.t] * (l.k ?? 2) / 2) : SORE[l.t] ? -SORE[l.t] * (l.end === 'good' ? 0.2 : 1) : 0) * 0.62 ** Math.max(0, this.s.day - l.d); } v = clamp(v * 0.5, -1, 1); this._mem[k] = { n, v }; return v; }
  /** Change how a feels about b. Returns what actually moved, for showing on screen. */
  shift(a, b, d) {
    const r = this.rel(a, b), out = {}, P = this.pull(a, b); for (const k in d) { let v = d[k]; if (!v) continue; const old = r[k], lo = k === 'like' ? -1 : 0; if (k === 'spark') { if (!P) continue; if (v > 0) v *= Math.max(0, 1 - old / (P + 0.12)) * 1.35; } if (k === 'like' && v > 0) v *= 1 - 0.45 * Math.max(0, old); if (k === 'mad' && v > 0) v *= 0.6 + 0.7 * this.t(a, 'drama'); if (k === 'envy' && v > 0) v *= 0.35 + this.t(a, 'jealousy'); if (k === 'rival' && v > 0) v *= 0.5 + 0.8 * this.t(a, 'drama'); if (k === 'doubt' && v > 0) v *= 0.6 + 0.6 * this.t(a, 'jealousy'); if (k === 'bond' && v > 0) v *= 0.7 + 0.6 * this.t(a, 'loyalty'); if (v > 0 && GOOD.has(k)) v *= 1 + 0.25 * this.mem(a, b); r[k] = round(clamp((old ?? 0) + v, lo, 1)); if (Math.abs(r[k] - (old ?? 0)) > 0.004) out[k] = round(r[k] - (old ?? 0)); }
    return out;
  }
  feel(id, d) { const p = this.s.people[id]; if (p) p.mood = round(clamp(p.mood + d, -1, 1)); }
  fame(id, d) { const p = this.s.people[id]; if (p) p.fame = Math.round(clamp(p.fame + d, 1, 99) * 10) / 10; }
  feed(id, needs) { const n = this.s.people[id]?.needs; if (n) for (const k in needs) n[k] = round(clamp(n[k] + needs[k])); }
  partner(id) { const p = this.pairOf(id); return p ? (p.a === id ? p.b : p.a) : null; }
  pairOf(id) { return this.s.pairs.find(p => p.a === id || p.b === id) || null; }
  /** How much a wants b beside them when it counts. */
  want(a, b) { const r = this.rel(a, b), p = this.partner(a) === b, away = this.s.split && this.s.people[a].camp !== this.s.people[b].camp; return r.spark * 1.15 + r.like * 0.4 + (r.trust - 0.5) * 0.35 + r.bond * 0.2 - r.doubt * 0.15 - r.mad * 0.6 + (p ? (0.1 + this.t(a, 'loyalty') * 0.42) * (away ? 0.7 : 1) : 0) + (1 - this.t(a, 'honesty')) * 0.004 * (this.s.people[b].fame - 50); }
  /** Best match among some people, for whoever has to choose. */
  best(a, list, noise = 0.12) { let top = null, bs = -9; for (const b of list) { const v = this.want(a, b) + (this.r() - 0.5) * noise * 2; if (v > bs) { bs = v; top = b; } } return top; }
  /** Would b let a light their lantern? others: who is still free. */
  accepts(b, a, others = []) { const w = this.want(b, a), alt = Math.max(-1, ...others.filter(x => x !== a && x !== b).map(x => this.want(b, x) * (this.want(x, b) > 0.35 ? 0.92 : 0.6))); return this.r() < 1 / (1 + Math.exp(-7 * (w - alt * 0.85 + 0.2 + (others.length < 5 ? 0.18 : 0)))); }
  couple(a, b, how = 'lantern') { for (const x of [a, b]) { const p = this.pairOf(x); if (p && !(p.a === a && p.b === b || p.a === b && p.b === a)) this.split(p, a, how); } if (this.partner(a) !== b) { this.s.pairs.push({ a, b, since: this.s.day, how, kiss: 0 }); this.note('pair', { a, b }, 0.5); } this.shift(a, b, { trust: 0.05, like: 0.04, bond: 0.12, loyal: 0.12 }); this.shift(b, a, { trust: 0.05, like: 0.04, bond: 0.12, loyal: 0.12 }); }
  /** A pair ends. by: who walked away. */
  split(p, by, how = 'end') { this.s.pairs = this.s.pairs.filter(q => q !== p); const o = p.a === by ? p.b : p.a, w = 0.25 + this.rel(o, by).spark; this.shift(o, by, { trust: -0.3 * w, like: -0.22 * w, mad: 0.4 * w, loyal: -0.4 * w, doubt: 0.2 * w, ease: -0.3 * w, respect: -0.2 * w }); this.shift(by, o, { loyal: -0.2, ease: -0.2 }); this.feel(o, -0.5 * w); this.note('part', { a: by, b: o }, 0.55 + 0.3 * w); (this.s.ep.includes('part')) || this.s.ep.push('part'); this.s.people[o].hurt = { by, day: this.s.day }; if (how !== 'gone') this.fame(by, -3); }

  /* ---------- memory ---------- */
  note(t, o = {}, w = 0.2, x) { this.s.log.push({ d: this.s.day, p: this.s.phase, t, ...o, w: round(w), ...(x ? { x } : {}) }); if (this.s.log.length > 360 + 14 * this.in().length) this.s.log.splice(0, 60); if (w > 0.45) this.s.heat = round(clamp(this.s.heat + (w - 0.3) * 0.2)); return o; }
  /** A first line, heard by everybody at once. Returns who liked it most. */
  impress(id, style) { let top = null, ts = -9; for (const b of this.near(id)) { const v = TASTE[style](this.P[b].traits) - 0.45 + 0.15 * this.r(); this.shift(b, id, { like: 0.3 * v, spark: 0.12 * Math.max(0, v), know: 0.05 }); if (v > ts) { ts = v; top = b; } } return top; }
  /** What a remembers about b, newest first. */
  history(a, b) { return this.s.log.filter(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)).slice(-9).reverse(); }

  /* ---------- how a moment goes ---------- */
  score(a, b, kind, style) {
    const A = this.P[a].traits, r = this.rel(b, a), k = ACTS[kind] || ACTS.chat, B = this.s.people[b], me = this.s.people[a], love = kind === 'flirt' || kind === 'date' || kind === 'dance'; let x = 0.47 + 0.34 * ((A[k.skill[0]] + A[k.skill[1]]) / 2 - 0.5) + 0.22 * r.like + 0.1 * B.mood + 0.2 * (r.trust - 0.45) - 0.55 * r.mad - (me.needs.rest < 0.2 ? 0.08 : 0);
    if (style) x += 0.44 * (TASTE[style](this.P[b].traits) - 0.52); if (love) { x += 0.5 * (r.spark - 0.24) - (this.pull(b, a) ? 0 : 0.34); const p = this.partner(b); if (p && p !== a) x -= (0.1 + 0.26 * this.t(b, 'loyalty')) * (this.s.split ? 0.6 : 1); else if (p === a) x += 0.12; } return x;
  }
  tier(x) { x += (this.r() - 0.5) * 0.36; return x > 0.72 ? 3 : x > 0.45 ? 2 : x > 0.27 ? 1 : 0; }
  /** a does something with b. Decides how it goes unless told, moves both sides, and lets the news travel. */
  act(a, b, kind, { style, tier, c, seen = null, quiet } = {}) {
    const k = ACTS[kind] || ACTS.chat; tier ??= this.tier(this.score(a, b, kind, style)); const f = [-0.75, 0.22, 0.85, 1.35][tier], d = {}, e = {}; for (const q of ['like', 'spark', 'trust', 'know', ...DEEP]) if (k[q]) { d[q] = q === 'know' ? k[q] * (tier ? 1 : 0.4) : k[q] * f; e[q] = d[q] * (q === 'spark' ? 0.6 : 0.7); }
    if (kind === 'flirt' && tier === 0) e.spark = -0.05; if (tier >= 2) d.mad = -0.1; const to = this.shift(b, a, d), from = this.shift(a, b, e); this.feed(a, k.need); this.feed(b, k.need); this.feel(b, [-0.12, 0, 0.09, 0.2][tier] + (kind === 'comfort' && tier > 1 ? 0.3 : 0)); this.feel(a, [-0.14, -0.02, 0.06, 0.14][tier]); if (tier === 3) this.fame(a, kind === 'comfort' ? 2.2 : 0.9); const w = (kind === 'flirt' ? 0.34 : kind === 'gossip' ? 0.36 : 0.16) + (tier === 3 ? 0.14 : tier === 0 ? 0.12 : 0); if (!quiet) this.note(kind, { a, b, ...(c ? { c } : {}), k: tier }, w); if (kind === 'flirt' && tier > 1 || kind === 'dance' && tier > 1) this.ripple(a, b, kind, tier, seen); return { a, b, c, kind, tier, to, from, w };
  }
  /** They kiss. The caller has made sure both of them want to. */
  kiss(a, b, seen = null) { this.shift(a, b, { spark: 0.2, trust: 0.05, like: 0.05, bond: 0.12, ease: 0.06 }); this.shift(b, a, { spark: 0.2, trust: 0.05, like: 0.05, bond: 0.12, ease: 0.06 }); this.feel(a, 0.3); this.feel(b, 0.3); for (const x of [a, b]) { this.s.people[x].kisses++; this.fame(x, 1.5); this.feed(x, { romance: 0.6 }); } const p = this.pairOf(a); if (p && this.partner(a) === b) p.kiss++; this.note('kiss', { a, b }, 0.72); if (!this.s.ep.includes('kiss')) this.s.ep.push('kiss'); this.ripple(a, b, 'kiss', 3, seen); return { a, b, kind: 'kiss', tier: 3, w: 0.75 }; }
  /** Who minds, who saw, and what they will do about it. */
  ripple(a, b, kind, tier, seen) {
    const base = { flirt: 0.2 + 0.08 * (tier - 2), dance: 0.14, kiss: 0.62 }[kind] || 0.1, spot = this.s.people[a].spot; seen ??= this.near(a).filter(x => x !== b && (this.s.people[x].spot === spot ? this.r() < 0.6 : this.r() < (kind === 'kiss' ? 0.1 : 0.05))); let bad = false;
    for (const x of this.in()) {
      if (x === a || x === b) continue; const p = this.partner(x), mine = p === a ? a : p === b ? b : null, rival = mine ? (mine === a ? b : a) : null; if (mine) bad = true; if (!seen.includes(x)) continue;
      if (mine) { const h = base * (0.45 + this.t(x, 'jealousy')); this.shift(x, rival, { envy: h * 1.3, like: -h * 0.4, mad: h * 0.4, rival: h * 1.1, respect: -h * 0.4 }); this.shift(x, mine, { trust: -h * 0.7, mad: h * 0.9, doubt: h * 0.9, loyal: -h * 0.3 }); this.feel(x, -h * 0.8); this.fame(mine, kind === 'kiss' ? -7 : -1.6 * (0.5 + this.t(x, 'kindness'))); if (h > 0.13) this.owe({ t: 'row', a: x, b: mine, c: rival, why: kind === 'kiss' ? 'cheat' : 'jealous', w: h * 1.6 }); }
      else for (const [y, z] of [[a, b], [b, a]]) if (this.rel(x, y).spark > 0.42) { const h = base * 0.6 * (0.4 + this.t(x, 'jealousy')); this.shift(x, z, { envy: h * 1.4, like: -h * 0.3, mad: h * 0.3, rival: h * 1.3 }); this.feel(x, -h * 0.5); if (h > 0.16 && this.rel(x, z).like > 0.15) this.owe({ t: 'row', a: x, b: z, c: y, why: 'steal', w: h * 1.3 }); }
    }
    if (bad && (kind === 'kiss' || this.r() < 0.5)) this.secret(kind === 'kiss' ? 'kiss' : 'crush', a, b, [a, b, ...seen]);
  }
  owe(d) { const q = this.s.due; if (q.some(x => x.t === d.t && (x.a === d.a && x.b === d.b || x.a === d.b && x.b === d.a))) return; q.push({ ...d, w: round(d.w), d: this.s.day }); q.sort((x, y) => y.w - x.w); if (q.length > 8) q.length = 8; }

  /* ---------- rows ---------- */
  /** say: sorry, truth, deny, blame or walk. guilty: whether it was true. Returns good, meh or bad. */
  row(a, b, why, say, c) {
    const A = this.P[a].traits, B = this.P[b].traits, r = this.rel(a, b), guilt = !['jealous', 'clash'].includes(why); let x = { sorry: 0.62 + 0.2 * A.kindness, truth: 0.42 + 0.4 * A.honesty, deny: guilt ? 0.12 + 0.3 * B.charm * (1 - B.honesty) : 0.5, blame: 0.12 + 0.12 * B.confidence, walk: 0.26 }[say] ?? 0.3; x += 0.2 * r.like + 0.12 * (r.trust - 0.4) - 0.22 * A.drama + (this.r() - 0.5) * 0.4; const end = x > 0.55 ? 'good' : x > 0.3 ? 'meh' : 'bad', g = end === 'good' ? 1 : end === 'meh' ? 0 : -1;
    this.shift(a, b, { mad: [0.2, -0.12, -0.6][g + 1], trust: [-0.16, -0.03, 0.12][g + 1], like: [-0.18, -0.03, 0.08][g + 1], respect: [-0.12, -0.02, 0.06][g + 1], ease: [-0.14, -0.04, 0.03][g + 1], rival: [0.1, 0, -0.12][g + 1], doubt: say === 'truth' ? -0.08 : say === 'deny' && guilt ? 0.1 : [0.08, 0, -0.06][g + 1] }); this.shift(b, a, { mad: [0.3, 0.08, -0.2][g + 1], like: [-0.14, -0.03, 0.05][g + 1], ease: [-0.12, -0.05, 0.02][g + 1], rival: [0.12, 0.02, -0.08][g + 1], respect: [-0.06, 0, 0.04][g + 1] }); this.feel(a, g * 0.25 - 0.05); this.feel(b, g * 0.2 - 0.1); for (const p of [a, b]) this.s.people[p].rows++; this.fame(b, say === 'blame' ? -3 : say === 'sorry' || say === 'truth' ? 1.5 : -0.5); this.fame(a, 0.6); this.note('row', { a, b, ...(c ? { c } : {}), why, end }, 0.74 - g * 0.1); this.s.due = this.s.due.filter(d => !(d.t === 'row' && (d.a === a && d.b === b || d.a === b && d.b === a))); if (!this.s.ep.includes('row')) this.s.ep.push('row');
    if (say === 'deny' && guilt && end === 'good') this.s.people[b].lies = (this.s.people[b].lies || 0) + 1; if (end === 'bad' && this.partner(a) === b && this.rel(a, b).trust < 0.32 && this.r() < 0.7) this.owe({ t: 'part', a, b, c, w: 0.8 }); return end;
  }

  /* ---------- secrets ---------- */
  /** Anybody whose secret was left blank may turn out to have one. Up to five in all, so there is something to find. */
  seedSecrets() { const all = this.mix(this.in()), bare = all.filter(id => !hush(this.P[id].secret)), old = this.mix(T.SECRET.past); bare.slice(0, Math.min(old.length, Math.max(0, Math.max(5, Math.round(all.length * 0.4)) - all.length + bare.length))).forEach((id, i) => this.secret('past', id, null, [id], old[i])); if (all.some(id => this.P[id].heavy && hush(this.P[id].secret))) return; const game = this.weigh(bare, id => (1 - this.t(id, 'honesty')) ** 2); if (game) this.secret('game', game, this.third(game), [game], T.SECRET.game[this.r() < 0.5 ? 0 : 1]); }
  secret(kind, by, about, knows, x) { const old = this.s.secrets.find(q => q.kind === kind && q.by === by && q.about === about && !q.told); if (old) { for (const k of knows) if (!old.knows.includes(k)) old.knows.push(k); return old; } const q = { id: 's' + (this.s.n = (this.s.n || 0) + 1), kind, by, about, x: x || this.line(T.SECRET[kind]), knows: [...new Set(knows)], told: false, d: this.s.day }; this.s.secrets.push(q); return q; }
  tell(q) { return this.fill(q.x, { a: q.by, c: q.about }); }
  /** Secrets a could pass to b: known, not public, and not b's own. */
  dirt(a, b) { return this.s.secrets.filter(q => !q.told && q.knows.includes(a) && q.by !== a && q.by !== b && !q.knows.includes(b) && this.P[q.by]); }
  own(a) { return this.s.secrets.filter(q => !q.told && q.by === a); }
  /** Who a secret would hurt, and how badly. */
  sting(q, id) { if (!this.s.people[id]?.in || id === q.by) return 0; if (q.kind === 'kiss') return this.partner(id) === q.by || this.partner(id) === q.about && id !== q.about ? 0.95 : this.rel(id, q.by).spark > 0.45 ? 0.45 : 0; if (q.kind === 'crush') return this.partner(id) === q.by ? 0.55 : 0; if (q.kind === 'bad' || q.kind === 'vote') return q.about === id ? 0.6 : 0; if (q.kind === 'game' || q.kind === 'mission') return this.partner(id) === q.by ? 0.5 : 0.08; if (q.kind === 'ex') return this.partner(id) === q.by || this.partner(id) === q.about ? 0.6 : 0; return 0; }
  /** Somebody finds out. from: who told them, if anyone. */
  learn(id, q, from = null) {
    if (q.knows.includes(id)) return 0; q.knows.push(id); const h = this.sting(q, id); if (h > 0.2) { const bad = q.kind === 'kiss' && this.partner(id) === q.about ? q.about : q.by, rival = bad === q.by ? q.about : q.by; this.shift(id, bad, { trust: -h * 0.6, mad: h * 0.8, like: -h * 0.3, doubt: h * 0.7, loyal: -h * 0.4, respect: -h * 0.4 }); if (rival && rival !== id) this.shift(id, rival, { envy: h, like: -h * 0.3, rival: h * 0.7 }); this.feel(id, -h * 0.7); this.owe({ t: 'row', a: id, b: bad, c: rival !== id ? rival : null, why: { kiss: 'cheat', vote: 'vote', bad: 'bad', game: 'game', mission: 'game', ex: 'ex' }[q.kind] || 'jealous', w: 0.4 + h * 0.6 }); } else if (q.kind === 'past') this.shift(id, q.by, { know: 0.12, like: 0.02 });
    if (from && from !== q.by && this.r() < 0.35 && this.s.people[q.by]?.in) this.owe({ t: 'row', a: q.by, b: from, c: id, why: 'leak', w: 0.45 }); return h;
  }
  /** The whole villa hears it at once. */
  expose(q) { q.told = true; let worst = 0; for (const id of this.in()) if (id !== q.by) worst = Math.max(worst, this.learn(id, q)); this.fame(q.by, q.kind === 'past' ? 1.5 : -4); this.feel(q.by, -0.25); this.note('leak', { a: q.by, ...(q.about ? { c: q.about } : {}) }, 0.66, q.x); return worst; }

  /* ---------- life without the player ---------- */
  /** Everybody else gets on with it. Returns what happened, juiciest first. */
  live() {
    const out = [], s = this.s, SP = s.split ? { v: ['pool', 'kitchen', 'lounge', 'bar', 'gym', 'fire', 'dining', 'games', 'snug', 'roof', 'shack', 'volley'], c: ['bonfire', 'hammocks', 'beach', 'sandcastle', 'marina', 'dock'] } : { v: [['kitchen', 'pool', 'gym', 'beach', 'dining', 'bath', 'garden', 'balcony', 'shack', 'blue'], ['pool', 'sunbeds', 'beach', 'bar', 'tub', 'volley', 'bouncy', 'slide', 'rafts', 'skis', 'cruiser', 'cart', 'shack', 'eastsun', 'sandcastle', 'hammocks', 'frame', 'paddle'], ['fire', 'bar', 'lounge', 'dock', 'balcony', 'roof', 'grill', 'dining', 'bonfire', 'games', 'marina', 'snug'], ['fire', 'tub', 'lounge', 'dock', 'bonfire', 'roof', 'snug', 'hideaway', 'games', 'marina']][s.phase] }; for (const id of this.in()) { const p = this.partner(id), q = p && s.people[p].camp === s.people[id].camp && this.r() < 0.35 ? s.people[p].spot : null; s.people[id].spot = q || this.pick(SP[s.people[id].camp] || SP.v); }
    for (const a of this.mix(this.npcs())) {
      const A = this.P[a].traits, me = s.people[a], pool = this.near(a).filter(b => b !== s.you); if (!pool.length) continue; if (me.needs.rest < 0.14 && this.r() < 0.6) { me.needs.rest = round(clamp(me.needs.rest + 0.4)); continue; } const b = this.weigh(pool, x => { const r = this.rel(a, x); return 0.22 + Math.max(0, r.like) * 0.5 + r.spark * 1.1 + r.bond * 0.4 + r.ease * 0.2 + (this.partner(a) === x ? 0.35 + 0.8 * A.loyalty : 0) + r.mad * A.drama * 0.7 + (s.people[x].spot === me.spot ? 0.5 : 0) + (s.people[x].mood < -0.3 ? 0.4 * A.kindness : 0); }); if (!b) continue;
      const r = this.rel(a, b), taken = this.partner(a), ours = taken === b, dirt = this.dirt(a, b), K = [['row', r.mad > 0.42 ? 0.3 + A.drama * 0.8 : r.rival > 0.6 ? 0.4 * A.drama : 0], ['comfort', s.people[b].mood < -0.3 && r.like > -0.1 ? 1.2 * A.kindness : 0], ['flirt', this.pull(a, b) ? (0.2 + 1.3 * r.spark + 0.3 * A.charm + 0.5 * (1 - me.needs.romance)) * (taken && !ours ? 0.95 - 0.9 * A.loyalty * (s.split ? 0.6 : 1) : 1.1) : 0], ['gossip', dirt.length ? (0.15 + A.drama * 0.9) * (1 - 0.6 * Math.min(...dirt.map(q => this.rel(a, q.by).loyal))) : 0], ['deep', 0.12 + 0.4 * A.honesty + 0.3 * r.know], ['joke', 0.15 + 0.6 * A.humour], ['dance', s.phase > 1 ? 0.2 + 0.3 * A.confidence : 0.05], ['chat', 0.55]], kind = this.weigh(K, x => x[1])[0]; let i;
      if (kind === 'row') { const c = Object.keys(s.people).find(x => x !== a && x !== b && this.rel(a, x).envy > 0.35 && s.people[x].in) || null, say = this.excuse(b); i = { a, b, c, kind: 'row', why: c && this.partner(a) === b ? 'jealous' : 'clash', say, w: 0.72 }; i.end = this.row(a, b, i.why, say, c); i.tier = i.end === 'good' ? 1 : 3; }
      else if (kind === 'gossip') { const q = this.weigh(dirt, x => 0.2 + this.sting(x, b) + (x.kind === 'past' ? 0.3 : 0.6)); i = this.act(a, b, 'gossip', { c: q.by }); if (i.tier > 0) { i.sting = this.learn(b, q, a); i.q = q.id; i.w += i.sting * 0.5; } }
      else { i = this.act(a, b, kind); if (kind === 'flirt' && i.tier === 3) this.closer(a, b, out); } if (s.people[b].spot === me.spot || this.r() < 0.6) { i.at = s.people[b].spot; me.spot = i.at; } out.push(i);
    }
    return out.sort((x, y) => y.w - x.w);
  }
  /** Two people who both want to. A kiss, and perhaps something official. */
  closer(a, b, out) { const x = this.rel(a, b), y = this.rel(b, a), pa = this.partner(a), pb = this.partner(b), stop = (pa && pa !== b ? this.t(a, 'loyalty') : 0) + (pb && pb !== a ? this.t(b, 'loyalty') : 0); if (x.spark > 0.44 && y.spark > 0.44 && this.r() < 0.72 - stop * 0.42) { out.push(this.kiss(a, b)); if (!pa && !pb && this.r() < 0.5) { this.couple(a, b, 'love'); out.push({ a, b, kind: 'pair', tier: 3, w: 0.6 }); } } }
  excuse(b) { const B = this.P[b].traits; return this.weigh(['sorry', 'truth', 'deny', 'blame', 'walk'], k => ({ sorry: 0.2 + B.kindness, truth: 0.1 + B.honesty, deny: 0.1 + (1 - B.honesty), blame: 0.1 + B.drama * 0.8, walk: 0.15 + (1 - B.confidence) * 0.5 })[k]); }
  /** Which tone somebody naturally answers in, given what is on offer. */
  tone(id, keys) { const t = this.P[id].traits, W = { w: t.kindness, f: t.humour, b: 0.6 * t.confidence + 0.4 * t.charm, h: t.honesty, s: 0.7 * t.drama + 0.3 * (1 - t.honesty) }; return this.weigh(keys, k => W[k] ** 2 + 0.05); }
  headline(i) { const L = T.INC[i.kind]; if (!L) return null; const D = i.tier > 1 && ['chat', 'joke', 'flirt'].includes(i.kind) && T.DID[i.at]; if (D && !this.stale(D) && this.r() < 0.65) return this.fill(this.line(D), { a: i.a, b: i.b, c: i.c }); const l = L[i.tier] || L[3] || L[2]; return this.fill(this.line(l), { a: i.a, b: i.b, c: i.c }); }

  /* ---------- the clock ---------- */
  event() { return PLANS[this.s.days][this.s.day + '.' + this.s.phase] || null; }
  /** What is still to come today, for the on-screen planner. */
  today() { return PHASES.map((n, i) => [n, PLANS[this.s.days][this.s.day + '.' + i] || null]); }
  tick() {
    const s = this.s; for (const id of this.in()) { const p = s.people[id], n = p.needs; n.social = round(clamp(n.social - 0.1)); n.romance = round(clamp(n.romance - 0.07)); n.fun = round(clamp(n.fun - 0.1)); n.rest = round(clamp(s.phase === 3 ? n.rest + 0.75 : n.rest - 0.13)); const low = Math.min(n.social, n.fun, n.rest), pal = this.partner(id); p.mood = round(clamp(p.mood + (0.18 - p.mood) * 0.22 + (low < 0.2 ? -0.12 : 0) + (pal ? 0.02 : -0.01), -1, 1)); }
    for (const k in s.rel) { const r = s.rel[k]; if (r.mad) r.mad = round(Math.max(0, r.mad - 0.05)); if (r.envy) r.envy = round(Math.max(0, r.envy - 0.035)); if (r.doubt > 0.1) r.doubt = round(Math.max(0.1, r.doubt - 0.012)); if (r.rival) r.rival = round(Math.max(0, r.rival - 0.012)); } s.heat = round(clamp(s.heat * 0.86 - 0.02)); s.calm = s.heat < 0.35 ? s.calm + 1 : 0; s.due = s.due.filter(d => s.day - d.d < 3 && s.people[d.a]?.in && s.people[d.b]?.in); s.phase++; if (s.phase > 3) { s.phase = 0; s.day++; }
  }
  /** The director. Looks at how things stand and picks the surprise that would do most good. */
  twist() {
    const s = this.s, on = this.in(), taken = this.s.pairs.length, tried = k => s.beats.includes(k), hot = s.heat, T0 = { leak: s.secrets.some(q => !q.told) ? 0.6 + (0.6 - hot) : 0, swap: taken >= 3 ? 0.5 + 0.5 * (1 - hot) : 0, blackout: 0.55, golden2: 0.5, mission: this.you ? 0.7 : 0.25, back: s.out.length ? 0.45 : 0, storm: 0.45 + 0.4 * hot, chores: this.feud() ? 0.5 + 0.5 * hot : 0.1 }; const k = this.weigh(Object.keys(T0), x => (tried(x) ? 0.04 : 1) * T0[x] * (on.length > 5 ? 1 : 0.6)) || 'blackout'; s.beats.push(k); return k;
  }
  /** The two people who get on worst. */
  feud() { let w = 0.25, out = null; const L = this.in(); for (const a of L) for (const b of L) { if (a >= b || this.s.people[a].camp !== this.s.people[b].camp) continue; const x = this.rel(a, b), y = this.rel(b, a), m = x.mad + y.mad + x.envy * 0.6 + y.envy * 0.6 - (x.like + y.like) * 0.5; if (m > w) { w = m; out = [a, b]; } } return out; }
  /** Somebody who wants a word with the player, and why. */
  visitor() {
    const y = this.you; if (!y) return null; const L = this.near(y), C = []; for (const a of L) { const r = this.rel(a, y), t = this.P[a].traits, p = this.partner(a), dirt = this.dirt(a, y).map(q => [q, this.sting(q, y)]).sort((m, n) => n[1] - m[1])[0]; if (r.mad > 0.38) C.push([a, 'row', 0.5 + r.mad * (0.5 + t.drama)]); if (dirt && r.like > 0.05) C.push([a, 'tell', 0.2 + dirt[1] + 0.25 * t.drama, dirt[0].id]); if (r.spark > 0.3) C.push([a, 'flirt', r.spark * (p && p !== y ? 1.1 - t.loyalty : 1.2) * (0.4 + t.confidence)]); if (r.spark > 0.55 && this.rel(y, a).spark > 0.2 && !p && !this.partner(y)) C.push([a, 'ask', 0.8 * r.spark]); if (this.s.people[a].mood < -0.25 && r.like > 0.1) C.push([a, 'cry', 0.6]); C.push([a, 'chat', 0.1 + 0.25 * Math.max(0, r.like)]); }
    if (!C.length || this.r() > 0.62) return null; const w = this.weigh(C, c => c[2] ** 1.5 * (this.s.lastVisit === c[0] ? 0.2 : 1)); if (!w) return null; this.s.lastVisit = w[0]; return { a: w[0], why: w[1], q: w[3] };
  }

  /* ---------- votes and goodbyes ---------- */
  /** Pairs by how much the people at home love them, best first. */
  standings() { return this.s.pairs.map(p => ({ p, v: this.s.people[p.a].fame + this.s.people[p.b].fame + 10 * (this.rel(p.a, p.b).spark + this.rel(p.b, p.a).spark) })).sort((x, y) => y.v - x.v); }
  /** Which of these pairs id would send home. */
  ballot(id, pairs) { const L = pairs.filter(p => p.a !== id && p.b !== id); return this.weigh(L, p => { const x = this.rel(id, p.a), y = this.rel(id, p.b); return Math.max(0.05, 1 - 0.7 * (x.like + y.like) + 0.9 * (x.mad + y.mad) + 0.4 * (x.envy + y.envy) - 0.4 * (x.trust + y.trust - 1)) ** 2; }); }
  leave(id, how) { const s = this.s, p = this.pairOf(id); if (p) this.split(p, id, 'gone'); s.people[id].in = false; s.people[id].left = { d: s.day, how }; s.out.push(id); this.note('leave', { a: id }, 0.7, how); for (const b of this.in()) { const r = this.rel(b, id); this.feel(b, -0.3 * Math.max(0, r.like + r.spark * 0.5)); } s.due = s.due.filter(d => d.a !== id && d.b !== id); }
  /** The headlines so far: today's if day is given, otherwise the latest few. */
  before(day) { const L = this.s.log.filter(l => T.PREV[l.t] && l.w > 0.35 && (!day || l.d === day)), out = [], seen = new Set(); for (const l of L.reverse()) { const k = l.t + l.a + l.b; if (seen.has(k)) continue; seen.add(k); out.push(this.fill(T.PREV[l.t], l).replace('{x}', l.x || 'challenge')); if (out.length > 3) break; } return out.reverse(); }
  /** The end of the season in prizes. */
  awards() {
    const P = this.s.people, ids = Object.keys(P).filter(id => this.P[id]), n = (id, t) => this.s.log.filter(l => l.t === t && l.a === id).length, out = [], used = new Set(), add = (k, f, min) => { const id = ids.filter(x => !used.has(x)).sort((a, b) => f(b) - f(a))[0]; if (id && f(id) >= min) { used.add(id); out.push([T.AWARD[k], id]); } };
    add('fame', id => P[id].fame, 0); add('drama', id => P[id].rows + n(id, 'part'), 2); add('kiss', id => P[id].kisses, 2); add('kind', id => n(id, 'comfort'), 1); add('flirt', id => n(id, 'flirt'), 3); add('secret', id => this.s.secrets.filter(q => q.knows.includes(id) && q.by !== id).length, 2); return out;
  }
  /** Where they all ended up. */
  epilogue() {
    const out = [], P = Object.keys(this.s.people).filter(id => this.P[id]), done = new Set(), solo = this.mix(T.EPILOGUE.solo); for (const p of this.s.pairs) { const warm = this.rel(p.a, p.b).spark + this.rel(p.b, p.a).spark + this.rel(p.a, p.b).trust; out.push([[p.a, p.b], this.fill(this.line(warm > 1.15 ? T.EPILOGUE.pair : T.EPILOGUE.apart), p)]); done.add(p.a); done.add(p.b); }
    for (const id of P) if (!done.has(id) && solo.length && out.length < 9) out.push([[id], this.fill(solo.pop(), { a: id })]); return out;
  }
}
