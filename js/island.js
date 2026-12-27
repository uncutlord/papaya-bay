// The island as a stage set: villa, land, planting, water, fire, sky and the lamps that follow the time of day.
// The villa is built first. The other districts are built a little at a time while you play, and only drawn when they can be seen.
import * as THREE from 'three';
import * as W from './world.js';
import * as V from './villa.js';
import { Zone, Nav } from './nav.js';
import { TOON, ROOM } from './toon.js';
import { buildLand, buildPaths } from './land.js';
import { Grove, groves, wild } from './flora.js';
import { Site } from './site.js';
import { SITES, KEEP } from './sites.js';
import { PLACES } from './places.js';
const { POOL, FIRE, TUB, SEA, POOL_Y } = V, FINE = new Set(['gloss', 'cloth', 'glow', 'bulbs', 'wire', 'blob']);
export class Island {
  constructor(small) {
    this.small = small; const root = this.root = new THREE.Group(), M = this.M = W.makeMaterials(), v = this.v = V.buildVilla(), add = m => { root.add(m); return m; };
    this.wires = []; this.homeFine = []; for (const m of W.meshes(v.g, M)) { add(m); if (['wire', 'bulbs', 'post'].includes(m.name)) this.wires.push(m); else if (FINE.has(m.name)) this.homeFine.push(m); } this.sets = v.S.sets.map(s => { const fine = add(new THREE.Group()); for (const m of W.meshes(s.big, M)) { add(m); if (m.name === 'post') this.wires.push(m); } for (const m of W.meshes(s.fine, M)) { if (m.name === 'gloss' || m.name === 'leaf') m.castShadow = false;  if (m.name === 'wire' || m.name === 'bulbs') { add(m); this.wires.push(m); } else fine.add(m); } return { id: s.id, box: s.box, fine }; }); this.toys = v.S.live.map(f => Object.assign(f({ THREE, W, island: this, root, M, site: v.S }), { belt: f.belt, wheel: f.wheel, bag: f.bag })); v.S.big = v.S.fine = v.S.sets = null;
    for (const g of buildLand((x, z) => (V.inPool(x, z, 2.4) ? 1.4 : 0))) for (const m of W.meshes(g, M, { cast: false })) add(m); for (const m of W.meshes(buildPaths(), M, { cast: false })) add(m);
    this.groves = [new Grove([...v.palms.map(p => ({ k: 'palm', x: p[0], y: p[1], z: p[2], s: p[3], l: p[4], a: p[5] })), ...v.bushes.map(b => ({ k: b[5] < 0.35 && b[2] > -17 ? 'bloom' : 'bush', x: b[0], y: b[1], z: b[2], s: b[3], a: b[4], l: 0 }))], M), ...groves(wild(KEEP), M)]; for (const g of this.groves) add(g.root);
    const sky = add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), W.skyMaterial())); this.sky = sky; sky.frustumCulled = false; sky.renderOrder = -10; const sea = add(new THREE.Mesh(W.seaGeometry(), W.seaMaterial())); sea.position.y = SEA; sea.frustumCulled = false;
    const pts = Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2, R = V.poolR(a); return [POOL.x + Math.cos(a) * R, POOL.z + Math.sin(a) * R]; }); this.poolM = W.poolMaterial(); add(new THREE.Mesh(W.fanGeometry(pts, POOL_Y), this.poolM)).renderOrder = 2; add(new THREE.Mesh(W.fanGeometry(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2; return [TUB.x + Math.cos(a) * 1.06, TUB.z + Math.sin(a) * 1.06]; }), 0.5), W.poolMaterial(1))).renderOrder = 2;
    const fire = this.fireM = W.fireMaterial(); this.flames = [0, 1, 2].map(i => { const f = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), fire)); f.position.set(FIRE.x, 1.0, FIRE.z); f.rotation.y = i * 1.047; f.renderOrder = 4; return f; });
    this.fog = new THREE.Fog('#fff', 45, 190); this.fillA = new THREE.Color('#ffe9d8'); this.fillB = new THREE.Color('#ffd9d2'); this.L = { sun: new THREE.DirectionalLight('#fff', 3), hemi: new THREE.HemisphereLight('#fff', '#fff', 1), fill: new THREE.DirectionalLight('#fff', 0.5), glow: M.glow, fog: this.fog }; this.L.fill.position.set(-5, 4, 8); const sun = this.L.sun, S = sun.shadow; sun.castShadow = true; S.mapSize.set(small ? 1536 : 2048, small ? 1536 : 2048); S.bias = -0.0004; S.normalBias = 0.03; Object.assign(S.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 90 }); root.add(sun, sun.target, this.L.hemi, this.L.fill);
    this.lamps = [0, 1, 2].slice(0, small ? 2 : 3).map(() => { const p = new THREE.PointLight('#ffd08a', 0, 9, 1.6); root.add(p); return p; }); this.fireL = new THREE.PointLight('#ff8a3d', 0, 12, 1.5); this.fireL.position.set(FIRE.x, 1.2, FIRE.z); root.add(this.fireL);
    this.rain = add(W.makeRain()); this.dim = 0; this.dk = 0; this.wet = 0; this.grey = new THREE.Color('#5d6f86'); this.mood = 'evening'; this.cur = W.liveMood('evening'); this.t = 3; this.focus = new THREE.Vector3(); this.high = 0;
    this.nav = new Nav(); this.nav.add(new Zone('villa', [-16.6, -13.4, 16.7, 23.8], v.solids, { seed: [0, -3], wet: (x, z) => V.inPool(x, z, 0.42) || z > 15.6 && !(Math.abs(x + 10) < 0.85 && z < 19.2) || z > 9.3 && z < 19.3 && Math.abs(Math.abs(x + 10) - 1.15) < 0.24 }));
    this.sites = SITES.map(d => ({ d, id: d.id, done: false, it: null }));
  }
  /* ---------- districts ---------- */
  *raise(s) { const b = (s.b = new Site(s.id, s.d.seed)); yield* s.d.build(b); s.root = new THREE.Group(); s.fine = new THREE.Group(); s.root.add(s.fine); for (const [g, to] of [[b.big, s.root], [b.fine, s.fine]]) for (const k of Object.keys(g.buckets)) { const one = { buckets: { [k]: g.buckets[k] } }; for (const m of W.meshes(one, this.M)) { to.add(m); if (k === 'wire' || k === 'bulbs') (s.wires ??= []).push(m); } yield; } if (b.plants.length) { s.grove = new Grove(b.plants, this.M); s.root.add(s.grove.root); yield; } const Z = s.d.zone; if (Z) { for (const z of Array.isArray(Z) ? Z : [Z]) this.nav.add(new Zone(z.id || s.id, z.box, b.solids, z)); for (const l of s.d.links || []) this.nav.link(...l); } yield; s.parts = b.live.map(f => f({ THREE, W, island: this, root: s.root, M: this.M, site: b })).filter(Boolean); this.v.lamps.push(...b.lamps); this.v.shades.push(...b.shades); (this.v.nets ??= []).push(...b.nets); if (s.wires) this.wires.push(...s.wires); this.root.add(s.root); b.big = b.fine = null; s.done = true; this.grown?.(s.id); }
  /** Build for up to ms milliseconds. True when every district stands. */
  grow(ms = 6) { const t0 = performance.now(); for (const s of this.sites) { if (s.done) continue; s.it ??= this.raise(s); while (!s.it.next().done) if (performance.now() - t0 > ms) return false; if (performance.now() - t0 > ms) return this.sites.every(q => q.done); } return true; }
  /** Finish one district now, because somebody is going there. */
  need(id) { const s = this.sites.find(q => q.id === id); if (!s || s.done) return; s.it ??= this.raise(s); while (!s.it.next().done); }
  /** The moving parts of a finished district. */
  bits(id) { if (id === 'home') return this.toys; const s = this.sites.find(q => q.id === id); return s?.done ? s.parts : null; }
  has(id) { return id === 'villa' || !!this.sites.find(q => q.id === id)?.done; }
  setMood(m, snap) { this.mood = m; if (snap) this.cur = W.liveMood(m); }
  /** Draw what can be seen from here, and nothing leafy between the camera and what it is looking at. */
  part(cam, focus) {
    const c = cam.position, high = this.high > 0.5, dx = focus.x - c.x, dz = focus.z - c.z, low = c.y < 3.1 + Math.max(0, focus.y) || Math.hypot(dx, dz) > 15; for (const w of this.wires) w.visible = low && !high; const home = Math.max(0, Math.hypot(Math.max(0, Math.abs(c.x) - 17), Math.max(0, Math.abs(c.z - 3) - 18))); for (const m of this.homeFine) m.visible = !high && home < (this.small ? 34 : 48); for (const s of this.sets) { const b = s.box; s.fine.visible = !high && Math.hypot(Math.max(b[0] - c.x, 0, c.x - b[2]), Math.max(b[1] - c.z, 0, c.z - b[3])) < (this.small ? 16 : 30); }
    for (const s of this.sites) { if (!s.done) continue; const b = s.d.box, d = Math.hypot(Math.max(b[0] - c.x, 0, c.x - b[2]), Math.max(b[1] - c.z, 0, c.z - b[3])); s.near = d; s.root.visible = high || d < 105; s.fine.visible = !high && d < (this.small ? 17 : 26); }
    for (const g of this.groves) { g.update(c, high); g.part(c.x, c.z, focus.x, focus.z, !high); } for (const s of this.sites) if (s.grove && s.root.visible) { s.grove.update(c, high); s.grove.part(c.x, c.z, focus.x, focus.z, !high); }
  }
  /** A soft light travels with the camera, so faces can be read after dark. close: 0 to 1, set by whoever holds the camera. */
  near_(dt) { this.ck = (this.ck ?? 0) + ((this.close || 0) - (this.ck ?? 0)) * (1 - Math.exp(-dt * 4)); const n = this.cur.night; TOON.uFill.value.copy(this.fillA).lerp(this.fillB, n).multiplyScalar(this.ck * (0.06 + 0.3 * n) * (1 - 0.7 * this.dk)); }
  /** Lights out, and storms. */
  weather(dt, focus) {
    const k = 1 - Math.exp(-dt * 5), U = W.U, L = this.L; this.dk += ((this.dim ? 1 : 0) - this.dk) * k; this.wet += ((this.storm ? 1 : 0) - this.wet) * k * 0.4; const d = this.dk, w = this.wet; this.rain.visible = w > 0.02; if (d > 0.004) { L.sun.intensity *= 1 - 0.9 * d; L.hemi.intensity *= 1 - 0.72 * d; L.fill.intensity *= 1 - 0.8 * d; L.glow.color.multiplyScalar(1 - 0.96 * d); ROOM.uRoom.value *= 1 - 0.94 * d; }
    if (w > 0.004) { L.sun.intensity *= 1 - 0.72 * w; L.hemi.intensity *= 1 - 0.15 * w; for (const c of [U.uTop, U.uMid, U.uHor]) c.value.lerp(this.grey, 0.72 * w); U.uSunCol.value.multiplyScalar(1 - 0.75 * w); U.uCloud.value *= 1 + 0.6 * w; U.uSea.value.multiplyScalar(1 - 0.35 * w); L.fog.color.lerp(this.grey, 0.7 * w); this.rain.material.uniforms.uWet.value = w; this.rain.material.uniforms.uAt.value.copy(focus); }
  }
  update(dt, focus, reach = 11) {
    this.t += dt; W.U.uTime.value = this.t; W.U.uClear.value = this.high; W.mixMood(this.cur, this.mood, 1 - Math.exp(-dt * 1.6)); W.applyMood(this.L, this.cur); this.M.mirror.color.setScalar(1 - 0.45 * this.cur.night); this.weather(dt, focus); this.near_(dt); const m = this.cur, sun = this.L.sun, S = sun.shadow.camera, q = 2 * reach / 1024; this.focus.lerp(focus, 1 - Math.exp(-dt * 6)); const fx = Math.round(focus.x / q) * q, fz = Math.round(focus.z / q) * q; sun.target.position.set(fx, focus.y > 2 ? focus.y - 1 : 0, fz); sun.position.copy(m.dir).normalize().multiplyScalar(40).add(sun.target.position); this.L.sun.shadow.normalBias = 0.012 + 6.4 * reach / this.L.sun.shadow.mapSize.x; if (Math.abs(S.right - reach) > 0.5) { Object.assign(S, { left: -reach, right: reach, top: reach, bottom: -reach }); S.updateProjectionMatrix(); } this.sky.position.set(focus.x, 0, focus.z); this.fog.near = 45 + this.high * 240; this.fog.far = 190 + this.high * 900;
    if (m.lamp > 0.02 && !(this.high > 0.5)) { if ((this.lt = (this.lt ?? 0) - dt) < 0 || !this.nearL) { this.lt = 0.25; this.nearL = this.v.lamps.map(l => [Math.hypot(l[0] - focus.x, l[1] - focus.y, l[2] - focus.z), l]).sort((a, b) => a[0] - b[0]).slice(0, 3); } this.lamps.forEach((p, i) => { const l = this.nearL[i][1]; p.position.set(l[0], l[1], l[2]); p.color.set(l[3]); p.intensity = 9 * m.lamp * (1 - this.dk) * (l[4] ?? 1); }); } else for (const p of this.lamps) p.intensity = 0; const home = Math.hypot(focus.x - FIRE.x, focus.z - FIRE.z) < 40; this.fireL.intensity = home ? 26 * m.lamp * (1 - this.dk) * (1 + 0.1 * Math.sin(this.t * 11) + 0.08 * Math.sin(this.t * 17)) : 0; for (const f of this.flames) f.visible = m.night > 0.2;
    if (Math.hypot(focus.x, focus.z - 4) < 36) for (const p of this.toys) p.tick(this.t, dt, m); for (const s of this.sites) if (s.done && s.root.visible) for (const p of s.parts) p.tick?.(this.t, dt, { night: m.night, lamp: m.lamp, near: s.near, high: this.high > 0.5 });
  }
}
export { PLACES };
