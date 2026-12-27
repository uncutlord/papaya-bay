// What people can do together: every date and every get-together, who would enjoy it, what somebody makes of somebody else's idea of charm,
// and how it all turns out. Plain data and arithmetic, so that a date does the same whether or not anybody is watching.
// outings.js puts it on the island. dates.js and parties.js hold what is said and done.

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
/** n: the name on the button. s: how people talk about it. did: how it is remembered. when: parts of the day it can happen in (0 morning to 3 night), best: the nicest one.
 *  two: a date for two. min, max: how many can come. at: where. likes: who has been waiting for this. hot: how romantic it is, 0 to 1. */
export const PLANS = {
  picnic: { n: 'Beach picnic', go: 'are off on a picnic', now: 'On a picnic with {o}', i: 'basket', s: 'a picnic', did: 'had a picnic on the beach', two: 1, at: 'beach', when: [0, 1, 2], best: 1, likes: ['Baking', 'Cooking', 'Hiking', 'Plants'], hot: 0.55, blurb: 'Sandwiches, a blanket and one very confident seagull.' },
  boat: { n: 'Sunset boat trip', go: 'are taking the boat out, just the two of them', now: 'Out on the boat with {o}', i: 'boat', s: 'a boat trip', did: 'watched the sun go down from the boat', two: 1, at: 'cruiser', when: [1, 2], best: 2, likes: ['Hiking', 'Surfing', 'Stargazing'], hot: 0.8, blurb: 'Two people, one boat, and dolphins if they are lucky.' },
  tub: { n: 'Hot tub for two', go: 'are getting in the hot tub', now: 'In the hot tub with {o}', i: 'tub', s: 'a soak in the hot tub', did: 'sat in the hot tub until they went wrinkly', two: 1, at: 'tub', when: [1, 2, 3], best: 3, likes: ['Fashion', 'Vinyl', 'Karaoke'], hot: 0.85, blurb: 'Bubbles, steam and questions nobody saw coming.' },
  stars: { n: 'Stargazing', go: 'are going to look at the stars', now: 'Looking at the stars with {o}', i: 'star', s: 'some stargazing', did: 'counted stars', two: 1, at: 'dock', when: [3], best: 3, likes: ['Stargazing', 'Books', 'Magic'], hot: 0.8, blurb: 'A blanket, the whole sky, and somebody making up the names.' },
  cook: { n: 'Cooking together', go: 'are going to cook something', now: 'Cooking with {o}', i: 'pot', s: 'cooking something', did: 'cooked together', two: 1, at: 'kitchen', when: [0, 1, 2], best: 2, likes: ['Cooking', 'Baking', 'Plants'], hot: 0.45, blurb: 'It is all fun until somebody says a pinch.' },
  paint: { n: 'Paint each other', go: 'are going to paint each other', now: 'Painting {o}', i: 'brush', s: 'painting each other', did: 'painted each other', two: 1, at: 'garden', when: [0, 1, 2], best: 0, likes: ['Painting', 'Fashion', 'Magic'], hot: 0.55, blurb: 'Two easels, two portraits, and one moment of truth.' },
  jets: { n: 'Jet ski race', go: 'are racing on the jet skis', now: 'Racing {o}', i: 'jet', s: 'a race on the jet skis', did: 'raced on the jet skis', two: 1, at: 'skis', when: [0, 1, 2], best: 1, likes: ['Surfing', 'Skating', 'Gym', 'Gaming'], hot: 0.35, blurb: 'Round the buoys and back. The loser washes up.' },
  quiz: { n: 'How well do you know me?', go: 'are finding out how well they know each other', now: 'Being asked things by {o}', i: 'chat', s: 'a very honest quiz', did: 'found out how well they know each other', two: 1, at: 'snug', when: [0, 1, 2, 3], best: 2, likes: ['Books', 'Gaming', 'Vinyl'], hot: 0.4, blurb: 'Six questions. No lifelines.' },
  truth: { n: 'Truth or dare', go: 'are playing truth or dare', now: 'Playing truth or dare', i: 'bottle', s: 'truth or dare', did: 'played truth or dare', min: 3, max: 8, at: 'garden', when: [2, 3], best: 3, likes: ['Karaoke', 'Dancing', 'Magic'], hot: 0.6, blurb: 'The bottle decides. The bottle is not on anybody’s side.' },
  karaoke: { n: 'Karaoke', go: 'are doing karaoke', now: 'At the karaoke', i: 'mic', s: 'karaoke', did: 'sang karaoke', min: 2, max: 8, at: 'terrace', when: [2, 3], best: 2, likes: ['Karaoke', 'Vinyl', 'Dancing'], hot: 0.4, blurb: 'Two microphones and no shame.' },
  dance: { n: 'Dance-off', go: 'are having a dance-off', now: 'In a dance-off', i: 'music', s: 'a dance-off', did: 'had a dance-off', min: 3, max: 8, at: 'terrace', when: [1, 2, 3], best: 2, likes: ['Dancing', 'Karaoke', 'Skating', 'Gym'], hot: 0.4, blurb: 'One floor. One winner. Several injuries to pride.' },
  talent: { n: 'Talent show', go: 'are putting on a talent show', now: 'In the talent show', i: 'crown', s: 'a talent show', did: 'put on a talent show', min: 3, max: 8, at: 'terrace', when: [1, 2, 3], best: 2, likes: ['Magic', 'Karaoke', 'Dancing', 'Cooking'], hot: 0.2, blurb: 'Everybody can do something. Not everybody should.' },
  race: { n: 'Water park race', go: 'are racing through the water park', now: 'Racing through the water park', i: 'flag', s: 'a race through the water park', did: 'raced through the water park', min: 2, max: 4, at: 'rafts', when: [0, 1, 2], best: 1, likes: ['Surfing', 'Skating', 'Gym', 'Hiking'], hot: 0.2, blurb: 'Bounce, balance, climb, slide. Falling in is allowed, and likely.' },
  volley: { n: 'Beach volleyball', go: 'are playing volleyball', now: 'Playing volleyball', i: 'ball', s: 'a game of volleyball', did: 'played beach volleyball', min: 4, max: 4, at: 'volley', when: [0, 1, 2], best: 1, likes: ['Gym', 'Surfing', 'Skating'], hot: 0.25, blurb: 'Two against two, first to three.' },
  hunt: { n: 'Photo hunt', go: 'are on a photo hunt', now: 'On a photo hunt', i: 'camera', s: 'a photo hunt', did: 'went on a photo hunt', min: 2, max: 4, at: 'garden', when: [0, 1, 2], best: 0, likes: ['Hiking', 'Fashion', 'Painting', 'Plants'], hot: 0.4, blurb: 'Three clues, one camera, and a lot of running about.' },
  swap: { n: 'Secret presents', go: 'are giving each other secret presents', now: 'Opening secret presents', i: 'gift', s: 'secret presents', did: 'gave each other secret presents', min: 4, max: 8, at: 'fire', when: [1, 2, 3], best: 2, likes: ['Baking', 'Fashion', 'Painting'], hot: 0.35, blurb: 'Everybody draws a name. Nobody says whose.' },
  movie: { n: 'Movie night', go: 'are watching a film on the beach', now: 'Watching a film', i: 'reel', s: 'a film', did: 'watched a film', min: 2, max: 8, at: 'beach', when: [2, 3], best: 3, likes: ['Gaming', 'Books', 'Vinyl', 'Magic'], hot: 0.5, blurb: 'A big sheet, a small projector and a shark.' },
};
export const DATES = Object.keys(PLANS).filter(k => PLANS[k].two), PARTIES = Object.keys(PLANS).filter(k => !PLANS[k].two);

