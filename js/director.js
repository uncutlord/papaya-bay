// Starts, resumes and leaves a season: the link between the brain, the stage and the screen.
import { Season } from './season.js';
import { carry } from './home.js';
import { run } from './events.js';
import { STOP } from './stage.js';
import { engine } from './engine.js';
import { get, set, save, everyone, openGame, toast } from './store.js';
import { act } from './bus.js';

export let show = null;
const clone = v => JSON.parse(JSON.stringify(v));
/** A new season with the people of this game. starters are there from day one, late ones come by boat. Nobody is the main character. */
export function begin({ days, starters, late = [] }) { const S = Season.start({ cast: everyone(), starters, late, you: null, days, seed: (Math.random() * 1e9) | 0 }); carry(S, get().home); set({ show: clone(S.s) }); save(); return resume(true); }
let busy = false;
/** Open a saved game and go to wherever it had got to. */
export async function carryOn(id) { if (busy) return; busy = true; try { if (!(await openGame(id))) return; } finally { busy = false; } if (get().show) return resume(); set({ screen: 'cast' }); }
/** Pick up from the last safe moment. People taken out since then have simply gone home. */
export async function resume(fresh) {
  const s = clone(get().show), cast = everyone(), has = id => cast.some(p => p.id === id); for (const id in s.people) if (!has(id)) s.people[id].in = false; s.pairs = s.pairs.filter(p => has(p.a) && has(p.b)); s.secrets = s.secrets.filter(q => has(q.by) && (!q.about || has(q.about))); s.due = s.due.filter(d => has(d.a) && has(d.b) && (!d.c || has(d.c))); s.late = s.late.filter(has); s.out = s.out.filter(has); s.boat = [...new Set([...(s.boat || []), ...(fresh ? [] : cast.map(p => p.id).filter(id => !s.people[id] && !s.late.includes(id)))])].filter(has); s.log = s.log.filter(l => (!l.a || has(l.a)) && (!l.b || has(l.b)) && (!l.c || has(l.c))); if (s.you && !has(s.you)) s.you = null; if (s.star && !has(s.star)) s.star = null;
  const S = new Season(s, cast); show = S; set({ screen: 'show', follow: null, menu: null, live: [], air: { k: 'wait' } }); const io = engine.open(); io.S = S; engine.life.cast(S.in());
  try { for (const id of S.in()) { if (!engine.life.list.some(r => r.p.id === id)) set({ note: `Getting ${S.name(id)} ready` }); await engine.life.ensure(id); if (show !== S) return; } set({ note: '' }); engine.life.cast(S.in()); if (!fresh && !s.over) { const L = S.before(); if (L.length) await io.previously(L); if (s.step !== 'open') await io.back(S); } if (s.over) await io.end(S); else await run(S, io); if (show === S) leave(); } catch (e) { if (e !== STOP) { console.error(e); toast('The show tripped over a cable. Your season is saved.'); if (show === S) leave(); } }
}
/** Send people over to a season that is on: their boat comes in as soon as the player is free. */
export function sendIn(people) { const S = show; if (!S) return; for (const p of people) S.P[p.id] = p; act('air', { do: 'boat', ids: people.map(p => p.id) }); }
/** Out to the main menu, or to screen, with the season kept for later. */
export function leave(screen = 'home') { show = null; engine.close(); set({ screen, note: '', air: null, follow: null }); save(); }
/** Day one again, with the same people. */
export function restart() { leave('cast'); set({ show: null }); save(); }
export { act };
