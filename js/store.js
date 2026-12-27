// One small store for the whole app. Components read slices of it; the 3D stage reads it directly.
import { useSyncExternalStore } from 'react';
import { baseLook, fix } from './looks.js';
import { TRAITS, WINS } from './traits.js';
import { openStore, newDoc, check, cleanPics, headOf, pack, uid, why, SCHEMA } from './saves.js';

const KEY = 'papaya-bay-1', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const some = (l, d) => (Array.isArray(l) && l.length ? l : d), arr = v => (Array.isArray(v) ? v : []), copy = v => JSON.parse(JSON.stringify(v));
/** The fewest people a season can run with, and the most the villa holds at once. People who have gone home stay in the game's cast, but take up no room. */
export const LEAST = 4, MOST = 30, KEEP = 80;
/** Make sure a person from an old save has everything a person needs. Everybody here is an adult. */
export const fixPerson = p => ({ id: p.id || uid(), name: String(p.name ?? 'New arrival').slice(0, 28), who: ['m', 'f', 'x'].includes(p.who) ? p.who : 'x', age: Math.max(21, Math.min(60, +p.age || 24)), job: String(p.job || '').slice(0, 40), bio: String(p.bio || '').slice(0, 400), line: String(p.line || '').slice(0, 60), traits: Object.fromEntries(TRAITS.map(([k]) => [k, Math.max(0, Math.min(1, +(p.traits?.[k] ?? 0.5)))])), into: some(['m', 'f', 'x'].filter(k => p.into?.includes?.(k)), ['m', 'f', 'x']), type: arr(p.type).filter(k => WINS.some(t => t[0] === k)).slice(0, 3), likes: arr(p.likes).filter(x => typeof x === 'string').slice(0, 4), secret: String(p.secret || '').slice(0, 120), heavy: !!p.heavy, crush: typeof p.crush === 'string' ? p.crush : null, voice: +(p.voice ?? 0.5), look: fix(p.look), own: true });
export const newPerson = () => fixPerson({ name: '', traits: {}, look: baseLook() });
const looks = L => arr(L).filter(Boolean).slice(0, 40).map(p => ({ id: String(p.id), name: String(p.name || 'Look').slice(0, 40), look: fix(p.look) })), PREFS = { sound: true, music: true, mvol: 0.8, svol: 0.8, quality: 'auto', calm: false, bigText: false, contrast: false, auto: false, skim: false, notices: true, tapes: false, help: true };