/* ---------- ways of being charming ---------- */
/** What each way of behaving is called, and how good somebody is at it. */
export const TONES = {
  sweet: t => t.kindness * 0.5 + t.charm * 0.5, bold: t => t.confidence * 0.6 + t.charm * 0.4, funny: t => t.humour, honest: t => t.honesty,
  kind: t => t.kindness, cheeky: t => t.humour * 0.55 + t.drama * 0.45, quiet: t => 1 - t.confidence * 0.55 - t.drama * 0.3, show: t => t.confidence * 0.5 + t.drama * 0.5,
};
/** How much b would enjoy it from a. */
export function enjoys(H, a, b, tone) {
  const r = H.rel(b, a), t = H.P[b].traits, love = H.pull(b, a) > 0 ? r.spark : 0;
  return {
    sweet: 0.12 + 0.75 * love + 0.2 * t.kindness - 0.25 * r.mad, bold: -0.2 + 0.95 * love + 0.3 * t.confidence - 0.12 * (1 - r.ease), funny: 0.06 + 0.55 * t.humour + 0.1 * r.ease, honest: 0 + 0.5 * t.honesty + 0.3 * r.trust,
    kind: 0.3 + 0.25 * t.kindness + 0.1 * r.bond, cheeky: -0.18 + 0.45 * t.humour + 0.4 * r.ease + 0.1 * t.drama, quiet: 0.06 + 0.35 * (1 - t.confidence) + 0.3 * r.ease + 0.12 * love, show: 0 + 0.3 * t.charm + 0.25 * (1 - t.drama) + 0.1 * r.like,
  }[tone] - 0.2 * Math.max(0, r.mad - 0.2);
}
/** Which of these would a do? L: options that start with a tone. Knowing somebody well means knowing what they like. */
export function choose(H, a, b, L, used = {}) { const know = H.rel(a, b).know, t = H.P[a].traits; return H.weigh(L.map((o, i) => [o, i]), ([o]) => Math.max(0.05, 0.25 + TONES[o[0]](t) + know * enjoys(H, a, b, o[0]) - 0.25 * (used[o[0]] || 0)) ** 2)?.[1] ?? 0; }
/** a has done it. How did it go down? 0 badly, 1 not really, 2 well, 3 wonderfully. The same trick does not work twice. */
export function lands(H, a, b, tone, used = {}, luck = 0) { const v = enjoys(H, a, b, tone) + 0.4 * (TONES[tone](H.P[a].traits) - 0.5) - 0.17 * (used[tone] || 0) + H.r() * 0.7 - 0.35 + luck; return v > 0.74 ? 3 : v > 0.42 ? 2 : v > 0.14 ? 1 : 0; }
/** What it does to the two of them. */
export function swing(H, a, b, tone, lvl) {
  const love = H.pull(b, a) > 0 ? 1 : 0, was = H.k; H.k = 1; if (lvl > 1) { const k = lvl - 1, more = { sweet: { spark: 0.035 * love }, bold: { spark: 0.045 * love }, funny: { ease: 0.03, like: 0.015 }, honest: { trust: 0.045, know: 0.04 }, kind: { bond: 0.035, loyal: 0.02 }, cheeky: { ease: 0.03, spark: 0.015 * love }, quiet: { ease: 0.035, bond: 0.015 }, show: { respect: 0.03, spark: 0.015 * love } }[tone]; H.shift(b, a, { like: 0.022 * k, know: 0.025, ...Object.fromEntries(Object.entries(more).map(([q, v]) => [q, v * k + (q === 'like' ? 0.022 * k : 0)])) }); H.shift(a, b, { like: 0.012 * k, know: 0.025, ...(H.pull(a, b) > 0 ? { spark: 0.012 * k } : {}) }); } else if (!lvl) { H.shift(b, a, { like: -0.028, ease: -0.03, spark: -0.03 * love, mad: tone === 'cheeky' || tone === 'bold' ? 0.05 : 0.015 }); H.shift(a, b, { ease: -0.02 }); } else H.shift(b, a, { know: 0.015 }); H.k = was;
}
/** How warm it feels between them, 0 to 1, before anything has happened. */
export function warmth(H, ids) { let v = 0, n = 0; for (const a of ids) for (const b of ids) if (a !== b) { const r = H.rel(a, b); v += r.like * 0.3 + r.spark * 0.2 + r.ease * 0.12 - r.mad * 0.5; n++; } return clamp(0.36 + (n ? v / n : 0), 0.1, 0.68); }
export const STEP = [-0.17, -0.05, 0.065, 0.13];

