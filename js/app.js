// Papaya Bay. React draws the interface, React Three Fiber runs the stage, GSAP handles the flourishes.
import * as React from 'react';
import * as THREE from 'three';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ToneMapping, N8AO, SMAA } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor.js';
import { Sparkles } from '@react-three/drei/core/Sparkles.js';
import { boot, load, get, set, save, flush, snapshot } from './store.js';
import { h, useS, useState, useEffect, useRef, Btn, Toast, Logo } from './ui.js';
import { engine, FRONT } from './engine.js';
import { Creator } from './creator.js';
import { Villa, TestRoom } from './screens.js';
import { Home, Games, CastRoom, People } from './front.js';
import { ShowScreen } from './show.js';
import { Salon } from './salon.js';
import { MapView } from './mapview.js';
import { listenTo } from './moments.js';
import { show } from './director.js';

const touch = matchMedia('(pointer:coarse)').matches, small = touch || Math.min(innerWidth, innerHeight) < 620;
const LEVELS = ['low', 'mid', 'high'];
/** What the player asked for, or what this device manages. */
const level = (pref, auto) => (pref === 'auto' ? auto : pref);

function Loop() {
  const gl = useThree(s => s.gl), scene = useThree(s => s.scene), cam = useThree(s => s.camera), size = useThree(s => s.size), n = useRef([0, 0]);
  useFrame((_, dt) => { engine.cam = cam; engine.frame(dt, gl, scene, cam, size.width, size.height); const c = n.current; c[0]++; c[1] += dt; if (c[1] > 1) { const f = Math.round(c[0] / c[1]); if (get().screen === 'test' && Math.abs(f - get().fps) > 1) set({ fps: f }); c[0] = c[1] = 0; } }); return h('primitive', { object: engine.root });
}
/** If effects ever come out black on some graphics chip, notice and switch them off. */
function Guard({ onBlack }) {
  const gl = useThree(s => s.gl), n = useRef(0); useFrame(() => { if (!get().ready || n.current > 40) return; if (++n.current !== 30) return; try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(gl.domElement, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; if (s < 40) onBlack(); } catch { /* cannot read back: leave things alone */ } }, 2); return null;
}
function Effects({ q, island }) {
  if (q === 'low') return null; const kids = []; if (q === 'high') kids.push(h(N8AO, { key: 'ao', halfRes: true, quality: 'performance', aoRadius: island ? 0.7 : 0.16, distanceFalloff: island ? 0.7 : 0.3, intensity: island ? 2.2 : 1.6, color: '#3b1236' }));
  kids.push(h(Bloom, { key: 'bloom', mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, intensity: island ? 0.6 : 0.3, radius: 0.7 }), h(ToneMapping, { key: 'tone', mode: ToneMappingMode.NEUTRAL }), h(Vignette, { key: 'vig', offset: 0.3, darkness: island ? 0.42 : 0.22 })); if (q === 'mid') kids.push(h(SMAA, { key: 'aa' })); return h(EffectComposer, { multisampling: q === 'high' ? 4 : 0 }, ...kids);
}
function Stage() {
  const pref = useS(s => s.prefs.quality), calm = useS(s => s.prefs.calm), ready = useS(s => s.ready), island = useS(s => FRONT.has(s.screen) || s.screen === 'villa' || s.screen === 'show'), night = useS(s => FRONT.has(s.screen) || s.mood === 'evening' || s.mood === 'night'), [auto, setAuto] = useState(small ? 'mid' : 'high'), [fx, setFx] = useState(true), cap = small ? 1.75 : 2, base = Math.min(devicePixelRatio || 1, cap), [res, setRes] = useState(base), q = fx ? level(pref, auto) : 'low', post = q === 'high' || (q === 'mid' && island); // on a phone, the studio screens draw straight to the page: no full-screen passes, just the character
  const slower = () => { if (get().prefs.quality !== 'auto') return; if (res > base * 0.72) setRes(r => Math.max(base * 0.7, r * 0.86)); else setAuto(a => LEVELS[Math.max(0, LEVELS.indexOf(a) - 1)]); };
  return h(Canvas, { shadows: true, dpr: pref === 'low' ? Math.min(base, 1.25) : res, camera: { fov: 24, near: 0.1, far: 900, position: [0, 1, 6] }, gl: { antialias: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }, events: undefined, onCreated: ({ gl }) => { if (gl.debug) gl.debug.onShaderError = (x, prog, vs, fs) => { console.error('Shader refused', x.getShaderInfoLog(vs), x.getShaderInfoLog(fs)); queueMicrotask(() => engine.plainLook()); }; }, style: { position: 'absolute', inset: 0 } }, h(PerformanceMonitor, { onDecline: slower, flipflops: 4, bounds: () => [38, 58] }), h(Loop), ready && post && h(Effects, { q, island, key: q }), ready && post && h(Guard, { onBlack: () => { setFx(false); } }), ready && island && night && !calm && h(Sparkles, { count: 60, scale: [30, 3.4, 20], position: [0, 1.6, 2], size: 3, speed: 0.35, opacity: 0.8, color: '#ffe9a8' }));
}
/** What to do when the 3D stops. Lies over everything, because without a stage there is nothing to play. */
function Oops({ e }) {
  const none = /webgl/i.test(String(e?.message || e)), lighter = () => { set({ prefs: { ...get().prefs, quality: 'low' } }); save(); setTimeout(() => location.reload(), 350); };
  return h('div', { className: 'oops', role: 'alert' }, h('h2', null, none ? 'This browser cannot show 3D' : 'The 3D stage stopped'), h('p', null, none ? 'Papaya Bay is drawn with WebGL 2, which is missing or switched off here. Your contestants are safe. Try another browser, or turn on hardware acceleration in this one.' : 'Your contestants are safe. Try again with lighter graphics; most phones that struggle are fine after that.'), h(Btn, { kind: 'main', onClick: none ? () => location.reload() : lighter }, none ? 'Try again' : 'Use lighter graphics'), h('details', null, h('summary', null, 'What went wrong'), h('pre', null, String(e?.message || e))));
}
/** Keeps a crash in one place. up: hand it over instead of showing it here. */
class Net extends React.Component { constructor(p) { super(p); this.state = {}; } static getDerivedStateFromError(e) { return { e }; } componentDidCatch(e) { console.error(e); this.props.up?.(e); } render() { return this.state.e ? (this.props.up ? null : h(Oops, { e: this.state.e })) : this.props.children; } }
const Loading = () => { const p = useS(s => s.progress), n = useS(s => s.note); return h('main', { className: 'load' }, h(Logo), h('div', { className: 'meter', role: 'progressbar', 'aria-valuenow': Math.round(p * 100), 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: { width: p * 100 + '%' } })), h('p', null, n || 'Unpacking the sun loungers')); };
function App() {
  const [down, setDown] = useState(null);
  const screen = useS(s => s.screen), ready = useS(s => s.ready), big = useS(s => s.prefs.bigText), sharp = useS(s => s.prefs.contrast), calm = useS(s => s.prefs.calm), draft = useS(s => !!s.draft), room = useS(s => !!s.room), game = useS(s => !!s.game), some = useS(s => s.people.length > 0), map = useS(s => !!s.map && (s.screen === 'villa' || s.screen === 'show')); useEffect(() => { for (const [k, v] of [['big', big], ['contrast', sharp], ['calm', calm]]) document.documentElement.classList.toggle(k, !!v); }, [big, sharp, calm]);
  const ui = !ready ? h(Loading) : screen === 'create' && draft ? h(Creator) : screen === 'villa' ? h(Villa) : screen === 'test' && some ? h(TestRoom) : screen === 'hair' && room ? h(Salon) : screen === 'show' ? h(ShowScreen) : screen === 'games' ? h(Games) : screen === 'cast' && game ? h(CastRoom) : screen === 'people' ? h(People) : h(Home);
  return h(React.Fragment, null, h('div', { className: 'stage', 'aria-hidden': true }, h(Net, { up: setDown }, h(Stage))), h('div', { className: 'ui' + (map ? ' mapping' : ''), inert: down ? '' : undefined }, h(Net, null, ui, map && h(MapView))), h(Toast), down && h(Oops, { e: down }));
}
function start(hot) {
  boot(hot); window.__papaya = { engine, get, set }; const root = document.getElementById('app'); document.getElementById('first')?.remove(); createRoot(root).render(h(App)); requestAnimationFrame(() => load().catch(e => console.warn(e)).then(() => engine.prepare(small)).then(() => listenTo(engine, () => show)).catch(e => { console.error(e); window.__fail?.(e); })); addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); window.claude?.hot?.snapshot?.(() => snapshot());
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? null);