/** Pictures taken when no game is open. */
let S, D = null, loose = { pics: {}, shots: [] }; const subs = new Set();
export function boot(hot) {
  const saved = read(), h = hot && hot.v === 2 ? hot : null;
  S = { v: 2, screen: h?.screen && h.screen !== 'show' ? h.screen : 'home', game: h?.game || null, games: [], people: arr(h?.people).map(fixPerson), cast: arr(h?.cast).map(fixPerson), presets: looks(h?.presets || saved.presets), prefs: { ...PREFS, ...(typeof saved.prefs === 'object' ? saved.prefs : {}), ...h?.prefs }, show: h?.show || null, kept: null, trouble: null, saved: 0, air: null, live: [], chips: null, banner: null, draft: h?.draft ? fixPerson(h.draft) : null, draftFor: h?.draftFor || 'people', draftNew: !!h?.draftNew, met: false, left: null, before: h?.before || null, slot: 'day', past: [], next: [], tab: h?.tab || 'face', sub: h?.sub || 'shape', view: 'auto', light: 'studio', tall: false, compare: false, mood: 'morning', place: 'pool', follow: null, cam: 'follow', speed: 1, home: h?.home || null, mine: h?.mine || null, pics: h?.pics || {}, shots: arr(h?.shots), thing: null, paper: null, pen: null, story: null, onair: null, duo: null, near: null, tape: null, notice: null, moments: 0, read: 0, tray: null, clock: 540, lens: null, thought: null, boat: false, emo: { name: 'Neutral', k: 1, manual: {} }, test: { act: 'idle', speed: 0.9, spin: false, scene: 'solo', wind: false }, toast: null, menu: null, find: '', ready: false, progress: 0, note: '', fps: 60 };
}
const byPlayed = L => L.slice().sort((a, b) => b.played - a.played);
/** Open what this browser has kept: every game, everybody the player ever made, and their settings. */
export async function load() {
  D = await openStore(); const [heads, people, presets, moved, left, mine, pics] = await Promise.all([D.list(), D.kv('people'), D.kv('presets'), D.kv('moved'), D.kv('draft'), D.kv('home'), D.kv('pics')]); loose = cleanPics(pics); let P = arr(people).map(fixPerson), H = arr(heads);
  // the first version had one villa with a ready-made cast: keep what the player made there, and the season they were in
  const old = read(); if (!moved && (old.cast || old.show)) { const mine = arr(old.cast).filter(p => p?.own).map(fixPerson); P = [...mine.filter(p => !P.some(q => q.id === p.id)), ...P]; if (old.show?.v === 1 && !old.show.over) try { const { CAST, ARRIVALS } = await import('./cast.js'), all = [...arr(old.cast), ...CAST, ...ARRIVALS], seen = new Set(), cast = all.filter(p => p && old.show.people[p.id] && !seen.has(p.id) && seen.add(p.id)), d = check({ ...newDoc({ name: 'My first season', days: old.show.days }), old: 1, cast, show: { ...old.show, you: null } }, fixPerson); await D.put(d, headOf(d)); H = [...H, headOf(d)]; } catch (e) { console.warn(e); } await D.setKv('moved', 1); await D.setKv('people', P); }
  H = byPlayed(H); set({ games: H, people: S.people.length ? S.people : P, presets: S.presets.length ? S.presets : looks(presets), kept: D.kind, mine: S.mine || mine || null, ...(S.game || S.shots.length ? {} : loose), left: !S.draft && left?.p ? { p: fixPerson(left.p), where: left.where, game: left.game } : null });
  // the game played last is open already, so its people are the ones round the fire
  const last = !S.game && H.find(g => !g.old); if (last) try { await openGame(last.id); } catch (e) { console.warn(e); } return S;
}
/** The game to carry on with, if there is one. */
export const lastGame = s => s.games.find(g => g.id === s.game?.id) || s.games.find(g => !g.old) || null;
/** Whoever is about when no season is on: this game's people, or everybody the player has made. */
export const crowd = (s = S) => (s.game ? s.cast : s.people);
export const get = () => S;
export const set = p => { const n = typeof p === 'function' ? p(S) : p; if (!n) return; S = { ...S, ...n }; subs.forEach(f => f()); };
const sub = f => { subs.add(f); return () => subs.delete(f); };
export const useS = sel => useSyncExternalStore(sub, () => sel(S));
export const listen = sub;
/** How everyday life stands between whoever is about: this game's people, or the player's own characters. */
export const homeOf = (s = S) => (s.game ? s.home : s.mine);
export const keepHome = v => { if (!v) return; set(S.game ? { home: v } : { mine: v }); save(); };
/** Everybody in the game that is open. */
export const everyone = () => S.cast;

/* ---------- saving: after every change, and whenever the player asks ---------- */
let timer, busy = null; export const save = () => { clearTimeout(timer); timer = setTimeout(flush, 300); };
/** Write everything now. True when it worked. Failing to save never breaks play. */
export async function flush() {
  clearTimeout(timer); try { localStorage.setItem(KEY, JSON.stringify({ prefs: S.prefs, presets: S.presets })); } catch { /* private window */ } if (!D) return false; while (busy) await busy; let ok = true;
  busy = (async () => { try { await D.setKv('people', S.people); await D.setKv('presets', S.presets); if (!S.game && S.mine) await D.setKv('home', S.mine); if (!S.game && (S.shots.length || Object.keys(S.pics).length)) await D.setKv('pics', (loose = { pics: S.pics, shots: S.shots })); const g = S.game; if (g) { const now = Date.now(), d = { ...g, schema: SCHEMA, played: now, secs: (g.secs || 0) + Math.min(600, (now - (S.saved || now)) / 1000), cast: S.cast, show: S.show, home: S.home, pics: S.pics, shots: S.shots }, h = headOf(d); await D.put(d, h); set({ game: S.game?.id === d.id ? { ...S.game, played: now, secs: d.secs } : S.game, games: byPlayed([h, ...S.games.filter(x => x.id !== h.id)]), saved: now, trouble: null }); } } catch (e) { ok = false; console.warn(e); if (S.trouble !== why(e)) { set({ trouble: why(e) }); toast(why(e), 5200); } } })(); await busy; busy = null; return ok;
}
/** What survives a page update: everything the player has made or half made. */
export const snapshot = () => ({ v: 2, screen: S.screen, game: S.game, people: S.people, cast: S.cast, presets: S.presets, prefs: S.prefs, show: S.show, home: S.home, mine: S.mine, pics: S.pics, shots: S.shots, draft: S.draft, draftFor: S.draftFor, draftNew: S.draftNew, before: S.before, tab: S.tab, sub: S.sub });

