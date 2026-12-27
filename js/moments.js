// What has been going on. Every moment worth telling is written down here, the ones that belong together become a story, and something new can tap the player on the shoulder.
import { get, set, crowd } from './store.js';
import { PLACES } from './places.js';
import { INC, PREV } from './text.js';

export const LOG = []; let N = 0, engine = null, S = () => null, told = -99, drops = -99;
/** How each kind of moment is drawn, and how much it matters. */
export const KIND = { flirt: ['heart', 8], row: ['flame', 10], saw: ['eye', 9], deep: ['chat', 5], gossip: ['ear', 4], peace: ['check', 7], fun: ['laugh', 1], kiss: ['lips', 10], pair: ['star', 10], part: ['broken', 10], arrive: ['boat', 6], boat: ['boat', 4], splash: ['wave', 3], slide: ['wave', 2], leave: ['leave', 9], leak: ['lock', 9], win: ['crown', 6], story: ['star', 6] };
const name = id => crowd().find(p => p.id === id)?.name.split(' ')[0] || 'Somebody', list = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]), any = L => L[Math.random() * L.length | 0], pair = (a, b) => (a < b ? a + '|' + b : b + '|' + a), now = () => engine?.life.now ?? 0;
const between = (a, b, kinds) => LOG.filter(m => m.pair === pair(a, b) && (!kinds || kinds.includes(m.kind)));
/** The time of day a moment happened, in words the player can match to what they saw. */
const when = () => { const s = get(); return s.screen === 'show' ? `Day ${s.show?.day ?? 1}, ${['morning', 'afternoon', 'evening', 'night'][s.show?.phase ?? 0]}` : clock(s.clock ?? 540); };
export const clock = m => { const h = Math.floor(m / 60) % 24, q = Math.floor(m % 60); return `${h}:${String(q).padStart(2, '0')}`; };