/* ---------- how a date ends ---------- */
/** Both of them have had their turns. warm: how it felt. Returns { end, k, pair }: bad, awkward, nice, great, close or kiss. */
export function finish(H, plan, a, b, warm) {
  const P = PLANS[plan], p = H.rel(a, b), q = H.rel(b, a), fancy = H.pull(a, b) > 0 && H.pull(b, a) > 0, love = fancy ? Math.min(p.spark, q.spark) : 0, ta = H.partner(a), tb = H.partner(b), taken = (ta && ta !== b) || (tb && tb !== a), true_ = 1 - 0.8 * Math.max(ta && ta !== b ? H.t(a, 'loyalty') : 0, tb && tb !== a ? H.t(b, 'loyalty') : 0);
  let end = warm < 0.2 ? 'bad' : warm < 0.36 ? 'awkward' : warm < 0.6 ? 'nice' : 'great'; if (end === 'great' && love > 0.3 && H.r() < 0.35 + love * 0.7 && (!taken || H.r() < true_ * 0.5)) end = love > 0.4 && H.r() < (warm - 0.45) * 1.3 + 0.3 * P.hot ? 'kiss' : 'close';
  const k = { bad: 0, awkward: 1, nice: 2, great: 3, close: 3, kiss: 3 }[end], up = { bad: -0.09, awkward: -0.02, nice: 0.04, great: 0.09, close: 0.08, kiss: 0.09 }[end]; H.k = 1; for (const [x, y] of [[a, b], [b, a]]) { const f = H.pull(x, y) > 0 ? 1 : 0; H.shift(x, y, { like: up, bond: Math.max(0, up) * 1.1, know: 0.08, ease: up * 0.6, spark: f * { bad: -0.09, awkward: -0.03, nice: 0.03, great: 0.06, close: 0.11, kiss: 0.1 }[end], ...(end === 'bad' ? { mad: 0.1 } : {}) }); H.feel(x, { bad: -0.28, awkward: -0.06, nice: 0.12, great: 0.24, close: 0.32, kiss: 0.4 }[end]); H.feed?.(x, { romance: end === 'bad' ? 0 : 0.4, social: 0.3 }); }
  H.note('date', { a, b, k }, { bad: 0.44, awkward: 0.3, nice: 0.3, great: 0.4, close: 0.46, kiss: 0.5 }[end], plan + ':' + end); if (taken && (end === 'kiss' || end === 'close')) { H.secret(end === 'kiss' ? 'kiss' : 'crush', a, b, [a, b]); } let pair = 0; if (end === 'kiss' || end === 'close') pair = H.stuff?.both(a, b) || 0; return { end, k, pair, love, taken };
}

