// Every game is its own save: a name, the cast its player made, and the season so far.
// Kept in this browser's IndexedDB, with localStorage and then plain memory to fall back on. Nothing here knows about the screen.
export const SCHEMA = 4, uid = (p = 'p') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []), num = (v, d, a = -1e15, b = 1e15) => (Number.isFinite(+v) && v !== null && v !== '' && typeof v !== 'boolean' ? Math.max(a, Math.min(b, +v)) : d), str = (v, n, d = '') => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, n);

const places = v => Math.round(num(v, 8, 4, 30));
export const newDoc = ({ name, days, size } = {}) => { const now = Date.now(); return { schema: SCHEMA, id: uid('g'), name: str(name, 32).trim() || 'Season one', made: now, played: now, secs: 0, days: +days === 10 ? 10 : 5, size: places(size), late: [], cast: [], show: null, home: null, pics: {}, shots: [] }; };
/** Photographs that came with a save. */
export const cleanPics = v => { const pics = {}, all = obj(obj(v).pics); for (const k of Object.keys(all).slice(0, 64)) if (/^i\w{4,20}$/.test(k) && typeof all[k] === 'string' && all[k].length < 90000 && all[k].startsWith('data:image/jpeg;base64,')) pics[k] = all[k]; return { pics, shots: arr(obj(v).shots).filter(p => p && typeof p === 'object' && pics[p.img]).slice(0, 16).map(p => ({ id: str(p.id, 40), img: p.img, ids: arr(p.ids).map(x => str(x, 40)).slice(0, 4), what: p.what ? str(p.what, 12) : null, place: str(p.place, 20), day: num(p.day, 1, 0, 999), phase: num(p.phase, 0, 0, 3) })) }; };
/** Read a save that could have come from anywhere. fixPerson repairs one contestant. Throws a sentence to show. */
export function check(raw, fixPerson) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !Array.isArray(raw.cast)) throw new Error('That is not a Papaya Bay game.'); if (num(raw.schema, 0) > SCHEMA) throw new Error('That game was made by a newer version of Papaya Bay. Reload the page, then try again.');
  const seen = new Set(), now = Date.now(), cast = raw.cast.slice(0, 80).filter(p => p && typeof p === 'object').map(fixPerson).filter(p => !seen.has(p.id) && seen.add(p.id)); let show = raw.show && raw.show.v === 1 && raw.show.people ? raw.show : null; if (show && !Object.keys(show.people).some(id => seen.has(id))) show = null;
  return { schema: SCHEMA, id: str(raw.id, 40).replace(/[^\w-]/g, '') || uid('g'), name: str(raw.name, 32, 'Season one').trim() || 'Season one', made: num(raw.made, now, 0, now + 864e5), played: num(raw.played, now, 0, now + 864e5), secs: num(raw.secs, 0, 0), days: num(raw.days, 5) === 10 ? 10 : 5, size: Math.max(places(raw.size), Math.min(30, cast.length)), old: raw.old ? 1 : 0, late: arr(raw.late).filter(id => seen.has(id)), cast, show, home: raw.home && raw.home.v === 1 && raw.home.home && obj(raw.home.people) === raw.home.people ? raw.home : null, ...cleanPics(raw) };
}
/** What the save list needs to know without opening anything. */
export function headOf(d) {
  const s = d.show, P = s ? Object.keys(s.people).filter(id => s.people[id].in && d.cast.some(p => p.id === id)) : [], name = id => d.cast.find(p => p.id === id)?.name.split(' ')[0];
  return { id: d.id, name: d.name, made: d.made, played: d.played, secs: Math.round(d.secs || 0), days: d.days, size: d.size || 8, old: d.old ? 1 : 0, day: s?.day || 0, phase: s?.phase || 0, over: !!s?.over, on: !!s, cast: d.cast.length, inside: P.length, pairs: (s?.pairs || []).map(p => [name(p.a), name(p.b)]).filter(p => p[0] && p[1]).slice(0, 6), win: s?.win ? s.win.map(name) : null, faces: [...P, ...d.cast.map(p => p.id).filter(id => !P.includes(id))].slice(0, 5).map(id => d.cast.find(p => p.id === id)).filter(Boolean).map(p => ({ id: p.id, name: p.name, look: p.look })) };
}
export const pack = d => JSON.stringify({ papaya: 'game', ...d });

