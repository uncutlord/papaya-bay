// Thumbnails drawn by the real character system. Every picture in the creator is the player's own contestant
// wearing that option. One is rendered at the start of a frame, copied out, and cached.
import * as THREE from 'three';
import { Avatar, propMat } from './avatar.js';
import { TOON } from './toon.js';

const N = 288;
/** Framings: what each kind of thumbnail looks at. f(avatar) gives centre y and height in metres. */
const FRAMES = {
  head: a => [a.F.hc - 0.01, 0.78 * a.F.hs, 0.35], mug: a => [a.F.hc - 0.03 * a.F.hs, 0.64 * a.F.hs, 0.14], hair: a => [a.F.hc - 0.03, 1.02 * a.F.hs, 0.55], hat: a => [a.F.hc + 0.075 * a.F.hs, 1.12 * a.F.hs, 0.5], back: a => [a.F.hc - 0.06, 1.08 * a.F.hs, 2.6], eyes: a => [a.F.hc + (a.HD.eyeY + 0.004) * a.F.hs, 0.22 * a.F.hs, 0.02, a.HD.eyeX * a.F.hs * 1.02], brows: a => [a.F.hc + (a.HD.eyeY + 0.06) * a.F.hs, 0.24 * a.F.hs, 0.02, a.HD.eyeX * a.F.hs * 0.98], nose: a => [a.F.hc + (a.HD.noseY + 0.01) * a.F.hs, 0.2 * a.F.hs, 0.22], mouth: a => [a.F.hc + (a.HD.mouthY + 0.008) * a.F.hs, 0.21 * a.F.hs, 0.08], jaw: a => [a.F.hc + (a.HD.mouthY - 0.05) * a.F.hs, 0.62 * a.F.hs, 0.5], ear: a => [a.F.hc + (a.HD.earY - 0.062) * a.F.hs, 0.32 * a.F.hs, 1.15, a.HD.W * a.F.hs * 0.7], face: a => [a.F.hc - 0.05 * a.F.hs, 0.6 * a.F.hs, 0.12], neck: a => [a.F.sh + 0.005, 0.34, 0.1],
  top: a => [a.F.hip + 0.17, 0.56, 0.3], coat: a => [a.F.hip + 0.1, 0.74, 0.3], waist: a => [a.F.hip + 0.06, 0.44, 0.3], scarf: a => [a.F.hip + 0.24, 0.46, 0.25], bag: a => [a.F.hip + 0.14, 0.72, 2.55], socks: a => [a.F.hip * 0.46, 0.44, 0.45], outfit: a => [a.F.hip + 0.015, 0.86, 0.3], bottom: a => [a.F.hip * 0.62, 0.62, 0.35], shoes: a => [0.09, 0.3, 0.6], full: a => [a.height / a.F.scale * 0.5, a.height / a.F.scale * 1.1, 0.3], portrait: a => [a.F.hc - 0.08, 1.05 * a.F.hs, 0.28],
};
export class Thumbs {
  constructor() { this.jobs = new Map(); this.cache = new Map(); }
  init() {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(16, 1, 0.1, 40); this.hemi = new THREE.HemisphereLight('#f2f6ff', '#dba08d', 2.15); this.key = new THREE.DirectionalLight('#fff3e2', 2.6); this.key.position.set(2.2, 3.4, 5); this.scene.add(this.hemi, this.key);
  }
  /** Ask for a picture. o: { make, frame, slot, bg, emo }. done(canvas) is called now if cached, or when it is ready. Returns a cancel function. */
  ask(key, o, done) {
    const hit = this.cache.get(key); if (hit) { this.cache.delete(key); this.cache.set(key, hit); done(hit); return () => {}; }
    const j = this.jobs.get(key) || { key, ...o, subs: new Set() }; j.subs.add(done); this.jobs.set(key, j); return () => { j.subs.delete(done); if (!j.subs.size) this.jobs.delete(key); };
  }
  /** Something on its own, seen from a little above. Flat things are tipped up so that they can be read. */
  still(j) { const g = j.model(); if (!this.mesh) { this.mesh = new THREE.Mesh(g, propMat()); this.scene.add(this.mesh); } const m = this.mesh; m.geometry = g; m.visible = true; if (this.av) this.av.group.visible = false; const P = g.attributes.position.array, lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < P.length; i++) { const c = i % 3; if (P[i] < lo[c]) lo[c] = P[i]; if (P[i] > hi[c]) hi[c] = P[i]; } const w = hi[0] - lo[0], y = hi[1] - lo[1], z = hi[2] - lo[2], flat = y < 0.35 * Math.min(w, z) || y < 0.03; m.rotation.set(flat ? 0.95 : 0.12, flat ? -0.22 : -0.42, 0, 'XYZ'); m.position.set(0, 0, 0); const r = Math.hypot(w, y, z) / 2, d = r * 1.06 / Math.tan(8 * Math.PI / 180); this.cam.position.set(0, (flat ? 0.02 : y / 2) + d * 0.16, d); this.cam.lookAt(0, flat ? 0.0 : y / 2, 0); this.cam.updateProjectionMatrix(); this.scene.background = new THREE.Color(j.bg || '#e6f7f5'); }
  /** Render waiting pictures for up to ms milliseconds. */
  step(gl, ms = 10) {
    if (!this.jobs.size || gl.domElement.height < N || gl.domElement.width < N) return; if (!this.scene) this.init(); const t0 = performance.now(), dpr = gl.getPixelRatio(), v = new THREE.Vector2(); gl.getSize(v); const tm = gl.toneMapping, ac = gl.autoClear, keep = [TOON.uRim.value.clone(), TOON.uRimK.value, TOON.uKey.value.clone(), TOON.uKeyC.value.clone()], fill = TOON.uFill.value.clone();
    TOON.uRim.value.set('#ffdcc4'); TOON.uRimK.value = 0.5; TOON.uKey.value.set(0.34, 0.52, 0.77).normalize(); TOON.uKeyC.value.set('#fff6e6'); TOON.uFill.value.setRGB(0, 0, 0); const sh = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.setRenderTarget(null); gl.setViewport(0, 0, N / dpr, N / dpr); gl.setScissor(0, 0, N / dpr, N / dpr); gl.setScissorTest(true); gl.autoClear = true; gl.toneMapping = THREE.NeutralToneMapping;
    try {
      for (const j of [...this.jobs.values()]) {
        if (j.model) { this.still(j); } else { if (this.mesh) this.mesh.visible = false; const look = j.make(); if (!this.av) { this.av = new Avatar(look, j.slot || 'day', { face: 512, q: 0.7 }); this.scene.add(this.av.group); } const a = this.av; a.set(look, j.slot || 'day'); a.t = 0.3; a.X.nextBlink = 9; a.X.blinkT = a.X.winkT = -1; a.nextGaze = 9; a.gazeT = [0, 0]; a.gaze = [0, 0]; a.pose = 'stand'; a.fresh = true; a.feel_(j.emo || 'Neutral'); a.look3 = null; a.group.rotation.y = 0; a.group.visible = true; a.update(0, true);
        const [y, h, az, x = 0] = (FRAMES[j.frame] || FRAMES.head)(a), S = a.F.scale, d = h * S / 2 / Math.tan(8 * Math.PI / 180); this.cam.position.set(x * S + Math.sin(az) * d, y * S + d * 0.04, Math.cos(az) * d); this.cam.lookAt(x * S, y * S, 0); this.cam.updateProjectionMatrix(); this.scene.background = new THREE.Color(j.bg || '#dff6f3'); } gl.render(this.scene, this.cam);
        const c = document.createElement('canvas'); c.width = c.height = N / 2; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(gl.domElement, 0, gl.domElement.height - N, N, N, 0, 0, N / 2, N / 2); this.cache.set(j.key, c); if (this.cache.size > 420) this.cache.delete(this.cache.keys().next().value); this.jobs.delete(j.key); for (const f of j.subs) f(c); if (performance.now() - t0 > ms) break;
      }
    } finally { gl.setScissorTest(false); gl.setViewport(0, 0, v.x, v.y); gl.setScissor(0, 0, v.x, v.y); gl.toneMapping = tm; gl.autoClear = ac; gl.shadowMap.autoUpdate = sh; [TOON.uRim.value, , TOON.uKey.value, TOON.uKeyC.value].forEach((u, i) => u?.copy?.(keep[i])); TOON.uRimK.value = keep[1]; TOON.uFill.value.copy(fill); }
  }
}
export const thumbs = new Thumbs();
/** Short fingerprint for cache keys. */
export const mark = o => { const s = typeof o === 'string' ? o : JSON.stringify(o); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i); return (h >>> 0).toString(36); };