/* ---------- games ---------- */
const meta = d => ({ id: d.id, name: d.name, made: d.made, played: d.played, secs: d.secs, days: d.days, size: d.size || 8, late: d.late || [] });
export async function createGame(o) { await flush(); const d = newDoc(o); set({ game: meta(d), cast: [], show: null, home: null, pics: {}, shots: [], saved: Date.now(), screen: 'cast', follow: null }); await flush(); return d.id; }
export async function openGame(id) { if (S.game?.id === id) return true; await flush(); const raw = await D.get(id); if (!raw) { toast('That game is not in this browser any more.'); set({ games: S.games.filter(g => g.id !== id) }); return false; } const d = check(raw, fixPerson); set({ game: meta(d), cast: d.cast, show: d.show, home: d.home, pics: d.pics, shots: d.shots, saved: Date.now(), follow: null }); return true; }
/** The same people, a clean slate: a new game with copies of everybody and nothing yet between them. */
export async function sequel() { const g = S.game, n = g.name.match(/^(.*?)\s*(\d+)$/), name = n ? `${n[1]} ${+n[2] + 1}` : `${g.name} 2`, d = { ...newDoc({ name, days: g.days, size: Math.max(g.size, S.cast.length) }), late: g.late.slice(), cast: copy(S.cast) }; await flush(); set({ game: meta(d), cast: d.cast, show: null, home: null, pics: {}, shots: [], saved: Date.now(), screen: 'cast', follow: null }); await flush(); }
export const setGame = o => { set({ game: { ...S.game, ...o } }); save(); };
export async function renameGame(id, name) { name = name.trim().slice(0, 32); if (!name) return; if (S.game?.id === id) { set({ game: { ...S.game, name } }); return void flush(); } const d = await D.get(id); if (!d) return; d.name = name; await D.put(d, headOf(d)); set({ games: S.games.map(g => (g.id === id ? { ...g, name } : g)) }); }
export async function copyGame(id) { if (S.game?.id === id) await flush(); const d = await D.get(id); if (!d) return; const n = { ...copy(d), id: uid('g'), name: (d.name + ' copy').slice(0, 32), made: Date.now(), played: Date.now() }; try { await D.put(n, headOf(n)); set({ games: byPlayed([headOf(n), ...S.games]) }); toast('Copied. The two games are separate from here.'); } catch (e) { toast(why(e), 5200); } }
export async function dropGame(id) { if (S.game?.id === id) set({ game: null, cast: [], show: null, home: null, ...loose }); while (busy) await busy; await D.del(id); set({ games: S.games.filter(g => g.id !== id) }); }
export async function exportGame(id) { if (S.game?.id === id) await flush(); const d = await D.get(id); return d ? pack(d) : null; }
export async function importGame(text) { let raw; try { raw = JSON.parse(text); } catch { throw new Error('That is not a Papaya Bay game. Check the whole of it was copied.'); } const d = check(raw, fixPerson); d.id = uid('g'); d.played = Date.now(); await D.put(d, headOf(d)); set({ games: byPlayed([headOf(d), ...S.games]) }); return d; }

