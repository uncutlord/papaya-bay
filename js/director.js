// Starts, resumes and ends a season: the link between the brain, the stage and the screen.
import { Season } from './season.js';
import { run } from './events.js';
import { STOP } from './stage.js';
import { engine } from './engine.js';
import { get, set, save, everyone, toast } from './store.js';
import { act } from './bus.js';

export let show = null;
/** Who would be in: up to ten to start, everybody else and the two on the boat come later. */
export const lineup = (cast, you) => { const L = cast.map(p => p.id), first = you ? [you, ...L.filter(x => x !== you)] : L, own = cast.filter(p => p.own).map(p => p.id), S = [...new Set([...(you ? [you] : []), ...own, ...first])].slice(0, 10); return S; };
export function begin({ you, days, starters }) {
  const cast = everyone(), late = cast.map(p => p.id).filter(id => !starters.includes(id)), S = Season.start({ cast, starters, late: late.sort(() => Math.random() - 0.5).slice(0, 5), you, days, seed: (Math.random() * 1e9) | 0 }); set({ show: JSON.parse(JSON.stringify(S.s)) }); return resume(true);
}
/** Pick up from the last safe moment. People deleted since then have simply gone home. */
export async function resume(fresh) {
  const s = JSON.parse(JSON.stringify(get().show)), cast = everyone(), has = id => cast.some(p => p.id === id); for (const id in s.people) if (!has(id)) s.people[id].in = false; s.pairs = s.pairs.filter(p => has(p.a) && has(p.b)); s.secrets = s.secrets.filter(q => has(q.by) && (!q.about || has(q.about))); s.due = s.due.filter(d => has(d.a) && has(d.b) && (!d.c || has(d.c))); s.late = s.late.filter(has); s.out = s.out.filter(has); s.log = s.log.filter(l => (!l.a || has(l.a)) && (!l.b || has(l.b)) && (!l.c || has(l.c))); if (s.you && !has(s.you)) s.you = null;
  const S = new Season(s, cast); show = S; set({ screen: 'show', follow: null, menu: null, live: [], air: { k: 'wait' } }); const io = engine.open(); io.S = S; engine.life.cast(S.in());
  try { for (const id of S.in()) await engine.life.ensure(id); engine.life.cast(S.in()); if (!fresh && !s.over) { const L = S.before(); if (L.length) await io.previously(L); if (s.step !== 'open') { const f = s.step; s.step = f; await io.back(S); } } if (s.over) await io.end(S); else await run(S, io); if (show === S) finish(); } catch (e) { if (e !== STOP) { console.error(e); toast('The show tripped over a cable. Your season is saved.'); if (show === S) leave(); } }
}
/** Out to the gate, with the season kept for later. */
export function leave() { show = null; engine.close(); set({ screen: 'home', air: null, follow: null }); save(); }
export function finish() { show = null; engine.close(); set({ screen: 'home', show: null, air: null, follow: null }); save(); }
export { act };