/** Write a moment down. ids: who it is about. o: { text, place, t (the conversation), quiet } */
export function note(kind, ids, text, o = {}) {
  const m = { n: ++N, t: now(), at: when(), kind, ids, pair: ids.length > 1 ? pair(ids[0], ids[1]) : null, text, place: o.place || null, talk: o.t?.id || null, hot: (KIND[kind]?.[1] || 3) + (o.more || 0), lead: o.lead ?? 1.2 }; LOG.push(m); if (LOG.length > 240) LOG.splice(0, 60); engine?.tape.mark({ kind, ids, text, n: m.n }); set({ moments: N }); if (!o.quiet) tap(m, o.t); return m;
}
/** The island reports something: turn it into words. who: residents. */
function heard(kind, who, t) {
  const ids = who.map(r => r.p.id), [a, b] = ids, [A, B] = ids.map(name), L = engine.life, place = L.whereabouts(who[0]), put = (k, text, o) => { const m = note(k, o?.ids || ids, text, { place, t, ...o }); for (const r of who) r.hot = { at: L.now, v: KIND[k][1] * 0.8, kind: k }; return m; };
  if (kind === 'arrive') return put('arrive', any([`${A} has just arrived`, `${A} is here, with too much luggage`, `${A} has walked in`])); if (kind === 'splash') return now() - drops > 25 && ((drops = now()), put('splash', any([`${A} fell in`, `${A} is in the water. That was not the plan`, `${A} has gone overboard`]))); if (kind === 'slide') return put('slide', `${A} went down the big slide`, { quiet: 1 }); if (kind === 'boat') return put('boat', `${list(ids.map(name))} took the boat out`); if (kind !== 'talk') return;
  const k = t.kind, old = between(a, b), last = old[old.length - 1], same = old.filter(m => m.kind === k).length; if (last?.kind === 'row' && (k === 'fun' || k === 'deep') && now() - last.t < 900) return put('peace', any([`${A} and ${B} have made up`, `${A} and ${B} are talking again`]));
  if (k === 'row') { const sweet = old.some(m => m.kind === 'flirt'); return put('row', sweet && last?.kind === 'flirt' ? `${A} and ${B} were flirting. Now they are shouting` : same > 1 ? any([`${A} and ${B} are at it again`, `${A} and ${B} are arguing. Again`]) : any([`${A} and ${B} are arguing`, `${A} and ${B} are having words`]), { more: sweet ? 2 : same ? 1 : 0 }); }
  if (k === 'flirt') { const other = [a, b].map(x => [x, LOG.slice().reverse().find(m => m.kind === 'flirt' && m.ids.includes(x) && !m.ids.includes(x === a ? b : a) && now() - m.t < 900)]).find(x => x[1]), m = other && other[1].ids.find(x => x !== other[0]), out = put('flirt', other ? `${name(other[0])} is flirting with ${name(other[0] === a ? b : a)}. Earlier it was ${name(m)}` : same > 1 ? any([`${A} and ${B} cannot leave each other alone`, `${A} and ${B} are standing very close again`]) : any([`${A} is flirting with ${B}`, `${A} and ${B} are flirting`]), { more: other ? 2 : same ? -2 : 1 }); jealous(who, t, place); return out; }
  if (k === 'deep') return put('deep', any([`${A} is telling ${B} something true`, `${A} and ${B} are having a proper talk`]), { quiet: same > 0 }); if (k === 'gossip') { const c = t.lines.some(x => x.includes(name(t.c))) ? name(t.c) : null; return put('gossip', c ? `${A} and ${B} are whispering about ${c}` : `${A} and ${B} are whispering`, { quiet: !c || same > 0 }); } return note('fun', ids, `${A} and ${B} are getting on well`, { place, t, quiet: 1 });
}
/** Somebody who likes one of them is close enough to see. */
function jealous([ra, rb], t, place) {
  const L = engine.life; for (const c of L.list) { if (c === ra || c === rb || c.off || c.talk || c.state !== 'stay' || c.ride?.busy || c.pos.distanceTo(ra.pos) > 7) continue; const [x, y] = L.feels(c, ra).spark > L.feels(c, rb).spark ? [ra, rb] : [rb, ra]; if (L.feels(c, x).spark < 0.62 || c.p.traits.jealousy < 0.35 || (c.sulk ?? -99) > L.now - 70) continue; c.sulk = L.now; setTimeout(() => { if (c.off || c.talk || !L.talks.includes(t)) return; c.av.look3 = null; c.turn = Math.atan2(x.pos.x - c.pos.x, x.pos.z - c.pos.z); c.av.feel_('Jealous', 0.95); c.av.play(c.p.traits.drama > 0.55 ? 'sass' : 'crossed', 4.5); setTimeout(() => { if (!c.off && !c.talk && c.state === 'stay') c.av.feel_(...c.mood); }, 6500); const m = note('saw', [c.p.id, x.p.id, y.p.id], `${c.p.name.split(' ')[0]} saw ${x.p.name.split(' ')[0]} flirting with ${y.p.name.split(' ')[0]}`, { place, t }); m.pair = pair(c.p.id, x.p.id); c.hot = { at: L.now, v: 9, kind: 'saw' }; }, 1600); return; }
}
/** A tap on the shoulder: only for something new, away from what is on screen, and not too often. */
function tap(m, t) {
  const s = get(), L = engine.life, mine = s.follow && m.ids.includes(s.follow), story = s.story && m.ids.filter(x => s.story.includes(x)).length > 1; if (s.prefs.notices === false || s.cam === 'drama' || s.map || s.tape || engine.locked || !['villa', 'show'].includes(s.screen) || document.querySelector('.veil')) return; if (m.hot < 6 && !story) return; if (L.now - told < (m.hot >= 9 || story ? 9 : 22)) return;
  const r = L.list.find(x => x.p.id === m.ids[0]); if (!r || mine || (s.duo && m.ids.includes(s.duo.a)) || r.pos.distanceTo(engine.v) < 4.5) return; told = L.now; set({ notice: { n: m.n, ids: m.ids.slice(0, 3), kind: m.kind, text: m.text, place: m.place, until: Date.now() + 7000 } });
}
/** Is this still happening? The conversation, or null. */
export const live = m => (m?.talk && !get().tape ? engine.life.talks.find(t => t.id === m.talk) || null : null);
/** Can it be watched again? */
export const kept = m => engine.tape.n > 1 && m.t > (engine.tape.on ? engine.tape.start : engine.tape.start + 1);
/** Go and see. */
export function visit(m) {
  const t = live(m), s = get(); set({ notice: null, map: null }); if (s.tape) engine.tape.close(); if (!t && kept(m) && now() - m.t > 2) return void replay(m); const id = m.ids[0]; set({ follow: id, story: null, cam: ['split', 'cinema', 'eyes'].includes(s.cam) ? s.cam : 'follow' });
}
export function replay(m) { const s = get(); if (!engine.tape.open(Math.max(engine.tape.start, m.t - m.lead))) return; set({ follow: m.ids[0], notice: null, map: null, speed: 1, story: null, cam: ['split', 'cinema', 'eyes', 'free', 'walk'].includes(s.cam) ? s.cam : 'cinema' }); }