/* ---------- where it is kept ---------- */
const DB = 'papaya-bay', full = e => /quota|full|storage/i.test((e?.name || '') + ' ' + (e?.message || ''));
/** One request or transaction as a promise. */
const done = (r, tx) => new Promise((yes, no) => { const bad = () => no(r.error || new Error('The browser refused to save.')); if (tx) { r.oncomplete = () => yes(); r.onabort = r.onerror = bad; } else { r.onsuccess = () => yes(r.result); r.onerror = bad; } });
async function indexed(factory) {
  const o = factory.open(DB, 1); o.onupgradeneeded = () => { const d = o.result; for (const n of ['saves', 'heads']) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: 'id' }); if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv'); }; const db = await Promise.race([done(o), new Promise((_, no) => { o.onblocked = () => no(new Error('blocked')); setTimeout(() => no(new Error('slow')), 4000); })]); db.onversionchange = () => db.close();
  const write = async (names, f) => { const t = db.transaction(names, 'readwrite'); f(t); await done(t, true); }, get = (n, k) => done(db.transaction(n).objectStore(n).get(k)); await write(['kv'], t => t.objectStore('kv').put(1, 'test'));
  return { kind: 'indexeddb', list: () => done(db.transaction('heads').objectStore('heads').getAll()), get: id => get('saves', id), put: (d, h) => write(['saves', 'heads'], t => { t.objectStore('saves').put(d); t.objectStore('heads').put(h); }), del: id => write(['saves', 'heads'], t => { t.objectStore('saves').delete(id); t.objectStore('heads').delete(id); }), kv: k => get('kv', k), setKv: (k, v) => write(['kv'], t => t.objectStore('kv').put(v, k)) };
}
function local(ls) {
  const S = 'papaya-save:', H = 'papaya-heads', K = 'papaya-kv:', read = k => { try { return JSON.parse(ls.getItem(k)); } catch { return null; } }; ls.setItem('papaya-test', '1'); ls.removeItem('papaya-test');
  return { kind: 'local', list: async () => arr(read(H)), get: async id => read(S + id), put: async (d, h) => { ls.setItem(S + d.id, JSON.stringify(d)); ls.setItem(H, JSON.stringify([...arr(read(H)).filter(x => x.id !== d.id), h])); }, del: async id => { ls.removeItem(S + id); ls.setItem(H, JSON.stringify(arr(read(H)).filter(x => x.id !== id))); }, kv: async k => read(K + k), setKv: async (k, v) => ls.setItem(K + k, JSON.stringify(v)) };
}
const memory = () => { const S = new Map(), H = new Map(), K = new Map(), c = v => (v === undefined ? v : JSON.parse(JSON.stringify(v))); return { kind: 'memory', list: async () => [...H.values()].map(c), get: async id => c(S.get(id)), put: async (d, h) => { S.set(d.id, c(d)); H.set(d.id, c(h)); }, del: async id => { S.delete(id); H.delete(id); }, kv: async k => c(K.get(k)), setKv: async (k, v) => { K.set(k, c(v)); } }; };
export const why = e => (full(e) ? 'This browser has run out of room. Delete a game you do not need, then save again.' : 'This browser would not save that. Your game carries on, but it may not be here next time.');
/** Opens the best place this browser offers. */
export async function openStore(env = globalThis) { for (const f of [async () => { if (!env.indexedDB) throw 0; return indexed(env.indexedDB); }, async () => local(env.localStorage), async () => memory()]) try { return await f(); } catch { /* try the next place */ } return memory(); }