/* ---------- people ---------- */
export const putPerson = p => set({ cast: S.cast.some(q => q.id === p.id) ? S.cast.map(q => (q.id === p.id ? p : q)) : [...S.cast, p] });
/** How many people are in the villa or on their way to it. */
export const inside = (s = S) => (s.show && !s.show.over ? s.cast.filter(p => s.show.people[p.id]?.in !== false).length : s.cast.length);
const full = () => (inside() >= MOST || S.cast.length >= KEEP) && (toast(S.show && !S.show.over ? `The villa is full. It holds ${MOST}.` : `The villa holds ${MOST}. Take somebody out first.`), true);
/** Somebody from the player's own characters joins this game as a copy, so changes here stay here. */
export function castPerson(p) { if (full()) return; const d = fixPerson(copy(p)); if (S.cast.some(q => q.id === d.id)) d.id = uid(); putPerson(d); save(); return d; }
export function uncast(id) { set({ cast: S.cast.filter(p => p.id !== id).map(p => (p.crush === id ? { ...p, crush: null } : p)), game: S.game && { ...S.game, late: S.game.late.filter(x => x !== id) } }); save(); }
export const setLate = (id, on) => { set({ game: { ...S.game, late: on ? [...new Set([...S.game.late, id])] : S.game.late.filter(x => x !== id) } }); save(); };
export function dropPerson(id) { set({ people: S.people.filter(p => p.id !== id) }); save(); }
export function copyOf(p) { const d = fixPerson({ ...copy(p), id: uid(), name: (p.name.split(' ')[0] || 'Copy').slice(0, 24) + '-2' }); set({ people: [d, ...S.people] }); save(); return d; }
let tt; export const toast = (text, ms = 2200) => { set({ toast: { text, id: Math.random() } }); clearTimeout(tt); tt = setTimeout(() => set({ toast: null }), ms); };

/* ---------- editing a contestant, with undo ---------- */
export const at = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
const put = (o, ks, v) => { const [k, ...r] = ks, c = Array.isArray(o) ? o.slice() : { ...o }; c[k] = r.length ? put(o[k] ?? {}, r, v) : v; return c; };
let hold = null;
/** Change one thing about the draft. group: edits with the same group within a moment undo together (dragging a slider). */
export function edit(path, v, group = null) {
  const d = S.draft; if (!d) return; const next = typeof path === 'function' ? path(d) : put(d, path.split('.'), v), now = Date.now(), joined = group && hold && hold.group === group && now - hold.t < 900; hold = group ? { group, t: now } : null;
  set({ draft: next, past: joined ? S.past : [...S.past.slice(-79), d], next: [] }); jot();
}
/** Somebody half made is kept too, in case the page closes. */
let jt; const jot = () => { clearTimeout(jt); jt = setTimeout(() => { if (S.draft && D) D.setKv('draft', { p: S.draft, where: S.draftFor, game: S.game?.id || null }).catch(() => {}); }, 1200); };
export const forget = () => { clearTimeout(jt); set({ left: null }); D?.setKv('draft', null).catch(() => {}); };
export const undo = () => { if (!S.past.length) return; hold = null; set({ next: [S.draft, ...S.next].slice(0, 80), draft: S.past[S.past.length - 1], past: S.past.slice(0, -1) }); };
export const redo = () => { if (!S.next.length) return; hold = null; set({ past: [...S.past, S.draft], draft: S.next[0], next: S.next.slice(1) }); };
/** Open the creator. where: 'cast' for this game, 'people' for the player's own characters. */
export const openDraft = (p, where = 'people', fresh = !p) => { const d = p ? copy(p) : newPerson(); forget(); set({ draft: d, draftNew: fresh, met: false, draftFor: where, before: copy(d.look), past: [], next: [], screen: 'create', tab: 'face', sub: 'shape', view: 'auto', compare: false, emo: { name: 'Neutral', k: 1, manual: {} }, slot: 'day', find: '' }); };
/** Keep the draft: in this game if it was opened from one, and always among the player's own characters. False if there is no room. */
export function keepDraft() {
  const d = fixPerson({ ...S.draft, name: S.draft.name.trim() || 'New arrival' }), put = L => (L.some(p => p.id === d.id) ? L.map(p => (p.id === d.id ? d : p)) : [d, ...L]); if (S.draftFor === 'cast') { if (!S.cast.some(p => p.id === d.id) && full()) return false; putPerson(d); }
  set({ people: put(S.people), draft: d, draftNew: false, before: copy(d.look), past: [], next: [] }); forget(); save(); return true;
}
