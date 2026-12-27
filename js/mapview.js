// The map: the island from above, a sign on every part of it, and everybody's face where they are right now.
import * as THREE from 'three';
import { h, useState, useEffect, useRef, Btn, Icon, Portrait, useS, set, sfx } from './ui.js';
import { crowd } from './store.js';
import { engine } from './engine.js';
import { PLACES, AREAS, areaOf } from './places.js';
import { act } from './bus.js';
import { View } from './screens.js';

/** The strip of places: the map, then everywhere in the part of the island you are looking at. */
export function PlaceRail({ place, on = true, cls = '', children }) {
  const rail = useRef(null), a = areaOf(place); useEffect(() => { rail.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }, [place, on]);
  return h('nav', { className: 'strip places ' + cls, ref: rail, 'aria-label': `Places: ${a.name}` }, h('button', { type: 'button', className: 'chip with to-map', onClick: () => { sfx('swish'); set({ map: 'all' }); } }, h(Icon, { n: 'map', s: 21 }), 'Map'), a.places.map(k => h('button', { key: k, type: 'button', className: 'chip' + (place === k && on ? ' on' : ''), 'aria-pressed': place === k && on, onClick: () => { sfx('tick'); act('go', k); } }, PLACES[k].name)), children);
}
/** Where everybody is, looked up now and then. */
function useWhere(ms = 700) {
  const [w, setW] = useState({}); useEffect(() => { const f = () => { const o = {}; for (const r of engine.life?.list || []) if (!r.off) o[r.p.id] = engine.life.whereabouts(r); setW(p => (JSON.stringify(p) === JSON.stringify(o) ? p : o)); }; f(); const t = setInterval(f, ms); return () => clearInterval(t); }, []); return w;
}
const v = new THREE.Vector3();
/** Keep each sign over its place, and the signs off each other. */
function hang(box) {
  const cam = engine.cam, W = innerWidth, H = innerHeight, f = engine.free; if (!cam || !box || !f) return; const L = []; for (const el of box.children) { const [x, y, z] = el.dataset.at.split(',').map(Number); v.set(x, y, z).project(cam); const w = el.offsetWidth, k = el.offsetHeight, X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; L.push({ el, x: X, y: Y, X, Y, w, k, out: v.z > 1 || X < -60 || X > W + 60 || Y < f.y - 40 || Y > f.y + f.h + 40 }); }
  const S = L.filter(o => !o.out).sort((a, b) => a.y - b.y); for (const o of S) { o.x = Math.min(W - o.w / 2 - 6, Math.max(o.w / 2 + 6, o.x)); o.y = Math.min(f.y + f.h - o.k / 2 - 4, Math.max(f.y + o.k / 2 + 4, o.y)); }
  for (let n = 0; n < 10; n++) for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j], dx = (a.w + b.w) / 2 + 5 - Math.abs(a.x - b.x), dy = (a.k + b.k) / 2 + 5 - Math.abs(a.y - b.y); if (dx <= 0 || dy <= 0) continue; if (dy < dx * 1.4) { const q = dy / 2 * (a.y <= b.y ? 1 : -1); a.y -= q; b.y += q; } else { const q = dx / 2 * (a.x <= b.x ? 1 : -1); a.x -= q; b.x += q; } }
  for (const o of L) { o.el.style.visibility = o.out ? 'hidden' : 'visible'; if (!o.out) o.el.style.transform = `translate(${(o.x - o.w / 2).toFixed(1)}px,${(o.y - o.k / 2).toFixed(1)}px)`; }
}
export function MapView() {
  const map = useS(s => s.map), cast = useS(crowd), where = useWhere(), box = useRef(null), area = AREAS.find(a => a.id === map), signs = area ? area.places.map(k => [k, PLACES[k].name, PLACES[k].at, cast.filter(p => where[p.id] === k)]) : AREAS.map(a => [a.id, a.name, a.at, cast.filter(p => PLACES[where[p.id]]?.area === a.id)]), key = signs.map(s => s[0] + s[3].length).join();
  useEffect(() => { let on = true; const f = () => { if (!on) return; hang(box.current); requestAnimationFrame(f); }; f(); return () => { on = false; }; }, []); useEffect(() => { hang(box.current); }, [key]);
  useEffect(() => { const k = e => { if (e.key === 'Escape') back(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [map]); useEffect(() => () => requestAnimationFrame(() => dispatchEvent(new Event('resize'))), []);
  const close = () => { sfx('swish'); set({ map: null }); }, back = () => (area ? (sfx('swish'), set({ map: 'all' })) : close()), go = k => { sfx('tap'); area ? act('go', k) : set({ map: k }); }, tap = (x, y) => { let best = null, d = 70; for (const el of box.current.children) { const r = el.getBoundingClientRect(), q = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y); if (el.style.visibility !== 'hidden' && q < d) { d = q; best = el.dataset.k; } } if (best) go(best); };
  return h('main', { className: 'map' }, h('div', { className: 'bar' }, h(Btn, { icon: 'back', label: area ? 'Whole island' : 'Close the map', kind: 'float', onClick: back }), h('h2', { className: 'where' }, area ? area.name : 'The island'), area && h(Btn, { icon: 'close', label: 'Close the map', kind: 'float', onClick: close })),
    h(View, { pan: 1, onTap: tap, label: 'Map. Drag to move, pinch to zoom, tap a sign to go there.' }),
    h('div', { className: 'signs', ref: box }, signs.map(([k, name, at, ids]) => h('button', { key: k, type: 'button', className: 'sign' + (ids.length ? ' busy' : ''), 'data-k': k, 'data-at': at.join(), 'aria-label': `${name}. ${ids.length ? ids.map(p => p.name.split(' ')[0]).join(', ') : 'Nobody here'}`, onClick: () => go(k) }, h('b', null, name), ids.length > 0 && h('span', { className: 'mugs' }, ids.slice(0, 3).map(p => h(Portrait, { key: p.id, p, size: 96, bg: '#ffd98f' })), ids.length > 3 && h('i', null, '+' + (ids.length - 3)))))),
    h('div', { className: 'map-foot' }, cast.length ? h('div', { className: 'strip whos', role: 'group', 'aria-label': 'Find somebody' }, cast.map(p => h('button', { key: p.id, type: 'button', className: 'mug', onClick: () => { sfx('tap'); set({ map: null, follow: p.id }); } }, h(Portrait, { p, bg: '#ffd98f' }), h('b', null, p.name.split(' ')[0] || 'New'), h('small', null, PLACES[where[p.id]]?.name || 'On the way')))) : h('p', { className: 'nudge' }, 'Tap a sign to look around.')));
}
