// One small store for the whole app. Components read slices of it; the 3D stage reads it directly.
import { useSyncExternalStore } from 'react';
import { baseLook, fix } from './looks.js';
import { CAST, ARRIVALS, TRAITS } from './cast.js';

const KEY = 'papaya-bay-1', keep = { cast: null, presets: [], prefs: {} };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const some = (l, d) => (Array.isArray(l) && l.length ? l : d);
const copy = v => JSON.parse(JSON.stringify(v));
/** Make sure a person from an old save has everything a person needs. */
export const fixPerson = p => ({ id: p.id || 'p' + Math.random().toString(36).slice(2, 9), name: String(p.name ?? 'New arrival').slice(0, 28), who: ['m', 'f', 'x'].includes(p.who) ? p.who : 'x', age: Math.max(21, Math.min(60, +p.age || 24)), job: String(p.job || '').slice(0, 40), bio: String(p.bio || '').slice(0, 180), line: String(p.line || '').slice(0, 60), traits: Object.fromEntries(TRAITS.map(([k]) => [k, Math.max(0, Math.min(1, +(p.traits?.[k] ?? 0.5)))])), into: some(['m', 'f', 'x'].filter(k => p.into?.includes?.(k)), ['m', 'f', 'x']), likes: (Array.isArray(p.likes) ? p.likes : []).filter(x => typeof x === 'string').slice(0, 4), voice: +(p.voice ?? 0.5), look: fix(p.look), own: !!p.own });
export const newPerson = () => fixPerson({ name: '', traits: {}, look: baseLook(), own: true });

let S; const subs = new Set();
export function boot(hot) {
  const saved = read(), h = hot && hot.v === 1 ? hot : null, cast = some(h?.cast, some(saved.cast, CAST)).filter(Boolean).map(fixPerson);
  S = { v: 1, screen: h?.screen && h.screen !== 'show' ? h.screen : 'home', cast, presets: some(h?.presets, some(saved.presets, [])).filter(Boolean).slice(0, 40).map(p => ({ id: String(p.id), name: String(p.name || 'Look').slice(0, 40), look: fix(p.look) })), prefs: { sound: true, music: true, mvol: 0.8, svol: 0.8, quality: 'auto', calm: false, bigText: false, contrast: false, auto: false, ...(typeof saved.prefs === 'object' ? saved.prefs : {}), ...h?.prefs }, show: h?.show || (saved.show?.v === 1 ? saved.show : null), air: null, live: [], chips: null, banner: null, draft: h?.draft ? fixPerson(h.draft) : null, before: h?.before || null, slot: 'day', past: [], next: [], tab: h?.tab || 'face', sub: h?.sub || 'shape', view: 'auto', light: 'studio', tall: false, compare: false, mood: 'morning', place: 'pool', follow: null, emo: { name: 'Neutral', k: 1, manual: {} }, test: { act: 'idle', speed: 0.9, spin: false, scene: 'solo', wind: false }, toast: null, menu: null, find: '', ready: false, progress: 0, note: '', fps: 60 };
}
export const get = () => S;
export const set = p => { const n = typeof p === 'function' ? p(S) : p; if (!n) return; S = { ...S, ...n }; subs.forEach(f => f()); };
const sub = f => { subs.add(f); return () => subs.delete(f); };
export const useS = sel => useSyncExternalStore(sub, () => sel(S));
export const listen = sub;
/** The cast list plus anybody who might turn up by boat. */
export const everyone = () => [...S.cast, ...ARRIVALS.filter(a => !S.cast.some(p => p.id === a.id))];

/** Saved in this browser only. Failing to save never breaks play. */
let timer; export const save = () => { clearTimeout(timer); timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify({ cast: S.cast, presets: S.presets, prefs: S.prefs, show: S.show })); } catch { /* private window: carry on without saving */ } }, 250); };
/** What survives a page update: everything the player has made or half made. */
export const snapshot = () => ({ v: 1, screen: S.screen, cast: S.cast, presets: S.presets, prefs: S.prefs, show: S.show, draft: S.draft, before: S.before, tab: S.tab, sub: S.sub });
let tt; export const toast = (text, ms = 2200) => { set({ toast: { text, id: Math.random() } }); clearTimeout(tt); tt = setTimeout(() => set({ toast: null }), ms); };

/* ---------- editing a contestant, with undo ---------- */
export const at = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
const put = (o, ks, v) => { const [k, ...r] = ks, c = Array.isArray(o) ? o.slice() : { ...o }; c[k] = r.length ? put(o[k] ?? {}, r, v) : v; return c; };
let hold = null;
/** Change one thing about the draft. group: edits with the same group within a moment undo together (dragging a slider). */
export function edit(path, v, group = null) {
  const d = S.draft; if (!d) return; const next = typeof path === 'function' ? path(d) : put(d, path.split('.'), v), now = Date.now(), joined = group && hold && hold.group === group && now - hold.t < 900; hold = group ? { group, t: now } : null;
  set({ draft: next, past: joined ? S.past : [...S.past.slice(-79), d], next: [] });
}
export const undo = () => { if (!S.past.length) return; hold = null; set({ next: [S.draft, ...S.next].slice(0, 80), draft: S.past[S.past.length - 1], past: S.past.slice(0, -1) }); };
export const redo = () => { if (!S.next.length) return; hold = null; set({ past: [...S.past, S.draft], draft: S.next[0], next: S.next.slice(1) }); };
export const openDraft = p => { const d = p ? copy(p) : newPerson(); set({ draft: d, before: copy(d.look), past: [], next: [], screen: 'create', tab: 'face', sub: 'shape', view: 'auto', compare: false, emo: { name: 'Neutral', k: 1, manual: {} }, slot: 'day', find: '' }); };
export function keepDraft() { const d = { ...S.draft, name: S.draft.name.trim() || 'New arrival' }, i = S.cast.findIndex(p => p.id === d.id), cast = S.cast.slice(); if (i >= 0) cast[i] = d; else cast.unshift(d); set({ cast, draft: d, before: copy(d.look), past: [], next: [] }); save(); return i < 0; }
