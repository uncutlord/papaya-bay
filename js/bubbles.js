// The bubbles over people's heads, and the big one that opens when somebody is asked.
import { h, useEffect, useRef, useS } from './ui.js';
import { engine } from './engine.js';
import { crowd } from './store.js';
import { Bubble } from './doodles.js';
import { cover } from './minds.js';

/** L: [{ id, k, n }], people with something on their mind. Tapping one asks. */
export function Bubbles({ L, ask }) {
  const box = useRef(null), all = useS(crowd), name = id => all.find(p => p.id === id)?.name.split(' ')[0] || 'Somebody'; useEffect(() => { let on = true; const f = () => { if (!on) return; requestAnimationFrame(f); const c = engine.cam, W = innerWidth, H = innerHeight, v = engine.free; if (!c || !box.current || !v) return; const used = []; for (const el of box.current.children) { const p = engine.above(el.dataset.id, c, W, H), r = engine.life?.list.find(q => q.p.id === el.dataset.id), d = r ? r.pos.distanceTo(engine.v) : 99, ok = r && !r.off && !r.dozing && r.state !== 'held' && !r.at?.job?.o && !(r.talk?.big > 0) && p && d < 12 && p[0] > -10 && p[0] < W + 10 && p[1] > v.y - 40 && p[1] < v.y + v.h + 60, k = Math.max(0.62, Math.min(1, 2.9 / (engine.rig.b.h * engine.rig.zoom || 3))), w = 104 * k, left = p && p[0] + w * 1.02 > W - 4; if (!ok) { el.style.visibility = 'hidden'; continue; } const x = Math.max(4, Math.min(W - w - 4, p[0] + (left ? -w * 0.98 : -w * 0.02))), top = Math.max(v.y + 2, engine.lid || 0); let y = Math.max(top, p[1] - w * 0.86 + 6 * k); for (const [a, b] of used) if (Math.abs(a - x) < w * 0.8 && Math.abs(b - y) < w * 0.62) y = Math.max(top, b - w * 0.66); used.push([x, y]); el.style.visibility = 'visible'; el.classList.toggle('flip', left); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`; } }; f(); return () => { on = false; }; }, []);
  return h('div', { className: 'minds', ref: box }, L.map(m => h('button', { key: m.id, type: 'button', 'data-id': m.id, className: 'mind', 'aria-label': `${name(m.id)} has something on their mind`, onClick: () => ask(m.id) }, h(Bubble, { kind: cover(m.k), seed: m.n + 1, size: 104 }), h(Bubble, { kind: cover(m.k), seed: m.n + 1, size: 104, flip: true }))));
}
/** The one bubble that has been opened. */
export function Thought() {
  const t = useS(s => s.thought), box = useRef(null); useEffect(() => { if (!t) return; let id; const f = () => { id = requestAnimationFrame(f); const v = engine.free, b = box.current, p = b && v && engine.above(t.id, engine.cam, innerWidth, innerHeight); if (!p) return; const w = b.offsetWidth; b.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, p[0] + w * 0.04)).toFixed(1)}px,${Math.max(v.y + 4, engine.lid || 0, p[1] - w * 0.62).toFixed(1)}px)`; }; f(); return () => cancelAnimationFrame(id); }, [t]);
  return t && h('div', { className: 'thought', ref: box, key: t.n || t.id, 'aria-hidden': true }, h(Bubble, { kind: t.kind, seed: 41, size: 170, open: true }));
}
/** Names over heads. In a crowd the nearest ones win, and nobody's name lies on top of another. */
export function Tags({ L, me }) {
  const box = useRef(null), who = useS(s => s.follow), all = useS(crowd), name = id => all.find(p => p.id === id)?.name.split(' ')[0] || 'New arrival';
  useEffect(() => { let on = true; const f = () => { if (!on) return; requestAnimationFrame(f); const c = engine.cam, W = innerWidth, H = innerHeight; if (!c || !box.current) return; const Q = []; for (const el of box.current.children) { const r = engine.life?.list.find(q => q.p.id === el.dataset.id), d = r && !r.off ? r.pos.distanceTo(engine.v) : 99, p = d < 9 && !engine.speaking?.has(el.dataset.id) && engine.above(el.dataset.id, c, W, H); if (p && p[0] > 0 && p[0] < W && p[1] > 60) Q.push([el.dataset.id === who ? -1 : d, el, p, el.offsetWidth]); else el.style.opacity = 0; } Q.sort((a, b) => a[0] - b[0]); const seen = []; for (const [, el, [x, y], w] of Q) { const ok = !seen.some(([a, b, v]) => Math.abs(a - x) < (v + w) / 2 + 3 && Math.abs(b - y) < 25); el.style.opacity = ok ? 1 : 0; if (ok) seen.push([x, y, w]); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }; f(); return () => { on = false; }; }, [who]);
  return h('div', { className: 'tags', ref: box, 'aria-hidden': true }, L.map(id => h('div', { key: id, 'data-id': id, className: 'tag' + (who === id ? ' on' : '') + (id === me ? ' me' : '') }, name(id))));
}
