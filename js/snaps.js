// Real photographs of the island. A picture is drawn into a corner of the canvas at the start of a frame, copied out, and painted over before anybody sees it.
// Pictures are kept with the game under a short name, so that ten people can have a copy of the same one.
import * as THREE from 'three';
import { get, set, save } from './store.js';

const N = 480, OUT = 240, MOST = 40, V = () => new THREE.Vector3();
export class Snaps {
  constructor(engine) { this.e = engine; this.jobs = []; this.cam = new THREE.PerspectiveCamera(30, 1, 0.12, 400); }
  /** Two people as somebody else sees them. r: who is holding the camera, or null for the player's own view. done(name) */
  of(r, ids, done, eye) { if (this.jobs.length > 5) return void done?.(null); this.jobs.push({ r, ids, done, eye }); }
  aim(j, main) {
    const c = this.cam, L = this.e.life, S = j.ids.map(id => L.list.find(q => q.p.id === id)).filter(q => q && !q.off); if (!j.r && !j.eye) { const k = Math.min(1, main.aspect || 1), t = Math.tan((main.fov || 34) * Math.PI / 360) * k; c.position.copy(main.position); c.fov = Math.atan(Math.max(0.12, t)) * 360 / Math.PI; c.lookAt(this.e.v); c.updateProjectionMatrix(); return true; } if (!S.length) return false;
    // everybody has to be in it: the left and right of the outermost heads, the top of the tallest hair, and most of the shortest body
    const eye = j.r ? j.r.av.face(V(), -0.05) : main.position.clone(), f = V(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let a0 = null, lo = 1e9, hi = -1e9, up = -1e9, dn = 1e9; for (const q of S) { q.av.face(f); const x = f.x - eye.x, z = f.z - eye.z, d = Math.max(0.7, Math.hypot(x, z)), a = Math.atan2(x, z), w = Math.atan(0.4 / d); a0 ??= a; const o = wrap(a - a0); lo = Math.min(lo, o - w); hi = Math.max(hi, o + w); up = Math.max(up, Math.atan((f.y + 0.44 - eye.y) / d)); dn = Math.min(dn, Math.atan((f.y - 0.66 - eye.y) / d)); }
    const yaw = a0 + (lo + hi) / 2, pit = (up + dn) / 2, half = Math.max((hi - lo) / 2, (up - dn) / 2); c.position.copy(eye); c.fov = Math.min(82, Math.max(12, half * 360 / Math.PI * 1.07)); c.lookAt(eye.x + Math.sin(yaw) * Math.cos(pit), eye.y + Math.sin(pit), eye.z + Math.cos(yaw) * Math.cos(pit)); c.updateProjectionMatrix(); return true;
  }
  /** Take one waiting picture. */
  step(gl, scene, main) {
    const j = this.jobs[0]; if (!j || !scene) return; const el = gl.domElement, n = Math.min(N, el.width, el.height) & ~1; if (n < 100) return; this.jobs.shift(); if (!this.aim(j, main)) return void j.done?.(null); const e = this.e, dpr = gl.getPixelRatio(), v = new THREE.Vector2(), tm = gl.toneMapping, ac = gl.autoClear, sh = gl.shadowMap.autoUpdate, hid = [e.fx.mesh, j.r?.av.group].filter(Boolean).map(m => [m, m.visible]); gl.getSize(v); let name = null;
    try {
      for (const [m] of hid) m.visible = false; e.island.part(this.cam, e.v); gl.shadowMap.autoUpdate = false; gl.setRenderTarget(null); gl.setViewport(0, 0, n / dpr, n / dpr); gl.setScissor(0, 0, n / dpr, n / dpr); gl.setScissorTest(true); gl.autoClear = true; gl.toneMapping = THREE.NeutralToneMapping; gl.render(scene, this.cam); const c = document.createElement('canvas'); c.width = c.height = OUT; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(el, 0, el.height - n, n, n, 0, 0, OUT, OUT); name = keepPic(c.toDataURL('image/jpeg', 0.76));
    } catch (err) { console.warn(err); } finally { for (const [m, was] of hid) m.visible = was; gl.setScissorTest(false); gl.setViewport(0, 0, v.x, v.y); gl.setScissor(0, 0, v.x, v.y); gl.toneMapping = tm; gl.autoClear = ac; gl.shadowMap.autoUpdate = sh; e.island.part(main, e.v); } j.done?.(name);
  }
}
/** Which pictures anybody still has: in a pocket, lying about, or in the player's album. */
const used = () => { const s = get(), out = new Set((s.shots || []).map(p => p.img)); for (const S of [s.game ? s.home : s.mine, s.show]) { for (const x of S?.things?.L || []) for (const k of (x.shot || x.clip)?.imgs || []) out.add(k); for (const o of (S?.outs?.L || []).slice(-8)) if (o.img) out.add(o.img); } return out; };
let n = 0;
/** Put a picture with the game. Returns its name. */
export function keepPic(url) { const s = get(), pics = { ...s.pics }, name = 'i' + Date.now().toString(36) + (n = (n + 1) % 1296).toString(36); pics[name] = url; const L = Object.keys(pics); if (L.length > MOST) { const u = used(); for (const k of L) if (k !== name && !u.has(k)) delete pics[k]; const M = Object.keys(pics); for (const k of M.slice(0, Math.max(0, M.length - MOST - 8))) if (k !== name) delete pics[k]; } set({ pics }); return name; }
/** The player takes a picture of what is on the screen. */
export function snapNow(engine) { return new Promise(yes => engine.snaps.of(null, [], img => { if (!img) return yes(null); const s = get(), H = engine.days?.H, near = engine.life.list.filter(r => !r.off && r.av.visible !== false && r.pos.distanceTo(engine.v) < 2.8).sort((a, b) => a.pos.distanceTo(engine.v) - b.pos.distanceTo(engine.v)).slice(0, 3), t = engine.life.talks.find(q => near.includes(q.a) && near.includes(q.b)), p = { id: 'p' + img, img, ids: t ? [t.a.p.id, t.b.p.id] : near.map(r => r.p.id), what: t ? (t.a.state === 'held' ? 'kiss' : t.what) : null, place: s.place, day: H?.s.day || 1, phase: H?.s.phase || 0 }; set({ shots: [p, ...(s.shots || [])].slice(0, 16) }); save(); yes(p); })); }
export const dropShot = id => { set({ shots: (get().shots || []).filter(p => p.id !== id) }); save(); };