/* ---------- stories ---------- */
const WEIGHT = { flirt: 2, row: 2.5, saw: 2.4, deep: 1.4, peace: 1.6, gossip: 0.5, fun: 0.5, kiss: 4, pair: 4, part: 4 };
/** What the moments add up to: [{ key, ids, title, text, heat, L }], the liveliest first. */
export function stories() {
  const G = new Map(), show = S(); for (const m of LOG) { if (!m.pair) continue; const g = G.get(m.pair) || G.set(m.pair, { key: m.pair, ids: m.pair.split('|'), L: [] }).get(m.pair); g.L.push(m); } const out = []; for (const g of G.values()) { const c = k => g.L.filter(m => m.kind === k).length, [a, b] = g.ids.map(name), f = c('flirt') + c('kiss') * 2, r = c('row') + c('part'), d = c('deep'), w = c('saw'), last = g.L[g.L.length - 1]; if (!crowd().some(p => p.id === g.ids[0]) || !crowd().some(p => p.id === g.ids[1])) continue; const [title, text] = w && f ? ['It is complicated', `${a} and ${b}, and somebody watching`] : w ? ['One of them has noticed', `${name(last.ids[0])} minds more than they say`] : f && r ? ['On and off', `${a} and ${b} flirt, then fight, then flirt`] : r > 1 ? ['A proper feud', `${a} and ${b} have argued ${r} times`] : r ? ['Bad blood', `${a} and ${b} had words`] : f > 1 ? ['Getting closer', `${a} and ${b} keep finding each other`] : f ? ['A spark', `${a} and ${b} have been flirting`] : d > 1 ? ['Two people who talk', `${a} tells ${b} things`] : g.L.length > 2 ? ['A friendship', `${a} and ${b} are always together`] : [null]; if (title) out.push({ ...g, title, text, heat: g.L.reduce((h, m) => h + (WEIGHT[m.kind] || 0.4) * (now() - m.t < 240 ? 1.4 : 1), 0) }); }
  if (show) { const L = show.in(), have = new Set(out.map(o => o.key)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], k = pair(a, b), p = show.rel(a, b), q = show.rel(b, a), mate = show.partner(a) === b, mad = Math.max(p.mad, q.mad), spark = Math.min(p.spark, q.spark), one = Math.max(p.spark, q.spark), envy = Math.max(p.envy, q.envy), [x, y] = p.spark > q.spark ? [a, b] : [b, a], v = mate && mad > 0.35 ? ['On the rocks', `${name(a)} and ${name(b)} are together, just about`, 9] : mate ? ['Together', `${name(a)} and ${name(b)}, holding on to each other`, 5 + spark * 3] : mad > 0.45 ? ['A feud', `${name(a)} and ${name(b)} are not speaking`, 5 + mad * 5] : spark > 0.45 ? ['Something is starting', `${name(a)} and ${name(b)} both feel it`, 4 + spark * 5] : one > 0.6 ? ['One-sided', `${name(x)} likes ${name(y)} more than ${name(y)} knows`, 3 + one * 3] : envy > 0.5 ? ['Jealousy', `${name(p.envy > q.envy ? a : b)} is watching ${name(p.envy > q.envy ? b : a)} closely`, 4 + envy * 3] : null; if (!v) continue; const old = out.find(o => o.key === k); if (old) Object.assign(old, { title: v[0], text: v[1], heat: old.heat + v[2] }); else if (!have.has(k)) out.push({ key: k, ids: [a, b], L: [], title: v[0], text: v[1], heat: v[2] }); } }
  return out.sort((a, b) => b.heat - a.heat).slice(0, 8);
}
/** Keep the cameras on two people and whatever happens between them. */
export const tail = ids => set({ story: ids, cam: 'drama', follow: null, notice: null, map: null });

/* ---------- plugging in ---------- */
/** e: the engine. season: a function that gives the season that is on, if any. */
export function listenTo(e, season) {
  engine = e; S = season; let seen = null, at = 0; e.fresh_ = () => { if (home !== where()) { home = where(); forgetAll(); } }; e.every = () => { const s = S(); if (!s || get().screen !== 'show') return void (seen = null); const n = s.s.log.length; if (seen !== s || n < at) { seen = s; at = n; } else if (n > at) at = chronicle(s, at); }; const L = e.life; L.tell = heard; L.said = (r, say, d) => e.tape.mark({ say, id: r.p.id, d }); L.marked = (r, fx) => e.tape.mark({ fx, id: r.p.id }); L.bond = (a, b) => { const s = S(); if (!s || get().screen !== 'show' || !s.s.people[a] || !s.s.people[b]) return null; const p = s.rel(a, b), q = s.rel(b, a), mad = Math.max(p.mad, q.mad), spark = Math.min(p.spark, q.spark), warm = (p.like + q.like) / 2, mate = s.partner(a) === b; return { spark: Math.min(spark, 0.54), warm, kind: mad > 0.42 && Math.random() < 0.6 ? 'row' : spark > 0.3 && Math.random() < (mate ? 0.6 : 0.4) ? 'flirt' : warm > 0.3 && Math.random() < 0.3 ? 'deep' : null }; };
}
/** The season's own events are moments too. log: what it has written down since last time. */
export function chronicle(show, from) { for (const l of show.s.log.slice(from)) { if (!l.a || l.w < 0.24) continue; const I = INC[l.t], text = I ? (I[l.k ?? 3] || I[3])?.[0] : PREV[l.t]; if (!text) continue; const k = { deep: 'deep', gossip: 'gossip', flirt: 'flirt', dance: 'flirt', row: 'row', kiss: 'kiss', pair: 'pair', part: 'part', leave: 'leave', leak: 'leak', win: 'win', arrive: 'arrive', chat: 'fun', joke: 'fun', comfort: 'peace' }[l.t] || 'story'; note(k, [l.a, l.b].filter(Boolean), show.fill(text, l).replace('{x}', l.x || 'challenge').replace(/\.$/, ''), { quiet: 1, lead: 9 }); } return show.s.log.length; }
export function forgetAll() { LOG.length = 0; told = drops = -99; set({ moments: ++N, notice: null }); }
/** A different villa has different news. */
let home = null; const where = () => { const s = get(); return s.screen + (s.game?.id || ''); };
