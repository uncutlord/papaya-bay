// The photo studio: a colour backdrop with a big paper sun, a shell podium, and light set-ups to try a look under.
import * as THREE from 'three';
import { Geo, shade, mix, smooth, lerp, clamp, TAU } from './geo.js';
import { toGeometry } from './avatar.js';
import { TOON, toon } from './toon.js';

/** Each set-up lights the same character differently. top/bot/sun colour the backdrop; the rest drive the lamps. */
export const LIGHTS = {
  studio: { name: 'Studio', top: '#8fe0da', bot: '#dff6f3', disc: '#f4fffd', pod: '#e9f6f4', rib: '#8fdcd6', key: '#fff4e6', keyI: 1.25, dir: [0.3, 0.72, 0.9], sky: '#fdfbff', gnd: '#f1d6cd', hemi: 2.1, rim: '#ffe6d6', rimK: 0.25, back: '#dff3ff', backI: 0.12 },
  morning: { name: 'Morning', top: '#69c6f2', bot: '#ffeccc', disc: '#fff7dc', pod: '#fff6e6', rib: '#ffd9a6', key: '#ffefd2', keyI: 1.45, dir: [0.6, 0.62, 0.75], sky: '#e2f1ff', gnd: '#ffe0c4', hemi: 1.95, rim: '#ffe9d2', rimK: 0.3, back: '#ffe3b8', backI: 0.2 },
  golden: { name: 'Golden hour', top: '#ff8f7a', bot: '#ffd98f', disc: '#fff0b8', pod: '#ffe3bd', rib: '#ff9f6b', key: '#ffb266', keyI: 2.0, dir: [-0.7, 0.42, 0.72], sky: '#ffc9b8', gnd: '#e59aa6', hemi: 1.65, rim: '#ffc48a', rimK: 0.5, back: '#ff8f9f', backI: 0.4 },
  fire: { name: 'Fire pit', top: '#1c1440', bot: '#6b2747', disc: '#ff8a4a', pod: '#5a2f4a', rib: '#ff7a3d', key: '#ffa25c', keyI: 2.1, dir: [0.3, 0.2, 1], sky: '#8f86d8', gnd: '#f0906a', hemi: 1.25, rim: '#a5aeff', rimK: 0.45, back: '#8c97ff', backI: 0.35, flick: 1 },
  pool: { name: 'Pool at night', top: '#0c1a4a', bot: '#0d5f86', disc: '#29c7d6', pod: '#1b4a78', rib: '#3fe0e6', key: '#bcd2ff', keyI: 1.2, dir: [0.35, 0.78, 0.6], sky: '#7f98ea', gnd: '#6fd6e4', hemi: 1.7, rim: '#8ff0ff', rimK: 0.5, back: '#ff9cc9', backI: 0.3, wave: 1 },
  neutral: { name: 'Plain grey', top: '#c9ccd2', bot: '#e4e6ea', disc: '#d8dbe0', pod: '#dcdfe5', rib: '#b9bec8', key: '#fffdf8', keyI: 1.2, dir: [0.3, 0.75, 0.9], sky: '#ffffff', gnd: '#ece6e4', hemi: 2.1, rim: '#ffffff', rimK: 0.22, back: '#ffffff', backI: 0.1 },
};
const COLS = ['top', 'bot', 'disc', 'pod', 'rib', 'key', 'sky', 'gnd', 'rim', 'back'], NUMS = ['keyI', 'hemi', 'rimK', 'backI'];
const live = n => { const L = LIGHTS[n], o = { dir: new THREE.Vector3(...L.dir).normalize() }; for (const c of COLS) o[c] = new THREE.Color(L[c]); for (const k of NUMS) o[k] = L[k]; return o; };

