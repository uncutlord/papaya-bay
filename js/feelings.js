// Feelings put into words: what one person makes of another, what the two of them are to each other, and what they remember.
// No screen in here. H is everyday life or a season: both know who feels what.
import { FEELS } from './season.js';
import { IRK, MOTIVE } from './home.js';
import { INC, PREV } from './text.js';

export { FEELS };
/** Feelings that hurt rather than help. */
export const SOUR = new Set(['envy', 'doubt', 'rival', 'mad']);
/** Friendship can go below nothing, so it is measured from "cannot stand them". */
export const level = (r, k) => (k === 'like' ? Math.max(0, Math.min(1, (r.like + 1) / 2)) : Math.max(0, Math.min(1, r[k] || 0)));
/** Each thing somebody can think of somebody, how strongly it applies, and whether it is good news. */
const SAY = [
  ['smitten', r => r.spark - 0.42, 1], ['a little bit in love', r => (r.spark > 0.3 && r.spark <= 0.44 ? 0.12 : 0), 1], ['very fond of them', r => r.like - 0.45, 1], ['would be lost without them', r => r.bond - 0.5, 1], ['would take their side', r => r.loyal - 0.5, 1], ['would tell them anything', r => r.trust - 0.76, 1], ['looks up to them', r => r.respect - 0.74, 1], ['completely at ease', r => r.ease - 0.68, 1],
  ['cannot stand them', r => -0.12 - r.like, 0], ['has not forgiven them', r => (r.mad - 0.28) * 1.5, 0], ['jealous', r => (r.envy - 0.3) * 1.3, 0], ['always has to win', r => r.rival - 0.38, 0], ['does not trust them', r => (0.36 - r.trust) * 1.3, 0], ['checks everything they say', r => r.doubt - 0.42, 0], ['rolls their eyes at them', r => 0.32 - r.respect, 0],
];
/** What a makes of b, in one line. Loving somebody and not trusting them can both be true. */
export function gist(H, a, b) {
  const r = H.rel(a, b), L = SAY.map(([t, f, good]) => [t, f(r), good]).filter(x => x[1] > 0.02).sort((x, y) => y[1] - x[1]); if (!L.length) return r.know < 0.14 ? 'Barely knows them' : r.like > 0.15 ? 'Gets on with them' : 'Has not made up their mind'; const x = L[0], y = L.find(q => q[2] !== x[2]) || L[1]; const s = !y ? x[0] : x[0] + (x[2] === y[2] ? ', and ' : ', but ') + y[0]; return s[0].toUpperCase() + s.slice(1);
}
/** What two people are to each other: [headline, icon]. */
export function between(H, a, b) {
  const p = H.rel(a, b), q = H.rel(b, a), pair = H.partner(a) === b && H.pairOf(a), ex = H.s.log.some(l => l.t === 'part' && ((l.a === a && l.b === b) || (l.a === b && l.b === a))), mad = Math.max(p.mad, q.mad), hot = Math.min(p.spark, q.spark), one = Math.max(p.spark, q.spark); if (pair) return mad > 0.4 ? ['Together, and not speaking', 'flame'] : [pair.since > 0 ? `Together since day ${pair.since}` : 'Together', 'star']; if (H.s.wait && (H.s.wait[a + '>' + b] !== undefined || H.s.wait[b + '>' + a] !== undefined)) return ['One of them is waiting for an answer', 'chat']; if (Math.min(p.mad, q.mad) > 0.3) return ['Not speaking', 'flame'];
  if (ex) return [hot > 0.4 ? 'Used to be together, and it shows' : 'Used to be together', 'broken']; if (mad > 0.36) return ['Bad blood', 'flame']; if (hot > 0.42) return ['Something is going on', 'heart']; if (one > 0.55) return ['One of them feels more', 'heart']; if (Math.min(p.rival, q.rival) > 0.35) return ['Rivals', 'crown']; if (Math.min(p.like, q.like) > 0.42) return ['Close friends', 'laugh']; if (Math.max(p.like, q.like) < -0.05) return ['They do not get on', 'flame']; if (Math.max(p.know, q.know) < 0.14) return ['They barely know each other', 'chat']; return Math.min(p.like, q.like) > 0.15 ? ['Friends', 'laugh'] : ['Still working each other out', 'chat'];
}
const WHEN = ['morning', 'afternoon', 'evening', 'night'];
/** One memory in words, or null when it is nothing to write home about, or something the player has not found out. */
export function memory(H, l) {
  const n = id => H.name(id), A = n(l.a), B = l.b && n(l.b), C = l.c && n(l.c), k = l.k ?? 2, at = (l.d > 0 ? `Day ${l.d}, ${WHEN[l.p] || ''}` : 'During the season').replace(/, $/, ''); let t = null, i = 'chat';
  if (l.t === 'irk') { t = IRK[l.x]?.replace(/\{a\}/g, A).replace(/\{b\}/g, B); i = 'flame'; } else if (l.t === 'snipe') { t = `${A} had a dig at ${B}`; i = 'flame'; } else if (l.t === 'sorry') { t = k ? `${A} said sorry, and ${B} forgave it` : `${A} said sorry. ${B} was not ready`; i = k ? 'check' : 'flame'; } else if (l.t === 'lie') { t = k > 2 && l.c ? `${A} was caught lying to ${C} about ${B}` : null; i = 'lock'; } else if (l.t === 'slip') { t = `${A} let something slip to ${B} about ${C}`; i = 'lock'; } else if (l.t === 'row') { t = l.end === 'good' ? `${A} and ${B} argued, and sorted it out` : l.end === 'bad' ? `${A} and ${B} had a terrible argument` : `${A} and ${B} had words`; i = 'flame'; }
  else if (l.t === 'confess') { t = { yes: `${A} told ${B} everything, and ${B} said yes`, swap: `${B} left ${C} for ${A}`, time: `${A} told ${B} everything. ${B} asked for time`, friend: `${B} told ${A} they would rather be friends`, other: `${B} turned ${A} down, because of ${C}`, taken: `${A} told ${B} everything, but ${B} was with ${C}`, no: `${B} turned ${A} down` }[l.x] || `${A} told ${B} how they feel`; i = ['yes', 'swap'].includes(l.x) ? 'star' : 'heart'; } else if (l.t === 'kiss') { t = `${A} and ${B} kissed`; i = 'lips'; } else if (l.t === 'pair') { t = `${A} and ${B} got together`; i = 'star'; } else if (l.t === 'part') { t = `${A} ended things with ${B}`; i = 'broken'; }
  else if (l.t === 'comfort') { t = k > 1 ? `${A} was there when ${B} was sad` : null; i = 'check'; } else if (l.t === 'deep') { t = k > 2 ? `${A} told ${B} something true` : null; } else if (l.t === 'flirt') { t = k > 2 ? `${A} made ${B} blush` : k === 0 ? `${A} flirted with ${B}. It did not go well` : null; i = 'heart'; } else if (l.t === 'joke') { t = k > 2 ? `${A} made ${B} laugh until it hurt` : null; i = 'laugh'; } else if (l.t === 'dance') { t = k > 2 ? `${A} and ${B} danced until the music stopped` : null; i = 'laugh'; } else if (l.t === 'gossip') { t = l.c && k > 0 ? `${A} and ${B} talked about ${C}` : null; i = 'ear'; } else if (l.t === 'chat') t = k > 2 ? `${A} and ${B} talked for hours` : null;
  else { const x = INC[l.t], y = x ? (x[k] || x[3])?.[0] : PREV[l.t]; t = y ? H.fill(y, l).replace('{x}', l.x || 'challenge') : null; i = 'star'; } return t ? { at, text: t.replace(/\.$/, ''), icon: i, n: l } : null;
}
/** What the two of them have been through, newest first. The same small thing is not told over and over, so what mattered does not get lost. */
export function story(H, a, b, most = 14) { const out = [], told = {}; for (let i = H.s.log.length - 1; i >= 0 && out.length < most; i--) { const l = H.s.log[i]; if (!((l.a === a && l.b === b) || (l.a === b && l.b === a))) continue; const m = memory(H, l); if (!m) continue; const k = l.t + (l.k ?? ''), big = ['confess', 'pair', 'part', 'lie', 'slip', 'leak'].includes(l.t); if ((told[k] = (told[k] || 0) + 1) > (big ? 9 : 2)) continue; out.push(m); } return out; }
/** Everybody who matters to somebody, the strongest feelings first. */
export function circle(H, a) { return H.in().filter(b => b !== a).map(b => { const r = H.rel(a, b); return [b, Math.max(r.spark * 1.1, Math.abs(r.like), r.mad * 1.3, r.envy, r.rival, r.bond) + (H.partner(a) === b ? 2 : 0)]; }).sort((x, y) => y[1] - x[1]).map(x => x[0]); }
/** What the player knows about why somebody is here: a sentence once it has been worked out, or how close they are, 0 to 1. */
export function secretOf(H, a) { const p = H.s.people[a], M = p && MOTIVE[p.motive]; if (!M) return null; return p.seen ? { text: `${H.name(a)} ${M[0]}` } : { near: Math.min(1, (p.tells || 0) / 9) }; }
