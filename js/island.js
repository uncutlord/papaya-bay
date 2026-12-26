// The island as a stage set: villa, terrain, planting, water, fire, sky and the lamps that follow the time of day.
import * as THREE from 'three';
import * as W from './world.js';
import * as V from './villa.js';
import { Nav } from './nav.js';
import { TOON } from './toon.js';
const { PLACES, POOL, FIRE, TUB, SEA, POOL_Y } = V;
export class Island {
  constructor(small) {
    const root = this.root = new THREE.Group(), M = this.M = W.makeMaterials(), v = this.v = V.buildVilla(), add = m => { root.add(m); return m; };
    this.wires = []; for (const m of [...W.meshes(v.g, M), ...W.meshes(V.buildTerrain(), M)]) { add(m); if (['wire', 'bulbs', 'post'].includes(m.name)) this.wires.push(m); } const put = (g, l, fn) => W.instanced(g, M, l, fn, { cast: true }).map(add);
    this.palms = put(V.buildPalm(), v.palms, (d, p) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(0, p[5], p[4] * 0.4); d.scale.setScalar(p[3]); }); for (const k of [0, 1]) put(V.buildBush(k), v.bushes.filter(b => (b[5] < 0.35 && b[2] > -17 ? 1 : 0) === k), (d, p) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(0, p[4], 0); d.scale.setScalar(p[3]); });
    const sky = add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.skyMaterial())); sky.frustumCulled = false; sky.renderOrder = -10; const sea = add(new THREE.Mesh(W.seaGeometry(), W.seaMaterial())); sea.position.y = SEA; sea.frustumCulled = false;
    const pts = Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2, R = V.poolR(a); return [POOL.x + Math.cos(a) * R, POOL.z + Math.sin(a) * R]; }); add(new THREE.Mesh(W.fanGeometry(pts, POOL_Y), W.poolMaterial())).renderOrder = 2; add(new THREE.Mesh(W.fanGeometry(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2; return [TUB.x + Math.cos(a) * 1.06, TUB.z + Math.sin(a) * 1.06]; }), 0.5), W.poolMaterial(1))).renderOrder = 2;
    const fire = W.fireMaterial(); this.flames = [0, 1, 2].map(i => { const f = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), fire)); f.position.set(FIRE.x, 1.0, FIRE.z); f.rotation.y = i * 1.047; f.renderOrder = 4; return f; });
    this.fog = new THREE.Fog('#fff', 45, 190); this.fillA = new THREE.Color('#ffe9d8'); this.fillB = new THREE.Color('#ffd9d2'); this.L = { sun: new THREE.DirectionalLight('#fff', 3), hemi: new THREE.HemisphereLight('#fff', '#fff', 1), fill: new THREE.DirectionalLight('#fff', 0.5), glow: M.glow, fog: this.fog }; this.L.fill.position.set(-5, 4, 8); const sun = this.L.sun, S = sun.shadow; sun.castShadow = true; S.mapSize.set(small ? 1536 : 2048, small ? 1536 : 2048); S.bias = -0.0004; S.normalBias = 0.03; Object.assign(S.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 90 }); root.add(sun, sun.target, this.L.hemi, this.L.fill);
    this.lamps = [0, 1, 2].slice(0, small ? 2 : 3).map(() => { const p = new THREE.PointLight('#ffd08a', 0, 9, 1.6); root.add(p); return p; }); this.fireL = new THREE.PointLight('#ff8a3d', 0, 12, 1.5); this.fireL.position.set(FIRE.x, 1.2, FIRE.z); root.add(this.fireL);
    this.rain = add(W.makeRain()); this.dim = 0; this.dk = 0; this.wet = 0; this.grey = new THREE.Color('#5d6f86'); this.mood = 'evening'; this.cur = W.liveMood('evening'); this.nav = new Nav(v.solids); this.t = 3; this.focus = new THREE.Vector3();
  }
  setMood(m, snap) { this.mood = m; if (snap) this.cur = W.liveMood(m); }
  /** Nothing leafy between the camera and what it is looking at. */
  part(cam, focus) {
    const c = cam.position, dx = focus.x - c.x, dz = focus.z - c.z, L = dx * dx + dz * dz || 1, d = (this.dummy ??= new THREE.Object3D()); let ch = false; this.hid ??= this.v.palms.map(() => 0); this.v.palms.forEach((p, i) => { const px = p[0] - c.x, pz = p[2] - c.z, t = (px * dx + pz * dz) / L, off = Math.hypot(px - dx * t, pz - dz * t), hide = t > -0.25 && t < 0.8 && off < 3.1 * p[3] && Math.abs(p[0]) < 21 ? 1 : 0; if (hide === this.hid[i]) return; this.hid[i] = hide; ch = true; d.position.set(p[0], p[1], p[2]); d.rotation.set(0, p[5], p[4] * 0.4); d.scale.setScalar(hide ? 0.0001 : p[3]); d.updateMatrix(); for (const m of this.palms) m.setMatrixAt(i, d.matrix); }); if (ch) for (const m of this.palms) m.instanceMatrix.needsUpdate = true; const low = c.y < 3.1 || Math.hypot(dx, dz) > 15; for (const w of this.wires) w.visible = low;
  }
  /** A soft light travels with the camera, so faces can be read after dark. close: 0 to 1, set by whoever holds the camera. */
  near_(dt) { this.ck = (this.ck ?? 0) + ((this.close || 0) - (this.ck ?? 0)) * (1 - Math.exp(-dt * 4)); const n = this.cur.night; TOON.uFill.value.copy(this.fillA).lerp(this.fillB, n).multiplyScalar(this.ck * (0.06 + 0.3 * n) * (1 - 0.7 * this.dk)); }
  /** Lights out, and storms. */
  weather(dt, focus) {
    const k = 1 - Math.exp(-dt * 5), U = W.U, L = this.L; this.dk += ((this.dim ? 1 : 0) - this.dk) * k; this.wet += ((this.storm ? 1 : 0) - this.wet) * k * 0.4; const d = this.dk, w = this.wet; this.rain.visible = w > 0.02; if (d > 0.004) { L.sun.intensity *= 1 - 0.9 * d; L.hemi.intensity *= 1 - 0.72 * d; L.fill.intensity *= 1 - 0.8 * d; L.glow.color.multiplyScalar(1 - 0.96 * d); }
    if (w > 0.004) { L.sun.intensity *= 1 - 0.72 * w; L.hemi.intensity *= 1 - 0.15 * w; for (const c of [U.uTop, U.uMid, U.uHor]) c.value.lerp(this.grey, 0.72 * w); U.uSunCol.value.multiplyScalar(1 - 0.75 * w); U.uCloud.value *= 1 + 0.6 * w; U.uSea.value.multiplyScalar(1 - 0.35 * w); L.fog.color.lerp(this.grey, 0.7 * w); this.rain.material.uniforms.uWet.value = w; this.rain.material.uniforms.uAt.value.copy(focus); }
  }
  update(dt, focus, reach = 11) {
    this.t += dt; W.U.uTime.value = this.t; W.mixMood(this.cur, this.mood, 1 - Math.exp(-dt * 1.6)); W.applyMood(this.L, this.cur); this.weather(dt, focus); this.near_(dt); const m = this.cur, sun = this.L.sun, S = sun.shadow.camera, q = 2 * reach / 1024; this.focus.lerp(focus, 1 - Math.exp(-dt * 6)); const fx = Math.round(focus.x / q) * q, fz = Math.round(focus.z / q) * q; sun.target.position.set(fx, 0, fz); sun.position.copy(m.dir).normalize().multiplyScalar(40).add(sun.target.position); if (Math.abs(S.right - reach) > 0.5) { Object.assign(S, { left: -reach, right: reach, top: reach, bottom: -reach }); S.updateProjectionMatrix(); }
    if (m.lamp > 0.02) { const near = this.v.lamps.map(l => [Math.hypot(l[0] - focus.x, l[2] - focus.z), l]).sort((a, b) => a[0] - b[0]); this.lamps.forEach((p, i) => { const l = near[i][1]; p.position.set(l[0], l[1], l[2]); p.color.set(l[3]); p.intensity = 9 * m.lamp * (1 - this.dk); }); } else for (const p of this.lamps) p.intensity = 0; this.fireL.intensity = 26 * m.lamp * (1 - this.dk) * (1 + 0.1 * Math.sin(this.t * 11) + 0.08 * Math.sin(this.t * 17)); for (const f of this.flames) f.visible = m.night > 0.2;
  }
}
export { PLACES };