function shellGeometry() {
  const g = new Geo(), N = 13, R = 0.72, edge = a => R * (1 + 0.045 * Math.abs(Math.cos(a * N / 2)) ** 0.7), rib = a => Math.abs(Math.cos(a * N / 2));
  g.surf(N * 12, 7, (u, v) => { const a = u * TAU, r = v * edge(a), k = smooth(0.12, 0.75, v); return [Math.sin(a) * r, -0.0012 - 0.012 * k * (1 - rib(a) ** 1.4), Math.cos(a) * r]; }, { c: (u, v) => { const k = smooth(0.1, 0.4, v) * smooth(0.55, 0.12, rib(u * TAU)); return [1 - k, k, 0]; }, open: true, wrap: true, flip: true });
  g.surf(N * 12, 4, (u, v) => { const a = u * TAU, r = edge(a), y = [0, -0.012, -0.05, -0.085, -0.1][Math.round(v * 4)], o = [0, 0.008, 0.01, -0.01, -0.06][Math.round(v * 4)]; return [Math.sin(a) * (r + o), y - 0.0012, Math.cos(a) * (r + o)]; }, { c: (u, v) => { const k = smooth(0.55, 0.12, rib(u * TAU)); return [(1 - k) * lerp(1, 0.6, v), k * lerp(1, 0.6, v), 0]; }, open: true, wrap: true, flip: true }); return toGeometry(g.buckets.main);
}
const UP = new THREE.Vector3(0, 1, 0);
export class Studio {
  constructor() {
    this.root = new THREE.Group(); this.cur = live('studio'); this.name = 'studio'; this.t = 0;
    this.back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uTop: { value: this.cur.top }, uBot: { value: this.cur.bot }, uDisc: { value: this.cur.disc }, uC: { value: new THREE.Vector4(0, 0, 1, 0.8) }, uWave: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4( position.xy, 1.0, 1.0 ); }', fragmentShader: `uniform vec3 uTop, uBot, uDisc; uniform vec4 uC; uniform float uWave, uT; varying vec2 vP;
void main(){ float y = vP.y * 0.5 + 0.5; vec3 c = mix( uBot, uTop, smoothstep( 0.12, 1.0, y ) ); vec2 d = ( vP - uC.xy ) * vec2( uC.z, 1.0 ); float r = length( d ), a = atan( d.y, d.x );
float ray = smoothstep( 0.35, 0.65, sin( a * 14.0 + uT * 0.05 ) * 0.5 + 0.5 ); c = mix( c, uDisc, 0.13 * ray * smoothstep( uC.w * 2.6, uC.w, r ) ); c = mix( c, uDisc, 0.62 * smoothstep( uC.w + 0.006, uC.w - 0.006, r ) );
if ( uWave > 0.01 ) { float w = sin( d.x * 9.0 + sin( d.y * 7.0 + uT ) * 1.4 + uT * 0.7 ) * sin( d.y * 11.0 - uT * 0.8 + sin( d.x * 6.0 ) ); c += uDisc * uWave * 0.16 * smoothstep( 0.55, 1.0, w ); }
gl_FragColor = vec4( c, 1.0 );
#include <colorspace_fragment>
}` })); this.back.frustumCulled = false; this.back.renderOrder = -1000; this.back.material.depthFunc = THREE.LessEqualDepth ?? 3; this.root.add(this.back);
    // podium colours come from two uniforms carried in the vertex colours (red: base, green: rib)
    this.podMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }); const c = this.cur; this.podMat.onBeforeCompile = s => { s.uniforms.uPod = { value: c.pod }; s.uniforms.uRib = { value: c.rib }; s.fragmentShader = 'uniform vec3 uPod, uRib;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = uPod * vColor.r + uRib * vColor.g;'); }; this.podMat.customProgramCacheKey = () => 'pbShell';
    this.pod = new THREE.Mesh(shellGeometry(), this.podMat); this.pod.receiveShadow = true; this.root.add(this.pod);
    this.key = new THREE.DirectionalLight('#fff', 2.6); this.key.castShadow = true; const S = this.key.shadow; S.mapSize.set(2048, 2048); S.bias = -0.0006; S.normalBias = 0.008; Object.assign(S.camera, { left: -1.3, right: 1.3, top: 1.4, bottom: -1.3, near: 0.5, far: 12 }); this.hemi = new THREE.HemisphereLight('#fff', '#fff', 2); this.bk = new THREE.DirectionalLight('#fff', 0.7); this.bk.position.set(-2.5, 2.2, -3); this.root.add(this.key, this.key.target, this.hemi, this.bk);
  }
  set(name) { if (LIGHTS[name]) this.name = name; }
  /** wide: room to walk about. rect centre and radius place the paper sun behind the subject. */
  update(dt, { cx = 0, cy = 0, aspect = 1, r = 0.62, wide = false, focus = null } = {}) {
    this.t += dt; const L = LIGHTS[this.name], to = (this.to?.n === this.name ? this.to : (this.to = Object.assign(live(this.name), { n: this.name }))), k = 1 - Math.exp(-dt * 5), c = this.cur; for (const n of COLS) c[n].lerp(to[n], k); for (const n of NUMS) c[n] += (to[n] - c[n]) * k; c.dir.lerp(to.dir, k).normalize(); const aim = this.yaw === undefined ? c.dir : (this.aim ??= new THREE.Vector3()).copy(c.dir).applyAxisAngle(UP, this.yaw), gain = this.gain ?? 1; if (this.tone) for (const n of ['top', 'bot', 'disc']) c[n].set(this.tone);
    const f = L.flick ? 1 + 0.12 * Math.sin(this.t * 11) + 0.09 * Math.sin(this.t * 17.3) + 0.05 * Math.sin(this.t * 31) : 1, u = this.back.material.uniforms; u.uC.value.set(cx, cy, aspect, r); u.uT.value = this.t; u.uWave.value += ((L.wave || 0) - u.uWave.value) * k;
    this.key.color.copy(c.key); this.key.intensity = c.keyI * f * gain; this.hemi.color.copy(c.sky); this.hemi.groundColor.copy(c.gnd); this.hemi.intensity = c.hemi * (0.35 + 0.65 * gain); this.bk.color.copy(c.back); this.bk.intensity = c.backI; TOON.uFill.value.setRGB(0, 0, 0); TOON.uRim.value.copy(c.rim); TOON.uRimK.value = c.rimK; TOON.uKey.value.copy(aim); TOON.uKeyC.value.copy(c.key);
    const p = focus || { x: 0, y: 0.75, z: 0 }; this.key.target.position.set(p.x, wide ? 0.6 : 0.75, p.z); this.key.position.copy(aim).multiplyScalar(5).add(this.key.target.position); const e = wide ? 2.7 : 1.3, S = this.key.shadow.camera; if (S.right !== e) { Object.assign(S, { left: -e, right: e, top: e * 1.08, bottom: -e }); S.updateProjectionMatrix(); }
    const z = wide ? 3.4 : 1; this.pod.scale.x += (z - this.pod.scale.x) * k; this.pod.scale.z = this.pod.scale.x; this.pod.scale.y = 1;
  }
}

/** The camera on its tripod: orbit, pinch, glide between framings, and keep the subject inside the free part of the screen. */
export class Rig {
  constructor() { this.fov = 24; this.a = { az: 0.25, pol: 1.45, h: 2, x: 0, y: 0.8, z: 0 }; this.b = { ...this.a }; this.va = 0; this.vp = 0; this.zoom = 1; this.lim = { pol: [0.35, 1.72], zoom: [0.45, 1.8] }; this.rate = 6; }
  /** Glide to a framing. h: metres of world shown top to bottom in the free area. */
  to(o, snap) { if (o.az !== undefined) o = { ...o, az: this.b.az + Math.atan2(Math.sin(o.az - this.b.az), Math.cos(o.az - this.b.az)) }; Object.assign(this.b, o); this.zoom = 1; this.va = this.vp = 0; if (snap) this.a = { ...this.b }; }
  drag(dx, dy) { this.b.az -= dx; this.b.pol = clamp(this.b.pol - dy, ...this.lim.pol); this.va = -dx; }
  pinch(k) { this.zoom = clamp(this.zoom / k, ...this.lim.zoom); }
  /** Slide over the ground, for the map. */
  slide(dx, dy, h, lim) { const m = this.need / h, c = Math.cos(this.b.az), s = Math.sin(this.b.az), q = dy * m / Math.max(0.45, Math.cos(this.b.pol)); this.b.x = clamp(this.b.x - dx * m * c - q * s, lim[0], lim[2]); this.b.z = clamp(this.b.z + dx * m * s - q * c, lim[1], lim[3]); }
  /** rect: free area in pixels {x, y, w, h} of a W by H canvas. */
  update(dt, cam, W, H, rect) {
    const A = this.a, B = this.b, k = 1 - Math.exp(-dt * this.rate); if (!this.held) { this.va *= Math.exp(-dt * 4); if (Math.abs(this.va) > 1e-4) B.az += this.va * dt * 24; } const gap = this.fly ? Math.hypot(B.x - A.x, B.z - A.z) : 0; this.up = (this.up ?? 0) + (clamp((gap - 7) * 0.62, 0, 42) - (this.up ?? 0)) * (1 - Math.exp(-dt * 3.4)); for (const n in B) { if (Number.isNaN(B[n])) B[n] = A[n]; if (Number.isNaN(A[n] ?? 0)) A[n] = B[n]; A[n] = (A[n] ?? B[n]) + (B[n] - (A[n] ?? B[n])) * k; } this.z = (this.z ?? 1) + (this.zoom - (this.z ?? 1)) * k;
    const t = Math.tan(this.fov * Math.PI / 360), need = (this.need = Math.max(A.h, (A.w || A.h * 0.72) * rect.h / rect.w) * this.z + this.up), pol = lerp(A.pol, Math.min(A.pol, 0.6), clamp(this.up / 26)), d = need / 2 / t * (H / rect.h); cam.fov = this.fov; cam.aspect = W / H; cam.near = Math.max(0.05, d * 0.04); cam.far = this.far || 60; const s = Math.sin(pol); cam.position.set(A.x + Math.sin(A.az) * s * d, A.y + Math.cos(pol) * d, A.z + Math.cos(A.az) * s * d); if (this.floor !== undefined) cam.position.y = Math.max(cam.position.y, this.floor); cam.lookAt(A.x, A.y, A.z); cam.updateProjectionMatrix();
    // slide the picture so the subject sits in the middle of the free area
    this.centre(cam, W, H, rect); this.d = d; return d;
  }
  centre(cam, W, H, rect) { const sx = (rect.x + rect.w / 2) / W * 2 - 1, sy = 1 - (rect.y + rect.h / 2) / H * 2, e = cam.projectionMatrix.elements; e[8] = -sx; e[9] = -sy; cam.projectionMatrixInverse?.copy(cam.projectionMatrix).invert(); this.sx = sx; this.sy = sy; }
  /** Be somewhere and look somewhere: a pair of eyes instead of a crane. */
  stand(cam, W, H, rect, x, y, z, yaw, pitch, fov) { const c = Math.cos(pitch); cam.fov = fov; cam.aspect = W / H; cam.near = 0.06; cam.far = this.far || 60; cam.position.set(x, y, z); cam.lookAt(x + Math.sin(yaw) * c, y + Math.sin(pitch), z + Math.cos(yaw) * c); cam.updateProjectionMatrix(); this.centre(cam, W, H, rect); this.d = 9; this.up = 0; }
}
export { mix, shade, toon };