/* ---------- asking ---------- */
/** a would like to do this with b. What does b say? yes, pal (yes, as friends), no, or taken. */
export function answer(H, a, b, plan) {
  const P = PLANS[plan], r = H.rel(b, a), love = H.pull(b, a) > 0 ? r.spark : 0, mate = H.partner(b), likes = P.likes.some(k => H.P[b].likes.includes(k)); if (mate === a) return r.mad > 0.5 && H.r() < 0.7 ? 'no' : 'yes';
  let v = 0.3 + 0.7 * r.like + 0.75 * love + 0.2 * r.ease - 1.15 * r.mad + (likes ? 0.15 : 0) - 0.1 * (H.s.people[b].mood < -0.3 ? 1 : 0) + H.r() * 0.3 - 0.15; if (mate && P.hot > 0.42) v -= H.t(b, 'loyalty') * (0.5 + 0.7 * P.hot) - 0.25 * love; if (v > 0.36) return love > 0.24 ? 'yes' : 'pal'; return mate && P.hot > 0.42 && r.like > 0.05 ? 'taken' : 'no';
}
/** What would the two of them like to do at this time of day? */
export function ideas(H, a, b, phase, open = () => true) { const last = H.s.outs?.last || {}; return H.weigh(DATES.filter(k => PLANS[k].when.includes(phase) && open(k)), k => { const P = PLANS[k], n = id => P.likes.filter(l => H.P[id].likes.includes(l)).length; return (0.6 + 0.9 * n(a) + 0.7 * n(b)) * (P.best === phase ? 1.6 : 1) * (last[k] === undefined ? 1.5 : Math.min(1, 0.15 + 0.22 * (H.s.day - last[k]))); }); }
/** Who would turn up? Best company first. from: whoever had the idea. */
export function guests(H, plan, all, from) {
  const P = PLANS[plan], v = id => { const p = H.P[id], n = P.likes.filter(l => p.likes.includes(l)).length; let w = 0.5 + 0.55 * n + 0.4 * p.traits.confidence + H.r() * 0.6; if (from && from !== id) { const r = H.rel(id, from); w += r.like * 0.6 + r.spark * 0.7 - r.mad * 1.1; } return w; }, L = all.filter(x => x !== from).map(x => [x, v(x)]).sort((x, y) => y[1] - x[1]).map(x => x[0]); if (from) L.unshift(from); const n = Math.min(P.max, L.length), k = L.length <= P.min ? L.length : Math.max(P.min, Math.min(n, Math.round(P.min + (n - P.min) * (0.45 + 0.55 * H.r())))); return L.slice(0, k);
}
/** Remember that it happened. */
export function keep(H, o) { const s = (H.s.outs ??= { n: 0, L: [], last: {} }); s.n++; s.last[o.k] = H.s.day; s.L.push(o); if (s.L.length > 40) s.L.shift(); return o; }
/** A get-together nobody saw. */
export function missed(H, plan, ids) {
  const P = PLANS[plan]; H.k = 1; for (const a of ids) { for (const b of ids) if (a !== b) H.shift(a, b, { ease: 0.03, know: 0.035, like: 0.014 }); H.feel(a, 0.07); H.feed?.(a, { social: 0.35 }); } const win = ['truth', 'movie', 'swap'].includes(plan) ? null : H.weigh(ids, id => 0.3 + H.t(id, 'confidence') + 0.3 * P.likes.filter(l => H.P[id].likes.includes(l)).length), b = ids.find(x => x !== (win || ids[0])); if (win) H.note('party', { a: win, b, k: 3 }, 0.3, plan);
  keep(H, { k: plan, ids: ids.slice(), end: 'fun', win, warm: 60, d: H.s.day, p: H.s.phase }); return { kind: 'out', what: 'end', plan, ids, a: win || ids[0], b, end: 'fun', win };
}
/** A date nobody saw: the same turns and the same ending, without the sandwiches. */
export function unseen(H, plan, a, b, turns = 4) { let warm = warmth(H, [a, b]); const used = [{}, {}], T = Object.keys(TONES); for (let i = 0; i < turns; i++) { const [x, y] = i % 2 ? [b, a] : [a, b], L = H.mix(T).slice(0, 3).map(t => [t]), c = choose(H, x, y, L, used[i % 2]), t = L[c][0], v = lands(H, x, y, t, used[i % 2]); used[i % 2][t] = (used[i % 2][t] || 0) + 1; swing(H, x, y, t, v); warm = clamp(warm + STEP[v]); } const r = finish(H, plan, a, b, warm); if (r.end === 'kiss') H.go(a, b, 'kiss', { seen: [], ready: 1 }); keep(H, { k: plan, ids: [a, b], end: r.end, warm: Math.round(warm * 100), d: H.s.day, p: H.s.phase }); return { kind: 'out', what: 'end', plan, a, b, ids: [a, b], end: r.end, pair: r.pair }; }
export { clamp };
